/**
 * Collectibles (Vintage Taka Coins, Bonus Coins, Golden Tokens)
 * and 5 Power-ups (Speed Boost, Coin Magnet, Shield, Slow Motion, 2x Score).
 */
const POWERUP_KINDS = ['speed', 'magnet', 'shield', 'slow', 'multiplier'];

export const POWERUP_DURATIONS = {
  speed: 5.5,
  magnet: 8.5,
  shield: 12.0,
  slow: 6.5,
  multiplier: 8.0
};

export class CollectiblesManager {
  constructor() {
    this.coins = [];
    this.powerups = [];
    this.streetPickups = [];
    this.coinTimer = 0.7;
    this.powerupTimer = 7.5;
    this.pickupTimer = 5.5;
    this.activePowerups = {
      speed: 0,
      magnet: 0,
      shield: 0,
      slow: 0,
      multiplier: 0
    };
  }

  reset() {
    this.coins.length = 0;
    this.powerups.length = 0;
    this.streetPickups.length = 0;
    this.coinTimer = 0.65;
    this.powerupTimer = 6.5;
    this.pickupTimer = 5.0;
    for (const k of POWERUP_KINDS) this.activePowerups[k] = 0;
  }

  isActive(kind) {
    return this.activePowerups[kind] > 0;
  }

  activatePowerup(kind) {
    this.activePowerups[kind] = POWERUP_DURATIONS[kind] || 7;
  }

  consumeShield() {
    if (this.activePowerups.shield > 0) {
      this.activePowerups.shield = 0;
      return true;
    }
    return false;
  }

  spawnCoinArc(safeLane, mode) {
    const lane = Math.random() < 0.74 ? safeLane : Math.floor(Math.random() * 3);
    const count = mode === 'collector' ? 4 : mode === 'time' ? 3 : 2 + (Math.random() < 0.35 ? 1 : 0);
    const goldenChance = mode === 'collector' ? 0.1 : 0.05;
    const bonusChance = mode === 'time' ? 0.2 : 0.12;

    for (let i = 0; i < count; i++) {
      let kind = 'taka';
      const r = Math.random();
      if (i === count - 1 && r < goldenChance) kind = 'golden';
      else if (r < bonusChance) kind = 'bonus';

      this.coins.push({
        lane,
        laneFloat: lane,
        z: 0.02 - i * 0.058,
        kind,
        value: kind === 'golden' ? 3 : kind === 'bonus' ? 2 : 1,
        score: kind === 'golden' ? 60 : kind === 'bonus' ? 25 : 12,
        phase: i * 0.5 + Math.random(),
        collected: false
      });
    }
  }

  spawnPowerup(safeLane) {
    const kind = POWERUP_KINDS[Math.floor(Math.random() * POWERUP_KINDS.length)];
    this.powerups.push({
      lane: safeLane,
      z: 0.02,
      kind,
      phase: Math.random() * Math.PI * 2,
      collected: false
    });
  }

  spawnStreetPickup(safeLane, envId) {
    const r = Math.random();
    let kind = 'tea';
    if (r < 0.24) kind = 'craftbox';
    else if (envId === 'rainy' && r < 0.62) kind = 'boat';
    else if (r < 0.62) kind = 'jhalmuri';
    else kind = 'tea';

    this.streetPickups.push({
      lane: safeLane,
      z: 0.02,
      kind,
      phase: Math.random() * Math.PI * 2,
      collected: false
    });
  }

  update(dt, worldSpeed, safeLane, playerLanePos, playerZ, mode, envId, onCoin, onPowerup, onStreetPickup) {
    // Tick active power-up timers
    for (const k of POWERUP_KINDS) {
      if (this.activePowerups[k] > 0) {
        this.activePowerups[k] = Math.max(0, this.activePowerups[k] - dt);
      }
    }

    const slowFactor = this.isActive('slow') ? 0.65 : 1;
    const effSpeed = worldSpeed * slowFactor;
    const magnetOn = this.isActive('magnet');

    // Coin spawning (paced steadily so Taka feels rewarding to earn)
    this.coinTimer -= dt;
    if (this.coinTimer <= 0) {
      this.spawnCoinArc(safeLane, mode);
      this.coinTimer = mode === 'collector' ? 1.55 : mode === 'time' ? 1.75 : 2.45 + Math.random() * 0.75;
    }

    // Power-up spawning
    this.powerupTimer -= dt;
    if (this.powerupTimer <= 0) {
      this.spawnPowerup(safeLane);
      this.powerupTimer = mode === 'collector' ? 7.5 : 10.5 + Math.random() * 4.5;
    }

    // Traditional Bangladeshi street pickup spawning (tea, jhalmuri, paper boat, craft parcel)
    this.pickupTimer -= dt;
    if (this.pickupTimer <= 0) {
      this.spawnStreetPickup(safeLane, envId);
      this.pickupTimer = 7.8 + Math.random() * 4.8;
    }

    // Update & collect coins
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.z += effSpeed * dt;

      if (magnetOn && c.z > 0.35 && c.z < 0.98) {
        const pull = Math.min(1, dt * 8.5);
        c.laneFloat += (playerLanePos - c.laneFloat) * pull;
        c.z += (playerZ - c.z) * pull * 0.45;
      } else {
        c.laneFloat = c.lane;
      }

      if (!c.collected && Math.abs(c.z - playerZ) < 0.068 && Math.abs(c.laneFloat - playerLanePos) < (magnetOn ? 0.65 : 0.46)) {
        c.collected = true;
        onCoin(c);
        this.coins.splice(i, 1);
        continue;
      }

      if (c.z > 1.14) this.coins.splice(i, 1);
    }

    // Update & collect power-ups
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const p = this.powerups[i];
      p.z += effSpeed * dt;

      if (!p.collected && Math.abs(p.z - playerZ) < 0.072 && Math.abs(p.lane - playerLanePos) < 0.48) {
        p.collected = true;
        this.activatePowerup(p.kind);
        onPowerup(p);
        this.powerups.splice(i, 1);
        continue;
      }

      if (p.z > 1.14) this.powerups.splice(i, 1);
    }

    // Update & collect street craft pickups
    for (let i = this.streetPickups.length - 1; i >= 0; i--) {
      const sp = this.streetPickups[i];
      sp.z += effSpeed * dt;

      if (!sp.collected && Math.abs(sp.z - playerZ) < 0.074 && Math.abs(sp.lane - playerLanePos) < 0.5) {
        sp.collected = true;
        if (onStreetPickup) onStreetPickup(sp);
        this.streetPickups.splice(i, 1);
        continue;
      }

      if (sp.z > 1.14) this.streetPickups.splice(i, 1);
    }
  }
}
