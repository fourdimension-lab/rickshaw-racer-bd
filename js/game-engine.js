/**
 * Core 2.5D arcade rendering & simulation engine for Rickshaw Racer BD.
 * Drives both the live animated menu diorama and all 4 playable game modes.
 */
import { ENVIRONMENTS, drawSkyAndHorizon, drawRoadsideProp } from './environments.js';
import {
  getSkinById,
  drawPlayerRickshaw,
  drawObstacle,
  drawCoin,
  drawPowerup,
  drawPassengerPickup,
  drawDropoffStop,
  getPowerupSVG
} from './sprites.js';
import { drawStreetCraftPickup } from './crafts.js';
import { getDistrictName } from './leaderboard.js';
import { Player } from './player.js';
import { TrafficManager } from './traffic.js';
import { CollectiblesManager, POWERUP_DURATIONS } from './collectibles.js';
import { EffectsManager } from './effects.js';
import { translations } from './translations.js';
import { saveProgress } from './storage.js';

const ROAD_CURVE_EXP = 1.78;
const ENV_SEGMENT_METERS = 380;
const TOUR_SEGMENT_METERS = 220;

export class GameEngine {
  constructor({ canvas, progress, settings, audio, achievements, crafts, challenges, leaderboard, onHUDChange, onGameOver, onBanner }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.progress = progress;
    this.settings = settings;
    this.audio = audio;
    this.achievements = achievements;
    this.crafts = crafts;
    this.challenges = challenges;
    this.leaderboard = leaderboard;
    this.onHUDChange = onHUDChange;
    this.onGameOver = onGameOver;
    this.onBanner = onBanner;

    this.player = new Player();
    this.traffic = new TrafficManager();
    this.collectibles = new CollectiblesManager();
    this.effects = new EffectsManager();

    this.state = 'menu'; // 'menu' | 'countdown' | 'playing' | 'paused' | 'gameover'
    this.mode = progress.selectedMode || 'endless';

    this.rafId = null;
    this.lastTime = 0;
    this.globalTime = 0;
    this.scrollDist = 0;

    // Viewport geometry
    this.w = 360;
    this.h = 640;
    this.dpr = 1;
    this.playerZ = 0.85;

    // Run stats
    this.score = 0;
    this.distance = 0;
    this.coins = 0;
    this.lives = 1;
    this.timeLeft = 75;
    this.envIndex = 0;
    this.dhakaDistance = 0;
    this.visitedEnvs = new Set(['dhaka']);
    this.countdownTimer = 0;
    this.lastCountdownDigit = 0;
    this.worldSpeed = 0.44;
    this.difficulty = 0;
    this.cameraOffset = 0;
    this.hitStopTimer = 0;
    this.envTransitionFade = 0;
    this.roadCurve = 0;
    this.targetRoadCurve = 0;
    this.curvePhaseTimer = 5.5;
    this.boostCameraBlend = 0;
    this.props = [];

    // Dirty-checked HUD cache (avoids unnecessary DOM writes)
    this.lastHUDKey = '';
    this.onFrameCallback = null;

    this.initProps();
    this.resize();
  }

  get currentEnv() {
    return ENVIRONMENTS[this.envIndex] || ENVIRONMENTS[0];
  }

  get playerSkin() {
    return getSkinById(this.progress.selectedSkin);
  }

