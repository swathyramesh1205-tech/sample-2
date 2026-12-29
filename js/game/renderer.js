import { CONFIG } from "../config.js";
import { ClockmakerAtticEnvironment } from "./environment.js";

/**
 * Renders the game world onto the canvas.
 */
export class Renderer {
  /**
   * @param {import("../core/canvas.js").CanvasManager} canvasManager
   */
  constructor(canvasManager) {
    this.canvasManager = canvasManager;
    this.environment = new ClockmakerAtticEnvironment(
      canvasManager.logicalWidth,
      canvasManager.logicalHeight
    );
  }

  /**
   * @param {import("./gameState.js").GameState} gameState
   */
  render(gameState) {
    const { ctx, logicalWidth, logicalHeight } = this.canvasManager;

    this.canvasManager.clear(CONFIG.CANVAS.BACKGROUND_COLOR);
    this.environment.render(ctx, gameState.elapsedTime);

    const centerX = logicalWidth / 2;
    const centerY = logicalHeight / 2;

    this.drawCentrifugeBase(ctx, centerX, centerY, gameState.centrifugeAngle);
  }

  /**
   * Draws the initial centrifuge ring and rotor spokes.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   * @param {number} angle
   */
  drawCentrifugeBase(ctx, cx, cy, angle) {
    const { RADIUS, RING_COLOR, RING_WIDTH } = CONFIG.CENTRIFUGE;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // Outer centrifuge ring
    ctx.beginPath();
    ctx.arc(0, 0, RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = RING_COLOR;
    ctx.lineWidth = RING_WIDTH;
    ctx.stroke();

    // Rotor spokes
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const spokeAngle = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(spokeAngle) * RADIUS, Math.sin(spokeAngle) * RADIUS);
      ctx.stroke();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fillStyle = RING_COLOR;
    ctx.fill();

    ctx.restore();
  }
}
