# G1161: Cuckoo Centrifuge

A modular 2D HTML5 Canvas, CSS3, and Vanilla JavaScript game set in a detailed **Clockmaker's Attic**. Coordinate pendulum chime timing, density drum rotation, thermal expansion/contraction cycles, and unsynchronized cuckoo weights to separate mixed-density ores into their matching outer collector rings.

## Features

- **5-Level Progression System**: Unlockable levels (`Apprentice`, `Tinkerer`, `Clockmaker`, `Artificer`, `Grandmaster`) with persistent `localStorage` progress and individual objectives.
- **Clockmaker's Attic 2D Environment**: Carved wooden walls, attic beams, brass machinery, pressure gauges, animated interlocking gears, swinging pendulums, antique clocks, and ambient dust motes.
- **Pendulum Chime Timing**: Strike the chime (`Space` / `Enter` / Click) in the central target zone to power up the centrifuge.
- **Density Drum Controls**: Accelerate/decelerate drum spin (`W`/`S`, `↑`/`↓`, or Mouse Wheel) with live rotation feedback.
- **Mixed-Density Ore Separation**: Four distinct ore types (`Aether Dust`, `Copper Shard`, `Brass Nugget`, `Chronos Lead`) with unique densities, shapes, and collector ring targets.
- **Ambient Temperature Cycler**: Alternates between **Expansion (Hot)** and **Contraction (Cold)** phases, scaling the machine and modifying rotation speed.
- **Unsynchronized Cuckoo Weights**: Moving hazards in advanced levels that temporarily block outer collector routes.
- **Web Audio Mechanical SFX**: Synthesized pendulum chimes, clock ticking, centrifuge hum, and level completion fanfare with mute controls.

## Controls

| Action | Input |
| :--- | :--- |
| Strike Pendulum Chime | `Space`, `Enter`, or `Click` Canvas |
| Nudge Pendulum | `A` / `D` or `ArrowLeft` / `ArrowRight` |
| Spin / Brake Density Drums | `W` / `S`, `ArrowUp` / `ArrowDown`, or `Mouse Wheel` |
| Instant Restart | `Restart` button in HUD |

## Project Structure

- `index.html` — Main HTML5 entry point, HUD, menus, and modals.
- `css/styles.css` — Responsive layout, HUD, and feedback styling.
- `js/config.js` — Centralized game constants and 5-level configuration.
- `js/main.js` — Application bootstrap, input handling, and HUD synchronization.
- `js/core/canvas.js` — HiDPI canvas scaling and clearing.
- `js/core/gameLoop.js` — `requestAnimationFrame` loop with delta-time (`dt`).
- `js/core/soundManager.js` — Web Audio API mechanical sound effects.
- `js/game/gameState.js` — Core state machine, timers, and progression.
- `js/game/renderer.js` — Layered 2D rendering pipeline.
- `js/game/environment.js` — Clockmaker's Attic background.
- `js/game/centrifuge.js` — Multi-mode centrifuge machine.
- `js/game/ores.js` — Mixed-density ore separation and collision resolution.
- `js/game/pendulumChime.js` — Pendulum physics and chime timing system.
- `js/game/temperatureCycler.js` — Ambient thermal expansion/contraction system.
- `js/game/cuckooWeights.js` — Unsynchronized cuckoo weight obstacles.

## Running Locally

Serve the project folder with any static HTTP server (required for ES Modules):

```bash
npx serve .
```

Then open the displayed `localhost` URL in your browser.
