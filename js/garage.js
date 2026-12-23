/**
 * Interactive Rickshaw Garage with animated Canvas previews,
 * coin unlocks, and achievement-based unlocks.
 */
import { RICKSHAW_SKINS, drawRickshawSidePreview } from './sprites.js';
import { translations } from './translations.js';
import { saveProgress } from './storage.js';

export class GarageManager {
  constructor(progress, settings, audio, onEquipChange, onToast) {
    this.progress = progress;
    this.settings = settings;
    this.audio = audio;
    this.onEquipChange = onEquipChange;
    this.onToast = onToast;
    this.previewCanvases = [];
    this.animTime = 0;
  }

  canUnlockByAchievement(skin) {
    return !!(skin.achReq && this.progress.achievements.includes(skin.achReq));
  }

  syncAchievementUnlocks() {
    let changed = false;
    for (const skin of RICKSHAW_SKINS) {
      if (!this.progress.unlockedSkins.includes(skin.id) && this.canUnlockByAchievement(skin)) {
        this.progress.unlockedSkins.push(skin.id);
        changed = true;
      }
    }
    if (changed) saveProgress(this.progress);
  }

  render(container, balanceEl) {
    this.syncAchievementUnlocks();
    const lang = this.settings.lang;
    const dict = translations[lang] || translations.bn;

    if (balanceEl) {
      balanceEl.textContent = String(this.progress.walletCoins);
    }

    container.innerHTML = '';
    this.previewCanvases = [];

    for (const skin of RICKSHAW_SKINS) {
      const unlocked = this.progress.unlockedSkins.includes(skin.id);
      const equipped = this.progress.selectedSkin === skin.id;
      const meta = dict.skins[skin.id] || { name: skin.id, req: '' };

      const card = document.createElement('div');
      card.className = `skin-card${equipped ? ' equipped' : ''}${unlocked ? '' : ' locked'}`;

      const canvas = document.createElement('canvas');
      canvas.width = 210;
      canvas.height = 114;
      drawRickshawSidePreview(canvas.getContext('2d'), skin, canvas.width, canvas.height, this.animTime);
      this.previewCanvases.push({ canvas, ctx: canvas.getContext('2d'), skin });

      const nameEl = document.createElement('div');
      nameEl.className = 'skin-card-name';
      nameEl.textContent = meta.name;

      const tagEl = document.createElement('div');
      tagEl.className = 'skin-card-tag';
      tagEl.textContent = unlocked
        ? (equipped ? dict.equipped : dict.free)
        : meta.req;

      const btn = document.createElement('button');
      btn.type = 'button';

      if (equipped) {
        btn.className = 'btn-vintage btn-outline';
        btn.textContent = dict.equipped;
        btn.disabled = true;
      } else if (unlocked) {
        btn.className = 'btn-vintage btn-secondary';
        btn.textContent = dict.equip;
        btn.addEventListener('click', () => {
          this.audio.unlock();
          this.audio.playBell();
          this.progress.selectedSkin = skin.id;
          saveProgress(this.progress);
          this.onEquipChange();
          this.render(container, balanceEl);
        });
      } else {
        const canAfford = this.progress.walletCoins >= skin.price;
        btn.className = canAfford ? 'btn-vintage btn-play' : 'btn-vintage btn-outline';
        btn.textContent = `${dict.unlock} • ৳${skin.price}`;
        btn.addEventListener('click', () => {
          this.audio.unlock();
          if (this.progress.walletCoins < skin.price) {
            this.audio.playClick();
            this.onToast(dict.locked, dict.notEnoughCoins);
            return;
          }
          this.progress.walletCoins -= skin.price;
          this.progress.unlockedSkins.push(skin.id);
          this.progress.selectedSkin = skin.id;
          saveProgress(this.progress);
          this.audio.playPowerup();
          this.onToast(dict.skinUnlocked, meta.name);
          this.onEquipChange();
          this.render(container, balanceEl);
        });
      }

      card.append(canvas, nameEl, tagEl, btn);
      container.appendChild(card);
    }
  }

  tickPreviews(dt) {
    this.animTime += dt;
    for (const entry of this.previewCanvases) {
      drawRickshawSidePreview(entry.ctx, entry.skin, entry.canvas.width, entry.canvas.height, this.animTime);
    }
  }
}
