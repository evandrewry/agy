import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CAMERA_CONFIG } from '@/config/constants';
import { EventBus } from '@/engine/EventBus';
import { SettingsStore } from '@/engine/SettingsStore';
import { InputManager } from '@/input/InputManager';
import { isPhoneTouchDevice } from '@/input/MobileDevice';
import type { GameEvents } from '@/types/events';
import { UIManager, type UIActions } from '@/ui/UIManager';

class MemoryStorage implements Storage {
  private readonly map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  clear(): void {
    this.map.clear();
  }
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

function makeWindowMock(width: number, height: number, mediaMatches: Record<string, boolean>) {
  return {
    innerWidth: width,
    innerHeight: height,
    matchMedia: (query: string) => ({
      matches: Boolean(mediaMatches[query]),
    }),
  };
}

function makeActions(): UIActions {
  return {
    onPlay: vi.fn(),
    onResume: vi.fn(),
    onPause: vi.fn(),
    onReturnToMenu: vi.fn(),
    onRespawn: vi.fn(),
    onToggleDebug: vi.fn(),
    onToggleMute: vi.fn(),
    touch: {
      onMove: vi.fn(),
      onJumpChange: vi.fn(),
      onSprintChange: vi.fn(),
      onInteract: vi.fn(),
    },
    debug: {
      onToggleWireframe: vi.fn(),
      onToggleShadows: vi.fn(),
      onGravityScaleChange: vi.fn(),
      onTimeScaleChange: vi.fn(),
      onCameraDistanceChange: vi.fn(),
      onSpawnCrate: vi.fn(),
      onSpawnSphere: vi.fn(),
      onResetPlayer: vi.fn(),
      onResetBeacons: vi.fn(),
      onClose: vi.fn(),
    },
  };
}

function dispatchPointer(
  target: EventTarget,
  type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
  init: {
    pointerId: number;
    pointerType: string;
    clientX: number;
    clientY: number;
    button?: number;
  },
): void {
  const ev = new Event(type, { bubbles: true, cancelable: true }) as PointerEvent;
  Object.defineProperties(ev, {
    pointerId: { value: init.pointerId },
    pointerType: { value: init.pointerType },
    clientX: { value: init.clientX },
    clientY: { value: init.clientY },
    button: { value: init.button ?? 0 },
  });
  target.dispatchEvent(ev);
}

describe('MobileControls', () => {
  let canvas: HTMLCanvasElement | null = null;
  let input: InputManager | null = null;
  let root: HTMLDivElement | null = null;
  let ui: UIManager | null = null;

  beforeEach(() => {
    canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
  });

  afterEach(() => {
    input?.dispose();
    input = null;
    ui?.dispose();
    ui = null;
    canvas?.remove();
    canvas = null;
    root?.remove();
    root = null;
  });

  it('detects phone touch devices strictly and excludes desktop and touchscreen laptops', () => {
    const fineHover = { '(pointer: coarse)': false, '(hover: none)': false };
    const coarseNoHover = { '(pointer: coarse)': true, '(hover: none)': true };

    // Desktop monitor
    expect(
      isPhoneTouchDevice(makeWindowMock(1440, 900, fineHover), {
        maxTouchPoints: 0,
        userAgent: 'Mozilla/5.0 X11; Linux x86_64',
      }),
    ).toBe(false);

    // Narrow desktop window with fine pointer / mouse
    expect(
      isPhoneTouchDevice(makeWindowMock(390, 844, fineHover), {
        maxTouchPoints: 0,
        userAgent: 'Mozilla/5.0 Macintosh; Intel Mac OS X',
      }),
    ).toBe(false);

    // Touchscreen laptop (large screen + fine primary pointer)
    expect(
      isPhoneTouchDevice(makeWindowMock(1366, 768, fineHover), {
        maxTouchPoints: 10,
        userAgent: 'Mozilla/5.0 Windows NT 10.0',
      }),
    ).toBe(false);

    // Portrait phone
    expect(
      isPhoneTouchDevice(makeWindowMock(390, 844, coarseNoHover), {
        maxTouchPoints: 5,
        userAgent: 'Mozilla/5.0 iPhone; CPU iPhone OS 17_0',
      }),
    ).toBe(true);

    // Landscape phone
    expect(
      isPhoneTouchDevice(makeWindowMock(844, 390, coarseNoHover), {
        maxTouchPoints: 5,
        userAgent: 'Mozilla/5.0 Linux; Android 14; Pixel 8 Mobile',
      }),
    ).toBe(true);
  });

  it('handles virtual joystick deadzone, actions, touch drag look, and pinch zoom', () => {
    input = new InputManager(canvas);

    // Below radial deadzone (0.08) -> zero
    input.setVirtualMove(0.03, 0.04);
    expect(input.getMoveVector()).toEqual({ x: 0, y: 0 });

    // Full diagonal -> clamped magnitude 1 and inputMode switched to touch
    input.setVirtualMove(1, 1);
    const move = input.getMoveVector();
    expect(Math.hypot(move.x, move.y)).toBeCloseTo(1, 4);
    expect(input.inputMode).toBe('touch');

    // Virtual jump edge + hold + release
    input.setVirtualAction('jump', true);
    expect(input.isPressed('jump')).toBe(true);
    expect(input.wasJustPressed('jump')).toBe(true);
    input.endFixedStep();
    expect(input.wasJustPressed('jump')).toBe(false);
    input.setVirtualAction('jump', false);
    expect(input.isPressed('jump')).toBe(false);

    // Virtual sprint + one-shot interact
    input.setVirtualAction('sprint', true);
    expect(input.isPressed('sprint')).toBe(true);
    input.triggerVirtualAction('interact');
    expect(input.wasJustPressed('interact')).toBe(true);

    // Single-touch canvas orbit
    dispatchPointer(canvas!, 'pointerdown', {
      pointerId: 11,
      pointerType: 'touch',
      clientX: 100,
      clientY: 120,
    });
    dispatchPointer(window, 'pointermove', {
      pointerId: 11,
      pointerType: 'touch',
      clientX: 120,
      clientY: 110,
    });
    const look = input.consumeLookDelta();
    expect(look.x).toBeCloseTo(20 * CAMERA_CONFIG.touchLookMultiplier, 4);
    expect(look.y).toBeCloseTo(-10 * CAMERA_CONFIG.touchLookMultiplier, 4);

    // Two-finger pinch zoom (fingers move closer -> positive zoom out delta)
    dispatchPointer(canvas!, 'pointerdown', {
      pointerId: 12,
      pointerType: 'touch',
      clientX: 220,
      clientY: 110,
    });
    dispatchPointer(window, 'pointermove', {
      pointerId: 12,
      pointerType: 'touch',
      clientX: 180,
      clientY: 110,
    });
    expect(input.consumeZoomDelta()).toBeCloseTo(40 * CAMERA_CONFIG.pinchZoomMultiplier, 4);

    // clearAll resets virtual movement, held actions, and touch pointers
    input.clearAll();
    expect(input.getMoveVector()).toEqual({ x: 0, y: 0 });
    expect(input.isPressed('sprint')).toBe(false);
  });

  it('mounts touch HUD only on phone touch devices and hides it for desktop and gamepad', () => {
    root = document.createElement('div');
    document.body.appendChild(root);
    const bus = new EventBus<GameEvents>();
    const settingsStore = new SettingsStore(bus, new MemoryStorage());
    const actions = makeActions();
    ui = new UIManager(root, settingsStore, actions);

    // Desktop playing state -> ZERO mobile touch controls
    ui.setMobileTouch(false);
    ui.setGameState('playing');
    expect(root.getElementsByClassName('mobile-touch-controls')).toHaveLength(0);
    expect(root.textContent).toContain('Debug (F3)');

    // Phone touch playing state -> joystick + Jump + Run mounted, no Debug button
    ui.setMobileTouch(true);
    expect(root.getElementsByClassName('mobile-touch-controls')).toHaveLength(1);
    expect(root.getElementsByClassName('touch-joystick')).toHaveLength(1);
    expect(root.getElementsByClassName('touch-btn--jump')).toHaveLength(1);
    expect(root.getElementsByClassName('touch-btn--sprint')).toHaveLength(1);
    expect(root.textContent).not.toContain('Debug (F3)');

    // Interact prompt renders tappable button + contextual action button labels
    ui.setInteractPrompt('Press E · Enter 10 Barclay Lobby');
    expect(root.getElementsByClassName('touch-btn--interact')).toHaveLength(1);
    expect(root.textContent).toContain('Tap · Enter 10 Barclay Lobby');

    ui.setInteractPrompt('Press E · Pick Up Crate');
    expect(root.getElementsByClassName('touch-btn--interact')[0]?.textContent).toBe('Pick Up');
    expect(root.textContent).toContain('Tap · Pick Up Crate');

    ui.setInteractPrompt('Press E · Throw Crate · Q Drop');
    expect(root.getElementsByClassName('touch-btn--interact')[0]?.textContent).toBe('Throw');
    expect(root.textContent).toContain('Tap · Throw Crate');
    expect(root.textContent).not.toContain('Q Drop');

    // Switching to gamepad hides onscreen touch controls even on phone viewport
    ui.setInputMode('gamepad');
    expect(root.getElementsByClassName('mobile-touch-controls')).toHaveLength(0);
  });
});
