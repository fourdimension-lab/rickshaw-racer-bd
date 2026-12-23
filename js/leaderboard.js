/**
 * Top-10 Bangladesh & Worldwide Leaderboard (`টপ ১০ লিডারবোর্ড`).
 *
 * Works in TWO modes with ZERO fake rankings:
 *  1) Local Top 10 (default): Saves top 10 scores on this device in LocalStorage.
 *  2) Worldwide Top 10 (cloud-ready): Plug in a free Firebase Realtime DB URL
 *     or Supabase REST endpoint in `GLOBAL_API_CONFIG` (see LEADERBOARD_SETUP.md)
 *     so ALL players worldwide share the exact same Top 10!
 */
import { saveProgress } from './storage.js';

export const GLOBAL_TOP_LIMIT = 10;

/**
 * Set `provider: 'firebase'` and paste your free Firebase Realtime Database URL
 * (e.g. 'https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app')
 * to enable real worldwide Top-10 rankings shared by all players.
 */
export const GLOBAL_API_CONFIG = {
  provider: 'none', // 'none' | 'firebase'
  firebaseUrl: ''
};

export const BD_DISTRICTS = [
  { id: 'dhaka', bn: 'ঢাকা', en: 'Dhaka' },
  { id: 'chattogram', bn: 'চট্টগ্রাম', en: 'Chattogram' },
  { id: 'rajshahi', bn: 'রাজশাহী', en: 'Rajshahi' },
  { id: 'khulna', bn: 'খুলনা', en: 'Khulna' },
  { id: 'sylhet', bn: 'সিলেট', en: 'Sylhet' },
  { id: 'barishal', bn: 'বরিশাল', en: 'Barishal' },
  { id: 'rangpur', bn: 'রংপুর', en: 'Rangpur' },
  { id: 'mymensingh', bn: 'ময়মনসিংহ', en: 'Mymensingh' },
  { id: 'cumilla', bn: 'কুমিল্লা', en: 'Cumilla' },
  { id: 'gazipur', bn: 'গাজীপুর', en: 'Gazipur' },
  { id: 'narayanganj', bn: 'নারায়ণগঞ্জ', en: 'Narayanganj' },
  { id: 'bogura', bn: 'বগুড়া', en: 'Bogura' },
  { id: 'coxsbazar', bn: 'কক্সবাজার', en: "Cox's Bazar" },
  { id: 'jashore', bn: 'যশোর', en: 'Jashore' },
  { id: 'dinajpur', bn: 'দিনাজপুর', en: 'Dinajpur' },
  { id: 'tangail', bn: 'টাঙ্গাইল', en: 'Tangail' },
  { id: 'faridpur', bn: 'ফরিদপুর', en: 'Faridpur' },
  { id: 'pabna', bn: 'পাবনা', en: 'Pabna' },
  { id: 'noakhali', bn: 'নোয়াখালী', en: 'Noakhali' },
  { id: 'feni', bn: 'ফেনী', en: 'Feni' },
  { id: 'brahmanbaria', bn: 'ব্রাহ্মণবাড়িয়া', en: 'Brahmanbaria' },
  { id: 'chandpur', bn: 'চাঁদপুর', en: 'Chandpur' },
  { id: 'lakshmipur', bn: 'লক্ষ্মীপুর', en: 'Lakshmipur' },
  { id: 'rangamati', bn: 'রাঙ্গামাটি', en: 'Rangamati' },
  { id: 'bandarban', bn: 'বান্দরবান', en: 'Bandarban' },
  { id: 'khagrachhari', bn: 'খাগড়াছড়ি', en: 'Khagrachhari' },
  { id: 'narsingdi', bn: 'নরসিংদী', en: 'Narsingdi' },
  { id: 'manikganj', bn: 'মানিকগঞ্জ', en: 'Manikganj' },
  { id: 'munshiganj', bn: 'মুন্সীগঞ্জ', en: 'Munshiganj' },
  { id: 'gopalganj', bn: 'গোপালগঞ্জ', en: 'Gopalganj' },
  { id: 'madaripur', bn: 'মাদারীপুর', en: 'Madaripur' },
  { id: 'rajbari', bn: 'রাজবাড়ী', en: 'Rajbari' },
  { id: 'shariatpur', bn: 'শরীয়তপুর', en: 'Shariatpur' },
  { id: 'kishoreganj', bn: 'কিশোরগঞ্জ', en: 'Kishoreganj' },
  { id: 'jamalpur', bn: 'জামালপুর', en: 'Jamalpur' },
  { id: 'netrokona', bn: 'নেত্রকোণা', en: 'Netrokona' },
  { id: 'sherpur', bn: 'শেরপুর', en: 'Sherpur' },
  { id: 'moulvibazar', bn: 'মৌলভীবাজার', en: 'Moulvibazar' },
  { id: 'habiganj', bn: 'হবিগঞ্জ', en: 'Habiganj' },
  { id: 'sunamganj', bn: 'সুনামগঞ্জ', en: 'Sunamganj' },
  { id: 'natore', bn: 'নাটোর', en: 'Natore' },
  { id: 'naogaon', bn: 'নওগাঁ', en: 'Naogaon' },
  { id: 'chapainawabganj', bn: 'চাঁপাইনবাবগঞ্জ', en: 'Chapainawabganj' },
  { id: 'sirajganj', bn: 'সিরাজগঞ্জ', en: 'Sirajganj' },
  { id: 'joypurhat', bn: 'জয়পুরহাট', en: 'Joypurhat' },
  { id: 'kushtia', bn: 'কুষ্টিয়া', en: 'Kushtia' },
  { id: 'satkhira', bn: 'সাতক্ষীরা', en: 'Satkhira' },
  { id: 'bagerhat', bn: 'বাগেরহাট', en: 'Bagerhat' },
  { id: 'jhenaidah', bn: 'ঝিনাইদহ', en: 'Jhenaidah' },
  { id: 'magura', bn: 'মাগুরা', en: 'Magura' },
  { id: 'narail', bn: 'নড়াইল', en: 'Narail' },
  { id: 'chuadanga', bn: 'চুয়াডাঙ্গা', en: 'Chuadanga' },
  { id: 'meherpur', bn: 'মেহেরপুর', en: 'Meherpur' },
  { id: 'bhola', bn: 'ভোলা', en: 'Bhola' },
  { id: 'patuakhali', bn: 'পটুয়াখালী', en: 'Patuakhali' },
  { id: 'pirojpur', bn: 'পিরোজপুর', en: 'Pirojpur' },
  { id: 'jhalokati', bn: 'ঝালকাঠি', en: 'Jhalokati' },
  { id: 'barguna', bn: 'বরগুনা', en: 'Barguna' },
  { id: 'gaibandha', bn: 'গাইবান্ধা', en: 'Gaibandha' },
  { id: 'kurigram', bn: 'কুড়িগ্রাম', en: 'Kurigram' },
  { id: 'lalmonirhat', bn: 'লালমনিরহাট', en: 'Lalmonirhat' },
  { id: 'nilphamari', bn: 'নীলফামারী', en: 'Nilphamari' },
  { id: 'panchagarh', bn: 'পঞ্চগড়', en: 'Panchagarh' },
  { id: 'thakurgaon', bn: 'ঠাকুরগাঁও', en: 'Thakurgaon' }
];

