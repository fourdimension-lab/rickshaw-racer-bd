/**
 * Pooled particle & visual effects system for smooth budget-Android performance.
 * Handles dust puffs, coin bursts, sparks, rain streaks, falling leaves,
 * speed lines, floating score popups, and damped camera shake.
 */
const MAX_PARTICLES = 120;
const MAX_RAIN = 90;
const MAX_LEAVES = 22;
const MAX_TEXTS = 18;

export class EffectsManager {
  constructor() {
    // Pre-allocated object pools (zero GC churn during gameplay)
    this.particles = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false, x: 0, y: 0, vx: 0, vy: 0, size: 4, life: 0, maxLife: 1, color: '#fff', gravity: 0
    }));
    this.floatingTexts = Array.from({ length: MAX_TEXTS }, () => ({
      active: false, x: 0, y: 0, vy: -55, text: '', color: '#F2C94C', life: 0, maxLife: 0.9, size: 18
    }));
    this.rain = Array.from({ length: MAX_RAIN }, () => ({
      x: Math.random(), y: Math.random(), len: 14 + Math.random() * 14, speed: 1.4 + Math.random() * 0.7
    }));
    this.leaves = Array.from({ length: MAX_LEAVES }, () => ({
      x: Math.random(), y: Math.random(), size: 4 + Math.random() * 4,
      vx: -0.06 + Math.random() * 0.12, vy: 0.14 + Math.random() * 0.14,
      rot: Math.random() * Math.PI * 2, vrot: -2 + Math.random() * 4,
      color: Math.random() > 0.45 ? '#C99534' : '#58863A'
    }));

    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.flashAlpha = 0;
    this.flashColor = '#FFF5D6';
  }

  reset() {
    for (const p of this.particles) p.active = false;
    for (const t of this.floatingTexts) t.active = false;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.flashAlpha = 0;
  }

  triggerShake(intensity = 10, duration = 0.28) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  triggerFlash(color = '#FFF5D6', alpha = 0.35) {
    this.flashColor = color;
    this.flashAlpha = Math.max(this.flashAlpha, alpha);
  }

  spawnParticle(x, y, vx, vy, size, maxLife, color, gravity = 0) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x; p.y = y; p.vx = vx; p.vy = vy;
        p.size = size; p.life = maxLife; p.maxLife = maxLife;
        p.color = color; p.gravity = gravity;
        return;
      }
    }
  }

  spawnCoinBurst(x, y, isGolden = false, scale = 1) {
    const count = Math.max(4, Math.round((isGolden ? 14 : 9) * scale));
    const colA = isGolden ? '#FFE97F' : '#F2C94C';
    const colB = isGolden ? '#FFFFFF' : '#E89B2D';
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.35;
      const spd = 70 + Math.random() * 115;
      this.spawnParticle(
        x, y,
        Math.cos(a) * spd,
        Math.sin(a) * spd - 35,
        isGolden ? 5.5 : 4.2,
        0.38 + Math.random() * 0.22,
        i % 2 === 0 ? colA : colB,
        240
      );
    }
  }

  spawnDust(x, y, scale = 1) {
    if (Math.random() > 0.45 * scale) return;
    this.spawnParticle(
      x + (Math.random() - 0.5) * 26,
      y - 2,
      (Math.random() - 0.5) * 42,
      -20 - Math.random() * 24,
      5 + Math.random() * 5,
      0.35 + Math.random() * 0.18,
      'rgba(218, 188, 146, 0.58)',
      -12
    );
  }

  spawnSplash(x, y, scale = 1) {
    const count = Math.max(4, Math.round(10 * scale));
    for (let i = 0; i < count; i++) {
      this.spawnParticle(
        x + (Math.random() - 0.5) * 28,
        y,
        (Math.random() - 0.5) * 140,
        -70 - Math.random() * 110,
        3.5 + Math.random() * 2.5,
        0.34 + Math.random() * 0.16,
        'rgba(182, 224, 245, 0.85)',
        320
      );
    }
  }

  spawnCollisionSparks(x, y, scale = 1) {
    const count = Math.max(6, Math.round(18 * scale));
    const colors = ['#F2C94C', '#E65C41', '#FFFFFF', '#D99B26'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 190;
      this.spawnParticle(
        x, y,
        Math.cos(a) * spd,
        Math.sin(a) * spd - 60,
        4 + Math.random() * 4,
        0.42 + Math.random() * 0.25,
        colors[i % colors.length],
        340
      );
    }
  }

  spawnFloatingText(x, y, text, color = '#F2C94C', size = 18) {
    for (let i = 0; i < MAX_TEXTS; i++) {
      const ft = this.floatingTexts[i];
      if (!ft.active) {
        ft.active = true;
        ft.x = x; ft.y = y; ft.vy = -58;
        ft.text = text; ft.color = color;
        ft.life = 0.88; ft.maxLife = 0.88; ft.size = size;
        return;
      }
    }
  }

  update(dt, envWeather, w, h, speedRatio = 1, particleScale = 1) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeIntensity = 0;
    }
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.9);
    }

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = 0; i < MAX_TEXTS; i++) {
      const ft = this.floatingTexts[i];
      if (!ft.active) continue;
      ft.life -= dt;
      if (ft.life <= 0) { ft.active = false; continue; }
      ft.y += ft.vy * dt;
      ft.vy *= 0.96;
    }

    if (envWeather === 'rain') {
      const count = Math.round(MAX_RAIN * particleScale);
      for (let i = 0; i < count; i++) {
        const r = this.rain[i];
        r.y += r.speed * dt * (0.9 + speedRatio * 0.25);
        r.x -= 0.12 * dt;
        if (r.y > 1.05 || r.x < -0.05) {
          r.y = -0.05 - Math.random() * 0.15;
          r.x = Math.random() * 1.15;
        }
      }
    } else if (envWeather === 'leaves') {
      const count = Math.round(MAX_LEAVES * particleScale);
      for (let i = 0; i < count; i++) {
        const l = this.leaves[i];
        l.y += l.vy * dt;
        l.x += (l.vx + Math.sin(l.rot) * 0.04) * dt;
        l.rot += l.vrot * dt;
        if (l.y > 1.05 || l.x < -0.05 || l.x > 1.05) {
          l.y = -0.06;
          l.x = Math.random();
        }
      }
    }
    void w; void h;
  }

  getShakeOffset(reducedMotion = false) {
    if (reducedMotion || this.shakeTime <= 0) return { x: 0, y: 0 };
    const m = this.shakeIntensity * (this.shakeTime / 0.28);
    return {
      x: (Math.random() - 0.5) * 2 * m,
      y: (Math.random() - 0.5) * 2 * m * 0.7
    };
  }

  renderWorld(ctx, w, h, envWeather, speedBoost = false, reducedMotion = false, particleScale = 1) {
    // Particles (dust, bursts, sparks)
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.45 + alpha * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Weather overlay
    if (envWeather === 'rain') {
      const count = Math.round(MAX_RAIN * particleScale);
      ctx.strokeStyle = 'rgba(205, 228, 240, 0.52)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const r = this.rain[i];
        const rx = r.x * w;
        const ry = r.y * h;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + r.len);
      }
      ctx.stroke();
    } else if (envWeather === 'leaves' && !reducedMotion) {
      const count = Math.round(MAX_LEAVES * particleScale);
      for (let i = 0; i < count; i++) {
        const l = this.leaves[i];
        ctx.save();
        ctx.translate(l.x * w, l.y * h);
        ctx.rotate(l.rot);
        ctx.fillStyle = l.color;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.ellipse(0, 0, l.size, l.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    // Speed Boost wind streaks around screen edges
    if (speedBoost && !reducedMotion) {
      ctx.strokeStyle = 'rgba(255, 232, 160, 0.45)';
      ctx.lineWidth = 2.5;
      const t = performance.now() * 0.015;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const leftSide = i % 2 === 0;
        const x = leftSide ? (i * 19 + 16) : w - (i * 19 + 16);
        const y = ((t * 14 + i * 97) % (h + 120)) - 60;
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 68);
      }
      ctx.stroke();
    }

    // Floating Score / Pickup Labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < MAX_TEXTS; i++) {
      const ft = this.floatingTexts[i];
      if (!ft.active) continue;
      const ratio = Math.max(0, ft.life / ft.maxLife);
      const alpha = ratio > 0.45 ? 1 : ratio / 0.45;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${ft.size}px "Baloo Da 2", "Hind Siliguri", sans-serif`;
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = '#14241D';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Brief screen flash
    if (this.flashAlpha > 0.01) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  }
}
