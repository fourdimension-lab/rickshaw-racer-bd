/**
 * Authentic 1990s Bangladeshi Traditional Crafts & Heritage Collection (`কারুশিল্প`).
 * 12 hand-drawn Canvas illustrations + interactive sound cues + equippable rickshaw charms.
 */
import { saveProgress } from './storage.js';

export const CRAFTS_DATA = [
  { id: 'nakshi_kantha', env: 'village', sound: 'breeze', color: '#B8402F', price: 0, starter: true },
  { id: 'matir_tea',     env: 'dhaka',   sound: 'tea',    color: '#C96838', price: 60 },
  { id: 'shokher_hari',  env: 'bazaar',  sound: 'clay',   color: '#D99B26', price: 90 },
  { id: 'kagojer_nouka', env: 'rainy',   sound: 'splash', color: '#2A8C82', price: 80 },
  { id: 'ektara',        env: 'village', sound: 'ektara', color: '#A66E12', price: 140 },
  { id: 'shital_pati',   env: 'village', sound: 'breeze', color: '#8C6848', price: 110 },
  { id: 'tepa_putul',    env: 'bazaar',  sound: 'clay',   color: '#B8402F', price: 120 },
  { id: 'jamdani',       env: 'dhaka',   sound: 'breeze', color: '#235A8C', price: 180 },
  { id: 'bamboo_kula',   env: 'village', sound: 'clay',   color: '#D99B26', price: 100 },
  { id: 'rickshaw_art',  env: 'dhaka',   sound: 'bell',   color: '#1E4D3B', price: 160 },
  { id: 'brass_bangles', env: 'bazaar',  sound: 'tea',    color: '#E0AC28', price: 130 },
  { id: 'talpatar_pakha',env: 'highway', sound: 'breeze', color: '#4B8B46', price: 100 }
];

export function getCraftById(id) {
  return CRAFTS_DATA.find((c) => c.id === id) || null;
}

/**
 * Draw detailed original Canvas art for any of the 12 traditional Bangladeshi crafts.
 * Centered inside a w x h frame with gentle idle animation.
 */
