import { CONFIG } from "./config.js";
import { CanvasManager } from "./core/canvas.js";
import { GameLoop } from "./core/gameLoop.js";
import { GameState } from "./game/gameState.js";
import { Renderer } from "./game/renderer.js";

/**
 * Application bootstrap for G1161: Cuckoo Centrifuge.
 */
function init() {
  const canvasEl = document.getElementById("game-canvas");
  const mainScreenEl = document.getElementById("main-screen");
  const startBtn = document.getElementById("btn-start");
  const hudScoreEl = document.getElementById("hud-score");
  const hudStatusEl = document.getElementById("hud-status");

  const canvasManager = new CanvasManager(
    canvasEl,
    CONFIG.CANVAS.LOGICAL_WIDTH,
    CONFIG.CANVAS.LOGICAL_HEIGHT
  );
  const gameState = new GameState();
  const renderer = new Renderer(canvasManager);

  const syncHud = () => {
    hudScoreEl.textContent = `Score: ${gameState.score}`;
    hudStatusEl.textContent = `State: ${gameState.status}`;
  };

  const loop = new GameLoop(
    (dt) => {
      gameState.update(dt);
    },
    () => {
      renderer.render(gameState);
    }
  );

  startBtn.addEventListener("click", () => {
    gameState.startNewGame();
    mainScreenEl.classList.add("hidden");
    syncHud();
  });

  syncHud();
  loop.start();
}

document.addEventListener("DOMContentLoaded", init);
