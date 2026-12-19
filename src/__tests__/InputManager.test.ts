import { afterEach, describe, expect, it, vi } from 'vitest';
import { CAMERA_CONFIG } from '@/config/constants';
import { InputManager } from '@/input/InputManager';
import type { InputMode } from '@/types/game';

function dispatchKey(type: 'keydown' | 'keyup', code: string, repeat = false): void {
  window.dispatchEvent(new KeyboardEvent(type, { code, repeat }));
}

function makeButtons(pressedIndices: Record<number, boolean | number> = {}): GamepadButton[] {
  return Array.from({ length: 16 }, (_, idx) => {
    const raw = pressedIndices[idx];
    const value = typeof raw === 'number' ? raw : raw ? 1 : 0;
    const pressed = typeof raw === 'number' ? raw > 0.5 : Boolean(raw);
    return { pressed, touched: pressed || value > 0, value };
  });
}

function createMockGamepad(options?: {
  id?: string;
  axes?: number[];
  buttons?: GamepadButton[];
  playEffect?: ReturnType<typeof vi.fn>;
}): Gamepad {
  return {
    id: options?.id ?? 'Xbox Wireless Controller (STANDARD GAMEPAD)',
    index: 0,
    connected: true,
    mapping: 'standard',
    timestamp: performance.now(),
    axes: options?.axes ?? [0, 0, 0, 0],
    buttons: options?.buttons ?? makeButtons(),
    hapticActuators: [],
    vibrationActuator: options?.playEffect
      ? ({ playEffect: options.playEffect } as unknown as GamepadHapticActuator)
      : undefined,
  } as unknown as Gamepad;
}

