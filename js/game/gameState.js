import { CONFIG } from "../config.js";
import { OreManager } from "./ores.js";

/**
 * Manages the current state of the game.
 */
export class GameState {
  constructor() {
    this.status = CONFIG.GAME_STATES.MENU;
    this.score = 0;
    this.level = 1;
    this.soundEnabled = true;
    this.centrifugeAngle = 0;
    this.elapsedTime = 0;
    this.oreManager = new OreManager();
    this.oreManager.spawnMixedBatch(24);
  }

  setLevel(level) {
    if (CONFIG.LEVELS[level]) {
      this.level = level;
    }
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    return this.soundEnabled;
  }

  startNewGame() {
    this.status = CONFIG.GAME_STATES.PLAYING;
    this.score = 0;
    this.centrifugeAngle = 0;
    this.oreManager.spawnMixedBatch(24);
  }

  restartGame() {
    this.startNewGame();
  }

  /**
   * Advances game state by delta time (seconds).
   * @param {number} dt
   */
  update(dt) {
    this.elapsedTime += dt;
    if (this.status !== CONFIG.GAME_STATES.PLAYING) return;

    const levelConfig = CONFIG.LEVELS[this.level] || CONFIG.LEVELS[1];
    this.centrifugeAngle =
      (this.centrifugeAngle + levelConfig.rotationSpeed * dt) % (Math.PI * 2);
    this.oreManager.update(dt, levelConfig.rotationSpeed);
  }
}
