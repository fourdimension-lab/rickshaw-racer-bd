/**
 * Procedural Web Audio API engine for Rickshaw Racer BD.
 * Original 1990s Bangladesh folk-pop inspired synth loop + authentic SFX.
 * Zero external audio files required; unlocks smoothly on first gesture.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.volume = 0.75;
    this.unlocked = false;

    this.musicPlaying = false;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.currentEnv = 'dhaka';
    this.coinCombo = 0;
    this.lastCoinTime = 0;
    this.birdTimer = 0;
    this.rainNode = null;
    this.rainGain = null;
  }

  configure({ music, sfx, volume }) {
    if (typeof music === 'boolean') this.musicEnabled = music;
    if (typeof sfx === 'boolean') this.sfxEnabled = sfx;
    if (Number.isFinite(volume)) this.volume = Math.max(0, Math.min(1, volume));
    this.applyGains();
    if (!this.musicEnabled) {
      this.stopMusic();
    } else if (this.unlocked && this.shouldPlayMusic) {
      this.startMusic();
    }
  }

  unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this.createNoiseBuffer();
      this.unlocked = true;
      this.applyGains();

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicEnabled && this.shouldPlayMusic) {
        this.startMusic();
      }
    } catch {
      this.unlocked = false;
    }
  }

  applyGains() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.volume, now, 0.04);
    this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.24 : 0, now, 0.06);
    this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.55 : 0, now, 0.04);
    this.updateRainGain();
  }

  createNoiseBuffer() {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  setEnvironment(envId) {
    this.currentEnv = envId;
    this.updateRainGain();
  }

  updateRainGain() {
    if (!this.unlocked || !this.ctx) return;
    const wantRain = this.currentEnv === 'rainy' && this.sfxEnabled && this.shouldPlayAmbience;
    if (wantRain && !this.rainNode && this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1850;
      filter.Q.value = 0.7;

      const gain = this.ctx.createGain();
      gain.gain.value = 0;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start();
      this.rainNode = src;
      this.rainGain = gain;
    }
    if (this.rainGain) {
      const now = this.ctx.currentTime;
      this.rainGain.gain.setTargetAtTime(wantRain ? 0.11 : 0, now, 0.25);
    }
  }

  setGameplayAudioActive(active) {
    this.shouldPlayMusic = active;
    this.shouldPlayAmbience = active;
    this.updateRainGain();
    if (active && this.musicEnabled && this.unlocked) {
      this.startMusic();
    } else if (!active) {
      this.stopMusic();
    }
  }

  tickAmbience(dt) {
    if (!this.unlocked || !this.sfxEnabled || !this.shouldPlayAmbience) return;
    if (this.currentEnv === 'village' || this.currentEnv === 'highway') {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 3.2 + Math.random() * 4.5;
        this.playBirdChirp();
      }
    }
  }

  /* ================= SFX ================= */

  playClick() {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.055);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.065);
  }

  playLaneSwitch() {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(300, t + 0.065);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  /** Classic Bangladeshi brass cycle-rickshaw double bell: "tring-tring!" */
  playBell() {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    for (let ring = 0; ring < 2; ring++) {
      const start = t + ring * 0.135;
      const partials = [
        { freq: 1580, amp: 0.2, decay: 0.34 },
        { freq: 2980, amp: 0.14, decay: 0.26 },
        { freq: 4410, amp: 0.07, decay: 0.16 }
      ];
      for (const p of partials) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, start);
        osc.frequency.exponentialRampToValueAtTime(p.freq * 0.992, start + p.decay);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(p.amp, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + p.decay);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(start);
        osc.stop(start + p.decay + 0.02);
      }
    }
  }

  playCoin(isGolden = false) {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    if (t - this.lastCoinTime < 1.2) {
      this.coinCombo = Math.min(8, this.coinCombo + 1);
    } else {
      this.coinCombo = 0;
    }
    this.lastCoinTime = t;

    const base = (isGolden ? 784 : 659) * Math.pow(1.045, this.coinCombo);
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.setValueAtTime(base * 1.25, t + 0.055);
    osc2.frequency.setValueAtTime(base * 2, t + 0.055);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(isGolden ? 0.25 : 0.18, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (isGolden ? 0.34 : 0.2));

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc2.start(t + 0.05);
    osc.stop(t + 0.36);
    osc2.stop(t + 0.36);
  }

  playPowerup() {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      const start = t + idx * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }

  playCollision(isShieldBreak = false) {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    if (isShieldBreak) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(720, t);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.25);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.3);
      return;
    }

    // Woody/metallic thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.28);
    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.34);

    if (this.noiseBuffer) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(980, t);
      filter.frequency.exponentialRampToValueAtTime(180, t + 0.22);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.28, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      n.connect(filter);
      filter.connect(ng);
      ng.connect(this.sfxGain);
      n.start(t);
      n.stop(t + 0.27);
    }
  }

  playSplash() {
    if (!this.unlocked || !this.sfxEnabled || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, t);
    filter.frequency.exponentialRampToValueAtTime(480, t + 0.16);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.19);
  }

  playBirdChirp() {
    const t = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const s = t + i * 0.11;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2150 + Math.random() * 450, s);
      osc.frequency.exponentialRampToValueAtTime(2950 + Math.random() * 350, s + 0.06);
      gain.gain.setValueAtTime(0.001, s);
      gain.gain.linearRampToValueAtTime(0.032, s + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.09);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(s);
      osc.stop(s + 0.1);
    }
  }

  /** Baul Ektara single-string twang with authentic gentle pitch bend */
  playEktara() {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(196, t);
    osc.frequency.exponentialRampToValueAtTime(246, t + 0.09);
    osc.frequency.exponentialRampToValueAtTime(196, t + 0.42);
    osc2.frequency.setValueAtTime(392, t);
    osc2.frequency.exponentialRampToValueAtTime(492, t + 0.09);
    osc2.frequency.exponentialRampToValueAtTime(392, t + 0.42);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, t);
    filter.frequency.exponentialRampToValueAtTime(480, t + 0.48);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.56);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t); osc2.start(t);
    osc.stop(t + 0.58); osc2.stop(t + 0.58);
  }

  /** Hollow terracotta clay pot tap (`শখের হাঁড়ি / টেপা পুতুল`) */
  playClayTap() {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    [340, 455].forEach((freq, i) => {
      const s = t + i * 0.1;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, s);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, s + 0.09);
      gain.gain.setValueAtTime(0.22, s);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.11);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(s); osc.stop(s + 0.12);
    });
  }

  /** Warm clay tea cup clink */
  playTeaSip() {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1420, t);
    osc.frequency.exponentialRampToValueAtTime(1180, t + 0.16);
    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t); osc.stop(t + 0.19);
  }

  /** Soft palm-leaf fan breeze whoosh */
  playBreeze() {
    if (!this.unlocked || !this.sfxEnabled || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, t);
    filter.frequency.exponentialRampToValueAtTime(1450, t + 0.18);
    filter.frequency.exponentialRampToValueAtTime(420, t + 0.34);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t); src.stop(t + 0.38);
  }

  /** Cheerful reply bell when passing friendly traffic */
  playFriendChime() {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1320, t);
    osc.frequency.setValueAtTime(1660, t + 0.06);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t); osc.stop(t + 0.24);
  }

  /** Classic comedic retro dual-tone BD bus/rickshaw air horn ("Bhon-Bhon!") */
  playRetroHorn() {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    [0, 0.16].forEach((offset, idx) => {
      const s = t + offset;
      const dur = idx === 0 ? 0.13 : 0.22;
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      oscA.type = 'sawtooth';
      oscB.type = 'sawtooth';
      oscA.frequency.setValueAtTime(idx === 0 ? 310 : 280, s);
      oscB.frequency.setValueAtTime(idx === 0 ? 388 : 352, s);
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 1.4;

      gain.gain.setValueAtTime(0.001, s);
      gain.gain.linearRampToValueAtTime(0.19, s + 0.015);
      gain.gain.setValueAtTime(0.17, s + dur - 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, s + dur);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      oscA.start(s); oscB.start(s);
      oscA.stop(s + dur + 0.02); oscB.stop(s + dur + 0.02);
    });
  }

  /** Warm joyful jingle when picking up or dropping off a passenger */
  playPassengerFare(isDropoff = false) {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    const notes = isDropoff ? [523.25, 659.25, 783.99, 1046.5] : [440, 587.33];
    notes.forEach((n, i) => {
      const s = t + i * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n, s);
      gain.gain.setValueAtTime(0.001, s);
      gain.gain.linearRampToValueAtTime(0.19, s + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(s); osc.stop(s + 0.25);
    });
  }

  /** Thrilling Chai Turbo fanfare */
  playChaiTurbo() {
    if (!this.unlocked || !this.sfxEnabled) return;
    const t = this.ctx.currentTime;
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => {
      const s = t + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;
      osc.frequency.setValueAtTime(n, s);
      gain.gain.setValueAtTime(0.001, s);
      gain.gain.linearRampToValueAtTime(0.13, s + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.26);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(s); osc.stop(s + 0.28);
    });
  }

  /* ================= Original 90s BD Folk-Pop Synth Loop ================= */

  startMusic() {
    if (this.musicPlaying || !this.musicEnabled || !this.unlocked) return;
    this.musicPlaying = true;
    const stepMs = 195; // ~154 BPM eighth-notes, lively arcade groove

    // Original nostalgic melody in G-major / folk pentatonic (no copyrighted motifs)
    const melody = [
      392, 0, 440, 493.88, 587.33, 0, 493.88, 440,
      392, 0, 329.63, 0, 392, 440, 493.88, 0,
      587.33, 0, 659.25, 587.33, 493.88, 0, 440, 392,
      440, 0, 493.88, 440, 392, 0, 0, 0
    ];
    const bass = [
      196, 0, 0, 196, 146.83, 0, 0, 146.83,
      164.81, 0, 0, 164.81, 196, 0, 146.83, 0
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicPlaying || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const idx = this.stepIndex % melody.length;

      // Lead: warm reed/flute-like triangle
      const note = melody[idx];
      if (note > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx % 8 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(note, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + 0.26);
      }

      // Soft bass pulse
      const bNote = bass[idx % bass.length];
      if (bNote > 0) {
        const bo = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        bo.type = 'triangle';
        bo.frequency.setValueAtTime(bNote, t);
        bg.gain.setValueAtTime(0.14, t);
        bg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        bo.connect(bg);
        bg.connect(this.musicGain);
        bo.start(t);
        bo.stop(t + 0.3);
      }

      // Tabla/dholak-inspired light percussion
      const beat = idx % 8;
      if (beat === 0 || beat === 3 || beat === 6) {
        const po = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        po.type = 'sine';
        const hi = beat === 3;
        po.frequency.setValueAtTime(hi ? 290 : 128, t);
        po.frequency.exponentialRampToValueAtTime(hi ? 180 : 62, t + 0.11);
        pg.gain.setValueAtTime(hi ? 0.1 : 0.16, t);
        pg.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        po.connect(pg);
        pg.connect(this.musicGain);
        po.start(t);
        po.stop(t + 0.14);
      } else if (beat === 2 || beat === 4 || beat === 7) {
        // Gentle shaker
        if (this.noiseBuffer) {
          const ns = this.ctx.createBufferSource();
          ns.buffer = this.noiseBuffer;
          const nf = this.ctx.createBiquadFilter();
          nf.type = 'highpass';
          nf.frequency.value = 5400;
          const ng = this.ctx.createGain();
          ng.gain.setValueAtTime(0.04, t);
          ng.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
          ns.connect(nf);
          nf.connect(ng);
          ng.connect(this.musicGain);
          ns.start(t);
          ns.stop(t + 0.05);
        }
      }

      this.stepIndex++;
    }, stepMs);
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
