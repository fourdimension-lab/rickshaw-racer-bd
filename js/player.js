/**
 * Nimble Dhaka Cycle Rickshaw physics — inspired by free-flowing street steering!
 * Smooth analog horizontal movement (no rigid lane lock!), crisp counter-steer,
 * body lean/tilt, Boost ("টান!"), and ease-off brake control.
 */
export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.lanePos = 1.0;        // Continuous float across road [-0.15 .. 2.15] (0=left, 1=center, 2=right)
    this.targetLane = 1.0;     // Kept in sync for legacy checks
    this.lateralVel = 0;       // Continuous lateral velocity
    this.steerInput = 0;       // -1 .. +1 held keyboard/button steering
    this.dragTarget = null;    // Optional direct 1:1 touch drag target on canvas
    this.boostHeld = false;    // Held Boost ("টান!") button or Up/W/Shift
    this.brakeHeld = false;    // Held Slow/Ease button or Down/S

    this.tilt = 0;
    this.wheelAngle = 0;
    this.pedalPhase = 0;
    this.bounce = 0;
    this.invulnTimer = 0;
    this.puddleSlowTimer = 0;
    this.hitRecoil = 0;
    this.tapImpulse = 0;       // Quick snappy nudge for single taps
  }

  setSteerInput(val) {
    this.steerInput = Math.max(-1, Math.min(1, val));
    if (this.steerInput !== 0) this.dragTarget = null;
  }

  setDragTarget(normalizedPos) {
    if (normalizedPos === null) {
      this.dragTarget = null;
      return;
    }
    this.dragTarget = Math.max(-0.18, Math.min(2.18, normalizedPos));
  }

  setBoost(active) {
    this.boostHeld = !!active;
  }

  setBrake(active) {
    this.brakeHeld = !!active;
  }

  /** Instant crisp nudge (used for single taps or swipe kicks) */
  moveLeft() {
    this.dragTarget = null;
    this.tapImpulse = Math.max(-2.6, this.tapImpulse - 1.55);
    this.targetLane = Math.max(0, this.lanePos - 0.55);
    return this.lanePos > -0.14;
  }

  moveRight() {
    this.dragTarget = null;
    this.tapImpulse = Math.min(2.6, this.tapImpulse + 1.55);
    this.targetLane = Math.min(2, this.lanePos + 0.55);
    return this.lanePos < 2.14;
  }

  setLane(lane) {
    const clamped = Math.max(-0.18, Math.min(2.18, lane));
    this.dragTarget = clamped;
    this.targetLane = clamped;
    return true;
  }

  getNormalizedOffset() {
    return this.lanePos - 1;
  }

  /** True when weaving daringly on the left oncoming side of the boulevard! */
  isWrongSide() {
    return this.lanePos < 0.72;
  }

  triggerInvulnerability(seconds = 1.6) {
    this.invulnTimer = Math.max(this.invulnTimer, seconds);
  }

  triggerHitRecoil() {
    this.hitRecoil = 15;
  }

  triggerPuddleSlow() {
    this.puddleSlowTimer = 0.65;
  }

  update(dt, worldSpeed, reducedMotion = false, roadCurveForce = 0) {
    const maxLateral = 2.55; // Silky quick Dhaka swerving speed across road width
    const prevPos = this.lanePos;

    if (this.dragTarget !== null) {
      // Silky 1:1 thumb tracking directly beneath player's finger
      const diff = this.dragTarget - this.lanePos;
      this.lateralVel += (diff * 11.5 - this.lateralVel) * Math.min(1, 16 * dt);
    } else if (this.steerInput !== 0) {
      // Smooth analog acceleration when holding Left/Right
      const desiredVel = this.steerInput * maxLateral;
      this.lateralVel += (desiredVel - this.lateralVel) * Math.min(1, 14 * dt);
    } else {
      // Snappy natural damping + tiny tap impulse glide
      this.lateralVel += (this.tapImpulse - this.lateralVel) * Math.min(1, 13 * dt);
      this.tapImpulse *= Math.pow(0.06, dt);
      if (Math.abs(this.tapImpulse) < 0.04) this.tapImpulse = 0;
    }

    // Gentle centrifugal pull as the road curves around bends!
    this.lanePos += (this.lateralVel - roadCurveForce * 0.22 * worldSpeed) * dt;

    // Soft curb clamping (can hug the edge tightly without getting stuck)
    if (this.lanePos < -0.18) {
      this.lanePos = -0.18;
      if (this.lateralVel < 0) this.lateralVel *= -0.18;
    } else if (this.lanePos > 2.18) {
      this.lanePos = 2.18;
      if (this.lateralVel > 0) this.lateralVel *= -0.18;
    }
    this.targetLane = this.lanePos;

    const actualVel = dt > 0 ? (this.lanePos - prevPos) / dt : 0;

    // Expressive rickshaw body lean when swerving around Dhaka traffic
    const targetTilt = reducedMotion
      ? 0
      : Math.max(-0.22, Math.min(0.22, actualVel * 0.075));
    this.tilt += (targetTilt - this.tilt) * Math.min(1, 14 * dt);

    // Wheel spin & pedal motion synced with road speed
    this.wheelAngle += worldSpeed * dt * 16.5;
    this.pedalPhase += worldSpeed * dt * 12.5;

    // Lively rickshaw bounce
    this.bounce = reducedMotion
      ? 0
      : Math.sin(this.pedalPhase * 0.92) * (this.boostHeld ? 3.2 : 2.1) + this.hitRecoil;

    if (this.hitRecoil > 0) {
      this.hitRecoil = Math.max(0, this.hitRecoil - dt * 52);
    }
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    if (this.puddleSlowTimer > 0) {
      this.puddleSlowTimer = Math.max(0, this.puddleSlowTimer - dt);
    }
  }
}