  initProps() {
    this.props = [];
    const env = this.currentEnv;
    const count = 8;
    for (let i = 0; i < count; i++) {
      const z = (i + 0.3) / count;
      this.props.push({
        side: -1,
        z,
        propType: env.props[i % env.props.length],
        variant: i * 3 + 1
      });
      this.props.push({
        side: 1,
        z: (i + 0.65) / count,
        propType: env.props[(i + 1) % env.props.length],
        variant: i * 5 + 2
      });
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(280, Math.round(rect.width || window.innerWidth));
    const cssH = Math.max(320, Math.round(rect.height || window.innerHeight));
    const maxDpr = this.settings.getMaxDPR();

    if (cssW !== this.w || cssH !== this.h || maxDpr !== this.dpr) {
      this.w = cssW;
      this.h = cssH;
      this.dpr = maxDpr;
      this.canvas.width = Math.round(cssW * maxDpr);
      this.canvas.height = Math.round(cssH * maxDpr);
      this.needsStaticRender = true;
    }

    // Place player rickshaw cleanly above mobile touch buttons on portrait phones
    const isPortraitMobile = this.w < 640 && this.h > this.w;
    this.playerZ = isPortraitMobile ? 0.80 : 0.86;
  }

  /** Smooth lateral curve bend offset (px) at normalized road depth z */
  curveOffsetAt(z, w) {
    const t = Math.max(0, 1 - z);
    return this.roadCurve * t * t * Math.min(w * 0.24, 170);
  }

  getGeometry() {
    const w = this.w;
    const h = this.h;
    const isShortLandscape = h < 500 && w > h;
    const boostDrop = this.boostCameraBlend * h * 0.016;
    const horizonY = (isShortLandscape ? h * 0.25 : (h > w ? h * 0.31 : h * 0.29)) + boostDrop;
    const roadBottomY = h * 1.03;

    const roadTopW = Math.min(w * 0.22, 168);
    const roadBottomW = (w < 600 ? w * 0.94 : Math.min(w * 0.72, 760)) + this.boostCameraBlend * 24;
    const centerX = w * 0.5 - this.cameraOffset * (w < 600 ? 18 : 34);

    return { w, h, horizonY, roadBottomY, roadTopW, roadBottomW, centerX };
  }

  project(laneFloat, z, geo) {
    const clampedZ = Math.max(0.001, Math.min(1.25, z));
    const p = Math.pow(clampedZ, ROAD_CURVE_EXP);
    const y = geo.horizonY + (geo.roadBottomY - geo.horizonY) * p;
    const roadW = geo.roadTopW + (geo.roadBottomW - geo.roadTopW) * p;
    const laneOffset = laneFloat - 1; // -1, 0, +1
    const curveShift = this.curveOffsetAt(clampedZ, geo.w);
    const x = geo.centerX + curveShift + laneOffset * (roadW / 3);
    const scale = 0.2 + p * 0.96;
    return { x, y, roadW, scale, p, curveShift };
  }

  startLoop() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    this.needsStaticRender = true;
    const tick = (now) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      const isFrozen = this.state === 'gameover' || this.state === 'paused';
      if (!isFrozen) {
        this.update(dt);
        this.render();
        this.needsStaticRender = true;
      } else if (this.needsStaticRender) {
        // Render one calm, shake-free final frame then stop redrawing behind modal!
        this.render();
        this.needsStaticRender = false;
      }

      if (this.onFrameCallback) this.onFrameCallback(dt);

      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  startRun(mode) {
    this.mode = mode || this.progress.selectedMode || 'endless';
    this.progress.selectedMode = this.mode;
    saveProgress(this.progress);

    this.player.reset();
    this.traffic.reset();
    this.collectibles.reset();
    this.effects.reset();

    this.score = 0;
    this.distance = 0;
    this.coins = 0;
    this.dhakaDistance = 0;
    this.envIndex = 0;
    this.visitedEnvs = new Set(['dhaka']);
    this.scrollDist = 0;
    this.difficulty = 0;
    this.cameraOffset = 0;
    this.hitStopTimer = 0;
    this.envTransitionFade = 0;
    this.roadCurve = 0;
    this.targetRoadCurve = 0;
    this.curvePhaseTimer = 5.5;
    this.boostCameraBlend = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.runChallengeDistAcc = 0;
    this.chaiEnergy = 0; // 0..100; fills via tea/jhalmuri/coins -> triggers Chai Turbo!
    this.chaiTurboTimer = 0;
    this.passengersDropped = 0;
    this.hasPassenger = false;
    this.passengerStopIdx = 0;
    this.worldEvent = null; // { kind: 'passenger' | 'stop', lane, z, variant, stopName }
    this.worldEventTimer = 6.5;
    this.hornCooldown = 0;
    this.lives = this.mode === 'collector' ? 3 : 1;
    this.timeLeft = 75;
    this.worldSpeed = this.mode === 'tour' ? 0.34 : 0.42;
    this.lastHUDKey = '';

    this.initProps();
    this.resize();
    this.audio.setEnvironment(this.currentEnv.id);
    this.audio.setGameplayAudioActive(true);

    this.state = 'countdown';
    this.countdownTimer = 2.4;
    this.lastCountdownDigit = 4;
    this.emitHUD(true);
  }

  returnToMenu() {
    this.state = 'menu';
    this.audio.setGameplayAudioActive(false);
    this.envIndex = 0;
    this.audio.setEnvironment('dhaka');
    this.initProps();
    this.traffic.reset();
    this.collectibles.reset();
    this.effects.reset();
  }

  pause() {
    if (this.state === 'playing' || this.state === 'countdown') {
      this.previousPlayState = this.state;
      this.state = 'paused';
      // Clear active shake/flash so background behind Pause modal is completely still
      this.effects.shakeTime = 0;
      this.effects.shakeIntensity = 0;
      this.effects.flashAlpha = 0;
      this.needsStaticRender = true;
      this.audio.setGameplayAudioActive(false);
      return true;
    }
    return false;
  }

  resume() {
    if (this.state === 'paused') {
      this.state = this.previousPlayState || 'playing';
      this.lastTime = performance.now();
      this.audio.setGameplayAudioActive(true);
      return true;
    }
    return false;
  }

  steerLeft() {
    if (this.state !== 'playing') return;
    if (this.player.moveLeft()) {
      this.audio.playLaneSwitch();
    }
  }

  steerRight() {
    if (this.state !== 'playing') return;
    if (this.player.moveRight()) {
      this.audio.playLaneSwitch();
    }
  }

  ringBell() {
    this.audio.playBell();
    if (this.state === 'playing') {
      const geo = this.getGeometry();
      const pt = this.project(this.player.lanePos, this.playerZ, geo);
      this.effects.spawnFloatingText(pt.x, pt.y - 114 * pt.scale, 'টুং টুং!', '#F2C94C', 17);

      // Interactive greeting! Nearby friendly traffic replies when you ring your bell
      const dict = translations[this.settings.lang] || translations.bn;
      for (const item of this.traffic.items) {
        if (!item.greeted && item.z > 0.35 && item.z < 0.88 && item.hazard === 'solid') {
          item.greeted = true;
          this.score += 8;
          const ip = this.project(item.lane, item.z, geo);
          const replies = dict.bellReplies || ['ওস্তাদ!'];
          const reply = replies[Math.floor(Math.random() * replies.length)];
          this.audio.playFriendChime();
          this.effects.spawnFloatingText(ip.x, ip.y - 78 * ip.scale, `${reply} +8`, '#8BF2E8', 15);
          if (this.challenges) this.challenges.record('greets', 1);
          break;
        }
      }
    }
  }

  /** Retro comedic air-horn shout ("বোঁ-বোঁ! সাইড দেন ওস্তাদ!") */
  soundHorn() {
    this.audio.playRetroHorn();
    if (this.state === 'playing' && this.hornCooldown <= 0) {
      this.hornCooldown = 1.1;
      const geo = this.getGeometry();
      const pt = this.project(this.player.lanePos, this.playerZ, geo);
      const dict = translations[this.settings.lang] || translations.bn;
      const shouts = dict.hornShouts || ['সাইড দেন ওস্তাদ!'];
      const shout = shouts[Math.floor(Math.random() * shouts.length)];
      this.effects.triggerShake(4, 0.14);
      this.effects.spawnFloatingText(pt.x, pt.y - 120 * pt.scale, shout, '#FF9E6D', 18);

      // Give a tiny score courtesy bonus if horn startles nearby traffic
      for (const item of this.traffic.items) {
        if (!item.greeted && item.z > 0.25 && item.z < 0.86 && item.hazard === 'solid') {
          item.greeted = true;
          this.score += 8;
          if (this.challenges) this.challenges.record('greets', 1);
          break;
        }
      }
    }
  }

  addChaiEnergy(amount) {
    if (this.chaiTurboTimer > 0) return;
    this.chaiEnergy = Math.min(100, this.chaiEnergy + amount);
    if (this.chaiEnergy >= 100) {
      this.chaiEnergy = 0;
      this.chaiTurboTimer = 3.8;
      this.collectibles.activatePowerup('speed');
      this.audio.playChaiTurbo();
      const dict = translations[this.settings.lang] || translations.bn;
      this.onBanner(dict.chaiTurboBanner, dict.envBanter[this.currentEnv.id] || '');
      this.effects.triggerFlash('#FFE270', 0.25);
    }
  }

  update(dt) {
    this.globalTime += dt;
    const quality = this.settings.settings.quality;
    const particleScale = this.settings.getParticleScale();
    const reducedMotion = this.settings.settings.reducedMotion;

    if (this.state === 'paused' || this.state === 'gameover') {
      return;
    }

    // Gentle living diorama in menu mode
    if (this.state === 'menu') {
      const demoSpeed = 0.22;
      this.scrollDist += demoSpeed * dt;
      this.boostCameraBlend += (0 - this.boostCameraBlend) * Math.min(1, 5 * dt);
      this.player.update(dt, demoSpeed, reducedMotion, 0);
      this.updateProps(dt, demoSpeed);
      this.effects.update(dt, this.currentEnv.weather, this.w, this.h, 0.5, particleScale);
      return;
    }

    // Brief hitstop freeze-frame for punchy collision feedback
    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dt;
      return;
    }

    // Countdown before moving
    if (this.state === 'countdown') {
      this.countdownTimer -= dt;
      const digit = Math.ceil(this.countdownTimer / 0.72);
      if (digit !== this.lastCountdownDigit && digit >= 1 && digit <= 3) {
        this.lastCountdownDigit = digit;
        this.audio.playClick();
      }
      this.player.update(dt, 0.14, reducedMotion);
      this.effects.update(dt, this.currentEnv.weather, this.w, this.h, 0.3, particleScale);
      if (this.countdownTimer <= 0) {
        this.state = 'playing';
        this.audio.playBell();
      }
      this.emitHUD(false);
      return;
    }

    // ===== ACTIVE GAMEPLAY =====
    this.audio.tickAmbience(dt);

    // Difficulty progression (0 -> 1 over ~1800m, gentler in Tour)
    this.difficulty = this.mode === 'tour'
      ? Math.min(0.45, this.distance / 1400)
      : Math.min(1.0, this.distance / 1700);

    // Effective road speed (with Boost "টান!" & Slow/Ease control!)
    let targetSpeed = this.mode === 'tour'
      ? 0.34 + this.difficulty * 0.14
      : 0.42 + this.difficulty * 0.34;
    if (this.player.boostHeld) targetSpeed *= 1.38;
    else if (this.player.brakeHeld) targetSpeed *= 0.62;
    if (this.collectibles.isActive('speed')) targetSpeed *= 1.42;
    if (this.collectibles.isActive('slow')) targetSpeed *= 0.66;
    if (this.player.puddleSlowTimer > 0) targetSpeed *= 0.8;

    this.worldSpeed += (targetSpeed - this.worldSpeed) * Math.min(1, 5.5 * dt);
    this.scrollDist += this.worldSpeed * dt;

    // Smooth camera FOV blend for Boost (zero abrupt horizon jump!)
    const targetBoostBlend = (this.player.boostHeld || this.collectibles.isActive('speed')) ? 1 : 0;
    this.boostCameraBlend += (targetBoostBlend - this.boostCameraBlend) * Math.min(1, 5.0 * dt);

    // Smooth winding Dhaka boulevard bends!
    this.curvePhaseTimer -= dt;
    if (this.curvePhaseTimer <= 0) {
      this.curvePhaseTimer = 4.5 + Math.random() * 4.5;
      const bends = [0, -0.55, 0.55, -0.82, 0.82, 0];
      this.targetRoadCurve = bends[Math.floor(Math.random() * bends.length)];
    }
    this.roadCurve += (this.targetRoadCurve - this.roadCurve) * Math.min(1, 0.85 * dt);

    // Score & Distance (with Baper-Rasta-inspired Wrong-Side 2x multiplier!)
    const metersDelta = this.worldSpeed * dt * 44;
    this.distance += metersDelta;
    this.runChallengeDistAcc += metersDelta;
    if (this.runChallengeDistAcc >= 10) {
      const whole = Math.floor(this.runChallengeDistAcc);
      this.runChallengeDistAcc -= whole;
      if (this.challenges) this.challenges.record('distance', whole);
    }
    if (this.currentEnv.id === 'dhaka') this.dhakaDistance += metersDelta;

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.comboCount = 0;
    }
    if (this.hornCooldown > 0) this.hornCooldown = Math.max(0, this.hornCooldown - dt);
    if (this.chaiTurboTimer > 0) this.chaiTurboTimer = Math.max(0, this.chaiTurboTimer - dt);

