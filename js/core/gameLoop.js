/**
 * Fixed/delta-time requestAnimationFrame game loop.
 */
export class GameLoop {
  /**
   * @param {(dt: number) => void} updateFn
   * @param {() => void} renderFn
   */
  constructor(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    this.isRunning = false;
    this.lastTime = 0;
    this.rafId = null;
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((now) => this.tick(now));
  }

  stop() {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * @param {number} now
   */
  tick(now) {
    if (!this.isRunning) return;

    const dt = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;

    this.updateFn(dt);
    this.renderFn();

    this.rafId = requestAnimationFrame((nextNow) => this.tick(nextNow));
  }
}