export function getDistrictName(id, lang = 'bn') {
  const d = BD_DISTRICTS.find((x) => x.id === id) || BD_DISTRICTS[0];
  return lang === 'en' ? d.en : d.bn;
}

export class LeaderboardManager {
  constructor(progress, settings) {
    this.progress = progress;
    this.settings = settings;
    this.filterDistrict = 'all';
    if (!this.progress.playerProfile) {
      this.progress.playerProfile = { name: '', district: 'dhaka' };
    }
    if (!Array.isArray(this.progress.localBoard)) {
      this.progress.localBoard = [];
    }
  }

  getProfile() {
    return this.progress.playerProfile || { name: '', district: 'dhaka' };
  }

  saveProfile(name, district) {
    const cleanName = String(name || '').trim().slice(0, 22);
    const validDist = BD_DISTRICTS.some((d) => d.id === district) ? district : 'dhaka';
    this.progress.playerProfile = { name: cleanName, district: validDist };
    saveProgress(this.progress);
  }

  isGlobalEnabled() {
    return GLOBAL_API_CONFIG.provider === 'firebase' && Boolean(GLOBAL_API_CONFIG.firebaseUrl);
  }

  async fetchGlobalMap() {
    if (!this.isGlobalEnabled()) return null;
    try {
      const base = GLOBAL_API_CONFIG.firebaseUrl.replace(/\/+$/, '');
      const res = await fetch(`${base}/leaderboard.json`, { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data || typeof data !== 'object') return [];
      const rows = Object.entries(data)
        .filter(([, e]) => e && Number.isFinite(Number(e.score)) && Number(e.score) > 0)
        .map(([key, e]) => ({
          key,
          name: String(e.name || 'Ostad').slice(0, 22),
          district: BD_DISTRICTS.some((d) => d.id === e.district) ? e.district : 'dhaka',
          score: Math.floor(Number(e.score)),
          distance: Math.max(0, Math.floor(Number(e.distance) || 0)),
          coins: Math.max(0, Math.floor(Number(e.coins) || 0)),
          passengers: Math.max(0, Math.floor(Number(e.passengers) || 0)),
          mode: String(e.mode || 'endless'),
          date: String(e.date || '')
        }))
        .sort((a, b) => b.score - a.score);
      this.globalCache = rows.slice(0, GLOBAL_TOP_LIMIT);
      return rows;
    } catch {
      return null;
    }
  }

  async fetchGlobalTop10() {
    const rows = await this.fetchGlobalMap();
    return rows ? rows.slice(0, GLOBAL_TOP_LIMIT) : null;
  }

  /**
   * Strictly maintains ONLY the Top 10 rankers worldwide:
   * - If the player does not beat #10, nothing is written.
   * - If the player qualifies, their score is added AND any displaced
   *   ranker(s) below #10 are deleted so Top 10 is cleanly replaced!
   */
  async submitGlobalIfTop10(entry) {
    if (!this.isGlobalEnabled()) return false;
    try {
      const current = await this.fetchGlobalMap();
      if (!current) return false;

      const top10 = current.slice(0, GLOBAL_TOP_LIMIT);
      const lowest = top10.length >= GLOBAL_TOP_LIMIT ? top10[GLOBAL_TOP_LIMIT - 1].score : 0;
      if (top10.length >= GLOBAL_TOP_LIMIT && entry.score <= lowest) {
        return false; // Did not beat current #10 — board unchanged
      }

      const base = GLOBAL_API_CONFIG.firebaseUrl.replace(/\/+$/, '');
      const res = await fetch(`${base}/leaderboard.json`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      });
      if (!res.ok) return false;

      // Re-read, keep ONLY the Top 10 highest rankers, and DELETE displaced #11+ entries!
      const updated = await this.fetchGlobalMap();
      if (updated && updated.length > GLOBAL_TOP_LIMIT) {
        const overflow = updated.slice(GLOBAL_TOP_LIMIT);
        await Promise.all(
          overflow.map((row) =>
            fetch(`${base}/leaderboard/${encodeURIComponent(row.key)}.json`, {
              method: 'DELETE'
            }).catch(() => {})
          )
        );
        this.globalCache = updated.slice(0, GLOBAL_TOP_LIMIT);
      }
      return true;
    } catch {
      return false;
    }
  }

