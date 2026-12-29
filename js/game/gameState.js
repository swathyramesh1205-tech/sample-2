import { CONFIG } from "../config.js";
import { OreManager } from "./ores.js";
import { PendulumChimeSystem } from "./pendulumChime.js";
import { TemperatureCycler } from "./temperatureCycler.js";
import { CuckooWeightManager } from "./cuckooWeights.js";

/**
 * Manages the current state of the game.
 */
export class GameState {
  constructor() {
    this.status = CONFIG.GAME_STATES.MENU;
    this.score = 0;
    this.separatedCount = 0;
    this.level = 1;
    this.unlockedLevel = this.loadUnlockedLevel();
    this.completedLevels = new Set();
    this.soundEnabled = true;
    this.centrifugeAngle = 0;
    this.drumSpinVelocity = 0;
    this.drumInput = 0;
    this.timeRemaining = 60 + this.level * 15; // -1 (brake/reverse), 0 (coast), +1 (accelerate)
    this.elapsedTime = 0;
    this.timeRemaining = 90;
    this.oreManager = new OreManager();
    this.oreManager.spawnMixedBatch(24);
    this.pendulumChime = new PendulumChimeSystem();
    this.temperatureCycler = new TemperatureCycler();
    this.cuckooWeightManager = new CuckooWeightManager();
  }

  loadUnlockedLevel() {
    try {
      const saved = Number(localStorage.getItem("g1161_unlocked_level"));
      return saved >= 1 && saved <= 5 ? saved : 1;
    } catch {
      return 1;
    }
  }

  saveUnlockedLevel() {
    try {
      localStorage.setItem("g1161_unlocked_level", String(this.unlockedLevel));
    } catch {
      // Ignore storage errors
    }
  }

  setLevel(level) {
    if (CONFIG.LEVELS[level] && level <= this.unlockedLevel) {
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
    this.separatedCount = 0;
    this.centrifugeAngle = 0;
    this.drumSpinVelocity = 0;
    this.drumInput = 0;
    this.timeRemaining = 60 + this.level * 15;
    const levelConfig = CONFIG.LEVELS[this.level] || CONFIG.LEVELS[1];
    this.oreManager.spawnMixedBatch(this.level === 3 ? 32 : 24);
    this.pendulumChime.reset();
    this.temperatureCycler.reset();
    this.cuckooWeightManager.reset(Boolean(levelConfig.cuckooWeightsActive));
  }

  restartGame() {
    this.startNewGame();
  }

  strikePendulumChime() {
    if (this.status !== CONFIG.GAME_STATES.PLAYING) return;
    const result = this.pendulumChime.strikeChime();
    this.score += result.points;
  }

  nudgePendulum(direction) {
    if (this.status !== CONFIG.GAME_STATES.PLAYING) return;
    this.pendulumChime.nudge(direction);
  }

  setDrumInput(input) {
    this.drumInput = input;
  }

  impulseDrumSpin(delta) {
    if (this.status !== CONFIG.GAME_STATES.PLAYING) return;
    this.drumSpinVelocity = Math.max(-2.0, Math.min(4.5, this.drumSpinVelocity + delta));
  }

  /**
   * Advances game state by delta time (seconds).
   * @param {number} dt
   */
  update(dt) {
    this.elapsedTime += dt;
    if (this.status !== CONFIG.GAME_STATES.PLAYING) return;

    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this.status = CONFIG.GAME_STATES.GAME_OVER;
      return;
    }

    this.pendulumChime.update(dt);
    this.temperatureCycler.update(dt);
    this.cuckooWeightManager.update(dt);

    // Drum spin acceleration & natural deceleration
    const accelRate = 3.2;
    const decelRate = 1.4;
    if (this.drumInput > 0) {
      this.drumSpinVelocity = Math.min(4.5, this.drumSpinVelocity + accelRate * dt);
    } else if (this.drumInput < 0) {
      this.drumSpinVelocity = Math.max(-2.0, this.drumSpinVelocity - accelRate * dt);
    } else if (this.drumSpinVelocity > 0) {
      this.drumSpinVelocity = Math.max(0, this.drumSpinVelocity - decelRate * dt);
    } else if (this.drumSpinVelocity < 0) {
      this.drumSpinVelocity = Math.min(0, this.drumSpinVelocity + decelRate * dt);
    }

    const levelConfig = CONFIG.LEVELS[this.level] || CONFIG.LEVELS[1];
    const effectiveSpeed =
      (levelConfig.rotationSpeed * this.pendulumChime.powerMultiplier +
        this.drumSpinVelocity) *
      this.temperatureCycler.rotationModifier;
    this.centrifugeAngle =
      (this.centrifugeAngle + effectiveSpeed * dt) % (Math.PI * 2);
    const earned = this.oreManager.update(
      dt,
      effectiveSpeed,
      this.pendulumChime.powerMultiplier,
      this.cuckooWeightManager,
      levelConfig.nodes || 8
    );
    if (earned > 0) {
      this.score += earned;
      this.separatedCount += Math.round(earned / 25);
      const target = levelConfig.targetSeparations || 6;
      if (this.separatedCount >= target) {
        this.completedLevels.add(this.level);
        if (this.level >= 5) {
          this.status = CONFIG.GAME_STATES.VICTORY;
        } else {
          this.status = CONFIG.GAME_STATES.LEVEL_COMPLETE;
          if (this.level >= this.unlockedLevel) {
            this.unlockedLevel = this.level + 1;
            this.saveUnlockedLevel();
          }
        }
      }
    }
  }
}
