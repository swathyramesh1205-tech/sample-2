# G1161: Cuckoo Centrifuge

Phase 1 — Project structure, main game screen, and canvas initialization using HTML5, CSS3, and modular Vanilla JavaScript (ES Modules).

## Project Structure

- `index.html` — Main HTML5 entry point, HUD, start screen overlay, and `<canvas>` element.
- `css/styles.css` — Layout, responsive canvas container, HUD, and overlay styling.
- `js/config.js` — Centralized game constants and configuration.
- `js/core/canvas.js` — `CanvasManager` for HiDPI scaling and clearing.
- `js/core/gameLoop.js` — `GameLoop` using `requestAnimationFrame` with delta-time (`dt`).
- `js/game/gameState.js` — `GameState` for managing game status, score, and centrifuge rotation.
- `js/game/renderer.js` — `Renderer` for drawing the centrifuge base onto the canvas.
- `js/main.js` — Application bootstrap wiring DOM events, state, renderer, and loop.

## Running Locally

Because the project uses ES Modules (`type="module"`), serve the folder with any static HTTP server (e.g., `npx serve` or VS Code Live Server) and open `index.html` in a browser.
