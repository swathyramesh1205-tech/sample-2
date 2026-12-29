import { CONFIG } from "../config.js";

/**
 * Manages the current state of the game.
 */
export class GameState {
  constructor() {
    this.status = CONFIG.GAME_STATES.MENU;
    this.score = 0;
    this.centrifugeAngle = 0;
    this.elapsedTime = 0;
  }

  startNewGame() {
    this.status = CONFIG.GAME_STATES.PLAYING;
    this.score = 0;
    this.centrifugeAngle = 0;
  }

  /**
   * Advances game state by delta time (seconds).
   * @param {number} dt
   */
  update(dt) {
    this.elapsedTime += dt;
    if (this.status !== CONFIG.GAME_STATES.PLAYING) return;

    this.centrifugeAngle =
      (this.centrifugeAngle + CONFIG.CENTRIFUGE.ROTATION_SPEED * dt) % (Math.PI * 2);
  }
}
