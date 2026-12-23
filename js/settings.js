/**
 * Settings manager: applies language, graphics quality, reduced motion & volume.
 */
import { applyTranslationsToDOM } from './translations.js';
import { saveProgress } from './storage.js';

export class SettingsManager {
  constructor(progress, audio, onChange = () => {}) {
    this.progress = progress;
    this.audio = audio;
    this.onChange = onChange;
    this.applyAll();
  }

  get settings() {
    return this.progress.settings;
  }

  get lang() {
    return this.progress.settings.language;
  }

  set(key, value) {
    this.progress.settings[key] = value;
    saveProgress(this.progress);
    this.applyAll();
    this.onChange(key, value);
  }

  toggle(key) {
    this.set(key, !this.progress.settings[key]);
  }

  applyAll() {
    const s = this.progress.settings;
    applyTranslationsToDOM(s.language);
    document.body.classList.toggle('low-quality', s.quality === 'low');
    document.body.classList.toggle('reduced-motion', !!s.reducedMotion);

    if (this.audio) {
      this.audio.configure({
        music: s.music,
        sfx: s.sfx,
        volume: s.volume
      });
    }
  }

  getSwipeThreshold() {
    const sens = this.progress.settings.sensitivity;
    if (sens === 'high') return 22;
    if (sens === 'low') return 48;
    return 32;
  }

  getParticleScale() {
    if (this.progress.settings.reducedMotion) return 0.35;
    if (this.progress.settings.quality === 'low') return 0.4;
    if (this.progress.settings.quality === 'medium') return 0.72;
    return 1.0;
  }

  getMaxDPR() {
    if (this.progress.settings.quality === 'low') return 1;
    if (this.progress.settings.quality === 'medium') return Math.min(window.devicePixelRatio || 1, 1.5);
    return Math.min(window.devicePixelRatio || 1, 2);
  }
}
