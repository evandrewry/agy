import { describe, expect, it, vi } from 'vitest';
import { GameLoop } from '@/engine/GameLoop';

describe('GameLoop', () => {
  it('runs deterministic fixed-timestep steps from accumulated time', () => {
    const fixedStep = 1 / 60;
    const fixedDtCalls: number[] = [];
    const renderCalls: Array<{ alpha: number; frameDt: number }> = [];

    const loop = new GameLoop({
      fixedTimeStep: fixedStep,
      maxFrameDelta: 0.1,
      isSimulationActive: () => true,
      fixedUpdate: (dt) => fixedDtCalls.push(dt),
      render: (alpha, frameDt) => renderCalls.push({ alpha, frameDt }),
    });

    // Prime initial timestamp at 1000ms.
    loop.tick(1000);
    expect(fixedDtCalls).toHaveLength(0);

    // Advance 50ms -> 0.05s / (1/60s) = 3 exact fixed steps.
    loop.tick(1050);
    expect(fixedDtCalls).toHaveLength(3);
    expect(fixedDtCalls[0]).toBeCloseTo(fixedStep, 6);
    expect(renderCalls).toHaveLength(1);
    expect(loop.getStats().fixedStepsLastFrame).toBe(3);
  });

  it('clamps huge frame spikes to prevent spiral of death', () => {
    const fixedUpdate = vi.fn();
    const loop = new GameLoop({
      fixedTimeStep: 1 / 60,
      maxFrameDelta: 0.1,
      maxStepsPerFrame: 8,
      isSimulationActive: () => true,
      fixedUpdate,
      render: () => {},
    });

    loop.tick(0);
    // Simulate a 5-second browser tab freeze (5000ms) -> clamped to 0.1s (6 steps).
    loop.tick(5000);
    expect(fixedUpdate).toHaveBeenCalledTimes(6);
  });

  it('scales simulation speed with timeScale', () => {
    const fixedUpdate = vi.fn();
    const loop = new GameLoop({
      fixedTimeStep: 0.02, // 50 Hz for exact integer math
      maxFrameDelta: 0.2,
      maxStepsPerFrame: 10,
      isSimulationActive: () => true,
      fixedUpdate,
      render: () => {},
    });

    loop.timeScale = 0.5;
    loop.tick(0);
    loop.tick(40); // 0.04s * 0.5 = 0.02s -> 1 step
    expect(fixedUpdate).toHaveBeenCalledTimes(1);

    loop.timeScale = 2.0;
    loop.tick(80); // 0.04s * 2.0 = 0.08s -> 4 steps
    expect(fixedUpdate).toHaveBeenCalledTimes(5);
  });

  it('skips fixedUpdate when simulation is inactive while still rendering', () => {
    let active = false;
    const fixedUpdate = vi.fn();
    const render = vi.fn();

    const loop = new GameLoop({
      fixedTimeStep: 1 / 60,
      isSimulationActive: () => active,
      fixedUpdate,
      render,
    });

    loop.tick(0);
    loop.tick(50);
    expect(fixedUpdate).not.toHaveBeenCalled();
    expect(render).toHaveBeenCalledTimes(1);

    active = true;
    loop.tick(100);
    expect(fixedUpdate).toHaveBeenCalledTimes(3);
  });
});
