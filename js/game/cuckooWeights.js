import { CONFIG } from "../config.js";

/**
 * Manages active, unsynchronized Cuckoo Weights that move independently
 * and temporarily block outer collector routes.
 */
export class CuckooWeightManager {
  constructor() {
    this.active = false;
    this.weights = [];
  }

  /**
   * @param {boolean} active
   */
  reset(active) {
    this.active = active;
    if (!active) {
      this.weights = [];
      return;
    }

    const baseR = CONFIG.CENTRIFUGE.RADIUS;
    this.weights = [
      {
        angle: 0.4,
        angularSpeed: -0.75,
        radius: baseR + 10,
        blockArc: 0.34,
        bobPhase: 0,
      },
      {
        angle: 2.8,
        angularSpeed: 0.52,
        radius: baseR + 10,
        blockArc: 0.34,
        bobPhase: Math.PI,
      },
      {
        angle: 4.9,
        angularSpeed: -0.38,
        radius: baseR + 10,
        blockArc: 0.34,
        bobPhase: Math.PI * 0.5,
      },
    ];
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    if (!this.active) return;

    for (const w of this.weights) {
      w.angle = (w.angle + w.angularSpeed * dt + Math.PI * 2) % (Math.PI * 2);
      w.bobPhase += dt * 3.0;
    }
  }

  /**
   * Returns true if a cuckoo weight is currently blocking the given angle & radius.
   * @param {number} angle
   * @param {number} radius
   * @returns {boolean}
   */
  isBlocked(angle, radius) {
    if (!this.active) return false;
    if (radius < CONFIG.CENTRIFUGE.RADIUS - 12) return false;

    for (const w of this.weights) {
      let diff = Math.abs(angle - w.angle);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff <= w.blockArc) {
        return true;
      }
    }
    return false;
  }

  /**
   * Resolves circle-to-circle collision between an ore and any active cuckoo weight,
   * preventing ores from passing through or getting stuck inside moving obstacles.
   * @param {{ angle: number, radius: number, type: { size: number } }} ore
   * @param {number} minRadius
   */
  resolveOreCollision(ore, minRadius) {
    if (!this.active) return;

    const ox = Math.cos(ore.angle) * ore.radius;
    const oy = Math.sin(ore.angle) * ore.radius;
    const weightRadius = 15;

    for (const w of this.weights) {
      const wx = Math.cos(w.angle) * w.radius;
      const wy = Math.sin(w.angle) * w.radius;
      const dx = ox - wx;
      const dy = oy - wy;
      const dist = Math.hypot(dx, dy);
      const minDist = ore.type.size + weightRadius;

      if (dist < minDist) {
        // Push ore radially inward and tangentially clear of the weight
        ore.radius = Math.max(minRadius, ore.radius - (minDist - dist + 6));
        const pushDir = ore.angle >= w.angle ? 1 : -1;
        ore.angle = (ore.angle + pushDir * 0.14 + Math.PI * 2) % (Math.PI * 2);
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   */
  render(ctx, cx, cy) {
    if (!this.active) return;

    ctx.save();
    ctx.translate(cx, cy);

    for (const w of this.weights) {
      // Blocked route hazard arc
      ctx.beginPath();
      ctx.arc(0, 0, w.radius + 8, w.angle - w.blockArc, w.angle + w.blockArc);
      ctx.strokeStyle = "rgba(239, 68, 68, 0.65)";
      ctx.lineWidth = 8;
      ctx.stroke();

      // Cuckoo weight body (pinecone/clock-weight style)
      const wx = Math.cos(w.angle) * w.radius;
      const wy = Math.sin(w.angle) * w.radius + Math.sin(w.bobPhase) * 3;

      ctx.save();
      ctx.translate(wx, wy);

      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#b45309";
      ctx.fill();
      ctx.strokeStyle = "#fca5a5";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Brass cap
      ctx.beginPath();
      ctx.arc(0, -12, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#f5d487";
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }
}
