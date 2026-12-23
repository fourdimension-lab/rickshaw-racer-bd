/**
 * Local achievement tracking & toast notifications.
 */
import { translations } from './translations.js';
import { saveProgress } from './storage.js';

export const ACHIEVEMENT_DEFS = [
  { id: 'first_ride',       check: (ctx) => ctx.totalGames >= 1 },
  { id: 'first_100',        check: (ctx) => ctx.totalCoins >= 100 },
  { id: 'distance_master',  check: (ctx) => ctx.runDistance >= 1000 || ctx.bestDistance >= 1000 },
  { id: 'coin_collector',   check: (ctx) => ctx.runCoins >= 60 || ctx.bestCoinsRun >= 60 },
  { id: 'old_dhaka',        check: (ctx) => ctx.dhakaDistance >= 300 },
  { id: 'village_rider',    check: (ctx) => ctx.visitedEnvs.has('village') },
  { id: 'rain_driver',      check: (ctx) => ctx.visitedEnvs.has('rainy') },
  { id: 'traffic_survivor', check: (ctx) => ctx.totalPassed >= 50 },
  { id: 'score_3000',       check: (ctx) => ctx.runScore >= 3000 || ctx.bestScore >= 3000 },
  { id: 'golden_owner',     check: (ctx) => ctx.unlockedSkins.length >= 3 }
];

export class AchievementManager {
  constructor(progress, settings, onToast) {
    this.progress = progress;
    this.settings = settings;
    this.onToast = onToast;
  }

  evaluate(runStats) {
    const lang = this.settings.lang;
    const dict = translations[lang] || translations.bn;
    const newlyUnlocked = [];

    const ctx = {
      totalGames: this.progress.totalGames,
      totalCoins: this.progress.totalCoins,
      bestScore: this.progress.bestScore,
      bestDistance: this.progress.bestDistance,
      bestCoinsRun: this.progress.bestCoinsRun,
      totalPassed: this.progress.totalPassed,
      unlockedSkins: this.progress.unlockedSkins,
      runScore: runStats.score || 0,
      runDistance: runStats.distance || 0,
      runCoins: runStats.coins || 0,
      dhakaDistance: runStats.dhakaDistance || 0,
      visitedEnvs: runStats.visitedEnvs || new Set()
    };

    for (const def of ACHIEVEMENT_DEFS) {
      if (this.progress.achievements.includes(def.id)) continue;
      if (def.check(ctx)) {
        this.progress.achievements.push(def.id);
        newlyUnlocked.push(def.id);
        const info = dict.ach[def.id] || { name: def.id, desc: '' };
        this.onToast(dict.achievementUnlocked, info.name);
      }
    }

    if (newlyUnlocked.length > 0) {
      saveProgress(this.progress);
    }
    return newlyUnlocked;
  }

  renderList(container, progressEl) {
    const lang = this.settings.lang;
    const dict = translations[lang] || translations.bn;
    const unlockedSet = new Set(this.progress.achievements);
    if (progressEl) {
      progressEl.textContent = `${unlockedSet.size} / ${ACHIEVEMENT_DEFS.length}`;
    }

    container.innerHTML = '';
    for (const def of ACHIEVEMENT_DEFS) {
      const unlocked = unlockedSet.has(def.id);
      const info = dict.ach[def.id] || { name: def.id, desc: '' };
      const card = document.createElement('div');
      card.className = `ach-card${unlocked ? ' unlocked' : ''}`;
      card.innerHTML = `
        <div class="ach-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20">
            ${unlocked
              ? '<path d="M12 2l2.9 6.1L21.5 9l-4.8 4.6 1.2 6.6L12 17l-5.9 3.2 1.2-6.6L2.5 9l6.6-.9z" fill="currentColor"/>'
              : '<path d="M17 11V8a5 5 0 00-10 0v3H5v9h14v-9h-2zm-8-3a3 3 0 016 0v3H9V8z" fill="currentColor"/>'}
          </svg>
        </div>
        <div class="ach-info">
          <strong>${info.name}</strong>
          <span>${info.desc}</span>
        </div>
      `;
      container.appendChild(card);
    }
  }
}
