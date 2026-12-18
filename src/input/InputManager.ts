import { CAMERA_CONFIG, DEFAULT_BINDINGS, type InputAction } from '@/config/constants';

export interface MoveVector {
  x: number;
  y: number;
}

export interface LookDelta {
  x: number;
  y: number;
}

const UI_ONLY_ACTIONS = new Set<InputAction>([
  'pause',
  'toggleDebug',
  'toggleWireframe',
  'toggleHints',
]);

const GAMEPAD_DEADZONE = 0.16;

function applyDeadzone(value: number, deadzone = GAMEPAD_DEADZONE): number {
  const abs = Math.abs(value);
  if (abs < deadzone) return 0;
  const scaled = (abs - deadzone) / (1 - deadzone);
  return Math.sign(value) * Math.min(1, scaled);
}

export class InputManager {
  private readonly targetElement: HTMLElement | null;
  private readonly bindings = new Map<InputAction, Set<string>>();
  private readonly codeToActions = new Map<string, Set<InputAction>>();

  private readonly pressedCodes = new Set<string>();
  private readonly justPressedSimActions = new Set<InputAction>();
  private readonly justPressedUiActions = new Set<InputAction>();

  private lookDeltaX = 0;
  private lookDeltaY = 0;
  private zoomDelta = 0;

  private activeDragPointerId: number | null = null;
  private lastDragX = 0;
  private lastDragY = 0;

  private pointerLockState = false;
  private readonly pointerLockListeners = new Set<(locked: boolean) => void>();
  private disposed = false;

  constructor(targetElement: HTMLElement | null = null) {
    this.targetElement = targetElement;

    for (const [action, codes] of Object.entries(DEFAULT_BINDINGS) as [
      InputAction,
      readonly string[],
    ][]) {
      this.rebind(action, codes);
    }

    this.attachListeners();
  }

  get isPointerLocked(): boolean {
    return this.pointerLockState;
  }

  rebind(action: InputAction, codes: readonly string[]): void {
    const previous = this.bindings.get(action);
    if (previous) {
      for (const code of previous) {
        this.codeToActions.get(code)?.delete(action);
      }
    }

    const nextSet = new Set(codes);
    this.bindings.set(action, nextSet);
    for (const code of nextSet) {
      let actions = this.codeToActions.get(code);
      if (!actions) {
        actions = new Set();
        this.codeToActions.set(code, actions);
      }
      actions.add(action);
    }
  }

  getBindings(action: InputAction): string[] {
    return [...(this.bindings.get(action) ?? [])];
  }

  isPressed(action: InputAction): boolean {
    const codes = this.bindings.get(action);
    if (!codes) return false;
    for (const code of codes) {
      if (this.pressedCodes.has(code)) {
        return true;
      }
    }
    return false;
  }

  wasJustPressed(action: InputAction): boolean {
    if (UI_ONLY_ACTIONS.has(action)) {
      return this.justPressedUiActions.has(action);
    }
    return this.justPressedSimActions.has(action);
  }

  getMoveVector(): MoveVector {
    let x = 0;
    let y = 0;

    if (this.isPressed('moveRight')) x += 1;
    if (this.isPressed('moveLeft')) x -= 1;
    if (this.isPressed('moveForward')) y += 1;
    if (this.isPressed('moveBack')) y -= 1;

    const gamepad = this.getFirstGamepad();
    if (gamepad && gamepad.axes.length >= 2) {
      const gx = applyDeadzone(gamepad.axes[0] ?? 0);
      const gy = applyDeadzone(-(gamepad.axes[1] ?? 0));
      if (Math.abs(gx) > 0 || Math.abs(gy) > 0) {
        x += gx;
        y += gy;
      }
    }

    const lenSq = x * x + y * y;
    if (lenSq > 1) {
      const len = Math.sqrt(lenSq);
      x /= len;
      y /= len;
    }

    return { x, y };
  }

  consumeLookDelta(dt = 0): LookDelta {
    let x = this.lookDeltaX;
    let y = this.lookDeltaY;
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;

    if (dt > 0) {
      const gamepad = this.getFirstGamepad();
      if (gamepad && gamepad.axes.length >= 4) {
        const rx = applyDeadzone(gamepad.axes[2] ?? 0);
        const ry = applyDeadzone(gamepad.axes[3] ?? 0);
        const equivalentPixels =
          (CAMERA_CONFIG.gamepadLookSpeedRad * dt) / CAMERA_CONFIG.lookSensitivityRad;
        x += rx * equivalentPixels;
        y += ry * equivalentPixels;
      }
    }

    return { x, y };
  }

  consumeZoomDelta(): number {
    const delta = this.zoomDelta;
    this.zoomDelta = 0;
    return delta;
  }

