/**
 * Main Pendulum Chime System:
 * Players control the pendulum's swing (Left/Right or A/D) and strike the chime
 * (Space / Click) when it passes through the central target zone to power the centrifuge.
 */
export class PendulumChimeSystem {
  constructor() {
    this.angle = 0.55;
    this.angularVelocity = 0;
    this.gravity = 9.5;
    this.damping = 0.995;
    this.maxAngle = 0.85;

    this.powerMultiplier = 1.0;
    this.feedbackText = "";
    this.feedbackColor = "#f5d487";
    this.feedbackTimer = 0;
    this.chimeFlash = 0;
  }

  reset() {
    this.angle = 0.55;
    this.angularVelocity = 0;
    this.powerMultiplier = 1.0;
    this.feedbackText = "";
    this.feedbackTimer = 0;
    this.chimeFlash = 0;
  }

  /**
   * Nudges the pendulum left (-1) or right (+1).
   * @param {number} direction
   */
  nudge(direction) {
    this.angularVelocity += direction * 1.4;
  }

  /**
   * Attempts to strike the chime at the current pendulum angle.
   * @returns {{ hit: boolean, points: number, label: string }}
   */
  strikeChime() {
    const absAngle = Math.abs(this.angle);

    if (absAngle <= 0.1) {
      this.powerMultiplier = Math.min(2.6, this.powerMultiplier + 0.55);
      this.setFeedback("PERFECT CHIME!", "#4ade80");
      this.chimeFlash = 1.0;
      return { hit: true, points: 100, label: "PERFECT" };
    }

    if (absAngle <= 0.24) {
      this.powerMultiplier = Math.min(2.6, this.powerMultiplier + 0.3);
      this.setFeedback("GOOD CHIME", "#38bdf8");
      this.chimeFlash = 0.7;
      return { hit: true, points: 50, label: "GOOD" };
    }

    this.powerMultiplier = Math.max(0.6, this.powerMultiplier - 0.2);
    this.setFeedback("MISSED!", "#f87171");
    return { hit: false, points: 0, label: "MISS" };
  }

  setFeedback(text, color) {
    this.feedbackText = text;
    this.feedbackColor = color;
    this.feedbackTimer = 0.9;
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    // Pendulum physics
    const angularAcc = -this.gravity * Math.sin(this.angle);
    this.angularVelocity = (this.angularVelocity + angularAcc * dt) * this.damping;
    this.angle += this.angularVelocity * dt;

    // Keep swing within bounds
    if (this.angle > this.maxAngle) {
      this.angle = this.maxAngle;
      this.angularVelocity *= -0.8;
    } else if (this.angle < -this.maxAngle) {
      this.angle = -this.maxAngle;
      this.angularVelocity *= -0.8;
    }

    // Gradual power decay toward baseline
    this.powerMultiplier = Math.max(0.8, this.powerMultiplier - 0.08 * dt);

    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    }
    if (this.chimeFlash > 0) {
      this.chimeFlash = Math.max(0, this.chimeFlash - dt * 2.5);
    }
  }

  /**
   * Renders the pendulum chime arc, target zone, swinging bob, and feedback.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   */
  render(ctx, cx, cy) {
    const pivotY = cy + 110;
    const rodLength = 155;

    ctx.save();
    ctx.translate(cx, pivotY);

    // Chime swing arc
    ctx.beginPath();
    ctx.arc(0, 0, rodLength, Math.PI / 2 - this.maxAngle, Math.PI / 2 + this.maxAngle);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Target chime zone at center (bottom)
    ctx.beginPath();
    ctx.arc(0, 0, rodLength, Math.PI / 2 - 0.24, Math.PI / 2 + 0.24);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, rodLength, Math.PI / 2 - 0.1, Math.PI / 2 + 0.1);
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Chime flash ring on hit
    if (this.chimeFlash > 0) {
      ctx.beginPath();
      ctx.arc(0, rodLength, 24 + (1 - this.chimeFlash) * 28, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(74, 222, 128, ${this.chimeFlash})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Swinging pendulum rod & bob
    ctx.save();
    ctx.rotate(-this.angle);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, rodLength);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, rodLength, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#f5d487";
    ctx.fill();
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.restore();

    // Pivot cap
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#f5d487";
    ctx.fill();

    // Timing feedback text
    if (this.feedbackTimer > 0) {
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = this.feedbackColor;
      ctx.fillText(this.feedbackText, 0, rodLength + 42);
    }

    ctx.restore();
  }
}
