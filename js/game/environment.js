/**
 * Renders the detailed 2D Clockmaker's Attic environment:
 * carved wooden walls, attic beams, antique clocks, brass machinery,
 * animated interlocking gears, swinging pendulums, and warm lighting.
 */
export class ClockmakerAtticEnvironment {
  /**
   * @param {number} width
   * @param {number} height
   */
  constructor(width, height) {
    this.width = width;
    this.height = height;

    this.gears = [
      { x: 130, y: 150, radius: 64, teeth: 14, speed: 0.45, color: "#b4823e", inner: "#7c5323" },
      { x: 222, y: 205, radius: 42, teeth: 10, speed: -0.68, color: "#d4a359", inner: "#8c622b" },
      { x: 830, y: 160, radius: 72, teeth: 16, speed: -0.35, color: "#a67535", inner: "#6e481e" },
      { x: 740, y: 235, radius: 38, teeth: 9, speed: 0.66, color: "#cfa054", inner: "#875d28" },
      { x: 110, y: 500, radius: 54, teeth: 12, speed: 0.5, color: "#9c6d31", inner: "#63411a" },
      { x: 855, y: 510, radius: 58, teeth: 13, speed: -0.42, color: "#b88642", inner: "#785020" },
    ];

    this.pendulums = [
      { x: 210, y: 95, length: 210, bobRadius: 20, phase: 0, speed: 1.8 },
      { x: 750, y: 95, length: 230, bobRadius: 22, phase: Math.PI * 0.6, speed: 1.65 },
    ];

    this.dustMotes = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 137) % width),
      y: ((i * 89) % height),
      r: 1 + (i % 3) * 0.6,
      speedY: 6 + (i % 5) * 2.5,
      drift: (i % 2 === 0 ? 1 : -1) * (4 + (i % 4)),
      alpha: 0.15 + (i % 4) * 0.08,
    }));
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} time Elapsed time in seconds
   */
  render(ctx, time) {
    this.drawWoodenWalls(ctx);
    this.drawAtticBeams(ctx);
    this.drawBrassMachinery(ctx);
    this.drawGears(ctx, time);
    this.drawPendulums(ctx, time);
    this.drawAntiqueClocks(ctx, time);
    this.drawWarmLightingAndDust(ctx, time);
  }

  drawWoodenWalls(ctx) {
    // Base warm mahogany gradient
    const wallGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    wallGrad.addColorStop(0, "#1c110a");
    wallGrad.addColorStop(0.5, "#2b1a10");
    wallGrad.addColorStop(1, "#170d07");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Vertical wooden planks
    const plankWidth = 64;
    for (let x = 0; x < this.width; x += plankWidth) {
      ctx.fillStyle = (x / plankWidth) % 2 === 0 ? "rgba(0,0,0,0.12)" : "rgba(255,200,140,0.02)";
      ctx.fillRect(x, 0, plankWidth, this.height);

      // Plank seam
      ctx.strokeStyle = "rgba(10, 5, 2, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();

      // Subtle wood grain highlight
      ctx.strokeStyle = "rgba(180, 120, 70, 0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 18, 0);
      ctx.lineTo(x + 18, this.height);
      ctx.stroke();
    }

    // Carved wainscoting & horizontal dado rail
    const railY = this.height - 110;
    ctx.fillStyle = "#22130b";
    ctx.fillRect(0, railY, this.width, 110);

    ctx.fillStyle = "#4a2c18";
    ctx.fillRect(0, railY - 8, this.width, 10);
    ctx.strokeStyle = "#6e4427";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, railY - 8, this.width, 10);

    // Carved arch panels along wainscoting
    for (let x = 24; x < this.width - 40; x += 96) {
      ctx.strokeStyle = "rgba(120, 75, 42, 0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, railY + 16, 68, 74);
      ctx.strokeStyle = "rgba(10, 5, 2, 0.6)";
      ctx.strokeRect(x + 4, railY + 20, 60, 66);
    }
  }

  drawAtticBeams(ctx) {
    ctx.save();
    ctx.fillStyle = "#190e08";
    ctx.strokeStyle = "#3d2414";
    ctx.lineWidth = 2;

    // Top horizontal beam
    ctx.fillRect(0, 0, this.width, 36);
    ctx.strokeRect(0, 0, this.width, 36);

    // Angled attic rafters
    const drawRafter = (x1, y1, x2, y2) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x2, y2 + 28);
      ctx.lineTo(x1, y1 + 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    drawRafter(-10, 120, 180, -10);
    drawRafter(this.width + 10, 120, this.width - 180, -10);
    ctx.restore();
  }

  drawBrassMachinery(ctx) {
    ctx.save();

    // Horizontal & vertical brass pipes
    const drawPipe = (x, y, w, h) => {
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, "#7c5827");
      grad.addColorStop(0.5, "#d4a65a");
      grad.addColorStop(1, "#5c3e18");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "#2b1b0a";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, w, h);
    };

    drawPipe(0, 88, 260, 14);
    drawPipe(this.width - 260, 88, 260, 14);
    drawPipe(58, 88, 14, 340);
    drawPipe(this.width - 72, 88, 14, 340);

    // Brass pressure gauge on left pipe
    this.drawGauge(ctx, 65, 290, 24);
    this.drawGauge(ctx, this.width - 65, 290, 24);

    ctx.restore();
  }

  drawGauge(ctx, x, y, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "#e8dcc4";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#b88642";
    ctx.stroke();

    // Needle
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + r * 0.55, y - r * 0.45);
    ctx.strokeStyle = "#8b1e1e";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#3a2510";
    ctx.fill();
    ctx.restore();
  }

  drawGears(ctx, time) {
    for (const gear of this.gears) {
      this.drawSingleGear(ctx, gear, time * gear.speed);
    }
  }

  drawSingleGear(ctx, gear, angle) {
    const { x, y, radius, teeth, color, inner } = gear;
    const toothDepth = Math.max(6, radius * 0.14);
    const outerR = radius + toothDepth;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Gear teeth
    ctx.beginPath();
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.25;
      const a2 = a0 + step * 0.5;
      const a3 = a0 + step * 0.75;

      if (i === 0) {
        ctx.moveTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
      } else {
        ctx.lineTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
      }
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * radius, Math.sin(a3) * radius);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#3d2710";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner rim
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.fillStyle = inner;
    ctx.fill();
    ctx.stroke();

    // Spokes
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, radius * 0.1);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * radius * 0.72, Math.sin(a) * radius * 0.72);
      ctx.stroke();
    }

    // Center axle
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = "#e0b66c";
    ctx.fill();
    ctx.strokeStyle = "#3d2710";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  drawPendulums(ctx, time) {
    for (const p of this.pendulums) {
      const swingAngle = Math.sin(time * p.speed + p.phase) * 0.18;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(swingAngle);

      // Rod
      ctx.strokeStyle = "#c9974c";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, p.length);
      ctx.stroke();

      // Ornate bob
      const bobGrad = ctx.createRadialGradient(-5, p.length - 5, 2, 0, p.length, p.bobRadius);
      bobGrad.addColorStop(0, "#f5d487");
      bobGrad.addColorStop(0.7, "#b88235");
      bobGrad.addColorStop(1, "#634114");

      ctx.beginPath();
      ctx.arc(0, p.length, p.bobRadius, 0, Math.PI * 2);
      ctx.fillStyle = bobGrad;
      ctx.fill();
      ctx.strokeStyle = "#3a240b";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
    }
  }

  drawAntiqueClocks(ctx, time) {
    this.drawWallClock(ctx, 210, 120, 42, time);
    this.drawWallClock(ctx, 750, 120, 42, time * 0.8);
  }

  drawWallClock(ctx, x, y, r, time) {
    ctx.save();
    ctx.translate(x, y);

    // Carved wooden frame
    ctx.beginPath();
    ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
    ctx.fillStyle = "#3b2110";
    ctx.fill();
    ctx.strokeStyle = "#7a4b26";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Aged parchment dial
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = "#efe2c6";
    ctx.fill();
    ctx.strokeStyle = "#9c6d31";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Hour ticks
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r - 8), Math.sin(a) * (r - 8));
      ctx.lineTo(Math.cos(a) * (r - 3), Math.sin(a) * (r - 3));
      ctx.strokeStyle = "#2b1a10";
      ctx.lineWidth = i % 3 === 0 ? 2.5 : 1.5;
      ctx.stroke();
    }

    // Minute & hour hands
    const minAngle = time * 0.5 - Math.PI / 2;
    const hourAngle = time * 0.05 - Math.PI / 2;

    ctx.strokeStyle = "#1c110a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(hourAngle) * (r * 0.5), Math.sin(hourAngle) * (r * 0.5));
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(minAngle) * (r * 0.72), Math.sin(minAngle) * (r * 0.72));
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#8c5b22";
    ctx.fill();

    ctx.restore();
  }

  drawWarmLightingAndDust(ctx, time) {
    // Warm central lantern vignette
    const glow = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      60,
      this.width / 2,
      this.height / 2,
      this.width * 0.62
    );
    glow.addColorStop(0, "rgba(255, 200, 110, 0.08)");
    glow.addColorStop(0.55, "rgba(255, 160, 60, 0.02)");
    glow.addColorStop(1, "rgba(5, 3, 2, 0.55)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.width, this.height);

    // Floating dust motes
    ctx.save();
    for (const mote of this.dustMotes) {
      const y = (mote.y + time * mote.speedY) % this.height;
      const x = (mote.x + Math.sin(time * 0.7 + mote.y) * mote.drift + this.width) % this.width;
      ctx.beginPath();
      ctx.arc(x, y, mote.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 224, 160, ${mote.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }
}
