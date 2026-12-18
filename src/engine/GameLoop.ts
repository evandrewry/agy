import { GAME_CONFIG } from '@/config/constants';
import type { FrameStats } from '@/types/game';

export interface GameLoopOptions {
  fixedTimeStep?: number;
  maxFrameDelta?: number;
  maxStepsPerFrame?: number;
  isSimulationActive: () => boolean;
  beforeTick?: (frameDt: number) => void;
  fixedUpdate: (dt: number) => void;
  render: (alpha: number, frameDt: number) => void;
  now?: () => number;
  requestFrame?: (callback: FrameRequestCallback) => number;
  cancelFrame?: (handle: number) => void;
}

export class GameLoop {
  private readonly fixedTimeStep: number;
  private readonly maxFrameDelta: number;
  private readonly maxStepsPerFrame: number;
  private readonly isSimulationActive: () => boolean;
  private readonly beforeTickFn?: (frameDt: number) => void;
  private readonly fixedUpdateFn: (dt: number) => void;
  private readonly renderFn: (alpha: number, frameDt: number) => void;
  private readonly nowFn: () => number;
  private readonly requestFrameFn: (callback: FrameRequestCallback) => number;
  private readonly cancelFrameFn: (handle: number) => void;

  private running = false;
  private rafId: number | null = null;
  private lastTimestampMs: number | null = null;
  private accumulator = 0;
  private currentTimeScale = 1;

  private emaFrameTimeMs = 16.67;
  private lastFixedSteps = 0;

  constructor(options: GameLoopOptions) {
    this.fixedTimeStep = options.fixedTimeStep ?? GAME_CONFIG.fixedTimeStep;
    this.maxFrameDelta = options.maxFrameDelta ?? GAME_CONFIG.maxFrameDelta;
    this.maxStepsPerFrame = options.maxStepsPerFrame ?? 8;
    this.isSimulationActive = options.isSimulationActive;
    this.beforeTickFn = options.beforeTick;
    this.fixedUpdateFn = options.fixedUpdate;
    this.renderFn = options.render;
    this.nowFn = options.now ?? (() => performance.now());
    this.requestFrameFn = options.requestFrame ?? ((cb) => globalThis.requestAnimationFrame(cb));
    this.cancelFrameFn = options.cancelFrame ?? ((id) => globalThis.cancelAnimationFrame(id));
  }

  get timeScale(): number {
    return this.currentTimeScale;
  }

  set timeScale(value: number) {
    if (!Number.isFinite(value)) return;
    this.currentTimeScale = Math.min(4.0, Math.max(0.05, value));
  }

  get isRunning(): boolean {
    return this.running;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTimestampMs = this.nowFn();
    this.accumulator = 0;
    this.rafId = this.requestFrameFn(this.onFrame);
  }

  stop(): void {
    if (!this.running) return;
    this.running = false;
    if (this.rafId !== null) {
      this.cancelFrameFn(this.rafId);
      this.rafId = null;
    }
    this.lastTimestampMs = null;
    this.accumulator = 0;
  }

  /**
   * Advances the loop for a single frame timestamp in milliseconds.
   * Exposed publicly so tests can drive the loop deterministically.
   */
  tick(timestampMs: number): void {
    if (this.lastTimestampMs === null) {
      this.lastTimestampMs = timestampMs;
      return;
    }

    const rawDeltaMs = Math.max(0, timestampMs - this.lastTimestampMs);
    this.lastTimestampMs = timestampMs;

    const smoothing = 0.1;
    const clampedSampleMs = Math.min(rawDeltaMs, 250);
    this.emaFrameTimeMs = this.emaFrameTimeMs * (1 - smoothing) + clampedSampleMs * smoothing;

    const frameDt = Math.min(rawDeltaMs / 1000, this.maxFrameDelta);
    this.beforeTickFn?.(frameDt);

    if (!this.isSimulationActive()) {
      this.accumulator = 0;
      this.lastFixedSteps = 0;
      this.renderFn(0, frameDt);
      return;
    }

    const scaledDt = frameDt * this.currentTimeScale;
    this.accumulator += scaledDt;

    let steps = 0;
    const epsilon = 1e-9;
    while (this.accumulator + epsilon >= this.fixedTimeStep && steps < this.maxStepsPerFrame) {
      this.fixedUpdateFn(this.fixedTimeStep);
      this.accumulator = Math.max(0, this.accumulator - this.fixedTimeStep);
      steps++;
    }

    // Drop excess accumulator if hit step cap to prevent spiral of death.
    if (steps >= this.maxStepsPerFrame && this.accumulator > this.fixedTimeStep) {
      this.accumulator = 0;
    }

    this.lastFixedSteps = steps;
    const alpha = this.fixedTimeStep > 0 ? this.accumulator / this.fixedTimeStep : 0;
    this.renderFn(alpha, scaledDt);
  }

  getStats(): FrameStats {
    const fps = this.emaFrameTimeMs > 0.001 ? 1000 / this.emaFrameTimeMs : 0;
    return {
      fps: Math.round(fps),
      frameTimeMs: Number(this.emaFrameTimeMs.toFixed(2)),
      fixedStepsLastFrame: this.lastFixedSteps,
    };
  }

  private readonly onFrame = (timestampMs: number): void => {
    if (!this.running) return;
    this.tick(timestampMs);
    if (this.running) {
      this.rafId = this.requestFrameFn(this.onFrame);
    }
  };
}
