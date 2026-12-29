/**
 * Ambient Temperature Cycler:
 * Cycles between Expansion (Hot) and Contraction (Cold) phases,
 * scaling the centrifuge machine and modifying rotation speed.
 */
export class TemperatureCycler {
  constructor() {
    this.time = 0;
    this.cycleSpeed = 0.35;
    this.temperature = 0; // -1 (Cold/Contraction) to +1 (Hot/Expansion)
  }

  reset() {
    this.time = 0;
    this.temperature = 0;
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    this.time += dt;
    this.temperature = Math.sin(this.time * this.cycleSpeed);
  }

  get scaleFactor() {
    return 1 + this.temperature * 0.06;
  }

  get rotationModifier() {
    // Hot/Expansion speeds up rotation; Cold/Contraction stiffens & slows it
    return 1 + this.temperature * 0.25;
  }

  get phaseLabel() {
    if (this.temperature > 0.25) return "EXPANSION (HOT)";
    if (this.temperature < -0.25) return "CONTRACTION (COLD)";
    return "STABLE";
  }

  get phaseColor() {
    if (this.temperature > 0.25) return "#fb923c";
    if (this.temperature < -0.25) return "#38bdf8";
    return "#94a3b8";
  }

  /**
   * Renders a compact temperature cycler gauge on the canvas.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderGauge(ctx) {
    const x = 24;
    const y = 24;
    const w = 170;
    const h = 44;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.strokeStyle = this.phaseColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillStyle = this.phaseColor;
    ctx.fillText(`TEMP: ${this.phaseLabel}`, x + 10, y + 18);

    // Thermal bar
    const barX = x + 10;
    const barY = y + 26;
    const barW = w - 20;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(barX, barY, barW, 8);

    const norm = (this.temperature + 1) / 2; // 0..1
    ctx.fillStyle = this.phaseColor;
    ctx.fillRect(barX, barY, barW * norm, 8);

    ctx.restore();
  }
}
