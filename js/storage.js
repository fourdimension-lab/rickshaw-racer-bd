/**
 * Versioned LocalStorage persistence with graceful corruption/quota handling.
 */
const STORAGE_KEY = 'rickshaw_racer_bd_v1';

export const DEFAULT_SAVE = {
  version: 1,
  bestScore: 0,
  bestDistance: 0,
  bestCoinsRun: 0,
  modeBests: {
    endless: 0,
    time: 0,
    collector: 0,
    tour: 0
  },
  totalCoins: 0,
  walletCoins: 0,
  totalGames: 0,
  totalPassed: 0,
  unlockedSkins: ['classic'],
  selectedSkin: 'classic',
  unlockedCrafts: ['nakshi_kantha'],
  equippedCharm: 'nakshi_kantha',
  playerProfile: { name: '', district: 'dhaka' },
  localBoard: [],
  daily: null,
  selectedMode: 'endless',
  achievements: [],
  settings: {
    language: 'bn',
    music: true,
    sfx: true,
    volume: 0.75,
    quality: 'high',
    reducedMotion: false,
    sensitivity: 'medium'
  }
};

let memoryFallback = null;

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function sanitizeSave(raw) {
  const clean = deepClone(DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') return clean;

  if (Number.isFinite(raw.bestScore) && raw.bestScore >= 0) clean.bestScore = Math.floor(raw.bestScore);
  if (Number.isFinite(raw.bestDistance) && raw.bestDistance >= 0) clean.bestDistance = Math.floor(raw.bestDistance);
  if (Number.isFinite(raw.bestCoinsRun) && raw.bestCoinsRun >= 0) clean.bestCoinsRun = Math.floor(raw.bestCoinsRun);
  if (Number.isFinite(raw.totalCoins) && raw.totalCoins >= 0) clean.totalCoins = Math.floor(raw.totalCoins);
  if (Number.isFinite(raw.walletCoins) && raw.walletCoins >= 0) clean.walletCoins = Math.floor(raw.walletCoins);
  if (Number.isFinite(raw.totalGames) && raw.totalGames >= 0) clean.totalGames = Math.floor(raw.totalGames);
  if (Number.isFinite(raw.totalPassed) && raw.totalPassed >= 0) clean.totalPassed = Math.floor(raw.totalPassed);

  if (raw.modeBests && typeof raw.modeBests === 'object') {
    for (const m of Object.keys(clean.modeBests)) {
      if (Number.isFinite(raw.modeBests[m]) && raw.modeBests[m] >= 0) {
        clean.modeBests[m] = Math.floor(raw.modeBests[m]);
      }
    }
  }

  if (Array.isArray(raw.unlockedSkins)) {
    const unique = [...new Set(raw.unlockedSkins.filter((s) => typeof s === 'string'))];
    if (!unique.includes('classic')) unique.unshift('classic');
    clean.unlockedSkins = unique;
  }

  if (typeof raw.selectedSkin === 'string' && clean.unlockedSkins.includes(raw.selectedSkin)) {
    clean.selectedSkin = raw.selectedSkin;
  }

  if (Array.isArray(raw.unlockedCrafts)) {
    const uniqCrafts = [...new Set(raw.unlockedCrafts.filter((c) => typeof c === 'string'))];
    if (!uniqCrafts.includes('nakshi_kantha')) uniqCrafts.unshift('nakshi_kantha');
    clean.unlockedCrafts = uniqCrafts;
  }

  if (typeof raw.equippedCharm === 'string') {
    clean.equippedCharm = (raw.equippedCharm === 'none' || clean.unlockedCrafts.includes(raw.equippedCharm))
      ? raw.equippedCharm
      : 'nakshi_kantha';
  }

  if (raw.playerProfile && typeof raw.playerProfile === 'object') {
    clean.playerProfile = {
      name: typeof raw.playerProfile.name === 'string' ? raw.playerProfile.name.slice(0, 22) : '',
      district: typeof raw.playerProfile.district === 'string' ? raw.playerProfile.district : 'dhaka'
    };
  }

  if (Array.isArray(raw.localBoard)) {
    clean.localBoard = raw.localBoard
      .filter((e) => e && Number.isFinite(e.score) && e.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((e) => ({
        name: typeof e.name === 'string' ? e.name.slice(0, 22) : 'Ostad',
        district: typeof e.district === 'string' ? e.district : 'dhaka',
        score: Math.floor(e.score),
        distance: Math.max(0, Math.floor(Number(e.distance) || 0)),
        coins: Math.max(0, Math.floor(Number(e.coins) || 0)),
        passengers: Math.max(0, Math.floor(Number(e.passengers) || 0)),
        mode: typeof e.mode === 'string' ? e.mode : 'endless',
        date: typeof e.date === 'string' ? e.date : ''
      }));
  }

  if (raw.daily && typeof raw.daily === 'object' && typeof raw.daily.date === 'string' && Array.isArray(raw.daily.items)) {
    clean.daily = {
      date: raw.daily.date,
      items: raw.daily.items.slice(0, 3).filter((i) => i && typeof i.id === 'string').map((i) => ({
        id: i.id,
        metric: typeof i.metric === 'string' ? i.metric : 'coins',
        target: Math.max(1, Number(i.target) || 1),
        reward: Math.max(10, Number(i.reward) || 50),
        value: Math.max(0, Number(i.value) || 0),
        claimed: !!i.claimed
      }))
    };
  }

  if (['endless', 'time', 'collector', 'tour'].includes(raw.selectedMode)) {
    clean.selectedMode = raw.selectedMode;
  }

  if (Array.isArray(raw.achievements)) {
    clean.achievements = [...new Set(raw.achievements.filter((a) => typeof a === 'string'))];
  }

  if (raw.settings && typeof raw.settings === 'object') {
    const s = raw.settings;
    if (s.language === 'bn' || s.language === 'en') clean.settings.language = s.language;
    if (typeof s.music === 'boolean') clean.settings.music = s.music;
    if (typeof s.sfx === 'boolean') clean.settings.sfx = s.sfx;
    if (Number.isFinite(s.volume)) clean.settings.volume = Math.max(0, Math.min(1, s.volume));
    if (['high', 'medium', 'low'].includes(s.quality)) clean.settings.quality = s.quality;
    if (typeof s.reducedMotion === 'boolean') clean.settings.reducedMotion = s.reducedMotion;
    if (['low', 'medium', 'high'].includes(s.sensitivity)) clean.settings.sensitivity = s.sensitivity;
  }

  return clean;
}

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = deepClone(DEFAULT_SAVE);
      // Respect OS reduced motion on first visit
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        fresh.settings.reducedMotion = true;
      }
      return fresh;
    }
    return sanitizeSave(JSON.parse(raw));
  } catch {
    return memoryFallback ? deepClone(memoryFallback) : deepClone(DEFAULT_SAVE);
  }
}

export function saveProgress(data) {
  const sanitized = sanitizeSave(data);
  memoryFallback = deepClone(sanitized);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    return true;
  } catch {
    return false;
  }
}

export function resetProgress(preserveSettings = true, currentSettings = null) {
  const fresh = deepClone(DEFAULT_SAVE);
  if (preserveSettings && currentSettings) {
    fresh.settings = { ...fresh.settings, ...currentSettings };
  }
  saveProgress(fresh);
  return fresh;
}
