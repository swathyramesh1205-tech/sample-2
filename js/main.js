import { CONFIG } from "./config.js";
import { CanvasManager } from "./core/canvas.js";
import { GameLoop } from "./core/gameLoop.js";
import { SoundManager } from "./core/soundManager.js";
import { GameState } from "./game/gameState.js";
import { Renderer } from "./game/renderer.js";

/**
 * Application bootstrap for G1161: Cuckoo Centrifuge.
 */
function init() {
  const canvasEl = document.getElementById("game-canvas");
  const mainScreenEl = document.getElementById("main-screen");
  const instructionsModalEl = document.getElementById("instructions-modal");
  const startBtn = document.getElementById("btn-start");
  const instructionsBtn = document.getElementById("btn-instructions");
  const closeInstructionsBtn = document.getElementById("btn-close-instructions");
  const soundBtn = document.getElementById("btn-sound");
  const menuRestartBtn = document.getElementById("btn-menu-restart");
  const hudRestartBtn = document.getElementById("btn-hud-restart");
  const levelButtons = document.querySelectorAll(".btn-level");
  const levelObjectiveEl = document.getElementById("level-objective");
  const hudLevelEl = document.getElementById("hud-level");
  const hudSpeedEl = document.getElementById("hud-speed");
  const hudTempEl = document.getElementById("hud-temp");
  const hudPendulumEl = document.getElementById("hud-pendulum");
  const hudProgressEl = document.getElementById("hud-progress");
  const hudRemainingEl = document.getElementById("hud-remaining");
  const hudScoreEl = document.getElementById("hud-score");
  const hudStatusEl = document.getElementById("hud-status");
  const tutorialBannerEl = document.getElementById("tutorial-banner");
  const levelCompleteModalEl = document.getElementById("level-complete-modal");
  const levelCompleteSummaryEl = document.getElementById("level-complete-summary");
  const nextLevelBtn = document.getElementById("btn-next-level");
  const completeRestartBtn = document.getElementById("btn-complete-restart");
  const victoryModalEl = document.getElementById("victory-modal");
  const victorySummaryEl = document.getElementById("victory-summary");
  const victoryRestartBtn = document.getElementById("btn-victory-restart");
  const victoryMenuBtn = document.getElementById("btn-victory-menu");
  const failureModalEl = document.getElementById("failure-modal");
  const failureSummaryEl = document.getElementById("failure-summary");
  const retryLevelBtn = document.getElementById("btn-retry-level");
  const failureMenuBtn = document.getElementById("btn-failure-menu");

  const canvasManager = new CanvasManager(
    canvasEl,
    CONFIG.CANVAS.LOGICAL_WIDTH,
    CONFIG.CANVAS.LOGICAL_HEIGHT
  );
  const gameState = new GameState();
  const renderer = new Renderer(canvasManager);
  const soundManager = new SoundManager();
  let lastStatus = gameState.status;

  const syncLevelButtons = () => {
    levelButtons.forEach((btn) => {
      const lvl = Number(btn.dataset.level);
      const isUnlocked = lvl <= gameState.unlockedLevel;
      const isCompleted = gameState.completedLevels.has(lvl);
      const baseName = CONFIG.LEVELS[lvl].name;

      btn.disabled = !isUnlocked;
      btn.classList.toggle("locked", !isUnlocked);
      btn.classList.toggle("active", lvl === gameState.level);
      btn.textContent = isCompleted ? `${lvl}. ${baseName} ✓` : `${lvl}. ${baseName}`;
    });

    const currentConfig = CONFIG.LEVELS[gameState.level] || CONFIG.LEVELS[1];
    levelObjectiveEl.textContent = currentConfig.objective;
  };

  const triggerCanvasFeedback = (isGood) => {
    const cls = isGood ? "feedback-good" : "feedback-bad";
    canvasEl.classList.remove("feedback-good", "feedback-bad");
    void canvasEl.offsetWidth; // reflow to restart animation
    canvasEl.classList.add(cls);
    setTimeout(() => canvasEl.classList.remove(cls), 300);
  };

  const syncHud = () => {
    const levelConfig = CONFIG.LEVELS[gameState.level] || CONFIG.LEVELS[1];
    const effectiveSpeed =
      (levelConfig.rotationSpeed * gameState.pendulumChime.powerMultiplier +
        gameState.drumSpinVelocity) *
      gameState.temperatureCycler.rotationModifier;
    const remaining = Math.max(0, levelConfig.targetSeparations - gameState.separatedCount);

    hudLevelEl.textContent = `Level: ${gameState.level} (${levelConfig.name})`;
    hudSpeedEl.textContent = `Speed: ${effectiveSpeed.toFixed(2)}`;
    hudTempEl.textContent = `Temp: ${gameState.temperatureCycler.phaseLabel}`;
    hudTempEl.style.color = gameState.temperatureCycler.phaseColor;
    hudPendulumEl.textContent = `Chime: ${gameState.pendulumChime.powerMultiplier.toFixed(2)}x`;
    hudProgressEl.textContent = `Separated: ${gameState.separatedCount}/${levelConfig.targetSeparations}`;
    hudRemainingEl.textContent = `Remaining: ${remaining}`;
    hudScoreEl.textContent = `Score: ${gameState.score}`;
    hudStatusEl.textContent =
      gameState.status === CONFIG.GAME_STATES.LEVEL_COMPLETE
        ? "Objective: Complete!"
        : `Objective: ${gameState.status}`;
    syncLevelButtons();

    if (gameState.status === CONFIG.GAME_STATES.PLAYING && gameState.level === 1) {
      tutorialBannerEl.classList.remove("hidden");
    } else {
      tutorialBannerEl.classList.add("hidden");
    }

    if (gameState.status === CONFIG.GAME_STATES.LEVEL_COMPLETE) {
      levelCompleteSummaryEl.textContent = `Level ${gameState.level} (${levelConfig.name}) cleared! Score: ${gameState.score}`;
      levelCompleteModalEl.classList.remove("hidden");
    } else {
      levelCompleteModalEl.classList.add("hidden");
    }

    if (gameState.status === CONFIG.GAME_STATES.VICTORY) {
      victorySummaryEl.textContent = `All 5 levels cleared! Final Score: ${gameState.score}`;
      victoryModalEl.classList.remove("hidden");
    } else {
      victoryModalEl.classList.add("hidden");
    }

    if (gameState.status === CONFIG.GAME_STATES.GAME_OVER) {
      failureSummaryEl.textContent = `Separated ${gameState.separatedCount}/${levelConfig.targetSeparations} ores. Try again!`;
      failureModalEl.classList.remove("hidden");
    } else {
      failureModalEl.classList.add("hidden");
    }
  };

  const startOrRestart = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    gameState.restartGame();
    mainScreenEl.classList.add("hidden");
    instructionsModalEl.classList.add("hidden");
    levelCompleteModalEl.classList.add("hidden");
    victoryModalEl.classList.add("hidden");
    failureModalEl.classList.add("hidden");
    syncHud();
  };

  const returnToMenu = () => {
    gameState.status = CONFIG.GAME_STATES.MENU;
    mainScreenEl.classList.remove("hidden");
    levelCompleteModalEl.classList.add("hidden");
    victoryModalEl.classList.add("hidden");
    failureModalEl.classList.add("hidden");
    syncHud();
  };

  const loop = new GameLoop(
    (dt) => {
      gameState.update(dt);
      const levelConfig = CONFIG.LEVELS[gameState.level] || CONFIG.LEVELS[1];
      const effectiveSpeed =
        (levelConfig.rotationSpeed * gameState.pendulumChime.powerMultiplier +
          gameState.drumSpinVelocity) *
        gameState.temperatureCycler.rotationModifier;
      soundManager.update(
        dt,
        effectiveSpeed,
        gameState.status === CONFIG.GAME_STATES.PLAYING
      );
      if (
        lastStatus !== gameState.status &&
        (gameState.status === CONFIG.GAME_STATES.LEVEL_COMPLETE ||
          gameState.status === CONFIG.GAME_STATES.VICTORY)
      ) {
        soundManager.playLevelComplete();
      }
      lastStatus = gameState.status;
      syncHud();
    },
    () => {
      renderer.render(gameState);
    }
  );

  levelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedLevel = Number(btn.dataset.level);
      gameState.setLevel(selectedLevel);
      levelButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      syncHud();
    });
  });

  startBtn.addEventListener("click", startOrRestart);
  menuRestartBtn.addEventListener("click", startOrRestart);
  hudRestartBtn.addEventListener("click", startOrRestart);
  completeRestartBtn.addEventListener("click", startOrRestart);
  retryLevelBtn.addEventListener("click", startOrRestart);
  victoryRestartBtn.addEventListener("click", () => {
    gameState.setLevel(1);
    startOrRestart();
  });
  victoryMenuBtn.addEventListener("click", returnToMenu);
  failureMenuBtn.addEventListener("click", returnToMenu);

  nextLevelBtn.addEventListener("click", () => {
    const next = Math.min(5, gameState.level + 1);
    gameState.setLevel(next);
    startOrRestart();
  });

  instructionsBtn.addEventListener("click", () => {
    instructionsModalEl.classList.remove("hidden");
  });

  closeInstructionsBtn.addEventListener("click", () => {
    instructionsModalEl.classList.add("hidden");
  });

  soundBtn.addEventListener("click", () => {
    const enabled = gameState.toggleSound();
    soundManager.setMuted(!enabled);
    soundBtn.textContent = `Sound: ${enabled ? "ON" : "OFF"}`;
  });

  // Pendulum Chime controls: Space/Click to strike, Left/Right (or A/D) to nudge
  window.addEventListener("keydown", (e) => {
    if (gameState.status !== CONFIG.GAME_STATES.PLAYING) return;

    if (e.code === "Space" || e.code === "Enter") {
      e.preventDefault();
      const prevScore = gameState.score;
      gameState.strikePendulumChime();
      const delta = gameState.score - prevScore;
      soundManager.playChime(delta > 0, delta >= 100);
      triggerCanvasFeedback(delta > 0);
      syncHud();
    } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
      gameState.nudgePendulum(-1);
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      gameState.nudgePendulum(1);
    } else if (e.code === "ArrowUp" || e.code === "KeyW") {
      gameState.setDrumInput(1);
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      gameState.setDrumInput(-1);
    }
  });

  window.addEventListener("keyup", (e) => {
    if (
      e.code === "ArrowUp" ||
      e.code === "KeyW" ||
      e.code === "ArrowDown" ||
      e.code === "KeyS"
    ) {
      gameState.setDrumInput(0);
    }
  });

  canvasEl.addEventListener(
    "wheel",
    (e) => {
      if (gameState.status !== CONFIG.GAME_STATES.PLAYING) return;
      e.preventDefault();
      gameState.impulseDrumSpin(e.deltaY < 0 ? 0.55 : -0.55);
    },
    { passive: false }
  );

  canvasEl.addEventListener("click", () => {
    if (gameState.status === CONFIG.GAME_STATES.PLAYING) {
      const prevScore = gameState.score;
      gameState.strikePendulumChime();
      const delta = gameState.score - prevScore;
      soundManager.playChime(delta > 0, delta >= 100);
      triggerCanvasFeedback(delta > 0);
      syncHud();
    }
  });

  syncHud();
  loop.start();
}

document.addEventListener("DOMContentLoaded", init);
