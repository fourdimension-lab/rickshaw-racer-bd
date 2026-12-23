/**
 * Bootstrap & UI controller for Rickshaw Racer BD — 90s Street Rush.
 * Wires all menus, modals, HUD, garage, achievements, settings, sharing, and lifecycle.
 */
import { loadProgress, saveProgress, resetProgress } from './storage.js';
import { SettingsManager } from './settings.js';
import { AudioManager } from './audio.js';
import { AchievementManager } from './achievements.js';
import { GarageManager } from './garage.js';
import { CraftsManager } from './crafts.js';
import { ChallengesManager } from './challenges.js';
import { LeaderboardManager, getDistrictName } from './leaderboard.js';
import { GameEngine } from './game-engine.js';
import { ControlsManager } from './controls.js';
import { translations, getText } from './translations.js';
import { getSkinById, drawRickshawSidePreview, getModeSVG, getPowerupSVG } from './sprites.js';

const MODES = ['endless', 'time', 'collector', 'tour'];
const POWERUP_KEYS = ['speed', 'magnet', 'shield', 'slow', 'multiplier'];

// Core singletons
let progress = loadProgress();
const audio = new AudioManager();
const toastContainer = document.getElementById('toast-container');

function showToast(title, message) {
  if (!toastContainer) return;
  const el = document.createElement('div');
  el.className = 'toast-item';
  el.innerHTML = `
    <div class="toast-badge" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20">
        <path d="M12 2l2.9 6.1L21.5 9l-4.8 4.6 1.2 6.6L12 17l-5.9 3.2 1.2-6.6L2.5 9l6.6-.9z" fill="currentColor"/>
      </svg>
    </div>
    <div class="toast-text">
      <strong>${title}</strong>
      <span>${message}</span>
    </div>
  `;
  toastContainer.appendChild(el);
  window.setTimeout(() => {
    el.classList.add('toast-hide');
    window.setTimeout(() => el.remove(), 300);
  }, 3200);
}

const settings = new SettingsManager(progress, audio, () => refreshAllUIText());
const achievements = new AchievementManager(progress, settings, showToast);
const garage = new GarageManager(
  progress,
  settings,
  audio,
  () => {
    refreshMenuStats();
    refreshSidePanels();
  },
  showToast
);

const crafts = new CraftsManager(
  progress,
  settings,
  audio,
  () => {
    refreshMenuStats();
    refreshSidePanels();
  },
  showToast
);

const challenges = new ChallengesManager(
  progress,
  settings,
  audio,
  () => {
    refreshMenuStats();
    refreshSidePanels();
  },
  showToast
);

const leaderboard = new LeaderboardManager(progress, settings);

// DOM Refs
const canvas = document.getElementById('game-canvas');
const menuScreen = document.getElementById('menu-screen');
const hudLayer = document.getElementById('hud-layer');
const pauseModal = document.getElementById('pause-modal');
const gameoverModal = document.getElementById('gameover-modal');
const modesModal = document.getElementById('modes-modal');
const garageModal = document.getElementById('garage-modal');
const craftsModal = document.getElementById('crafts-modal');
const challengesModal = document.getElementById('challenges-modal');
const leaderboardModal = document.getElementById('leaderboard-modal');
const achievementsModal = document.getElementById('achievements-modal');
const howtoModal = document.getElementById('howto-modal');
const settingsModal = document.getElementById('settings-modal');
const confirmResetModal = document.getElementById('confirm-reset-modal');

const menuPreviewCanvas = document.getElementById('menu-rickshaw-preview');
const menuPreviewCtx = menuPreviewCanvas ? menuPreviewCanvas.getContext('2d') : null;
const sideSkinCanvas = document.getElementById('side-skin-preview');
const sideSkinCtx = sideSkinCanvas ? sideSkinCanvas.getContext('2d') : null;

let bannerTimer = null;
let lastRunData = null;
let previewTime = 0;

function showBanner(title, sub) {
  const el = document.getElementById('hud-banner');
  const t = document.getElementById('hud-banner-title');
  const s = document.getElementById('hud-banner-sub');
  if (!el || !t || !s) return;
  t.textContent = title;
  s.textContent = sub;
  el.classList.remove('hidden');
  if (bannerTimer) window.clearTimeout(bannerTimer);
  bannerTimer = window.setTimeout(() => el.classList.add('hidden'), 2400);
}

