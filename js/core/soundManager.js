/**
 * Synthesizes mechanical sound effects using the Web Audio API:
 * - Pendulum chimes (Perfect / Good / Miss)
 * - Clock escapement ticking
 * - Centrifuge rotation hum
 * - Level completion fanfare
 */
export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.tickAccumulator = 0;
    this.rotorOsc = null;
    this.rotorGain = null;
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.rotorGain && this.ctx) {
      this.rotorGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  playChime(isHit, isPerfect = false) {
    if (this.muted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const freqs = isHit ? (isPerfect ? [523.25, 659.25, 783.99] : [440, 554.37]) : [160];

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isHit ? "sine" : "sawtooth";
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);

      gain.gain.setValueAtTime(isHit ? 0.14 : 0.08, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + (isHit ? 0.6 : 0.18));

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.65);
    });
  }

  playTick() {
    if (this.muted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.03);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  playLevelComplete() {
    if (this.muted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.15, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.5);
    });
  }

  /**
   * Updates continuous clock ticking & centrifuge rotation hum.
   * @param {number} dt
   * @param {number} speed
   * @param {boolean} isPlaying
   */
  update(dt, speed, isPlaying) {
    if (!isPlaying || this.muted) {
      if (this.rotorGain && this.ctx) {
        this.rotorGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      return;
    }

    // Clock ticking every 1.0s
    this.tickAccumulator += dt;
    if (this.tickAccumulator >= 1.0) {
      this.tickAccumulator -= 1.0;
      this.playTick();
    }

    // Subtle centrifuge rotation hum
    if (this.ctx) {
      if (!this.rotorOsc) {
        this.rotorOsc = this.ctx.createOscillator();
        this.rotorGain = this.ctx.createGain();
        this.rotorOsc.type = "sine";
        this.rotorGain.gain.value = 0;
        this.rotorOsc.connect(this.rotorGain);
        this.rotorGain.connect(this.ctx.destination);
        this.rotorOsc.start();
      }
      const targetFreq = 55 + Math.min(120, Math.abs(speed) * 24);
      const targetGain = Math.min(0.04, Math.abs(speed) * 0.012);
      this.rotorOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.08);
      this.rotorGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.08);
    }
  }
}
