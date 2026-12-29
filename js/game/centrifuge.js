import { CONFIG } from "../config.js";

/**
 * Renders the detailed G1161 Centrifuge Machine:
 * - Outer collector rings (segmented, color-coded)
 * - Two-mode connections (Mode A: Pressure/Amber, Mode B: Vacuum/Cyan)
 * - Density drums with inspection windows & layered contents
 * - Rotating mechanical parts (planetary hub, counter-rotating ring, spokes)
 */
export class CentrifugeMachine {
  constructor() {
    this.outerRadius = CONFIG.CENTRIFUGE.RADIUS + 28;
    this.rotorRadius = CONFIG.CENTRIFUGE.RADIUS - 18;
    this.drumCount = 4;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   * @param {number} angle Rotor angle in radians
   * @param {number} time Elapsed time in seconds
   * @param {number} drumSpinVelocity Current drum spin velocity
   */
  render(ctx, cx, cy, angle, time, drumSpinVelocity = 0, nodeCount = 8, scaleFactor = 1, drumCount = 4) {
    this.drumCount = drumCount;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleFactor, scaleFactor);

    this.drawOuterCollectorRings(ctx, nodeCount);
    this.drawRotatingAssembly(ctx, angle, time);
    this.drawCenterHub(ctx, angle, drumSpinVelocity);

    ctx.restore();
  }

  drawOuterCollectorRings(ctx, nodeCount = 8) {
    const r = this.outerRadius;

    // Outer structural housing ring
    ctx.beginPath();
    ctx.arc(0, 0, r + 10, 0, Math.PI * 2);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Segmented collector arcs (alternating Heavy/Amber & Light/Cyan)
    const segments = nodeCount;
    const arcSpan = (Math.PI * 2) / segments;
    for (let i = 0; i < segments; i++) {
      const start = i * arcSpan + 0.05;
      const end = (i + 1) * arcSpan - 0.05;
      const isHeavyMode = i % 2 === 0;

      ctx.beginPath();
      ctx.arc(0, 0, r, start, end);
      ctx.strokeStyle = isHeavyMode ? "#f59e0b" : "#38bdf8";
      ctx.lineWidth = 10;
      ctx.stroke();

      // Collector port nodes
      const mid = (start + end) / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(mid) * r, Math.sin(mid) * r, 5, 0, Math.PI * 2);
      ctx.fillStyle = isHeavyMode ? "#fef3c7" : "#e0f2fe";
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  drawRotatingAssembly(ctx, angle, time) {
    ctx.save();
    ctx.rotate(angle);

    // Counter-rotating inner gear ring
    ctx.save();
    ctx.rotate(-angle * 1.5);
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.strokeStyle = "#d4a359";
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Two-mode connections & density drums
    for (let i = 0; i < this.drumCount; i++) {
      const armAngle = (i * Math.PI * 2) / this.drumCount;
      const isModeA = i % 2 === 0;

      ctx.save();
      ctx.rotate(armAngle);

      // Structural rotor spoke
      ctx.fillStyle = "#334155";
      ctx.fillRect(22, -5, this.rotorRadius - 22, 10);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(22, -5, this.rotorRadius - 22, 10);

      // Two-mode connection conduit
      this.drawTwoModeConnection(ctx, isModeA, time);

      // Density drum at end of arm
      this.drawDensityDrum(ctx, this.rotorRadius - 22, 0, isModeA);

      ctx.restore();
    }

    ctx.restore();
  }

  drawTwoModeConnection(ctx, isModeA, time) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 5 + (isModeA ? 0 : Math.PI));
    const color = isModeA
      ? `rgba(245, 158, 11, ${pulse})` // Mode A: High-Pressure Brass/Amber
      : `rgba(56, 189, 248, ${pulse})`; // Mode B: Vacuum/Siphon Cyan

    ctx.beginPath();
    ctx.moveTo(28, -9);
    ctx.lineTo(this.rotorRadius - 42, -9);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Mode indicator valve
    ctx.beginPath();
    ctx.arc(76, -9, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = isModeA ? "#fbbf24" : "#7dd3fc";
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  drawDensityDrum(ctx, x, y, isModeA) {
    ctx.save();
    ctx.translate(x, y);

    const w = 44;
    const h = 30;

    // Drum metallic casing
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 6);
    ctx.fill();
    ctx.stroke();

    // Glass inspection window showing separated density layers
    ctx.fillStyle = isModeA ? "#b45309" : "#0369a1";
    ctx.fillRect(-w / 2 + 6, -h / 2 + 5, w - 12, (h - 10) / 2);

    ctx.fillStyle = isModeA ? "#fcd34d" : "#7dd3fc";
    ctx.fillRect(-w / 2 + 6, 0, w - 12, (h - 10) / 2);

    // Window frame
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.strokeRect(-w / 2 + 6, -h / 2 + 5, w - 12, h - 10);

    ctx.restore();
  }

  drawCenterHub(ctx, angle, drumSpinVelocity = 0) {
    // Rotation speed feedback arc around hub
    const speedRatio = Math.min(1, Math.abs(drumSpinVelocity) / 4.5);
    if (speedRatio > 0.02) {
      ctx.beginPath();
      ctx.arc(0, 0, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * speedRatio);
      ctx.strokeStyle = drumSpinVelocity >= 0 ? "#4ade80" : "#f87171";
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    ctx.save();
    ctx.rotate(angle * 2);

    // Outer brass hub ring
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fillStyle = "#b4823e";
    ctx.fill();
    ctx.strokeStyle = "#f5d487";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner core
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }
}