const engine = new GameEngine({
  canvas,
  progress,
  settings,
  audio,
  achievements,
  crafts,
  challenges,
  leaderboard,
  onHUDChange: (hud) => updateHUD(hud),
  onGameOver: (data) => handleGameOver(data),
  onBanner: showBanner
});

// Connect unified keyboard + touch + swipe controls
new ControlsManager(canvas, settings, {
  isPlaying: () => engine.state === 'playing',
  isPlayingOrPaused: () => engine.state === 'playing' || engine.state === 'paused' || engine.state === 'countdown',
  onFirstInteract: () => audio.unlock(),
  getLanePos: () => engine.player.lanePos,
  onSteer: (val) => engine.player.setSteerInput(val),
  onDrag: (pos) => engine.player.setDragTarget(pos),
  onBoost: (active) => engine.player.setBoost(active),
  onBrake: (active) => engine.player.setBrake(active),
  onLeft: () => engine.steerLeft(),
  onRight: () => engine.steerRight(),
  onBell: () => engine.ringBell(),
  onHorn: () => engine.soundHorn(),
  onSpace: () => togglePause(),
  onEscape: () => {
    if (closeTopModal()) return;
    if (engine.state === 'playing' || engine.state === 'countdown' || engine.state === 'paused') {
      togglePause();
    }
  }
});

// Animate menu & garage rickshaw previews cleanly inside engine frame tick
engine.onFrameCallback = (dt) => {
  previewTime += dt;
  const skin = getSkinById(progress.selectedSkin);
  if (menuPreviewCtx && menuScreen.classList.contains('active')) {
    drawRickshawSidePreview(menuPreviewCtx, skin, menuPreviewCanvas.width, menuPreviewCanvas.height, previewTime);
  }
  if (sideSkinCtx && window.innerWidth >= 1200 && engine.state !== 'gameover' && engine.state !== 'paused') {
    drawRickshawSidePreview(sideSkinCtx, skin, sideSkinCanvas.width, sideSkinCanvas.height, previewTime);
  }
  if (!garageModal.classList.contains('hidden')) {
    garage.tickPreviews(dt);
  }
  if (craftsModal && !craftsModal.classList.contains('hidden')) {
    crafts.tickPreviews(dt);
  }
};

/* ================= MODAL & SCREEN HELPERS ================= */

function allModals() {
  return [
    pauseModal, gameoverModal, modesModal, garageModal, craftsModal,
    challengesModal, leaderboardModal, achievementsModal, howtoModal, settingsModal, confirmResetModal
  ];
}

function closeTopModal() {
  // Check secondary modals first
  const order = [
    confirmResetModal, settingsModal, howtoModal, achievementsModal,
    leaderboardModal, challengesModal, craftsModal, garageModal, modesModal
  ];
  for (const m of order) {
    if (m && !m.classList.contains('hidden')) {
      m.classList.add('hidden');
      audio.playClick();
      return true;
    }
  }
  return false;
}

function openModal(modal) {
  audio.unlock();
  audio.playClick();
  modal.classList.remove('hidden');
}

function closeModal(modal) {
  audio.playClick();
  modal.classList.add('hidden');
}

function showGameScreen() {
  menuScreen.classList.remove('active');
  hudLayer.classList.remove('hidden');
  pauseModal.classList.add('hidden');
  gameoverModal.classList.add('hidden');
  checkRotateHint();
}

function showMenuScreen() {
  for (const m of allModals()) m.classList.add('hidden');
  hudLayer.classList.add('hidden');
  menuScreen.classList.add('active');
  engine.returnToMenu();
  refreshMenuStats();
  refreshSidePanels();
}

function togglePause() {
  if (engine.state === 'playing' || engine.state === 'countdown') {
    engine.pause();
    const dict = translations[settings.lang] || translations.bn;
    document.getElementById('pause-mode-sub').textContent = dict.modesData[engine.mode].name;
    syncPauseToggles();
    pauseModal.classList.remove('hidden');
  } else if (engine.state === 'paused') {
    pauseModal.classList.add('hidden');
    engine.resume();
  }
}