export function drawCraftArt(ctx, craftId, w, h, time = 0, shouldClear = true) {
  if (shouldClear) ctx.clearRect(0, 0, w, h);
  const cx = shouldClear ? w / 2 : 0;
  const cy = shouldClear ? h / 2 : 0;
  const s = Math.min(w, h) / 100;

  ctx.save();
  ctx.translate(cx, cy + Math.sin(time * 2.8) * 1.8 * s);
  ctx.scale(s, s);

  // Subtle decorative cream halo disc
  ctx.fillStyle = 'rgba(255, 248, 230, 0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, 41, 0, Math.PI * 2);
  ctx.fill();

  switch (craftId) {
    case 'nakshi_kantha': {
      ctx.rotate(-0.08);
      ctx.fillStyle = '#F4E7CE';
      ctx.strokeStyle = '#B8402F';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-30, -24, 60, 48, 5);
      ctx.fill();
      ctx.stroke();
      // Dashed running stitches
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#1E4D3B';
      ctx.lineWidth = 2;
      ctx.strokeRect(-24, -18, 48, 36);
      ctx.setLineDash([]);
      // Center embroidered floral diamond
      ctx.fillStyle = '#B8402F';
      ctx.beginPath();
      ctx.moveTo(0, -14); ctx.lineTo(14, 0); ctx.lineTo(0, 14); ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F2C94C';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      // Corner stitch dots
      ctx.fillStyle = '#2A8C82';
      for (const [dx, dy] of [[-18, -12], [18, -12], [-18, 12], [18, 12]]) {
        ctx.beginPath(); ctx.arc(dx, dy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }

    case 'matir_tea': {
      // Animated steam curls
      ctx.strokeStyle = 'rgba(255, 250, 238, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        const wave = Math.sin(time * 4 + i) * 3.5;
        ctx.beginPath();
        ctx.moveTo(i * 9, -18);
        ctx.quadraticCurveTo(i * 9 + wave, -28, i * 9 - wave * 0.5, -36);
        ctx.stroke();
      }
      // Clay cup (`মাটির ভাঁড়`)
      ctx.fillStyle = '#C96838';
      ctx.strokeStyle = '#5E2C14';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-22, -12);
      ctx.lineTo(-16, 26);
      ctx.quadraticCurveTo(0, 32, 16, 26);
      ctx.lineTo(22, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cream painted band
      ctx.strokeStyle = '#F2C94C';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-19, 4); ctx.lineTo(19, 4);
      ctx.moveTo(-17, 13); ctx.lineTo(17, 13);
      ctx.stroke();
      // Milky tea top ellipse
      ctx.fillStyle = '#9E582C';
      ctx.strokeStyle = '#5E2C14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -12, 22, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'shokher_hari': {
      // Painted festive clay pot (`শখের হাঁড়ি`)
      ctx.fillStyle = '#C95A2B';
      ctx.strokeStyle = '#4A1F0F';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 6, 26, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Neck & flared rim
      ctx.fillStyle = '#B8402F';
      ctx.beginPath();
      ctx.roundRect(-14, -24, 28, 13, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F2C94C';
      ctx.beginPath();
      ctx.ellipse(0, -24, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Folk stripe waves
      ctx.strokeStyle = '#F2C94C';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 6, 22, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
      ctx.strokeStyle = '#F4E7CE';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = -18; x <= 18; x += 9) {
        ctx.arc(x, 6, 3.2, 0, Math.PI * 2);
      }
      ctx.stroke();
      // Black dot motifs
      ctx.fillStyle = '#1E4D3B';
      ctx.beginPath();
      ctx.arc(-8, -3, 3, 0, Math.PI * 2);
      ctx.arc(8, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'kagojer_nouka': {
      // Gentle water bobbing
      ctx.rotate(Math.sin(time * 3.5) * 0.08);
      // Ripple beneath
      ctx.strokeStyle = '#2A8C82';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 22, 29, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Paper sail peak
      ctx.fillStyle = '#FFF8E8';
      ctx.strokeStyle = '#2A8C82';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(15, 6);
      ctx.lineTo(-15, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Folded boat hull
      ctx.fillStyle = '#F4E7CE';
      ctx.beginPath();
      ctx.moveTo(-36, -2);
      ctx.lineTo(36, -2);
      ctx.lineTo(20, 18);
      ctx.lineTo(-20, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner fold line
      ctx.strokeStyle = '#B8402F';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-20, 18); ctx.lineTo(0, -2); ctx.lineTo(20, 18);
      ctx.stroke();
      break;
    }

    case 'ektara': {
      ctx.rotate(-0.28 + Math.sin(time * 3) * 0.05);
      // Twin bamboo arms
      ctx.strokeStyle = '#8C5E28';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-7, 10); ctx.lineTo(-11, -30);
      ctx.moveTo(7, 10); ctx.lineTo(11, -30);
      ctx.stroke();
      // Tuning peg
      ctx.fillStyle = '#5C3A16';
      ctx.beginPath();
      ctx.roundRect(-16, -34, 32, 8, 3);
      ctx.fill();
      ctx.fillStyle = '#F2C94C';
      ctx.beginPath();
      ctx.arc(0, -30, 4, 0, Math.PI * 2);
      ctx.fill();
      // Vibrating single string
      const vib = Math.sin(time * 28) * 1.4;
      ctx.strokeStyle = '#F4E7CE';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.quadraticCurveTo(vib, -4, 0, 18);
      ctx.stroke();
      // Gourd resonator (`লাউ`)
      ctx.fillStyle = '#C98A32';
      ctx.strokeStyle = '#4A2B0D';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 18, 17, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Painted decorative ring on gourd
      ctx.strokeStyle = '#B8402F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 18, 9, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'shital_pati': {
      ctx.rotate(-0.1);
      ctx.fillStyle = '#D9BE8C';
      ctx.strokeStyle = '#6E4B32';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-30, -20, 60, 40, 4);
      ctx.fill();
      ctx.stroke();
      // Woven checkerboard strips
      ctx.fillStyle = '#A86E3C';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          if ((r + c) % 2 === 0) {
            ctx.fillRect(-26 + c * 9, -16 + r * 8.5, 7, 6.5);
          }
        }
      }
      // Red decorative trim borders
      ctx.fillStyle = '#B8402F';
      ctx.fillRect(-30, -20, 6, 40);
      ctx.fillRect(24, -20, 6, 40);
      break;
    }

    case 'tepa_putul': {
      // Iconic terracotta pinched clay doll (`টেপা পুতুল`)
      ctx.fillStyle = '#C96838';
      ctx.strokeStyle = '#5C2410';
      ctx.lineWidth = 2.4;
      // Flared skirt base
      ctx.beginPath();
      ctx.moveTo(-20, 28);
      ctx.quadraticCurveTo(-14, -4, 0, -6);
      ctx.quadraticCurveTo(14, -4, 20, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Round pinched head
      ctx.beginPath();
      ctx.arc(0, -16, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Painted folk crown / bindi
      ctx.fillStyle = '#F2C94C';
      ctx.beginPath();
      ctx.moveTo(-9, -23); ctx.lineTo(0, -34); ctx.lineTo(9, -23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Painted eyes & white stripes
      ctx.fillStyle = '#1E2420';
      ctx.beginPath();
      ctx.arc(-4, -17, 1.8, 0, Math.PI * 2);
      ctx.arc(4, -17, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B8402F';
      ctx.beginPath();
      ctx.arc(0, -20, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F4E7CE';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, 10); ctx.lineTo(12, 10);
      ctx.moveTo(-15, 20); ctx.lineTo(15, 20);
      ctx.stroke();
      break;
    }

    case 'jamdani': {
      // Folded Dhakai Jamdani fabric swatch with geometric looms
      ctx.fillStyle = '#235A8C';
      ctx.strokeStyle = '#F2C94C';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-28, -24, 56, 48, 5);
      ctx.fill();
      ctx.stroke();
      // Diagonal geometric weave motifs
      ctx.strokeStyle = '#F2C94C';
      ctx.lineWidth = 2;
      for (const [dx, dy] of [[-13, -10], [13, -10], [0, 0], [-13, 12], [13, 12]]) {
        ctx.beginPath();
        ctx.moveTo(dx, dy - 7); ctx.lineTo(dx + 7, dy); ctx.lineTo(dx, dy + 7); ctx.lineTo(dx - 7, dy);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.fillStyle = '#F4E7CE';
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'bamboo_kula': {
      // Painted winnowing tray (`নকশী কুলা`)
      ctx.fillStyle = '#E0BE7A';
      ctx.strokeStyle = '#6E4B32';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-26, -24);
      ctx.lineTo(26, -24);
      ctx.quadraticCurveTo(30, 12, 0, 28);
      ctx.quadraticCurveTo(-30, 12, -26, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Folk red & green alpana arcs
      ctx.strokeStyle = '#B8402F';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -4, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#1E4D3B';
      ctx.beginPath();
      ctx.arc(0, -4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F2C94C';
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'rickshaw_art': {
      // Mini painted tin plaque (`রিকশা পেইন্টিং`)
      ctx.fillStyle = '#1E4D3B';
      ctx.strokeStyle = '#F2C94C';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-30, -22, 60, 44, 6);
      ctx.fill();
      ctx.stroke();
      // Vivid lotus burst
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? '#E04D3B' : '#46B1A6';
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 11, Math.sin(a) * 10, 9, 4.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#F2C94C';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'brass_bangles': {
      // Overlapping glass & brass bangles (`চুড়ি`)
      const rings = [
        { x: -12, y: 2, col: '#B8402F' },
        { x: 10,  y: -2, col: '#2A8C82' },
        { x: 0,   y: 5, col: '#F2C94C' }
      ];
      for (const r of rings) {
        ctx.strokeStyle = '#1E2420';
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = r.col;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 17, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'talpatar_pakha': {
      ctx.rotate(Math.sin(time * 4) * 0.22);
      // Bamboo handle
      ctx.strokeStyle = '#7A4F22';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 4); ctx.lineTo(0, 32);
      ctx.stroke();
      // Woven palm leaf disc (`তালপাতার পাখা`)
      ctx.fillStyle = '#E6C674';
      ctx.strokeStyle = '#B8402F';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, -10, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Inner green weave star
      ctx.fillStyle = '#2A7B4F';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 10, -10 + Math.sin(a) * 10, 7, 3.2, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#B8402F';
      ctx.beginPath();
      ctx.arc(0, -10, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

/**
 * Draw a special traditional Bangladeshi street collectible on the road:
 * - 'tea' (steaming Matir Bhanr clay cup tea)
 * - 'jhalmuri' (crispy street paper cone)
 * - 'boat' (rainy-day paper boat)
 * - 'craftbox' (mysterious Nakshi craft parcel that unlocks a craft!)
 */
export function drawStreetCraftPickup(ctx, pickup, time = 0) {
  const { kind = 'tea', phase = 0 } = pickup;
  const hover = Math.sin(time * 4.5 + phase) * 4.5;

  ctx.save();
  // Soft shadow
  ctx.fillStyle = 'rgba(18, 28, 22, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -24 + hover);

  // Warm golden aura halo
  const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 29);
  halo.addColorStop(0, kind === 'craftbox' ? 'rgba(255, 226, 112, 0.58)' : 'rgba(244, 212, 148, 0.42)');
  halo.addColorStop(1, 'rgba(255, 226, 112, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 29, 0, Math.PI * 2);
  ctx.fill();

  // Backing enamel disc
  ctx.fillStyle = kind === 'craftbox' ? '#B8402F' : '#F4E7CE';
  ctx.strokeStyle = kind === 'craftbox' ? '#F2C94C' : '#1E4D3B';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (kind === 'tea') {
    ctx.scale(0.55, 0.55);
    drawCraftArt(ctx, 'matir_tea', 80, 80, time, false);
  } else if (kind === 'boat') {
    ctx.scale(0.58, 0.58);
    drawCraftArt(ctx, 'kagojer_nouka', 80, 80, time, false);
  } else if (kind === 'jhalmuri') {
    // Classic paper cone filled with golden jhalmuri!
    ctx.fillStyle = '#E6D2A8';
    ctx.strokeStyle = '#6E4B32';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(10, -4);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Newspaper ink stripes
    ctx.strokeStyle = '#8C7A62';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-6, 1); ctx.lineTo(6, 1);
    ctx.moveTo(-4, 6); ctx.lineTo(4, 6);
    ctx.stroke();
    // Crunchy puffed rice mound + chili flecks
    ctx.fillStyle = '#F2C94C';
    ctx.beginPath();
    ctx.arc(-4, -6, 5.5, 0, Math.PI * 2);
    ctx.arc(4, -6, 5.5, 0, Math.PI * 2);
    ctx.arc(0, -10, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#B8402F';
    ctx.beginPath();
    ctx.arc(-2, -9, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -7, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Gift/Craft parcel tied with golden ribbon
    ctx.fillStyle = '#F2C94C';
    ctx.strokeStyle = '#1E4D3B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-11, -10, 22, 20, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B8402F';
    ctx.fillRect(-3, -10, 6, 20);
    ctx.fillRect(-11, -3, 22, 6);
    ctx.fillStyle = '#FFF6D8';
    ctx.beginPath();
    ctx.arc(0, -10, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** Draw tiny hanging craft charm swinging from player rickshaw rear corner */
export function drawRickshawCharm(ctx, craftId, time = 0, sway = 0) {
  if (!craftId || craftId === 'none') return;
  ctx.save();
  ctx.translate(22, -45);
  ctx.rotate(sway * 0.5 + Math.sin(time * 5.2) * 0.14);
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 8);
  ctx.stroke();
  ctx.translate(0, 14);
  ctx.scale(0.24, 0.24);
  drawCraftArt(ctx, craftId, 80, 80, time, false);
  ctx.restore();
}

export class CraftsManager {
  constructor(progress, settings, audio, onCharmChange, onToast) {
    this.progress = progress;
    this.settings = settings;
    this.audio = audio;
    this.onCharmChange = onCharmChange;
    this.onToast = onToast;
    this.previews = [];
    this.animTime = 0;
  }

  playCraftSound(soundKind) {
    if (!this.audio) return;
    this.audio.unlock();
    if (soundKind === 'ektara') this.audio.playEktara();
    else if (soundKind === 'clay') this.audio.playClayTap();
    else if (soundKind === 'tea') this.audio.playTeaSip();
    else if (soundKind === 'splash') this.audio.playSplash();
    else if (soundKind === 'bell') this.audio.playBell();
    else this.audio.playBreeze();
  }

  unlockRandomCraft(dict) {
    const locked = CRAFTS_DATA.filter((c) => !this.progress.unlockedCrafts.includes(c.id));
    if (locked.length === 0) return null;
    const pick = locked[Math.floor(Math.random() * locked.length)];
    this.progress.unlockedCrafts.push(pick.id);
    saveProgress(this.progress);
    const meta = (dict.craftsData && dict.craftsData[pick.id]) || { name: pick.id };
    this.onToast(dict.craftUnlocked, meta.name);
    return pick;
  }

  render(container, progressEl, dict) {
    const unlockedSet = new Set(this.progress.unlockedCrafts || ['nakshi_kantha']);
    const equipped = this.progress.equippedCharm || 'none';

    if (progressEl) {
      progressEl.textContent = `${unlockedSet.size} / ${CRAFTS_DATA.length}`;
    }

    container.innerHTML = '';
    this.previews = [];

    for (const craft of CRAFTS_DATA) {
      const unlocked = unlockedSet.has(craft.id);
      const isCharm = equipped === craft.id;
      const meta = (dict.craftsData && dict.craftsData[craft.id]) || { name: craft.id, desc: '', region: '' };

      const card = document.createElement('div');
      card.className = `craft-card${unlocked ? ' unlocked' : ' locked'}${isCharm ? ' charm-active' : ''}`;

      const canvas = document.createElement('canvas');
      canvas.width = 132;
      canvas.height = 104;
      canvas.title = unlocked ? dict.craftTapTry : dict.locked;
      canvas.style.cursor = unlocked ? 'pointer' : 'default';
      drawCraftArt(canvas.getContext('2d'), craft.id, canvas.width, canvas.height, this.animTime);

      if (unlocked) {
        canvas.addEventListener('click', () => {
          this.playCraftSound(craft.sound);
          card.classList.remove('craft-bounce');
          void card.offsetWidth;
          card.classList.add('craft-bounce');
        });
      }
      this.previews.push({ canvas, ctx: canvas.getContext('2d'), id: craft.id });

      const title = document.createElement('div');
      title.className = 'craft-title';
      title.textContent = meta.name;

      const region = document.createElement('div');
      region.className = 'craft-region';
      region.textContent = meta.region;

      const desc = document.createElement('p');
      desc.className = 'craft-desc';
      desc.textContent = meta.desc;

      const actions = document.createElement('div');
      actions.className = 'craft-actions';

      if (unlocked) {
        const tryBtn = document.createElement('button');
        tryBtn.type = 'button';
        tryBtn.className = 'btn-vintage btn-secondary craft-mini-btn';
        tryBtn.textContent = dict.craftTryBtn;
        tryBtn.addEventListener('click', () => {
          this.playCraftSound(craft.sound);
          card.classList.remove('craft-bounce');
          void card.offsetWidth;
          card.classList.add('craft-bounce');
        });

        const charmBtn = document.createElement('button');
        charmBtn.type = 'button';
        charmBtn.className = isCharm ? 'btn-vintage btn-outline craft-mini-btn' : 'btn-vintage btn-play craft-mini-btn';
        charmBtn.textContent = isCharm ? dict.charmRemove : dict.charmHang;
        charmBtn.addEventListener('click', () => {
          this.audio.unlock();
          this.audio.playBell();
          this.progress.equippedCharm = isCharm ? 'none' : craft.id;
          saveProgress(this.progress);
          this.onCharmChange();
          this.render(container, progressEl, dict);
        });

        actions.append(tryBtn, charmBtn);
      } else {
        const canAfford = this.progress.walletCoins >= craft.price;
        const buyBtn = document.createElement('button');
        buyBtn.type = 'button';
        buyBtn.className = canAfford ? 'btn-vintage btn-play craft-mini-btn' : 'btn-vintage btn-outline craft-mini-btn';
        buyBtn.textContent = `${dict.unlock} • ৳${craft.price}`;
        buyBtn.addEventListener('click', () => {
          this.audio.unlock();
          if (this.progress.walletCoins < craft.price) {
            this.audio.playClick();
            this.onToast(dict.locked, dict.notEnoughCoins);
            return;
          }
          this.progress.walletCoins -= craft.price;
          this.progress.unlockedCrafts.push(craft.id);
          this.progress.equippedCharm = craft.id;
          saveProgress(this.progress);
          this.playCraftSound(craft.sound);
          this.onToast(dict.craftUnlocked, meta.name);
          this.onCharmChange();
          this.render(container, progressEl, dict);
        });
        actions.append(buyBtn);
      }

      card.append(canvas, title, region, desc, actions);
      container.appendChild(card);
    }
  }

  tickPreviews(dt) {
    this.animTime += dt;
    for (const entry of this.previews) {
      drawCraftArt(entry.ctx, entry.id, entry.canvas.width, entry.canvas.height, this.animTime);
    }
  }
}