  requestPointerLock(): void {
    if (!this.targetElement || typeof this.targetElement.requestPointerLock !== 'function') {
      return;
    }
    try {
      const maybePromise = this.targetElement.requestPointerLock() as unknown as
        Promise<void> | undefined;
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {
          // Pointer lock may be declined by sandboxed/headless browsers; drag-orbit remains available.
        });
      }
    } catch {
      // Ignore pointer lock errors when unavailable.
    }
  }

  exitPointerLock(): void {
    if (typeof document === 'undefined' || typeof document.exitPointerLock !== 'function') {
      return;
    }
    if (document.pointerLockElement) {
      try {
        document.exitPointerLock();
      } catch {
        // Ignore if document is not active.
      }
    }
  }

  onPointerLockChange(listener: (locked: boolean) => void): () => void {
    this.pointerLockListeners.add(listener);
    return () => {
      this.pointerLockListeners.delete(listener);
    };
  }

  /**
   * Flushes simulation edge triggers after a fixed simulation tick runs.
   */
  endFixedStep(): void {
    this.justPressedSimActions.clear();
  }

  /**
   * Flushes per-frame UI edge triggers at the end of a render frame.
   */
  endFrame(): void {
    this.justPressedUiActions.clear();
  }

  clearAll(): void {
    this.pressedCodes.clear();
    this.justPressedSimActions.clear();
    this.justPressedUiActions.clear();
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;
    this.zoomDelta = 0;
    this.activeDragPointerId = null;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.detachListeners();
    this.clearAll();
    this.pointerLockListeners.clear();
  }

  private attachListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    document.addEventListener('mousemove', this.handleMouseMove);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);

    if (this.targetElement) {
      this.targetElement.addEventListener('pointerdown', this.handlePointerDown);
      this.targetElement.addEventListener('wheel', this.handleWheel, { passive: false });
      this.targetElement.addEventListener('contextmenu', this.handleContextMenu);
    }
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  private detachListeners(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    document.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);

    if (this.targetElement) {
      this.targetElement.removeEventListener('pointerdown', this.handlePointerDown);
      this.targetElement.removeEventListener('wheel', this.handleWheel);
      this.targetElement.removeEventListener('contextmenu', this.handleContextMenu);
    }
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
      if (event.code !== 'Escape') {
        return;
      }
    }

    const mappedActions = this.codeToActions.get(event.code);
    if (!mappedActions || mappedActions.size === 0) {
      return;
    }

    if (event.code === 'Space' || event.code.startsWith('Arrow') || event.code === 'F3') {
      event.preventDefault();
    }

    const isFirstPress = !event.repeat && !this.pressedCodes.has(event.code);
    this.pressedCodes.add(event.code);

    if (isFirstPress) {
      for (const action of mappedActions) {
        if (UI_ONLY_ACTIONS.has(action)) {
          this.justPressedUiActions.add(action);
        } else {
          this.justPressedSimActions.add(action);
        }
      }
    }
  };

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    this.pressedCodes.delete(event.code);
  };

  private readonly handleWindowBlur = (): void => {
    this.clearAll();
  };

  private readonly handleMouseMove = (event: MouseEvent): void => {
    if (!this.pointerLockState) return;
    this.lookDeltaX += event.movementX;
    this.lookDeltaY += event.movementY;
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (event.target !== this.targetElement) return;
    if (event.button !== 0 && event.button !== 2) return;
    this.activeDragPointerId = event.pointerId;
    this.lastDragX = event.clientX;
    this.lastDragY = event.clientY;
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (this.pointerLockState) return;
    if (this.activeDragPointerId !== event.pointerId) return;

    const dx = event.clientX - this.lastDragX;
    const dy = event.clientY - this.lastDragY;
    this.lastDragX = event.clientX;
    this.lastDragY = event.clientY;

    this.lookDeltaX += dx * CAMERA_CONFIG.dragLookMultiplier;
    this.lookDeltaY += dy * CAMERA_CONFIG.dragLookMultiplier;
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (this.activeDragPointerId === event.pointerId) {
      this.activeDragPointerId = null;
    }
  };

  private readonly handleWheel = (event: WheelEvent): void => {
    if (event.target !== this.targetElement) return;
    event.preventDefault();
    this.zoomDelta += event.deltaY;
  };

  private readonly handleContextMenu = (event: MouseEvent): void => {
    if (event.target === this.targetElement) {
      event.preventDefault();
    }
  };

  private readonly handlePointerLockChange = (): void => {
    const locked =
      typeof document !== 'undefined' &&
      this.targetElement !== null &&
      document.pointerLockElement === this.targetElement;

    if (locked === this.pointerLockState) return;
    this.pointerLockState = locked;
    if (locked) {
      this.activeDragPointerId = null;
    }
    for (const listener of [...this.pointerLockListeners]) {
      listener(locked);
    }
  };

  private getFirstGamepad(): Gamepad | null {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return null;
    }
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (pad && pad.connected) {
        return pad;
      }
    }
    return null;
  }
}