function syncPauseToggles() {
  const dict = translations[settings.lang] || translations.bn;
  document.getElementById('pause-sfx-state').textContent = settings.settings.sfx ? dict.on : dict.off;
  document.getElementById('pause-music-state').textContent = settings.settings.music ? dict.on : dict.off;
}

/* ================= HUD & GAME OVER ================= */

function updateHUD(hud) {
  const dict = translations[settings.lang] || translations.bn;
  document.getElementById('hud-score').textContent = String(hud.score);
  document.getElementById('hud-distance').textContent = `${hud.distance}m`;
  document.getElementById('hud-coins').textContent = String(hud.coins);

  const envMeta = dict.envs[hud.envId] || { name: hud.envId, sub: '' };
  document.getElementById('hud-env-name').textContent = envMeta.name;
  document.getElementById('side-env-name').textContent = envMeta.name;
  document.getElementById('side-env-sub').textContent = envMeta.sub;

  // Live Near-Miss Combo Badge
  const comboBadge = document.getElementById('hud-combo-badge');
  const comboText = document.getElementById('hud-combo-text');
  if (comboBadge && comboText) {
    if (hud.combo >= 1) {
      comboBadge.classList.remove('hidden');
      comboText.textContent = `${dict.comboLabel} ${hud.combo}×`;
    } else {
      comboBadge.classList.add('hidden');
    }
  }

  // Active Passenger Destination Pill (highlighted Stopage + Vara fare!)
  const passBadge = document.getElementById('hud-passenger-badge');
  const passStop = document.getElementById('hud-passenger-stop');
  if (passBadge && passStop) {
    passBadge.classList.toggle('hidden', !hud.hasPassenger);
    if (hud.hasPassenger) {
      passStop.textContent = `${dict.stopageLabel}: ${hud.passengerStop || ''} (+৳10)`;
    }
  }

  // Success Rides counter badge
  const succBadge = document.getElementById('hud-success-badge');
  const succCount = document.getElementById('hud-success-count');
  if (succBadge && succCount) {
    const cnt = hud.passengersDropped || 0;
    succBadge.classList.toggle('hidden', cnt <= 0);
    succCount.textContent = `${dict.passengersDropped}: ${cnt}`;
  }

  // Chai Turbo Energy Meter
  const chaiFill = document.getElementById('hud-chai-fill');
  if (chaiFill) {
    chaiFill.style.width = `${Math.max(0, Math.min(100, hud.chaiEnergy || 0))}%`;
  }

  // Wrong-side 2x Risk-Reward Badge ("উল্টো পথ! ২×")
  const wsBadge = document.getElementById('hud-wrongside-badge');
  if (wsBadge) {
    wsBadge.classList.toggle('hidden', !hud.wrongSide);
  }

  // Mode extra indicator (Time Challenge timer / Tour stop)
  const extraWrap = document.getElementById('hud-mode-extra');
  const extraLabel = document.getElementById('hud-extra-label');
  const extraVal = document.getElementById('hud-extra-value');
  if (hud.mode === 'time') {
    extraWrap.classList.remove('hidden');
    extraLabel.textContent = dict.timeLeft;
    extraVal.textContent = `${hud.timeLeft}s`;
  } else if (hud.mode === 'tour') {
    extraWrap.classList.remove('hidden');
    extraLabel.textContent = dict.tourStop;
    extraVal.textContent = `${Math.min(5, hud.envIndex + 1)}/5`;
  } else {
    extraWrap.classList.add('hidden');
  }

  // Lives indicator for Coin Collector mode
  const livesEl = document.getElementById('hud-lives');
  if (hud.mode === 'collector') {
    livesEl.classList.remove('hidden');
    livesEl.innerHTML = Array.from({ length: 3 }, (_, i) => {
      const alive = i < hud.lives;
      return `<span class="life-pip"><svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 21s-7-4.5-9.2-8.4C1.2 9.4 2.8 5.5 6.8 5.5c2 0 3.6 1 5.2 2.9 1.6-1.9 3.2-2.9 5.2-2.9 4 0 5.6 3.9 4 7.1C19 16.5 12 21 12 21z" fill="${alive ? '#B8402F' : '#C9BCA6'}"/></svg></span>`;
    }).join('');
  } else {
    livesEl.classList.add('hidden');
  }

  // Active power-ups bar
  const puWrap = document.getElementById('hud-powerups');
  const active = Object.entries(hud.powerups).filter(([, v]) => v > 0);
  if (active.length === 0) {
    puWrap.innerHTML = '';
  } else {
    puWrap.innerHTML = active.map(([kind, rem]) => {
      const pct = Math.max(0, Math.min(100, (rem / (hud.durations[kind] || 7)) * 100));
      return `
        <div class="pu-pill">
          ${hud.getPowerupSVG(kind, 16)}
          <div class="pu-bar"><div class="pu-bar-fill" style="width:${pct.toFixed(0)}%"></div></div>
        </div>
      `;
    }).join('');
  }

  // Start Countdown
  const cdWrap = document.getElementById('countdown-overlay');
  const cdText = document.getElementById('countdown-text');
  if (hud.state === 'countdown') {
    cdWrap.classList.remove('hidden');
    cdText.textContent = hud.countdown > 0 ? String(hud.countdown) : dict.go;
  } else {
    cdWrap.classList.add('hidden');
  }
}

