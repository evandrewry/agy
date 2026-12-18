import { afterEach, describe, expect, it } from 'vitest';
import { InputManager } from '@/input/InputManager';

function dispatchKey(type: 'keydown' | 'keyup', code: string, repeat = false): void {
  window.dispatchEvent(new KeyboardEvent(type, { code, repeat }));
}

describe('InputManager', () => {
  let input: InputManager | null = null;

  afterEach(() => {
    input?.dispose();
    input = null;
  });

  it('tracks pressed keys and normalizes diagonal movement vectors', () => {
    input = new InputManager();

    dispatchKey('keydown', 'KeyW');
    expect(input.isPressed('moveForward')).toBe(true);
    expect(input.getMoveVector()).toEqual({ x: 0, y: 1 });

    dispatchKey('keydown', 'KeyD');
    const move = input.getMoveVector();
    expect(move.x).toBeCloseTo(Math.SQRT1_2, 5);
    expect(move.y).toBeCloseTo(Math.SQRT1_2, 5);
    expect(Math.hypot(move.x, move.y)).toBeCloseTo(1, 5);

    dispatchKey('keyup', 'KeyW');
    dispatchKey('keyup', 'KeyD');
    expect(input.getMoveVector()).toEqual({ x: 0, y: 0 });
  });

  it('tracks edge-triggered presses across fixed steps and UI frames', () => {
    input = new InputManager();

    dispatchKey('keydown', 'Space');
    expect(input.wasJustPressed('jump')).toBe(true);
    // Repeated keydown does not re-trigger edge press.
    input.endFixedStep();
    expect(input.wasJustPressed('jump')).toBe(false);
    dispatchKey('keydown', 'Space', true);
    expect(input.wasJustPressed('jump')).toBe(false);

    dispatchKey('keydown', 'Escape');
    expect(input.wasJustPressed('pause')).toBe(true);
    input.endFrame();
    expect(input.wasJustPressed('pause')).toBe(false);
  });

  it('clears held inputs when the window loses focus', () => {
    input = new InputManager();
    dispatchKey('keydown', 'KeyA');
    expect(input.isPressed('moveLeft')).toBe(true);

    window.dispatchEvent(new Event('blur'));
    expect(input.isPressed('moveLeft')).toBe(false);
  });

  it('supports runtime key rebinding', () => {
    input = new InputManager();
    input.rebind('jump', ['KeyJ']);

    dispatchKey('keydown', 'Space');
    expect(input.isPressed('jump')).toBe(false);

    dispatchKey('keydown', 'KeyJ');
    expect(input.isPressed('jump')).toBe(true);
    expect(input.getBindings('jump')).toEqual(['KeyJ']);
  });
});
