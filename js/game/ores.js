import { CONFIG } from "../config.js";

/**
 * Distinct ore definitions with density values and radial separation behaviour.
 */
export const ORE_TYPES = {
  AETHER_DUST: {
    id: "AETHER_DUST",
    name: "Aether Dust",
    density: 1.2,
    separationRate: 0.45,
    targetRing: "LIGHT",
    color: "#38bdf8",
    highlight: "#bae6fd",
    shape: "circle",
    size: 5,
  },
  COPPER_SHARD: {
    id: "COPPER_SHARD",
    name: "Copper Shard",
    density: 2.8,
    separationRate: 0.72,
    targetRing: "LIGHT",
    color: "#fb923c",
    highlight: "#fed7aa",
    shape: "triangle",
    size: 6.5,
  },
  BRASS_NUGGET: {
    id: "BRASS_NUGGET",
    name: "Brass Nugget",
    density: 4.5,
    separationRate: 1.0,
    targetRing: "HEAVY",
    color: "#facc15",
    highlight: "#fef08a",
    shape: "diamond",
    size: 7.5,
  },
  CHRONOS_LEAD: {
    id: "CHRONOS_LEAD",
    name: "Chronos Lead",
    density: 7.4,
    separationRate: 1.38,
    targetRing: "HEAVY",
    color: "#a855f7",
    highlight: "#e9d5ff",
    shape: "hexagon",
    size: 8.5,
  },
};

const ORE_LIST = Object.values(ORE_TYPES);

/**
 * Manages mixed ore particles inside the centrifuge and their density-based separation.
 */
export class OreManager {
  constructor() {
    this.ores = [];
    this.minRadius = 36;
    this.maxRadius = CONFIG.CENTRIFUGE.RADIUS - 8;
  }

  /**
   * Spawns a fresh mixed batch of ores inside the centrifuge.
   * @param {number} count
   */
  spawnMixedBatch(count = 24) {
    this.ores = [];
    for (let i = 0; i < count; i++) {
      const type = ORE_LIST[i % ORE_LIST.length];
      this.ores.push({
        type,
        angle: (i / count) * Math.PI * 2 + Math.random() * 0.3,
        radius: this.minRadius + Math.random() * 45,
        angularOffset: (Math.random() - 0.5) * 0.4,
      });
    }
  }

  /**
   * Updates ore positions:
   * - Requires valid rotation speed (>= 0.9) and chime timing (powerMultiplier >= 1.05).
   * - When valid, ores separate outward toward their matching outer collector ring.
   * - When invalid, ores stall/drift inward, preventing successful separation.
   * @param {number} dt
   * @param {number} rotationSpeed
   * @param {number} powerMultiplier
   * @returns {number} Points earned from separated ores
   */
  update(dt, rotationSpeed, powerMultiplier = 1.0, cuckooWeightManager = null, nodeCount = 8) {
    let pointsEarned = 0;
    const isValidSeparation = rotationSpeed >= 0.9 && powerMultiplier >= 1.05;
    const collectorRadius = CONFIG.CENTRIFUGE.RADIUS + 20;

    for (const ore of this.ores) {
      const orbitRate = rotationSpeed * (1 + ore.type.density * 0.04);
      ore.angle = (ore.angle + orbitRate * dt + Math.PI * 2) % (Math.PI * 2);

      if (isValidSeparation) {
        const blocked =
          cuckooWeightManager && cuckooWeightManager.isBlocked(ore.angle, ore.radius);

        if (blocked) {
          // Route temporarily blocked by a cuckoo weight
          ore.radius = Math.max(this.minRadius + 25, ore.radius - 24 * dt);
        } else {
          const radialSpeed = ore.type.separationRate * 32 * Math.min(2.0, rotationSpeed / 1.5);
          ore.radius = Math.min(collectorRadius, ore.radius + radialSpeed * dt);
        }

        // Resolve physical collision with moving cuckoo weights
        if (cuckooWeightManager) {
          cuckooWeightManager.resolveOreCollision(ore, this.minRadius);
        }

        // Check if ore reached the outer collector ring
        if (!blocked && ore.radius >= collectorRadius - 2) {
          const segmentIndex = Math.floor((ore.angle / (Math.PI * 2)) * nodeCount) % nodeCount;
          const isHeavySegment = segmentIndex % 2 === 0;
          const matchesRing =
            (ore.type.targetRing === "HEAVY" && isHeavySegment) ||
            (ore.type.targetRing === "LIGHT" && !isHeavySegment);

          if (matchesRing) {
            pointsEarned += 25;
            // Respawn fresh ore near the hub
            ore.radius = this.minRadius + Math.random() * 20;
            ore.angle = Math.random() * Math.PI * 2;
          } else {
            // Bounce off non-matching collector wall & slide tangentially so it never gets stuck
            ore.radius = collectorRadius - 6;
            ore.angle = (ore.angle + 0.08) % (Math.PI * 2);
          }
        }
      } else {
        // Incorrect rotation or timing: drift inward, preventing separation
        const fallbackRadius = this.minRadius + 25;
        if (ore.radius > fallbackRadius) {
          ore.radius = Math.max(fallbackRadius, ore.radius - 18 * dt);
        }
      }

      // Enforce solid center hub boundary
      const minHubBoundary = this.minRadius + ore.type.size;
      if (ore.radius < minHubBoundary) {
        ore.radius = minHubBoundary;
      }
    }

    return pointsEarned;
  }

  /**
   * Renders all ores clearly inside the centrifuge.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   */
  render(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);

    for (const ore of this.ores) {
      const x = Math.cos(ore.angle) * ore.radius;
      const y = Math.sin(ore.angle) * ore.radius;
      this.drawOre(ctx, ore.type, x, y, ore.angle);
    }

    ctx.restore();
  }

  drawOre(ctx, type, x, y, angle) {
    const s = type.size;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = type.color;
    ctx.strokeStyle = type.highlight;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    if (type.shape === "circle") {
      ctx.arc(0, 0, s, 0, Math.PI * 2);
    } else if (type.shape === "triangle") {
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.9, s * 0.8);
      ctx.lineTo(-s * 0.9, s * 0.8);
      ctx.closePath();
    } else if (type.shape === "diamond") {
      ctx.moveTo(0, -s);
      ctx.lineTo(s, 0);
      ctx.lineTo(0, s);
      ctx.lineTo(-s, 0);
      ctx.closePath();
    } else {
      // hexagon
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * s;
        const py = Math.sin(a) * s;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }

    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