function handleGameOver(data) {
  const dict = translations[settings.lang] || translations.bn;

  // Generate hilarious dynamic newspaper headline (`দৈনিক রিকশা বার্তা`)
  let headline;
  if (data.isNewRecord) {
    const arr = dict.paperHeadlinesRecord || [dict.newRecord];
    headline = arr[Math.floor(Math.random() * arr.length)];
  } else if ((data.passengers || 0) >= 2 && dict.paperHeadlinesPassengers) {
    headline = dict.paperHeadlinesPassengers.replaceAll('{count}', String(data.passengers));
  } else {
    const arr = dict.paperHeadlinesNormal || [dict.gameOver];
    headline = arr[Math.floor(Math.random() * arr.length)];
  }
  data.headline = headline;
  lastRunData = data;

  document.getElementById('new-record-badge').classList.toggle('hidden', !data.isNewRecord);
  document.getElementById('gameover-title').textContent = headline;
  document.getElementById('go-score').textContent = String(data.score);
  document.getElementById('go-distance').textContent = `${data.distance}m`;
  document.getElementById('go-coins').textContent = String(data.coins);
  const goPass = document.getElementById('go-passengers');
  if (goPass) goPass.textContent = String(data.passengers || 0);
  document.getElementById('go-best').textContent = String(data.bestScore);
  const goFooter = document.getElementById('go-paper-footer');
  if (goFooter) {
    const prof = leaderboard.getProfile();
    const dName = getDistrictName(prof.district || 'dhaka', settings.lang);
    const label = prof.name ? `${prof.name} (${dName})` : dName;
    goFooter.textContent = `${label} • ${dict.paperFooter}`;
  }
  document.getElementById('share-feedback').textContent = '';

  const msgEl = document.getElementById('gameover-message');
  if (data.isNewRecord) {
    msgEl.textContent = dict.encouragementRecord;
  } else {
    const list = dict.encouragements;
    msgEl.textContent = list[Math.floor(Math.random() * list.length)];
  }

  const noteEl = document.getElementById('go-mode-note');
  if (data.reason === 'timeup') noteEl.textContent = dict.timeUpNote;
  else if (data.reason === 'tourcomplete') noteEl.textContent = dict.tourCompleteNote;
  else noteEl.textContent = '';

  refreshMenuStats();
  refreshSidePanels();
  gameoverModal.classList.remove('hidden');
}

/* ================= RENDER DYNAMIC LISTS ================= */