describe('InputManager', () => {
  let input: InputManager | null = null;
  const originalGetGamepadsDescriptor = Object.getOwnPropertyDescriptor(navigator, 'getGamepads');

  afterEach(() => {
    input?.dispose();
    input = null;
    if (originalGetGamepadsDescriptor) {
      Object.defineProperty(navigator, 'getGamepads', originalGetGamepadsDescriptor);
    } else {
      delete (navigator as unknown as Record<string, unknown>).getGamepads;
    }
  });

  function mockGamepads(pad: Gamepad | null): void {
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => (pad ? [pad, null, null, null] : [null, null, null, null]),
    });
  }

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

  it('applies radial deadzone and curved response to left and right gamepad sticks', () => {
    mockGamepads(createMockGamepad({ axes: [0.1, 0.1, 0.1, 0.1] }));
    input = new InputManager();
    input.pollGamepad(0.016);

    expect(input.getMoveVector()).toEqual({ x: 0, y: 0 });
    expect(input.consumeGamepadLookRad(0.5)).toEqual({ x: 0, y: 0 });
    expect(input.inputMode).toBe('keyboard');

    mockGamepads(createMockGamepad({ axes: [1, -1, 0.8, 0] }));
    input.pollGamepad(0.5);

    const move = input.getMoveVector();
    expect(Math.hypot(move.x, move.y)).toBeCloseTo(1, 5);
    expect(move.x).toBeGreaterThan(0.6);
    expect(move.y).toBeGreaterThan(0.6);

    const look = input.consumeGamepadLookRad(0.5);
    expect(look.x).toBeGreaterThan(0);
    expect(look.x).toBeLessThan(CAMERA_CONFIG.gamepadLookSpeedRad * 0.5);
    expect(look.y).toBeCloseTo(0, 5);
    expect(input.inputMode).toBe('gamepad');
  });

  it('polls standard gamepad buttons, zoom bumpers, sprint triggers, and preserves held state across clearAll', () => {
    let currentPad = createMockGamepad({
      buttons: makeButtons({ 0: true, 2: true, 4: true, 7: 0.75, 8: true, 9: true }),
    });
    mockGamepads(currentPad);
    input = new InputManager();

    input.pollGamepad(0.25);
    expect(input.isPressed('jump')).toBe(true);
    expect(input.isPressed('interact')).toBe(true);
    expect(input.isPressed('sprint')).toBe(true);
    expect(input.wasJustPressed('jump')).toBe(true);
    expect(input.wasJustPressed('uiConfirm')).toBe(true);
    expect(input.wasJustPressed('interact')).toBe(true);
    expect(input.wasJustPressed('toggleDebug')).toBe(true);
    expect(input.wasJustPressed('pause')).toBe(true);
    expect(input.consumeZoomDelta()).toBeCloseTo(CAMERA_CONFIG.gamepadZoomSpeed * 0.25, 3);

    // State transitions clear justPressed buffers without resetting prevGamepadButtons,
    // so holding A across Title -> Play does not trigger a phantom jump.
    input.clearAll();
    input.pollGamepad(0.016);
    expect(input.wasJustPressed('jump')).toBe(false);
    expect(input.wasJustPressed('uiConfirm')).toBe(false);
    input.consumeZoomDelta();

    // Releasing then re-pressing A triggers cleanly, while RB zooms in.
    currentPad = createMockGamepad({ buttons: makeButtons({ 5: true }) });
    mockGamepads(currentPad);
    input.pollGamepad(0.25);
    expect(input.consumeZoomDelta()).toBeCloseTo(-CAMERA_CONFIG.gamepadZoomSpeed * 0.25, 3);

    currentPad = createMockGamepad({ buttons: makeButtons({ 0: true, 1: true, 3: true }) });
    mockGamepads(currentPad);
    input.pollGamepad(0.016);
    expect(input.wasJustPressed('jump')).toBe(true);
    expect(input.wasJustPressed('uiBack')).toBe(true);
    expect(input.wasJustPressed('drop')).toBe(true);
    expect(input.wasJustPressed('toggleHints')).toBe(true);

    input.endFixedStep();
    dispatchKey('keydown', 'KeyQ');
    expect(input.wasJustPressed('drop')).toBe(true);
  });

  it('repeats D-pad and left-stick UI navigation after initial delay', () => {
    const heldPad = createMockGamepad({ buttons: makeButtons({ 13: true }) });
    mockGamepads(heldPad);
    input = new InputManager();

    input.pollGamepad(0.016);
    expect(input.wasJustPressed('uiNavDown')).toBe(true);
    input.endFrame();

    input.pollGamepad(0.2);
    expect(input.wasJustPressed('uiNavDown')).toBe(false);

    input.pollGamepad(0.2);
    expect(input.wasJustPressed('uiNavDown')).toBe(true);
    input.endFrame();

    input.pollGamepad(0.16);
    expect(input.wasJustPressed('uiNavDown')).toBe(true);
    input.endFrame();

    mockGamepads(createMockGamepad({ axes: [0, -0.8, 0, 0] }));
    input.pollGamepad(0.016);
    expect(input.wasJustPressed('uiNavUp')).toBe(true);
  });

  it('tracks inputMode transitions, gamepad connection notifications, and guarded rumble haptics', () => {
    const playEffect = vi.fn().mockResolvedValue('complete');
    const pad = createMockGamepad({
      buttons: makeButtons({ 0: true }),
      playEffect,
    });
    mockGamepads(null);
    input = new InputManager();

    const modes: InputMode[] = [];
    const connections: (string | null)[] = [];
    input.onInputModeChange((m) => modes.push(m));
    input.onGamepadConnectionChange((c) => connections.push(c));

    // Rumble is ignored when keyboard mode is active.
    input.rumble({ durationMs: 80, strongMagnitude: 0.4, weakMagnitude: 0.2 });
    expect(playEffect).not.toHaveBeenCalled();

    mockGamepads(pad);
    input.pollGamepad(0.016);
    expect(connections).toEqual([pad.id]);
    expect(modes).toEqual(['gamepad']);

    input.rumble({ durationMs: 80, strongMagnitude: 0.4, weakMagnitude: 0.2 });
    expect(playEffect).toHaveBeenCalledWith('dual-rumble', {
      startDelay: 0,
      duration: 80,
      strongMagnitude: 0.4,
      weakMagnitude: 0.2,
    });

    dispatchKey('keydown', 'KeyW');
    expect(modes).toEqual(['gamepad', 'keyboard']);

    mockGamepads(null);
    input.pollGamepad(0.016);
    expect(connections).toEqual([pad.id, null]);
  });

  it('toggles gamepad sprint with L3 while moving and clears it when movement stops', () => {
    input = new InputManager();

    // Moving forward + pressing L3 turns sprint toggle on.
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons({ 10: true }) }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(true);

    // Holding L3 across another poll keeps sprint on without re-toggling.
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(true);

    // Releasing L3 while still moving keeps sprint on.
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons() }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(true);

    // Pressing L3 again while moving toggles sprint off.
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons({ 10: true }) }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(false);

    // Release L3, toggle back on, release L3, then stop moving -> auto-clears sprint.
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons() }));
    input.pollGamepad(0.016);
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons({ 10: true }) }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(true);
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons() }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(true);

    mockGamepads(createMockGamepad({ axes: [0, 0, 0, 0], buttons: makeButtons() }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(false);

    // Resuming movement stays walking until L3 is pressed again.
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons() }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(false);

    // Pressing L3 while stationary does not latch sprint on.
    mockGamepads(createMockGamepad({ axes: [0, 0, 0, 0], buttons: makeButtons({ 10: true }) }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(false);
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons() }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(false);

    // Disconnecting the gamepad clears toggled sprint cleanly.
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons({ 10: true }) }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(true);
    mockGamepads(null);
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(false);

    // clearAll() clears toggled sprint cleanly.
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons() }));
    input.pollGamepad(0.016);
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons({ 10: true }) }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(true);
    input.clearAll();
    expect(input.isPressed('sprint')).toBe(false);
    mockGamepads(createMockGamepad({ axes: [0, -1, 0, 0], buttons: makeButtons() }));
    input.pollGamepad(0.016);
    expect(input.isPressed('sprint')).toBe(false);
  });
});
