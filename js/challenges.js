/**
 * Daily rotating Challenges / Quests (`আজকের চ্যালেঞ্জ`) for Rickshaw Racer BD.
 * Tracks progress locally per day with claimable Taka coin rewards.
 */
import { saveProgress } from './storage.js';

export const CHALLENGE_POOL = [
  { id: 'tea_lover',    metric: 'snacks',    target: 2,   reward: 60 },
  { id: 'bell_king',    metric: 'greets',    target: 4,   reward: 55 },
  { id: 'coin_rush',    metric: 'coins',     target: 40,  reward: 75 },
  { id: 'distance_500', metric: 'distance',  target: 450, reward: 85 },
  { id: 'near_miss',    metric: 'nearmiss',  target: 3,   reward: 80 },
  { id: 'safe_pass',    metric: 'passed',    target: 25,  reward: 65 },
  { id: 'power_hunter', metric: 'powerups',  target: 2,   reward: 70 },
  { id: 'craft_finder', metric: 'pickups',   target: 3,   reward: 90 }
];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export class ChallengesManager {
  constructor(progress, settings, audio, onReward, onToast) {
    this.progress = progress;
    this.settings = settings;
    this.audio = audio;
    this.onReward = onReward;
    this.onToast = onToast;
    this.ensureToday();
  }

  ensureToday() {
    const key = todayKey();
    if (!this.progress.daily || this.progress.daily.date !== key || !Array.isArray(this.progress.daily.items) || this.progress.daily.items.length === 0) {
      // Deterministic daily rotation based on date seed so every day feels fresh
      const seed = Number(key.replaceAll('-', '')) || 1;
      const pool = [...CHALLENGE_POOL];
      const selected = [];
      for (let i = 0; i < 3; i++) {
        const idx = (seed + i * 3) % pool.length;
        const [item] = pool.splice(idx, 1);
        selected.push({
          id: item.id,
          metric: item.metric,
          target: item.target,
          reward: item.reward,
          value: 0,
          claimed: false
        });
      }
      this.progress.daily = { date: key, items: selected };
      saveProgress(this.progress);
    }
  }

  record(metric, amount = 1) {
    this.ensureToday();
    let changed = false;
    for (const item of this.progress.daily.items) {
      if (item.metric === metric && !item.claimed && item.value < item.target) {
        item.value = Math.min(item.target, item.value + amount);
        changed = true;
      }
    }
    if (changed) saveProgress(this.progress);
  }

  getClaimableCount() {
    this.ensureToday();
    return this.progress.daily.items.filter((i) => i.value >= i.target && !i.claimed).length;
  }

  getSummaryText() {
    this.ensureToday();
    const done = this.progress.daily.items.filter((i) => i.value >= i.target).length;
    return `${done}/${this.progress.daily.items.length}`;
  }

  render(container, dict) {
    this.ensureToday();
    container.innerHTML = '';

    for (const item of this.progress.daily.items) {
      const meta = (dict.challengesData && dict.challengesData[item.id]) || { title: item.id, desc: '' };
      const complete = item.value >= item.target;
      const pct = Math.max(0, Math.min(100, (item.value / item.target) * 100));

      const card = document.createElement('div');
      card.className = `challenge-card${complete ? ' complete' : ''}${item.claimed ? ' claimed' : ''}`;

      const info = document.createElement('div');
      info.className = 'challenge-info';
      info.innerHTML = `
        <div class="challenge-head">
          <strong>${meta.title}</strong>
          <span class="challenge-reward">+৳${item.reward}</span>
        </div>
        <p>${meta.desc}</p>
        <div class="challenge-bar-row">
          <div class="challenge-bar"><div class="challenge-bar-fill" style="width:${pct.toFixed(0)}%"></div></div>
          <span class="challenge-count">${Math.floor(item.value)}/${item.target}</span>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (item.claimed) {
        btn.className = 'btn-vintage btn-outline challenge-btn';
        btn.textContent = dict.claimed;
        btn.disabled = true;
      } else if (complete) {
        btn.className = 'btn-vintage btn-play challenge-btn';
        btn.textContent = dict.claimReward;
        btn.addEventListener('click', () => {
          this.audio.unlock();
          this.audio.playPowerup();
          item.claimed = true;
          this.progress.walletCoins += item.reward;
          this.progress.totalCoins += item.reward;
          saveProgress(this.progress);
          this.onToast(dict.challengeClaimed, `+৳${item.reward} ${meta.title}`);
          this.onReward();
          this.render(container, dict);
        });
      } else {
        btn.className = 'btn-vintage btn-secondary challenge-btn';
        btn.textContent = dict.inProgress;
        btn.disabled = true;
      }

      card.append(info, btn);
      container.appendChild(card);
    }
  }
}