function renderModesModal() {
  const grid = document.getElementById('modes-grid');
  const dict = translations[settings.lang] || translations.bn;
  grid.innerHTML = '';

  for (const modeId of MODES) {
    const m = dict.modesData[modeId];
    const best = progress.modeBests[modeId] || 0;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `mode-card${progress.selectedMode === modeId ? ' selected' : ''}`;
    card.innerHTML = `
      <div class="mode-card-head">
        <div class="mode-icon-box" aria-hidden="true">${getModeSVG(modeId, 20)}</div>
        <h3>${m.name}</h3>
      </div>
      <p>${m.desc}</p>
      <div class="mode-card-meta">
        <span>${m.meta}</span>
        <span>${dict.bestScore}: ${best}</span>
      </div>
    `;
    card.addEventListener('click', () => {
      audio.unlock();
      audio.playBell();
      progress.selectedMode = modeId;
      saveProgress(progress);
      refreshMenuStats();
      refreshSidePanels();
      modesModal.classList.add('hidden');
      showGameScreen();
      engine.startRun(modeId);
    });
    grid.appendChild(card);
  }
}

function renderHowToPowerups() {
  const grid = document.getElementById('howto-powerups-grid');
  const dict = translations[settings.lang] || translations.bn;
  grid.innerHTML = POWERUP_KEYS.map((k) => `
    <div class="howto-pu-item">
      ${getPowerupSVG(k, 26)}
      <div>
        <strong>${dict.pu[k].name}</strong>
        <span>${dict.pu[k].desc}</span>
      </div>
    </div>
  `).join('');
}

function syncSettingsModal() {
  const s = settings.settings;
  const dict = translations[settings.lang] || translations.bn;
  document.querySelectorAll('.seg-btn[data-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === s.language);
  });
  document.getElementById('setting-music').setAttribute('aria-checked', String(s.music));
  document.getElementById('setting-sfx').setAttribute('aria-checked', String(s.sfx));
  document.getElementById('setting-reduced-motion').setAttribute('aria-checked', String(s.reducedMotion));

  const volSlider = document.getElementById('setting-volume');
  const volPct = Math.round(s.volume * 100);
  volSlider.value = String(volPct);
  document.getElementById('setting-volume-val').textContent = `${volPct}%`;

  document.getElementById('setting-quality').value = s.quality;
  document.getElementById('setting-sensitivity').value = s.sensitivity;

  document.getElementById('settings-lifetime-stats').textContent = getText(s.language, 'lifetimeStats', {
    games: progress.totalGames,
    coins: progress.totalCoins,
    dist: progress.bestDistance
  });

  // Update sound icon on main menu topbar
  const soundOn = s.sfx || s.music;
  document.getElementById('icon-sound-on').classList.toggle('hidden', !soundOn);
  document.getElementById('icon-sound-off').classList.toggle('hidden', soundOn);
  document.getElementById('quick-lang-label').textContent = s.language === 'bn' ? 'EN' : 'বাং';
  void dict;
}

let menuQuoteIdx = 0;
function cycleMenuQuote() {
  const bubble = document.getElementById('menu-quote-bubble');
  if (!bubble) return;
  const dict = translations[settings.lang] || translations.bn;
  const list = dict.menuQuotes || [dict.tagline];
  menuQuoteIdx = (menuQuoteIdx + 1) % list.length;
  bubble.textContent = list[menuQuoteIdx];
  bubble.classList.remove('craft-bounce');
  void bubble.offsetWidth;
  bubble.classList.add('craft-bounce');
}

function refreshMenuStats() {
  const dict = translations[settings.lang] || translations.bn;
  document.getElementById('menu-best-score').textContent = String(progress.bestScore);
  document.getElementById('menu-total-coins').textContent = String(progress.walletCoins);
  document.getElementById('menu-active-mode-chip').textContent = dict.modesData[progress.selectedMode].name;
  const skinMeta = dict.skins[progress.selectedSkin] || { name: progress.selectedSkin };
  document.getElementById('menu-selected-skin-label').textContent = skinMeta.name;

  // Daily challenge pill summary
  const chCount = document.getElementById('menu-challenge-count');
  const chDot = document.getElementById('menu-challenge-dot');
  if (chCount) chCount.textContent = challenges.getSummaryText();
  if (chDot) chDot.classList.toggle('hidden', challenges.getClaimableCount() === 0);

  // Driver district pill on menu
  const dChip = document.getElementById('menu-district-chip');
  if (dChip) {
    const prof = leaderboard.getProfile();
    dChip.textContent = getDistrictName(prof.district || 'dhaka', settings.lang);
  }

  // Keep menu quote aligned with current language
  const bubble = document.getElementById('menu-quote-bubble');
  if (bubble && dict.menuQuotes && dict.menuQuotes.length) {
    bubble.textContent = dict.menuQuotes[menuQuoteIdx % dict.menuQuotes.length];
  }
}

