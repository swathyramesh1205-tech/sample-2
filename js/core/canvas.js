/**
 * Canvas initialization and responsive DPI scaling utilities.
 */
export class CanvasManager {
  /**
   * @param {HTMLCanvasElement} canvasElement
   * @param {number} logicalWidth
   * @param {number} logicalHeight
   */
  constructor(canvasElement, logicalWidth, logicalHeight) {
    if (!canvasElement) {
      throw new Error("Canvas element not found.");
    }

    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext("2d");
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;

    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  /**
   * Configures the internal canvas resolution for crisp rendering on HiDPI displays.
   */
  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = this.logicalWidth * dpr;
    this.canvas.height = this.logicalHeight * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Clears the entire logical canvas with the given background color.
   * @param {string} color
   */
  clear(color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
  }
}