    const wrongSide = this.player.isWrongSide();
    const scoreMul = (this.collectibles.isActive('multiplier') ? 2 : 1) * (wrongSide ? 2 : 1);
    const speedBonus = (this.collectibles.isActive('speed') || this.player.boostHeld) ? 1.3 : 1;
    // Balanced arcade score pacing: normal runs ~1,500–4,500; great runs ~10,000!
    this.score += metersDelta * 0.55 * scoreMul * speedBonus;

    // Time Challenge countdown
    if (this.mode === 'time') {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0) {
        this.finishRun('timeup');
        return;
      }
    }

    // Environment rotation
    const segMeters = this.mode === 'tour' ? TOUR_SEGMENT_METERS : ENV_SEGMENT_METERS;
    const nextEnvIdx = Math.floor(this.distance / segMeters);

    if (this.mode === 'tour' && nextEnvIdx >= ENVIRONMENTS.length) {
      this.score += 1000;
      this.finishRun('tourcomplete');
      return;
    }

    const wrappedIdx = nextEnvIdx % ENVIRONMENTS.length;
    if (wrappedIdx !== this.envIndex) {
      this.envIndex = wrappedIdx;
      const env = this.currentEnv;
      this.visitedEnvs.add(env.id);
      this.audio.setEnvironment(env.id);
      this.envTransitionFade = 0.45;
      const dict = translations[this.settings.lang] || translations.bn;
      const envText = dict.envs[env.id] || { name: env.id, sub: '' };
      const banter = (dict.envBanter && dict.envBanter[env.id]) || envText.sub;
      this.onBanner(envText.name, banter);
    }

    if (this.envTransitionFade > 0) {
      this.envTransitionFade = Math.max(0, this.envTransitionFade - dt * 1.2);
    }

    // Update entities (pass gentle road curve pull for real driving feel!)
    this.player.update(dt, this.worldSpeed, reducedMotion, this.roadCurve);
    const camTarget = this.player.getNormalizedOffset();
    this.cameraOffset += (camTarget - this.cameraOffset) * Math.min(1, 5 * dt);

    this.updateProps(dt, this.worldSpeed);
    const prevPassed = this.traffic.passedCount;
    this.traffic.update(
      dt,
      this.worldSpeed,
      this.currentEnv,
      this.difficulty,
      this.mode,
      this.collectibles.isActive('slow')
    );
    if (this.traffic.passedCount > prevPassed) {
      const dPass = this.traffic.passedCount - prevPassed;
      this.score += dPass * 5 * scoreMul;
      if (this.challenges) this.challenges.record('passed', dPass);
    }

    const geo = this.getGeometry();
    const playerScreen = this.project(this.player.lanePos, this.playerZ, geo);

    // Subtle wheel dust on dry roads
    if (this.currentEnv.weather !== 'rain' && quality !== 'low') {
      this.effects.spawnDust(playerScreen.x, playerScreen.y, particleScale);
    }

    this.collectibles.update(
      dt,
      this.worldSpeed,
      this.traffic.getSafeLane(),
      this.player.lanePos,
      this.playerZ,
      this.mode,
      this.currentEnv.id,
      (coin) => {
        this.coins += coin.value;
        const pts = coin.score * scoreMul;
        this.score += pts;
        this.audio.playCoin(coin.kind === 'golden');
        this.addChaiEnergy(coin.kind === 'golden' ? 18 : 5);
        if (this.challenges) this.challenges.record('coins', coin.value);
        const cp = this.project(coin.laneFloat, coin.z, geo);
        this.effects.spawnCoinBurst(cp.x, cp.y - 16 * cp.scale, coin.kind === 'golden', particleScale);
        this.effects.spawnFloatingText(
          cp.x,
          cp.y - 38 * cp.scale,
          coin.kind === 'golden' ? `+${pts} ★` : `+৳${coin.value}`,
          coin.kind === 'golden' ? '#FFE97F' : '#F2C94C',
          coin.kind === 'golden' ? 21 : 17
        );
      },
      (pu) => {
        this.audio.playPowerup();
        this.score += 25 * scoreMul;
        if (this.challenges) this.challenges.record('powerups', 1);
        const dict = translations[this.settings.lang] || translations.bn;
        const label = (dict.pu[pu.kind] && dict.pu[pu.kind].name) || pu.kind;
        const pp = this.project(pu.lane, pu.z, geo);
        this.effects.spawnCoinBurst(pp.x, pp.y - 20 * pp.scale, true, particleScale);
        this.effects.spawnFloatingText(pp.x, pp.y - 44 * pp.scale, label, '#7CE6DC', 19);
        this.effects.triggerFlash('#7CE6DC', 0.16);
      },
      (sp) => {
        const dict = translations[this.settings.lang] || translations.bn;
        const pp = this.project(sp.lane, sp.z, geo);
        if (this.challenges) this.challenges.record('pickups', 1);
        if (sp.kind === 'tea') {
          this.score += 70 * scoreMul;
          this.addChaiEnergy(48);
          if (this.challenges) this.challenges.record('snacks', 1);
          this.audio.playTeaSip();
          this.effects.spawnCoinBurst(pp.x, pp.y - 22 * pp.scale, false, particleScale);
          this.effects.spawnFloatingText(pp.x, pp.y - 46 * pp.scale, dict.streetPickups.tea, '#FFE2A1', 18);
        } else if (sp.kind === 'jhalmuri') {
          this.score += 60 * scoreMul;
          this.coins += 1;
          this.addChaiEnergy(36);
          if (this.challenges) {
            this.challenges.record('snacks', 1);
            this.challenges.record('coins', 1);
          }
          this.audio.playClayTap();
          this.effects.spawnCoinBurst(pp.x, pp.y - 22 * pp.scale, false, particleScale);
          this.effects.spawnFloatingText(pp.x, pp.y - 46 * pp.scale, dict.streetPickups.jhalmuri, '#F2C94C', 18);
        } else if (sp.kind === 'boat') {
          this.score += 95 * scoreMul;
          this.audio.playSplash();
          this.effects.spawnSplash(pp.x, pp.y - 16 * pp.scale, particleScale);
          this.effects.spawnFloatingText(pp.x, pp.y - 46 * pp.scale, dict.streetPickups.boat, '#8BF2E8', 18);
        } else {
          this.score += 85 * scoreMul;
          this.coins += 2;
          if (this.challenges) this.challenges.record('coins', 2);
          this.audio.playEktara();
          this.effects.spawnCoinBurst(pp.x, pp.y - 22 * pp.scale, true, particleScale);
          const unlocked = this.crafts ? this.crafts.unlockRandomCraft(dict) : null;
          const label = unlocked ? `${dict.streetPickups.craftbox}` : `+180 ★`;
          this.effects.spawnFloatingText(pp.x, pp.y - 46 * pp.scale, label, '#FFE97F', 20);
        }
      }
    );

    // Thrilling near-miss dodge detection!
    const nearMiss = this.traffic.checkNearMiss(this.player.lanePos, this.playerZ);
    if (nearMiss) {
      this.comboCount = Math.min(8, this.comboCount + 1);
      this.comboTimer = 4.2;
      const bonus = 18 * this.comboCount * scoreMul;
      this.score += bonus;
      if (this.challenges) this.challenges.record('nearmiss', 1);
      const dict = translations[this.settings.lang] || translations.bn;
      const lines = dict.nearMissLines || [dict.nearMissTag];
      const line = lines[Math.floor(Math.random() * lines.length)];
      this.audio.playFriendChime();
      this.effects.spawnCoinBurst(playerScreen.x, playerScreen.y - 68, false, particleScale * 0.7);
      this.effects.spawnFloatingText(playerScreen.x, playerScreen.y - 122, `${line} +${bonus}`, '#FFE97F', 18);
    }

    // Kerbside Passenger Pickup -> Dhaka Stop Drop-off Fare Loop ("মামা, যাবেন?")
    if (!this.worldEvent) {
      this.worldEventTimer -= dt;
      if (this.worldEventTimer <= 0) {
        const dict = translations[this.settings.lang] || translations.bn;
        const stops = dict.dhakaStops || ['গুলিস্তান', 'শাহবাগ', 'মিরপুর ১০'];
        const lane = this.traffic.getSafeLane();
        if (!this.hasPassenger) {
          this.worldEvent = {
            kind: 'passenger',
            lane,
            z: 0.02,
            variant: Math.floor(Math.random() * 4),
            stopName: stops[this.passengerStopIdx % stops.length]
          };
        } else {
          this.worldEvent = {
            kind: 'stop',
            lane,
            z: 0.02,
            variant: 0,
            stopName: stops[this.passengerStopIdx % stops.length]
          };
        }
      }
    } else {
      const slowFactor = this.collectibles.isActive('slow') ? 0.65 : 1;
      this.worldEvent.z += this.worldSpeed * slowFactor * dt;
      if (Math.abs(this.worldEvent.z - this.playerZ) < 0.08 && Math.abs(this.worldEvent.lane - this.player.lanePos) < 0.56) {
        const dict = translations[this.settings.lang] || translations.bn;
        const evPos = this.project(this.worldEvent.lane, this.worldEvent.z, geo);
        if (this.worldEvent.kind === 'passenger') {
          this.hasPassenger = true;
          this.audio.playPassengerFare(false);
          this.effects.spawnCoinBurst(evPos.x, evPos.y - 30 * evPos.scale, false, particleScale);
          this.effects.spawnFloatingText(evPos.x, evPos.y - 68 * evPos.scale, dict.passengerBoarded, '#FFE259', 18);
          this.onBanner(dict.passengerBoarded, `${dict.stopageLabel}: ${this.worldEvent.stopName} • ${dict.varaLabel} +৳10`);
          this.worldEvent = null;
          this.worldEventTimer = 7.5;
        } else {
          this.hasPassenger = false;
          this.passengersDropped++;
          this.passengerStopIdx++;
          this.coins += 10;
          this.score += 120 * scoreMul;
          if (this.challenges) this.challenges.record('coins', 10);
          this.audio.playPassengerFare(true);
          this.effects.spawnCoinBurst(evPos.x, evPos.y - 34 * evPos.scale, true, particleScale);
          this.effects.triggerFlash('#7CE6DC', 0.2);
          this.effects.spawnFloatingText(evPos.x, evPos.y - 72 * evPos.scale, dict.passengerDroppedLine, '#FFE270', 21);
          this.onBanner(dict.successRideTitle, dict.successRideSub);
          this.worldEvent = null;
          this.worldEventTimer = 7.5;
        }
      } else if (this.worldEvent.z > 1.15) {
        this.worldEvent = null;
        this.worldEventTimer = 5.5;
      }
    }

    // Collision check
    const hit = this.traffic.checkCollision(this.player.lanePos, this.playerZ);
    if (hit) {
      this.handleCollision(hit, playerScreen, particleScale);
    }

    this.effects.update(dt, this.currentEnv.weather, this.w, this.h, this.worldSpeed, particleScale);
    this.emitHUD(false);
  }

  handleCollision(hit, playerScreen, particleScale) {
    // Puddles splash & gently slow with a funny Bangla shout!
    if (hit.hazard === 'puddle') {
      this.audio.playSplash();
      this.player.triggerPuddleSlow();
      this.effects.spawnSplash(playerScreen.x, playerScreen.y, particleScale);
      const dict = translations[this.settings.lang] || translations.bn;
      const lines = dict.puddleLines || ['ছপাৎ!'];
      this.effects.spawnFloatingText(playerScreen.x, playerScreen.y - 96, lines[Math.floor(Math.random() * lines.length)], '#8BF2E8', 17);
      return;
    }

    if (this.player.invulnTimer > 0) return;

    // Shield absorbs one hit!
    if (this.collectibles.consumeShield()) {
      this.audio.playCollision(true);
      this.player.triggerInvulnerability(1.5);
      this.effects.triggerShake(8, 0.24);
      this.effects.triggerFlash('#7CE6DC', 0.28);
      this.effects.spawnCollisionSparks(playerScreen.x, playerScreen.y - 35, particleScale);
      this.hitStopTimer = 0.05;
      return;
    }

    this.audio.playCollision(false);
    this.player.triggerHitRecoil();
    this.effects.triggerShake(13, 0.34);
    this.effects.triggerFlash('#E8684A', 0.34);
    this.effects.spawnCollisionSparks(playerScreen.x, playerScreen.y - 36, particleScale);
    this.hitStopTimer = 0.08;

    // Time Challenge penalizes timer instead of instant KO
    if (this.mode === 'time') {
      this.timeLeft = Math.max(0, this.timeLeft - 5);
      this.player.triggerInvulnerability(1.4);
      this.effects.spawnFloatingText(playerScreen.x, playerScreen.y - 90, '-5s', '#FF785A', 22);
      if (this.timeLeft <= 0) this.finishRun('timeup');
      return;
    }

    // Coin Collector / Tour / Endless lives check
    this.lives--;
    if (this.lives > 0) {
      this.player.triggerInvulnerability(1.9);
      return;
    }

    // Small bump forgiveness in Nostalgia Tour
    if (this.mode === 'tour' && hit.hazard === 'bump') {
      this.lives = 1;
      this.player.triggerInvulnerability(1.7);
      const dict = translations[this.settings.lang] || translations.bn;
      const lines = dict.bumpLines || ['আইয়ো!'];
      this.effects.spawnFloatingText(playerScreen.x, playerScreen.y - 94, lines[Math.floor(Math.random() * lines.length)], '#F2C94C', 19);
      return;
    }

    this.finishRun('crash');
  }

  finishRun(reason = 'crash') {
    this.state = 'gameover';
    // Immediately stop camera shake, flash & hitstop so results background NEVER glitches/flickers!
    this.effects.shakeTime = 0;
    this.effects.shakeIntensity = 0;
    this.effects.flashAlpha = 0;
    this.envTransitionFade = 0;
    this.hitStopTimer = 0;
    this.needsStaticRender = true;
    this.audio.setGameplayAudioActive(false);

    const finalScore = Math.floor(this.score);
    const finalDist = Math.floor(this.distance);
    const finalCoins = Math.floor(this.coins);
    const isNewRecord = finalScore > this.progress.bestScore;

    this.progress.totalGames += 1;
    this.progress.totalCoins += finalCoins;
    this.progress.walletCoins += finalCoins;
    this.progress.totalPassed += this.traffic.passedCount;
    if (finalScore > this.progress.bestScore) this.progress.bestScore = finalScore;
    if (finalDist > this.progress.bestDistance) this.progress.bestDistance = finalDist;
    if (finalCoins > this.progress.bestCoinsRun) this.progress.bestCoinsRun = finalCoins;
    if (finalScore > (this.progress.modeBests[this.mode] || 0)) {
      this.progress.modeBests[this.mode] = finalScore;
    }
    saveProgress(this.progress);

    const newlyUnlocked = this.achievements.evaluate({
      score: finalScore,
      distance: finalDist,
      coins: finalCoins,
      dhakaDistance: this.dhakaDistance,
      visitedEnvs: this.visitedEnvs
    });

    if (this.leaderboard) {
      this.leaderboard.recordRun({
        score: finalScore,
        distance: finalDist,
        coins: finalCoins,
        passengers: this.passengersDropped,
        mode: this.mode
      });
    }

    this.onGameOver({
      score: finalScore,
      distance: finalDist,
      coins: finalCoins,
      passengers: this.passengersDropped,
      bestScore: this.progress.bestScore,
      isNewRecord,
      reason,
      mode: this.mode,
      newlyUnlocked
    });
  }

  updateProps(dt, speed) {
    const env = this.currentEnv;
    for (let i = 0; i < this.props.length; i++) {
      const p = this.props[i];
      p.z += speed * dt * 1.05;
      if (p.z > 1.18) {
        p.z -= 1.18;
        p.propType = env.props[Math.floor(Math.random() * env.props.length)];
        p.variant = Math.floor(Math.random() * 12);
      }
    }
  }

  emitHUD(force) {
    const s = Math.floor(this.score);
    const d = Math.floor(this.distance);
    const c = Math.floor(this.coins);
    const cd = this.state === 'countdown' ? Math.max(0, Math.ceil(this.countdownTimer / 0.72)) : 0;
    const t = Math.ceil(this.timeLeft);
    const puKey = Object.entries(this.collectibles.activePowerups)
      .filter(([, v]) => v > 0)
      .map(([k, v]) => `${k}:${Math.ceil(v)}`)
      .join(',');

    const key = `${s}|${d}|${c}|${this.envIndex}|${this.lives}|${t}|${cd}|${this.comboCount}|${Math.round(this.chaiEnergy)}|${this.hasPassenger ? 1 : 0}|${this.player.isWrongSide() ? 1 : 0}|${puKey}|${this.state}`;
    if (!force && key === this.lastHUDKey) return;
    this.lastHUDKey = key;

    const dict = translations[this.settings.lang] || translations.bn;
    const stops = dict.dhakaStops || ['গুলিস্তান'];

    this.onHUDChange({
      score: s,
      distance: d,
      coins: c,
      combo: this.comboCount,
      wrongSide: this.player.isWrongSide() && this.state === 'playing',
      chaiEnergy: this.chaiTurboTimer > 0 ? 100 : Math.round(this.chaiEnergy),
      hasPassenger: this.hasPassenger,
      passengersDropped: this.passengersDropped,
      passengerStop: stops[this.passengerStopIdx % stops.length],
      envId: this.currentEnv.id,
      envIndex: this.envIndex,
      lives: this.lives,
      timeLeft: t,
      mode: this.mode,
      state: this.state,
      countdown: cd,
      powerups: { ...this.collectibles.activePowerups },
      durations: POWERUP_DURATIONS,
      getPowerupSVG
    });
  }

  /* ================= RENDER PIPELINE ================= */

  render() {
    const ctx = this.ctx;
    const geo = this.getGeometry();
    const env = this.currentEnv;
    const quality = this.settings.settings.quality;
    const reducedMotion = this.settings.settings.reducedMotion;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Subtle camera shake on collision (strictly disabled on paused/gameover screens!)
    const isFrozen = this.state === 'gameover' || this.state === 'paused';
    const shake = isFrozen ? { x: 0, y: 0 } : this.effects.getShakeOffset(reducedMotion);
    if (shake.x !== 0 || shake.y !== 0) {
      ctx.translate(shake.x, shake.y);
    }

    // 1. Sky, Sun, Clouds, Birds & Parallax Skyline
    drawSkyAndHorizon(ctx, env, geo.w, geo.horizonY, this.globalTime, this.cameraOffset, quality);

    // 2. Ground plains & textured scrolling bands
    this.drawGroundAndRoad(ctx, env, geo);

    // 3. Collect & depth-sort all world drawables by z (painter's algorithm)
    const drawList = [];

    for (let i = 0; i < this.props.length; i++) {
      const p = this.props[i];
      if (p.z > 0.02 && p.z < 1.15) {
        drawList.push({ z: p.z, kind: 'prop', ref: p });
      }
    }

    for (let i = 0; i < this.traffic.items.length; i++) {
      const item = this.traffic.items[i];
      if (item.z > 0.01 && item.z < 1.18) {
        drawList.push({ z: item.z, kind: 'obstacle', ref: item });
      }
    }

    for (let i = 0; i < this.collectibles.coins.length; i++) {
      const c = this.collectibles.coins[i];
      if (c.z > 0.01 && c.z < 1.12) {
        drawList.push({ z: c.z, kind: 'coin', ref: c });
      }
    }

    for (let i = 0; i < this.collectibles.powerups.length; i++) {
      const pu = this.collectibles.powerups[i];
      if (pu.z > 0.01 && pu.z < 1.12) {
        drawList.push({ z: pu.z, kind: 'powerup', ref: pu });
      }
    }

    for (let i = 0; i < this.collectibles.streetPickups.length; i++) {
      const sp = this.collectibles.streetPickups[i];
      if (sp.z > 0.01 && sp.z < 1.12) {
        drawList.push({ z: sp.z, kind: 'streetpickup', ref: sp });
      }
    }

    if (this.worldEvent && this.worldEvent.z > 0.01 && this.worldEvent.z < 1.12) {
      drawList.push({ z: this.worldEvent.z, kind: 'worldevent', ref: this.worldEvent });
    }

    drawList.push({ z: this.playerZ, kind: 'player', ref: null });
    drawList.sort((a, b) => a.z - b.z);

    // 4. Draw depth-sorted entities
    for (let i = 0; i < drawList.length; i++) {
      const entry = drawList[i];
      if (entry.kind === 'prop') {
        const p = entry.ref;
        const proj = this.project(p.side < 0 ? -1 : 1, p.z, geo);
        const edgeOffset = proj.roadW * (p.side < 0 ? -0.575 : 0.575);
        ctx.save();
        ctx.translate(geo.centerX + proj.curveShift + edgeOffset, proj.y);
        ctx.scale(proj.scale * 1.12, proj.scale * 1.12);
        drawRoadsideProp(ctx, p.propType, p.side, p.variant, this.globalTime);
        ctx.restore();
      } else if (entry.kind === 'obstacle') {
        const item = entry.ref;
        const proj = this.project(item.lane, item.z, geo);
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.scale(proj.scale, proj.scale);
        drawObstacle(ctx, item, this.globalTime);
        ctx.restore();
      } else if (entry.kind === 'coin') {
        const c = entry.ref;
        const proj = this.project(c.laneFloat, c.z, geo);
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.scale(proj.scale, proj.scale);
        drawCoin(ctx, c, this.globalTime);
        ctx.restore();
      } else if (entry.kind === 'powerup') {
        const pu = entry.ref;
        const proj = this.project(pu.lane, pu.z, geo);
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.scale(proj.scale, proj.scale);
        drawPowerup(ctx, pu, this.globalTime);
        ctx.restore();
      } else if (entry.kind === 'streetpickup') {
        const sp = entry.ref;
        const proj = this.project(sp.lane, sp.z, geo);
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.scale(proj.scale, proj.scale);
        drawStreetCraftPickup(ctx, sp, this.globalTime);
        ctx.restore();
      } else if (entry.kind === 'worldevent') {
        const ev = entry.ref;
        const proj = this.project(ev.lane, ev.z, geo);
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.scale(proj.scale, proj.scale);
        if (ev.kind === 'passenger') drawPassengerPickup(ctx, this.globalTime, ev.variant);
        else drawDropoffStop(ctx, this.globalTime, ev.stopName);
        ctx.restore();
      } else if (entry.kind === 'player') {
        const proj = this.project(this.player.lanePos, this.playerZ, geo);
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.scale(proj.scale * 1.06, proj.scale * 1.06);
        drawPlayerRickshaw(ctx, this.playerSkin, {
          wheelAngle: this.player.wheelAngle,
          tilt: this.player.tilt,
          bounce: this.player.bounce,
          pedalPhase: this.player.pedalPhase,
          hasShield: this.collectibles.isActive('shield'),
          speedBoost: this.collectibles.isActive('speed'),
          time: this.globalTime,
          blink: this.player.invulnTimer > 0,
          headlight: env.id === 'rainy' || env.id === 'highway',
          charmId: this.progress.equippedCharm || 'none'
        });
        ctx.restore();
      }
    }

    // 4.5 Glowing golden "টাকা চেইনিং" (Taka Chaining) arcs connecting pulled coins to rickshaw!
    if (this.collectibles.isActive('magnet') && this.state === 'playing') {
      const pPt = this.project(this.player.lanePos, this.playerZ, geo);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 92, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = -this.globalTime * 48;
      for (let i = 0; i < this.collectibles.coins.length; i++) {
        const c = this.collectibles.coins[i];
        if (c.z > 0.35 && c.z < 0.98) {
          const cPt = this.project(c.laneFloat, c.z, geo);
          ctx.beginPath();
          ctx.moveTo(pPt.x, pPt.y - 44 * pPt.scale);
          ctx.quadraticCurveTo(
            (pPt.x + cPt.x) * 0.5,
            Math.min(pPt.y, cPt.y) - 64 * cPt.scale,
            cPt.x,
            cPt.y - 18 * cPt.scale
          );
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 5. Weather, Particles, Speed Lines & Floating Score Labels
    this.effects.renderWorld(
      ctx,
      geo.w,
      geo.h,
      env.weather,
      this.collectibles.isActive('speed') || this.player.boostHeld,
      reducedMotion,
      this.settings.getParticleScale()
    );

    // 6. Soft warm nostalgia vignette
    if (quality !== 'low') {
      const vig = ctx.createRadialGradient(
        geo.w * 0.5, geo.h * 0.48, Math.min(geo.w, geo.h) * 0.3,
        geo.w * 0.5, geo.h * 0.5, Math.max(geo.w, geo.h) * 0.78
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(22, 20, 14, 0.32)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, geo.w, geo.h);
    }

    // 7. Gentle transition veil between environments
    if (this.envTransitionFade > 0.01) {
      ctx.fillStyle = `rgba(244, 231, 206, ${this.envTransitionFade})`;
      ctx.fillRect(0, 0, geo.w, geo.h);
    }

    ctx.restore();
  }

  drawGroundAndRoad(ctx, env, geo) {
    const { w, h, horizonY, roadBottomY, roadTopW, roadBottomW, centerX } = geo;
    const bands = 20;
    // Monotonic world-locked scroll coordinate: ZERO strobing, ZERO wrap snapping!
    const segPos = this.scrollDist * 2.4;
    const baseSeg = Math.floor(segPos);
    const phase = segPos - baseSeg; // strictly in [0, 1)

    const cxAt = (z) => centerX + this.curveOffsetAt(z, w);

    // 1. Solid background ground field (fills everything seamlessly)
    ctx.fillStyle = env.groundFar;
    ctx.fillRect(0, horizonY - 1, w, h - horizonY + 2);

    // 2. Smooth continuous shoulder & asphalt under-layers so zero seams ever flash!
    const drawCurveStrip = (leftMul, rightMul, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const z = s / steps;
        const p = Math.pow(z, ROAD_CURVE_EXP);
        const y = horizonY + (roadBottomY - horizonY) * p;
        const rw = roadTopW + (roadBottomW - roadTopW) * p;
        const x = cxAt(z) + rw * leftMul;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let s = steps; s >= 0; s--) {
        const z = s / steps;
        const p = Math.pow(z, ROAD_CURVE_EXP);
        const y = horizonY + (roadBottomY - horizonY) * p;
        const rw = roadTopW + (roadBottomW - roadTopW) * p;
        ctx.lineTo(cxAt(z) + rw * rightMul, y);
      }
      ctx.closePath();
      ctx.fill();
    };

    const roadShade = env.id === 'rainy' ? '#3B464E' : env.id === 'village' ? '#806C54' : '#4E4742';
    const roadCrown = env.id === 'rainy' ? '#495660' : env.id === 'village' ? '#927D63' : '#5D554E';

    // Seamless ground shoulder, main asphalt, subtle sunlit center camber & oncoming tint
    drawCurveStrip(-0.65, 0.65, env.shoulder);
    drawCurveStrip(-0.5, 0.5, roadShade);
    drawCurveStrip(-0.34, 0.34, roadCrown);
    drawCurveStrip(-0.5, -0.167, 'rgba(184, 64, 47, 0.085)');

    // 3. World-locked scrolling segments (start at i = -1 to seal horizon gap completely!)
    for (let i = -1; i <= bands; i++) {
      const z0 = Math.max(0, (i + phase) / bands);
      const z1 = Math.min(1.06, (i + 1 + phase) / bands);
      if (z1 <= z0) continue;

      // Exact monotonic segment ID moving smoothly toward player (increasing z)
      const segIdx = baseSeg - i;
      const odd = (Math.abs(segIdx) % 2 === 0);
      const zebra = (((segIdx % 16) + 16) % 16 === 4);

      const p0 = Math.pow(z0, ROAD_CURVE_EXP);
      const p1 = Math.pow(z1, ROAD_CURVE_EXP);
      const y0 = horizonY + (roadBottomY - horizonY) * p0;
      const y1 = horizonY + (roadBottomY - horizonY) * p1;
      const y1Pad = y1 + 1.5; // Overlap prevents hairline cracks on high-DPR mobile GPUs!
      const rw0 = roadTopW + (roadBottomW - roadTopW) * p0;
      const rw1 = roadTopW + (roadBottomW - roadTopW) * p1;
      const c0 = cxAt(z0);
      const c1 = cxAt(z1);

      // Alternating ground stripes (paddy rows / dusty Old Dhaka flats)
      if (odd) {
        ctx.fillStyle = env.groundNear;
        ctx.fillRect(0, y0, w, y1Pad - y0);
        // Re-cover shoulder & road for this row cleanly with a tiny depth shade
        ctx.fillStyle = env.shoulder;
        ctx.beginPath();
        ctx.moveTo(c0 - rw0 * 0.65, y0);
        ctx.lineTo(c0 + rw0 * 0.65, y0);
        ctx.lineTo(c1 + rw1 * 0.65, y1Pad);
        ctx.lineTo(c1 - rw1 * 0.65, y1Pad);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = env.id === 'rainy' ? '#364149' : env.id === 'village' ? '#78654F' : '#47403B';
        ctx.beginPath();
        ctx.moveTo(c0 - rw0 * 0.5, y0);
        ctx.lineTo(c0 + rw0 * 0.5, y0);
        ctx.lineTo(c1 + rw1 * 0.5, y1Pad);
        ctx.lineTo(c1 - rw1 * 0.5, y1Pad);
        ctx.closePath();
        ctx.fill();

        // Sunlit center crown slice
        ctx.fillStyle = env.id === 'rainy' ? '#445059' : env.id === 'village' ? '#8A765D' : '#554E48';
        ctx.beginPath();
        ctx.moveTo(c0 - rw0 * 0.34, y0);
        ctx.lineTo(c0 + rw0 * 0.34, y0);
        ctx.lineTo(c1 + rw1 * 0.34, y1Pad);
        ctx.lineTo(c1 - rw1 * 0.34, y1Pad);
        ctx.closePath();
        ctx.fill();

        // Subtle oncoming-side tint preserved on odd rows
        ctx.fillStyle = 'rgba(184, 64, 47, 0.085)';
        ctx.beginPath();
        ctx.moveTo(c0 - rw0 * 0.5, y0);
        ctx.lineTo(c0 - rw0 * 0.167, y0);
        ctx.lineTo(c1 - rw1 * 0.167, y1Pad);
        ctx.lineTo(c1 - rw1 * 0.5, y1Pad);
        ctx.closePath();
        ctx.fill();
      }

      // World-locked painted Dhaka Zebra Crossing (moves cleanly toward player!)
      if (zebra) {
        ctx.fillStyle = 'rgba(244, 231, 206, 0.62)';
        for (let s = -4; s <= 4; s++) {
          const sf = s / 10;
          ctx.beginPath();
          ctx.moveTo(c0 + rw0 * (sf - 0.032), y0);
          ctx.lineTo(c0 + rw0 * (sf + 0.032), y0);
          ctx.lineTo(c1 + rw1 * (sf + 0.032), y1Pad);
          ctx.lineTo(c1 + rw1 * (sf - 0.032), y1Pad);
          ctx.closePath();
          ctx.fill();
        }
      }

      // 3D beveled vintage painted curb stones
      const curbOuter0 = rw0 * 0.542;
      const curbOuter1 = rw1 * 0.542;
      ctx.fillStyle = odd ? env.curbA : env.curbB;
      ctx.beginPath();
      ctx.moveTo(c0 - curbOuter0, y0);
      ctx.lineTo(c0 - rw0 * 0.5, y0);
      ctx.lineTo(c1 - rw1 * 0.5, y1Pad);
      ctx.lineTo(c1 - curbOuter1, y1Pad);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(c0 + rw0 * 0.5, y0);
      ctx.lineTo(c0 + curbOuter0, y0);
      ctx.lineTo(c1 + curbOuter1, y1Pad);
      ctx.lineTo(c1 + rw1 * 0.5, y1Pad);
      ctx.closePath();
      ctx.fill();

      // Continuous dashed white lane divider on right side (+1/6)
      if (odd) {
        const dash0 = Math.max(1.2, rw0 * 0.008);
        const dash1 = Math.max(2.0, rw1 * 0.008);
        ctx.fillStyle = env.laneMark;
        ctx.beginPath();
        ctx.moveTo(c0 + rw0 * (1 / 6) - dash0, y0);
        ctx.lineTo(c0 + rw0 * (1 / 6) + dash0, y0);
        ctx.lineTo(c1 + rw1 * (1 / 6) + dash1, y1Pad);
        ctx.lineTo(c1 + rw1 * (1 / 6) - dash1, y1Pad);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 4. Seamless continuous double-yellow Dhaka center median line (drawn ONCE along curve — zero breaks!)
    const drawLineRibbon = (offsetMul, halfWidthFrac, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const z = s / steps;
        const p = Math.pow(z, ROAD_CURVE_EXP);
        const y = horizonY + (roadBottomY - horizonY) * p;
        const rw = roadTopW + (roadBottomW - roadTopW) * p;
        const hw = Math.max(1.0, rw * halfWidthFrac);
        const x = cxAt(z) + rw * offsetMul - hw;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let s = steps; s >= 0; s--) {
        const z = s / steps;
        const p = Math.pow(z, ROAD_CURVE_EXP);
        const y = horizonY + (roadBottomY - horizonY) * p;
        const rw = roadTopW + (roadBottomW - roadTopW) * p;
        const hw = Math.max(1.0, rw * halfWidthFrac);
        ctx.lineTo(cxAt(z) + rw * offsetMul + hw, y);
      }
      ctx.closePath();
      ctx.fill();
    };

    // Double yellow median + faint shoulder lines + subtle inner gutter shadows
    drawLineRibbon(-1 / 6 - 0.0085, 0.0042, '#E8B838');
    drawLineRibbon(-1 / 6 + 0.0085, 0.0042, '#E8B838');
    drawLineRibbon(-0.478, 0.0038, env.id === 'rainy' ? 'rgba(214,232,240,0.52)' : 'rgba(242,212,138,0.5)');
    drawLineRibbon(0.478, 0.0038, env.id === 'rainy' ? 'rgba(214,232,240,0.52)' : 'rgba(242,212,138,0.5)');
    drawLineRibbon(-0.493, 0.007, 'rgba(14,16,14,0.26)');
    drawLineRibbon(0.493, 0.007, 'rgba(14,16,14,0.26)');

    // 5. Rainy BD glossy wet reflection shimmer
    if (env.id === 'rainy') {
      const sheen = ctx.createLinearGradient(0, horizonY, 0, h);
      sheen.addColorStop(0, 'rgba(180, 216, 234, 0.22)');
      sheen.addColorStop(0.5, 'rgba(165, 206, 224, 0.12)');
      sheen.addColorStop(1, 'rgba(140, 180, 200, 0.05)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, horizonY, w, h - horizonY);
    }

    // 6. Warm overhead Dhaka tangled electric wires framing upper street sky!
    if ((env.id === 'dhaka' || env.id === 'bazaar') && this.settings.settings.quality !== 'low') {
      const wy = horizonY - h * 0.11;
      ctx.strokeStyle = 'rgba(32, 26, 22, 0.24)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.moveTo(0, wy + i * 14);
        ctx.quadraticCurveTo(w * 0.5 + this.roadCurve * 35, wy + 22 + i * 18, w, wy + 4 + i * 12);
        ctx.stroke();
      }
    }

    // 7. Warm atmospheric horizon haze veil (melts distant curving road smoothly into sky)
    const hazeH = Math.max(28, (h - horizonY) * 0.11);
    const haze = ctx.createLinearGradient(0, horizonY - 2, 0, horizonY + hazeH);
    haze.addColorStop(0, env.skyBottom);
    haze.addColorStop(0.28, env.id === 'rainy' ? 'rgba(152, 174, 185, 0.52)' : 'rgba(235, 206, 162, 0.54)');
    haze.addColorStop(1, 'rgba(235, 206, 162, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, horizonY - 2, w, hazeH + 2);
  }

  /** Generate downloadable vintage 1994 newspaper front-page PNG (`দৈনিক রিকশা বার্তা`) */
  renderShareCard(runData) {
    const card = document.getElementById('share-card-canvas');
    if (!card) return null;
    const c = card.getContext('2d');
    const w = card.width;
    const h = card.height;
    const skin = this.playerSkin;
    const lang = this.settings.lang;
    const dict = translations[lang] || translations.bn;

    // Aged newsprint background
    const bg = c.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#F5E7C6');
    bg.addColorStop(1, '#E6D2A4');
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    // Classic double border & masthead rules
    c.strokeStyle = '#2A241E';
    c.lineWidth = 6;
    c.strokeRect(20, 20, w - 40, h - 40);
    c.lineWidth = 2;
    c.strokeRect(30, 30, w - 60, h - 60);

    c.fillStyle = '#1F1A16';
    c.font = '700 46px "Tiro Bangla", "Baloo Da 2", serif';
    c.textAlign = 'center';
    c.fillText(dict.paperMasthead, w / 2, 88);

    c.fillStyle = '#5C4B38';
    c.font = '700 18px "Hind Siliguri", sans-serif';
    c.fillText(dict.paperEdition, w / 2, 118);

    c.fillStyle = '#2A241E';
    c.fillRect(46, 130, w - 92, 4);

    // Bold satirical headline
    const headline = runData.headline || dict.paperHeadlinesNormal[0];
    c.fillStyle = '#8A2418';
    c.font = '700 28px "Tiro Bangla", "Baloo Da 2", serif';
    c.fillText(headline, w / 2, 174);

    // 4 newspaper stat columns
    const drawStat = (x, label, val) => {
      c.fillStyle = 'rgba(255, 250, 236, 0.8)';
      c.strokeStyle = '#2A241E';
      c.lineWidth = 2.5;
      c.fillRect(x - 95, 202, 190, 96);
      c.strokeRect(x - 95, 202, 190, 96);

      c.fillStyle = '#5C4B38';
      c.font = '700 17px "Hind Siliguri", sans-serif';
      c.fillText(label, x, 232);

      c.fillStyle = '#1E4D3B';
      c.font = '800 34px "Baloo Da 2", sans-serif';
      c.fillText(val, x, 276);
    };

    drawStat(w * 0.16, dict.finalScore, String(runData.score));
    drawStat(w * 0.39, dict.distance, `${runData.distance}m`);
    drawStat(w * 0.62, dict.coinsCollected, `৳${runData.coins}`);
    drawStat(w * 0.84, dict.passengersDropped, String(runData.passengers || 0));

    // Mini rickshaw flourish
    c.save();
    c.translate(w / 2, 412);
    c.scale(1.05, 1.05);
    drawPlayerRickshaw(c, skin, {
      wheelAngle: 0.4,
      time: 0.4,
      charmId: this.progress.equippedCharm || 'none'
    });
    c.restore();

    // Footer imprint (shows Driver Name + Home District!)
    const prof = this.progress.playerProfile || { name: '', district: 'dhaka' };
    const distName = getDistrictName(prof.district || 'dhaka', lang);
    const driverLabel = prof.name ? `${prof.name} (${distName})` : distName;
    c.fillStyle = '#5C4B38';
    c.font = '700 18px "Hind Siliguri", sans-serif';
    c.fillText(`${driverLabel}  •  ${dict.paperFooter}`, w / 2, 474);

    return card.toDataURL('image/png');
  }
}