function refreshSidePanels() {
  const dict = translations[settings.lang] || translations.bn;
  document.getElementById('side-mode-name').textContent = dict.modesData[progress.selectedMode].name;
  document.getElementById('side-best-score').textContent = String(progress.bestScore);
  document.getElementById('side-best-dist').textContent = `${progress.bestDistance}m`;
  const skinMeta = dict.skins[progress.selectedSkin] || { name: progress.selectedSkin };
  document.getElementById('side-skin-name').textContent = skinMeta.name;
  const envMeta = dict.envs[engine.currentEnv.id];
  document.getElementById('side-env-name').textContent = envMeta.name;
  document.getElementById('side-env-sub').textContent = envMeta.sub;
}

function refreshAllUIText() {
  refreshMenuStats();
  refreshSidePanels();
  syncSettingsModal();
  syncPauseToggles();
  renderHowToPowerups();
  if (!modesModal.classList.contains('hidden')) renderModesModal();
  if (!garageModal.classList.contains('hidden')) {
    garage.render(document.getElementById('garage-grid'), document.getElementById('garage-coins'));
  }
  if (craftsModal && !craftsModal.classList.contains('hidden')) {
    crafts.render(
      document.getElementById('crafts-grid'),
      document.getElementById('crafts-progress-text'),
      translations[settings.lang] || translations.bn
    );
  }
  if (challengesModal && !challengesModal.classList.contains('hidden')) {
    challenges.render(
      document.getElementById('challenges-list'),
      translations[settings.lang] || translations.bn
    );
  }
  if (leaderboardModal && !leaderboardModal.classList.contains('hidden')) {
    renderLeaderboardModal();
  }
  if (!achievementsModal.classList.contains('hidden')) {
    achievements.renderList(
      document.getElementById('achievements-grid'),
      document.getElementById('achievements-progress-text')
    );
  }
  engine.emitHUD(true);
}

/* ================= FULLSCREEN & ROTATE HINT ================= */

function toggleFullscreen() {
  audio.unlock();
  audio.playClick();
  const doc = document;
  const el = doc.documentElement;
  if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  } else {
    if (doc.exitFullscreen) doc.exitFullscreen().catch(() => {});
    else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
  }
}

let rotateDismissed = false;
function checkRotateHint() {
  const hint = document.getElementById('rotate-hint');
  if (!hint) return;
  const show = !rotateDismissed && window.innerWidth < 560 && window.innerHeight > window.innerWidth;
  hint.classList.toggle('hidden', !show);
}

/* ================= WIRE ALL BUTTONS ================= */

