import { CONFIG } from "../config.js";
import { ClockmakerAtticEnvironment } from "./environment.js";
import { CentrifugeMachine } from "./centrifuge.js";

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
    this.centrifuge = new CentrifugeMachine();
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

    const levelConfig = CONFIG.LEVELS[gameState.level] || CONFIG.LEVELS[1];
    const drumCount = levelConfig.nodes === 2 ? 4 : 6;

    this.centrifuge.render(
      ctx,
      centerX,
      centerY,
      gameState.centrifugeAngle,
      gameState.elapsedTime,
      gameState.drumSpinVelocity,
      levelConfig.nodes || 8,
      gameState.temperatureCycler.scaleFactor,
      drumCount
    );

    gameState.oreManager.render(ctx, centerX, centerY);
    gameState.cuckooWeightManager.render(ctx, centerX, centerY);
    gameState.pendulumChime.render(ctx, centerX, centerY);
    gameState.temperatureCycler.renderGauge(ctx);
  }
}
