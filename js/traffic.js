/**
 * Traffic & Obstacle manager with guaranteed fair-wave generation.
 * Never blocks all 3 lanes simultaneously; scales smoothly across environments & modes.
 */
const OBSTACLE_SPECS = {
  bus:      { speedMul: 0.72, hitZ: 0.068, hitLane: 0.39, hazard: 'solid',   scorePass: 18 },
  cng:      { speedMul: 0.85, hitZ: 0.056, hitLane: 0.34, hazard: 'solid',   scorePass: 14 },
  rickshaw: { speedMul: 0.62, hitZ: 0.052, hitLane: 0.32, hazard: 'solid',   scorePass: 12 },
  bicycle:  { speedMul: 0.54, hitZ: 0.044, hitLane: 0.24, hazard: 'solid',   scorePass: 10 },
  van:      { speedMul: 0.56, hitZ: 0.054, hitLane: 0.35, hazard: 'solid',   scorePass: 12 },
  delivery: { speedMul: 0.78, hitZ: 0.06,  hitLane: 0.36, hazard: 'solid',   scorePass: 15 },
  cart:     { speedMul: 0.44, hitZ: 0.048, hitLane: 0.34, hazard: 'solid',   scorePass: 11 },
  pothole:  { speedMul: 1.0,  hitZ: 0.042, hitLane: 0.32, hazard: 'bump',    scorePass: 8 },
  branch:   { speedMul: 1.0,  hitZ: 0.042, hitLane: 0.34, hazard: 'bump',    scorePass: 8 },
  barrier:  { speedMul: 1.0,  hitZ: 0.044, hitLane: 0.36, hazard: 'solid',   scorePass: 10 },
  puddle:   { speedMul: 1.0,  hitZ: 0.046, hitLane: 0.36, hazard: 'puddle',  scorePass: 5 }
};

export class TrafficManager {
  constructor() {
    this.items = [];
    this.spawnTimer = 1.0;
    this.lastSafeLane = 1;
    this.passedCount = 0;
  }

  reset() {
    this.items.length = 0;
    this.spawnTimer = 1.25;
    this.lastSafeLane = 1;
    this.passedCount = 0;
  }

  pickWeightedType(weights) {
    let total = 0;
    const entries = Object.entries(weights);
    for (const [, w] of entries) total += w;
    let r = Math.random() * total;
    for (const [type, w] of entries) {
      r -= w;
      if (r <= 0) return type;
    }
    return 'rickshaw';
  }

  /**
   * Returns an open lane index so the collectible spawner can place
   * rewarding coin arcs cleanly without overlapping solid hazards.
   */
  getSafeLane() {
    return this.lastSafeLane;
  }

  spawnWave(env, difficulty, mode) {
    // Choose a guaranteed open safe lane adjacent or equal to previous safe lane
    const candidateSafe = [0, 1, 2].filter((l) => Math.abs(l - this.lastSafeLane) <= 1);
    const safeLane = candidateSafe[Math.floor(Math.random() * candidateSafe.length)];
    this.lastSafeLane = safeLane;

    const otherLanes = [0, 1, 2].filter((l) => l !== safeLane);

    // Determine 1 or 2 obstacles in this wave (never 3!)
    let maxDoubleChance = Math.min(0.68, 0.2 + difficulty * 0.42);
    if (mode === 'tour') maxDoubleChance *= 0.42;
    if (mode === 'collector') maxDoubleChance *= 0.7;

    const count = Math.random() < maxDoubleChance ? 2 : 1;

    // Shuffle otherLanes
    if (count === 1 && Math.random() < 0.5) {
      otherLanes.reverse();
    }

    for (let i = 0; i < count; i++) {
      const lane = otherLanes[i];
      const type = this.pickWeightedType(env.trafficWeights);
      const spec = OBSTACLE_SPECS[type] || OBSTACLE_SPECS.rickshaw;
      // Small depth stagger on double waves feels more natural and readable
      const zOffset = i === 1 ? -0.06 - Math.random() * 0.08 : 0;

      this.items.push({
        type,
        lane,
        z: 0.01 + zOffset,
        variant: Math.floor(Math.random() * 4),
        wheelAngle: Math.random() * Math.PI * 2,
        speedMul: spec.speedMul,
        hitZ: spec.hitZ,
        hitLane: spec.hitLane,
        hazard: spec.hazard,
        scorePass: spec.scorePass,
        passed: false,
        hit: false
      });
    }

    // Occasionally drop a harmless splash puddle inside the safe lane during Rainy BD
    if (env.id === 'rainy' && Math.random() < 0.26) {
      this.items.push({
        type: 'puddle',
        lane: safeLane,
        z: 0.02,
        variant: 0,
        wheelAngle: 0,
        speedMul: 1.0,
        hitZ: OBSTACLE_SPECS.puddle.hitZ,
        hitLane: OBSTACLE_SPECS.puddle.hitLane,
        hazard: 'puddle',
        scorePass: 5,
        passed: false,
        hit: false
      });
    }
  }

  update(dt, worldSpeed, env, difficulty, mode, isSlowMo = false) {
    const speedFactor = isSlowMo ? 0.55 : 1;
    const effSpeed = worldSpeed * speedFactor;

    this.spawnTimer -= dt * (0.85 + difficulty * 0.55) * (isSlowMo ? 0.62 : 1);
    if (this.spawnTimer <= 0) {
      this.spawnWave(env, difficulty, mode);
      const baseGap = mode === 'tour' ? 1.95 : mode === 'time' ? 1.28 : 1.48;
      this.spawnTimer = Math.max(0.76, baseGap - difficulty * 0.42 + Math.random() * 0.28);
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.z += effSpeed * item.speedMul * dt;
      item.wheelAngle += effSpeed * dt * 12;

      if (!item.passed && item.z > 0.99) {
        item.passed = true;
        if (item.hazard !== 'puddle') {
          this.passedCount++;
        }
      }

      if (item.z > 1.22) {
        this.items.splice(i, 1);
      }
    }
  }

  /**
   * Check collision against player at z = PLAYER_Z (~0.885).
   * Returns matched obstacle or null.
   */
  checkCollision(playerLanePos, playerZ = 0.885) {
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (item.hit || item.z < 0.72 || item.z > 1.02) continue;

      const dz = Math.abs(item.z - playerZ);
      const dl = Math.abs(item.lane - playerLanePos);

      if (dz < item.hitZ && dl < item.hitLane) {
        item.hit = true;
        return item;
      }
    }
    return null;
  }

  /**
   * Detect thrilling close-call dodges right beside a solid vehicle!
   */
  checkNearMiss(playerLanePos, playerZ = 0.885) {
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (item.hit || item.nearMissed || item.hazard !== 'solid') continue;
      if (item.z > playerZ + 0.045 && item.z < playerZ + 0.14) {
        const dl = Math.abs(item.lane - playerLanePos);
        if (dl >= item.hitLane && dl < 1.08) {
          item.nearMissed = true;
          return item;
        }
      }
    }
    return null;
  }
}