  recordRun({ score, distance, coins, mode, passengers = 0 }) {
    if (!Number.isFinite(score) || score <= 0) return;
    const prof = this.getProfile();
    const fallbackName = this.settings.lang === 'en' ? 'Guest Ostad' : 'অতিথি ওস্তাদ';
    const entry = {
      name: prof.name || fallbackName,
      district: prof.district || 'dhaka',
      score: Math.floor(score),
      distance: Math.floor(distance),
      coins: Math.floor(coins),
      passengers: Math.floor(passengers),
      mode: mode || 'endless',
      date: new Date().toLocaleDateString('en-GB')
    };
    this.progress.localBoard.push(entry);
    this.progress.localBoard.sort((a, b) => b.score - a.score);
    this.progress.localBoard = this.progress.localBoard.slice(0, GLOBAL_TOP_LIMIT);
    saveProgress(this.progress);

    // Push asynchronously to shared worldwide Top 10 if configured!
    if (this.isGlobalEnabled()) {
      this.submitGlobalIfTop10(entry);
    }
  }

  populateDistrictSelect(selectEl, includeAll = false, lang = 'bn', allLabel = 'All Districts') {
    if (!selectEl) return;
    const prev = selectEl.value;
    selectEl.innerHTML = '';
    if (includeAll) {
      const opt = document.createElement('option');
      opt.value = 'all';
      opt.textContent = allLabel;
      selectEl.appendChild(opt);
    }
    for (const d of BD_DISTRICTS) {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = lang === 'en' ? d.en : d.bn;
      selectEl.appendChild(opt);
    }
    if (prev && [...selectEl.options].some((o) => o.value === prev)) {
      selectEl.value = prev;
    }
  }

  render(container, nameInput, distSelect, filterSelect, dict) {
    const lang = this.settings.lang;
    const prof = this.getProfile();

    this.populateDistrictSelect(distSelect, false, lang);
    this.populateDistrictSelect(filterSelect, true, lang, dict.allDistricts);

    if (nameInput) nameInput.value = prof.name || '';
    if (distSelect) distSelect.value = prof.district || 'dhaka';
    if (filterSelect) filterSelect.value = this.filterDistrict;

    const sourceList = (this.isGlobalEnabled() && Array.isArray(this.globalCache))
      ? this.globalCache
      : (this.progress.localBoard || []);

    const list = sourceList
      .filter((e) => this.filterDistrict === 'all' || e.district === this.filterDistrict)
      .sort((a, b) => b.score - a.score)
      .slice(0, GLOBAL_TOP_LIMIT);

    container.innerHTML = '';
    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'lb-empty';
      empty.textContent = dict.lbEmpty;
      container.appendChild(empty);
      return;
    }

    list.forEach((entry, idx) => {
      const rank = idx + 1;
      const row = document.createElement('div');
      row.className = `lb-row${rank <= 3 ? ` lb-top-${rank}` : ''}`;

      const badge = document.createElement('div');
      badge.className = 'lb-rank';
      badge.textContent = `#${rank}`;

      const info = document.createElement('div');
      info.className = 'lb-info';
      const distName = getDistrictName(entry.district, lang);
      info.innerHTML = `
        <strong>${this.escape(entry.name)}</strong>
        <span class="lb-meta">${this.escape(distName)} • ${entry.distance}m • ৳${entry.coins}</span>
      `;

      const scoreEl = document.createElement('div');
      scoreEl.className = 'lb-score';
      scoreEl.textContent = String(entry.score);

      row.append(badge, info, scoreEl);
      container.appendChild(row);
    });
  }

  escape(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }
}