function bindUI() {
  // Play Now
  document.getElementById('btn-play').addEventListener('click', () => {
    audio.unlock();
    audio.playBell();
    showGameScreen();
    engine.startRun(progress.selectedMode);
  });

  // Topbar quick actions
  document.getElementById('btn-quick-lang').addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    settings.set('language', settings.lang === 'bn' ? 'en' : 'bn');
  });

  document.getElementById('btn-quick-sound').addEventListener('click', () => {
    audio.unlock();
    const anyOn = settings.settings.sfx || settings.settings.music;
    settings.set('sfx', !anyOn);
    settings.set('music', !anyOn);
    if (!anyOn) audio.playClick();
  });

  // Main menu buttons
  document.getElementById('btn-modes').addEventListener('click', () => {
    renderModesModal();
    openModal(modesModal);
  });

  document.getElementById('btn-garage').addEventListener('click', () => {
    garage.render(document.getElementById('garage-grid'), document.getElementById('garage-coins'));
    openModal(garageModal);
  });

  document.getElementById('btn-crafts').addEventListener('click', () => {
    crafts.render(
      document.getElementById('crafts-grid'),
      document.getElementById('crafts-progress-text'),
      translations[settings.lang] || translations.bn
    );
    openModal(craftsModal);
  });

  document.getElementById('btn-challenges').addEventListener('click', () => {
    challenges.render(
      document.getElementById('challenges-list'),
      translations[settings.lang] || translations.bn
    );
    openModal(challengesModal);
  });

  function renderLeaderboardModal() {
    leaderboard.render(
      document.getElementById('lb-list'),
      document.getElementById('lb-name-input'),
      document.getElementById('lb-district-select'),
      document.getElementById('lb-filter-district'),
      translations[settings.lang] || translations.bn
    );
  }

  document.getElementById('btn-leaderboard').addEventListener('click', () => {
    renderLeaderboardModal();
    openModal(leaderboardModal);
    if (leaderboard.isGlobalEnabled()) {
      leaderboard.fetchGlobalTop10().then(() => {
        if (!leaderboardModal.classList.contains('hidden')) renderLeaderboardModal();
      });
    }
  });

  document.getElementById('btn-lb-save').addEventListener('click', () => {
    audio.unlock();
    audio.playBell();
    const nameVal = document.getElementById('lb-name-input').value;
    const distVal = document.getElementById('lb-district-select').value;
    leaderboard.saveProfile(nameVal, distVal);
    refreshMenuStats();
    renderLeaderboardModal();
    const dict = translations[settings.lang] || translations.bn;
    showToast(dict.lbTitle, dict.lbSavedMsg);
  });

  document.getElementById('lb-filter-district').addEventListener('change', (e) => {
    leaderboard.filterDistrict = e.target.value;
    renderLeaderboardModal();
  });

  const quoteBubble = document.getElementById('menu-quote-bubble');
  if (quoteBubble) {
    quoteBubble.addEventListener('click', () => {
      audio.unlock();
      audio.playFriendChime();
      cycleMenuQuote();
    });
  }

  // Playful interactive menu rickshaw showcase — tap to ring bell, bounce & swap quote!
  if (menuPreviewCanvas) {
    menuPreviewCanvas.style.cursor = 'pointer';
    menuPreviewCanvas.title = 'Tap to ring the rickshaw bell!';
    menuPreviewCanvas.addEventListener('click', () => {
      audio.unlock();
      audio.playBell();
      cycleMenuQuote();
      menuPreviewCanvas.classList.remove('craft-bounce');
      void menuPreviewCanvas.offsetWidth;
      menuPreviewCanvas.classList.add('craft-bounce');
    });
  }

  document.getElementById('btn-achievements').addEventListener('click', () => {
    achievements.renderList(
      document.getElementById('achievements-grid'),
      document.getElementById('achievements-progress-text')
    );
    openModal(achievementsModal);
  });

  document.getElementById('btn-howto').addEventListener('click', () => {
    renderHowToPowerups();
    openModal(howtoModal);
  });

  document.getElementById('btn-settings').addEventListener('click', () => {
    syncSettingsModal();
    openModal(settingsModal);
  });

  document.getElementById('btn-fullscreen-menu').addEventListener('click', toggleFullscreen);
  document.getElementById('btn-desktop-fullscreen').addEventListener('click', toggleFullscreen);

  // Generic modal close buttons
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-close'));
      if (target) closeModal(target);
    });
  });

  // HUD controls
  document.getElementById('btn-hud-pause').addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    togglePause();
  });

  document.getElementById('btn-hud-bell').addEventListener('click', () => {
    audio.unlock();
    engine.ringBell();
  });

  const hornHudBtn = document.getElementById('btn-hud-horn');
  if (hornHudBtn) {
    hornHudBtn.addEventListener('click', () => {
      audio.unlock();
      engine.soundHorn();
    });
  }

  document.getElementById('btn-dismiss-rotate').addEventListener('click', () => {
    rotateDismissed = true;
    document.getElementById('rotate-hint').classList.add('hidden');
  });

  // Pause modal
  document.getElementById('btn-resume').addEventListener('click', () => {
    audio.playClick();
    togglePause();
  });

  document.getElementById('btn-restart').addEventListener('click', () => {
    audio.playBell();
    pauseModal.classList.add('hidden');
    showGameScreen();
    engine.startRun(engine.mode);
  });

  document.getElementById('btn-pause-menu').addEventListener('click', () => {
    audio.playClick();
    showMenuScreen();
  });

  document.getElementById('btn-pause-sfx').addEventListener('click', () => {
    settings.toggle('sfx');
    audio.playClick();
    syncPauseToggles();
  });

  document.getElementById('btn-pause-music').addEventListener('click', () => {
    settings.toggle('music');
    audio.playClick();
    syncPauseToggles();
  });

  // Game Over modal
  document.getElementById('btn-go-retry').addEventListener('click', () => {
    audio.playBell();
    gameoverModal.classList.add('hidden');
    showGameScreen();
    engine.startRun(engine.mode);
  });

  document.getElementById('btn-go-menu').addEventListener('click', () => {
    audio.playClick();
    showMenuScreen();
  });

  document.getElementById('btn-go-share').addEventListener('click', async () => {
    if (!lastRunData) return;
    audio.playClick();
    const feedback = document.getElementById('share-feedback');
    const text = getText(settings.lang, 'shareText', {
      score: lastRunData.score,
      dist: lastRunData.distance
    });
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Rickshaw Racer BD', text, url: shareUrl });
        return;
      } catch {
        // User cancelled or blocked — fall back quietly
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${shareUrl}`);
      feedback.textContent = getText(settings.lang, 'scoreCopied');
    } catch {
      feedback.textContent = text;
    }
  });

  document.getElementById('btn-go-download').addEventListener('click', () => {
    if (!lastRunData) return;
    audio.playClick();
    const dataUrl = engine.renderShareCard(lastRunData);
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `rickshaw-racer-bd-${lastRunData.score}.png`;
    link.href = dataUrl;
    link.click();
    document.getElementById('share-feedback').textContent = getText(settings.lang, 'cardSaved');
  });

  // Settings controls
  document.querySelectorAll('.seg-btn[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.playClick();
      settings.set('language', btn.getAttribute('data-lang'));
    });
  });

  document.getElementById('setting-music').addEventListener('click', () => {
    audio.unlock();
    settings.toggle('music');
    audio.playClick();
  });

  document.getElementById('setting-sfx').addEventListener('click', () => {
    audio.unlock();
    settings.toggle('sfx');
    audio.playClick();
  });

  document.getElementById('setting-reduced-motion').addEventListener('click', () => {
    audio.playClick();
    settings.toggle('reducedMotion');
  });

  document.getElementById('setting-volume').addEventListener('input', (e) => {
    const val = Number(e.target.value) / 100;
    document.getElementById('setting-volume-val').textContent = `${e.target.value}%`;
    settings.set('volume', val);
  });

  document.getElementById('setting-quality').addEventListener('change', (e) => {
    settings.set('quality', e.target.value);
    engine.resize();
  });

  document.getElementById('setting-sensitivity').addEventListener('change', (e) => {
    settings.set('sensitivity', e.target.value);
  });

  document.getElementById('btn-reset-progress').addEventListener('click', () => {
    openModal(confirmResetModal);
  });

  document.getElementById('btn-confirm-reset').addEventListener('click', () => {
    const fresh = resetProgress(true, settings.settings);
    // Copy fresh keys back into shared progress reference
    for (const k of Object.keys(progress)) delete progress[k];
    Object.assign(progress, fresh);
    confirmResetModal.classList.add('hidden');
    settingsModal.classList.add('hidden');
    refreshAllUIText();
    showToast('Rickshaw Racer BD', getText(settings.lang, 'progressResetDone'));
  });

  // Auto-pause when tab loses visibility
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (engine.state === 'playing' || engine.state === 'countdown')) {
      togglePause();
    }
  });

  // Responsive canvas resize
  const onResize = () => {
    engine.resize();
    checkRotateHint();
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', () => window.setTimeout(onResize, 120));
}

/* ================= INIT & LOADING SCREEN ================= */

function boot() {
  bindUI();
  refreshAllUIText();
  engine.startLoop();

  const bar = document.getElementById('loading-bar-fill');
  const loader = document.getElementById('loading-screen');
  if (bar) bar.style.width = '55%';
  window.setTimeout(() => {
    if (bar) bar.style.width = '100%';
    window.setTimeout(() => {
      if (loader) loader.classList.add('fade-out');
      window.setTimeout(() => loader && loader.remove(), 500);
    }, 220);
  }, 280);
}

boot();
