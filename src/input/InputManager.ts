import { CAMERA_CONFIG, DEFAULT_BINDINGS, type InputAction } from '@/config/constants';
import type { InputMode } from '@/types/game';

export interface MoveVector {
  x: number;
  y: number;
}

export interface LookDelta {
  x: number;
  y: number;
}

export interface RumbleOptions {
  durationMs?: number;
  strongMagnitude?: number;
  weakMagnitude?: number;
}

const UI_ONLY_ACTIONS = new Set<InputAction>([
  'pause',
  'toggleDebug',
  'toggleWireframe',
  'toggleHints',
  'uiConfirm',
  'uiBack',
  'uiNavUp',
  'uiNavDown',
  'uiNavLeft',
  'uiNavRight',
]);

const GAMEPAD_DEADZONE = 0.16;
const GAMEPAD_MOVE_THRESHOLD = 0.05;
const GAMEPAD_NAV_THRESHOLD = 0.55;
const GAMEPAD_NAV_INITIAL_DELAY = 0.36;
const GAMEPAD_NAV_REPEAT_INTERVAL = 0.14;

type NavAction = 'uiNavUp' | 'uiNavDown' | 'uiNavLeft' | 'uiNavRight';

function applyRadialDeadzone(
  rawX: number,
  rawY: number,
  deadzone = GAMEPAD_DEADZONE,
  exponent = 1.3,
): { x: number; y: number } {
  const magnitude = Math.hypot(rawX, rawY);
  if (magnitude <= deadzone || !Number.isFinite(magnitude)) {
    return { x: 0, y: 0 };
  }
  const clampedMag = Math.min(1, magnitude);
  const rescaled = (clampedMag - deadzone) / (1 - deadzone);
  const curved = Math.pow(rescaled, exponent);
  const scale = curved / magnitude;
  return { x: rawX * scale, y: rawY * scale };
}

function isGamepadButtonDown(button: GamepadButton | undefined, analogTrigger = false): boolean {
  if (!button) return false;
  const threshold = analogTrigger ? 0.35 : 0.5;
  return Boolean(button.pressed || button.value > threshold);
}

export class InputManager {
  private readonly targetElement: HTMLElement | null;
  private readonly bindings = new Map<InputAction, Set<string>>();
  private readonly codeToActions = new Map<string, Set<InputAction>>();

  private readonly pressedCodes = new Set<string>();
  private readonly pressedGamepadActions = new Set<InputAction>();
  private readonly pressedVirtualActions = new Set<InputAction>();
  private readonly justPressedSimActions = new Set<InputAction>();
  private readonly justPressedUiActions = new Set<InputAction>();

  private virtualMoveX = 0;
  private virtualMoveY = 0;

  private prevGamepadButtons: boolean[] = [];
  private readonly uiNavHoldTimers = new Map<NavAction, number>();
  private gamepadRightX = 0;
  private gamepadRightY = 0;
  private gamepadSprintToggled = false;

  private currentInputMode: InputMode = 'keyboard';
  private connectedGamepadName: string | null = null;
  private readonly inputModeListeners = new Set<(mode: InputMode) => void>();
  private readonly gamepadConnectionListeners = new Set<(name: string | null) => void>();

  private lookDeltaX = 0;
  private lookDeltaY = 0;
  private zoomDelta = 0;

  private activeDragPointerId: number | null = null;
  private lastDragX = 0;
  private lastDragY = 0;
  private readonly activeTouchPointers = new Map<number, { x: number; y: number }>();
  private lastPinchDistance: number | null = null;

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
    const initialGamepad = this.getFirstGamepad();
    this.connectedGamepadName = initialGamepad ? initialGamepad.id || 'Controller' : null;
  }

  get isPointerLocked(): boolean {
    return this.pointerLockState;
  }

  get inputMode(): InputMode {
    return this.currentInputMode;
  }

  get connectedGamepad(): string | null {
    return this.connectedGamepadName;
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

  setVirtualMove(x: number, y: number): void {
    const safeX = Number.isFinite(x) ? x : 0;
    const safeY = Number.isFinite(y) ? y : 0;
    const stick = applyRadialDeadzone(safeX, safeY, 0.08, 1.15);
    this.virtualMoveX = stick.x;
    this.virtualMoveY = stick.y;
    if (stick.x !== 0 || stick.y !== 0) {
      this.setInputMode('touch');
    }
  }

  setVirtualAction(action: InputAction, pressed: boolean): void {
    const had = this.pressedVirtualActions.has(action);
    if (pressed) {
      this.pressedVirtualActions.add(action);
      if (!had) {
        if (UI_ONLY_ACTIONS.has(action)) {
          this.justPressedUiActions.add(action);
        } else {
          this.justPressedSimActions.add(action);
        }
        this.setInputMode('touch');
      }
    } else {
      this.pressedVirtualActions.delete(action);
    }
  }

  triggerVirtualAction(action: InputAction): void {
    if (UI_ONLY_ACTIONS.has(action)) {
      this.justPressedUiActions.add(action);
    } else {
      this.justPressedSimActions.add(action);
    }
    this.setInputMode('touch');
  }

  isPressed(action: InputAction): boolean {
    if (this.pressedGamepadActions.has(action) || this.pressedVirtualActions.has(action)) {
      return true;
    }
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
    let x = this.virtualMoveX;
    let y = this.virtualMoveY;

    if (this.isPressed('moveRight')) x += 1;
    if (this.isPressed('moveLeft')) x -= 1;
    if (this.isPressed('moveForward')) y += 1;
    if (this.isPressed('moveBack')) y -= 1;

    const gamepad = this.getFirstGamepad();
    if (gamepad && gamepad.axes.length >= 2) {
      const stick = applyRadialDeadzone(gamepad.axes[0] ?? 0, -(gamepad.axes[1] ?? 0));
      if (stick.x !== 0 || stick.y !== 0) {
        x += stick.x;
        y += stick.y;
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

  consumeLookDelta(): LookDelta {
    const x = this.lookDeltaX;
    const y = this.lookDeltaY;
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;
    return { x, y };
  }

  consumeGamepadLookRad(dt = 0): LookDelta {
    const safeDt = Math.max(0, dt);
    const x = this.gamepadRightX * CAMERA_CONFIG.gamepadLookSpeedRad * safeDt;
    const y = this.gamepadRightY * CAMERA_CONFIG.gamepadLookSpeedRad * safeDt;
    this.gamepadRightX = 0;
    this.gamepadRightY = 0;
    return { x, y };
  }

  consumeZoomDelta(): number {
    const delta = this.zoomDelta;
    this.zoomDelta = 0;
    return delta;
  }

  pollGamepad(dt = 0): void {
    const pad = this.getFirstGamepad();
    if (!pad) {
      this.pressedGamepadActions.clear();
      this.prevGamepadButtons = [];
      this.gamepadRightX = 0;
      this.gamepadRightY = 0;
      this.gamepadSprintToggled = false;
      this.uiNavHoldTimers.clear();
      this.updateConnectedGamepad(null);
      return;
    }

    this.updateConnectedGamepad(pad.id || 'Controller');

    const buttons = pad.buttons;
    const currDown = (idx: number, analogTrigger = false): boolean =>
      isGamepadButtonDown(buttons[idx], analogTrigger);
    const justPressed = (idx: number, analogTrigger = false): boolean =>
      currDown(idx, analogTrigger) && !this.prevGamepadButtons[idx];

    const rawLx = pad.axes[0] ?? 0;
    const rawLy = pad.axes[1] ?? 0;
    const moveStick = applyRadialDeadzone(rawLx, -rawLy);
    const isMoving = Math.hypot(moveStick.x, moveStick.y) > GAMEPAD_MOVE_THRESHOLD;

    if (!isMoving) {
      this.gamepadSprintToggled = false;
    } else if (justPressed(10)) {
      this.gamepadSprintToggled = !this.gamepadSprintToggled;
    }

    this.pressedGamepadActions.clear();
    if (currDown(0)) this.pressedGamepadActions.add('jump');
    if (currDown(2)) this.pressedGamepadActions.add('interact');
    if (currDown(7, true) || this.gamepadSprintToggled) {
      this.pressedGamepadActions.add('sprint');
    }

    if (justPressed(0)) {
      this.justPressedSimActions.add('jump');
      this.justPressedUiActions.add('uiConfirm');
    }
    if (justPressed(1)) {
      this.justPressedUiActions.add('uiBack');
      this.justPressedSimActions.add('drop');
    }
    if (justPressed(2)) {
      this.justPressedSimActions.add('interact');
    }
    if (justPressed(3)) {
      this.justPressedUiActions.add('toggleHints');
    }
    if (justPressed(8)) {
      this.justPressedUiActions.add('toggleDebug');
    }
    if (justPressed(9)) {
      this.justPressedUiActions.add('pause');
    }

    if (dt > 0) {
      if (currDown(4)) {
        this.zoomDelta += CAMERA_CONFIG.gamepadZoomSpeed * dt;
      }
      if (currDown(5)) {
        this.zoomDelta -= CAMERA_CONFIG.gamepadZoomSpeed * dt;
      }
    }

    const rawRx = pad.axes[2] ?? 0;
    const rawRy = pad.axes[3] ?? 0;
    const lookStick = applyRadialDeadzone(rawRx, rawRy);
    this.gamepadRightX = lookStick.x;
    this.gamepadRightY = lookStick.y;

    let stickUp = false;
    let stickDown = false;
    let stickLeft = false;
    let stickRight = false;
    if (Math.abs(rawLy) >= Math.abs(rawLx)) {
      if (rawLy <= -GAMEPAD_NAV_THRESHOLD) stickUp = true;
      else if (rawLy >= GAMEPAD_NAV_THRESHOLD) stickDown = true;
    } else if (rawLx <= -GAMEPAD_NAV_THRESHOLD) {
      stickLeft = true;
    } else if (rawLx >= GAMEPAD_NAV_THRESHOLD) {
      stickRight = true;
    }

    this.updateNavRepeat('uiNavUp', currDown(12) || stickUp, dt);
    this.updateNavRepeat('uiNavDown', currDown(13) || stickDown, dt);
    this.updateNavRepeat('uiNavLeft', currDown(14) || stickLeft, dt);
    this.updateNavRepeat('uiNavRight', currDown(15) || stickRight, dt);

    let anyButtonDown = false;
    for (let i = 0; i < buttons.length; i += 1) {
      if (currDown(i, i === 6 || i === 7)) {
        anyButtonDown = true;
        break;
      }
    }
    if (
      anyButtonDown ||
      moveStick.x !== 0 ||
      moveStick.y !== 0 ||
      lookStick.x !== 0 ||
      lookStick.y !== 0
    ) {
      this.setInputMode('gamepad');
    }

    this.prevGamepadButtons = buttons.map((btn, idx) =>
      isGamepadButtonDown(btn, idx === 6 || idx === 7),
    );
  }

  rumble(options: RumbleOptions = {}): void {
    if (this.currentInputMode !== 'gamepad') return;
    const pad = this.getFirstGamepad();
    if (!pad) return;

    const actuator = pad.vibrationActuator as
      | {
          playEffect?: (
            type: string,
            params: {
              startDelay?: number;
              duration: number;
              strongMagnitude: number;
              weakMagnitude: number;
            },
          ) => Promise<string>;
        }
      | undefined;

    if (!actuator || typeof actuator.playEffect !== 'function') return;

    const duration = Math.max(10, Math.min(1000, options.durationMs ?? 80));
    const strongMagnitude = Math.max(0, Math.min(1, options.strongMagnitude ?? 0.3));
    const weakMagnitude = Math.max(0, Math.min(1, options.weakMagnitude ?? 0.3));

    try {
      void actuator
        .playEffect('dual-rumble', {
          startDelay: 0,
          duration,
          strongMagnitude,
          weakMagnitude,
        })
        .catch(() => {
          // Haptics may be unsupported or declined by the browser/controller.
        });
    } catch {
      // Ignore synchronous vibration errors.
    }
  }

  onInputModeChange(listener: (mode: InputMode) => void): () => void {
    this.inputModeListeners.add(listener);
    return () => {
      this.inputModeListeners.delete(listener);
    };
  }

  onGamepadConnectionChange(listener: (name: string | null) => void): () => void {
    this.gamepadConnectionListeners.add(listener);
    return () => {
      this.gamepadConnectionListeners.delete(listener);
    };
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
    this.pressedGamepadActions.clear();
    this.pressedVirtualActions.clear();
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
    this.justPressedSimActions.clear();
    this.justPressedUiActions.clear();
    this.uiNavHoldTimers.clear();
    this.gamepadRightX = 0;
    this.gamepadRightY = 0;
    this.gamepadSprintToggled = false;
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;
    this.zoomDelta = 0;
    this.activeDragPointerId = null;
    this.activeTouchPointers.clear();
    this.lastPinchDistance = null;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.detachListeners();
    this.clearAll();
    this.prevGamepadButtons = [];
    this.pointerLockListeners.clear();
    this.inputModeListeners.clear();
    this.gamepadConnectionListeners.clear();
  }

  private attachListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    window.addEventListener('gamepadconnected', this.handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', this.handleGamepadDisconnected);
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
    window.removeEventListener('gamepadconnected', this.handleGamepadConnected);
    window.removeEventListener('gamepaddisconnected', this.handleGamepadDisconnected);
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
    this.setInputMode('keyboard');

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
    if (Math.abs(event.movementX) > 0 || Math.abs(event.movementY) > 0) {
      this.setInputMode('keyboard');
    }
    this.lookDeltaX += event.movementX;
    this.lookDeltaY += event.movementY;
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (event.target !== this.targetElement) return;

    if (event.pointerType === 'touch') {
      this.setInputMode('touch');
      this.activeTouchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (this.activeTouchPointers.size === 2) {
        const [p1, p2] = Array.from(this.activeTouchPointers.values());
        this.lastPinchDistance = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        this.activeDragPointerId = null;
      } else if (this.activeTouchPointers.size === 1) {
        this.activeDragPointerId = event.pointerId;
        this.lastDragX = event.clientX;
        this.lastDragY = event.clientY;
        this.lastPinchDistance = null;
      }
      return;
    }

    if (event.button !== 0 && event.button !== 2) return;
    this.setInputMode('keyboard');
    this.activeDragPointerId = event.pointerId;
    this.lastDragX = event.clientX;
    this.lastDragY = event.clientY;
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (this.pointerLockState) return;

    if (event.pointerType === 'touch' && this.activeTouchPointers.has(event.pointerId)) {
      this.activeTouchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (this.activeTouchPointers.size >= 2) {
        const [p1, p2] = Array.from(this.activeTouchPointers.values());
        const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        if (this.lastPinchDistance !== null) {
          this.zoomDelta += (this.lastPinchDistance - dist) * CAMERA_CONFIG.pinchZoomMultiplier;
        }
        this.lastPinchDistance = dist;
        return;
      }

      if (this.activeDragPointerId !== event.pointerId) return;
      const dx = event.clientX - this.lastDragX;
      const dy = event.clientY - this.lastDragY;
      this.lastDragX = event.clientX;
      this.lastDragY = event.clientY;

      this.lookDeltaX += dx * CAMERA_CONFIG.touchLookMultiplier;
      this.lookDeltaY += dy * CAMERA_CONFIG.touchLookMultiplier;
      return;
    }

    if (this.activeDragPointerId !== event.pointerId) return;

    const dx = event.clientX - this.lastDragX;
    const dy = event.clientY - this.lastDragY;
    this.lastDragX = event.clientX;
    this.lastDragY = event.clientY;

    this.lookDeltaX += dx * CAMERA_CONFIG.dragLookMultiplier;
    this.lookDeltaY += dy * CAMERA_CONFIG.dragLookMultiplier;
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' && this.activeTouchPointers.delete(event.pointerId)) {
      if (this.activeTouchPointers.size === 1) {
        const [remainingId, remainingPos] = Array.from(this.activeTouchPointers.entries())[0];
        this.activeDragPointerId = remainingId;
        this.lastDragX = remainingPos.x;
        this.lastDragY = remainingPos.y;
        this.lastPinchDistance = null;
      } else if (this.activeTouchPointers.size === 0) {
        this.activeDragPointerId = null;
        this.lastPinchDistance = null;
      }
      return;
    }

    if (this.activeDragPointerId === event.pointerId) {
      this.activeDragPointerId = null;
    }
  };

  private readonly handleWheel = (event: WheelEvent): void => {
    if (event.target !== this.targetElement) return;
    event.preventDefault();
    this.setInputMode('keyboard');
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

  private readonly handleGamepadConnected = (event: GamepadEvent): void => {
    const name = event.gamepad?.id || 'Controller';
    this.updateConnectedGamepad(name);
  };

  private readonly handleGamepadDisconnected = (): void => {
    const remaining = this.getFirstGamepad();
    if (!remaining) {
      this.pressedGamepadActions.clear();
      this.prevGamepadButtons = [];
      this.gamepadRightX = 0;
      this.gamepadRightY = 0;
      this.gamepadSprintToggled = false;
      this.uiNavHoldTimers.clear();
      this.updateConnectedGamepad(null);
      return;
    }
    this.updateConnectedGamepad(remaining.id || 'Controller');
  };

  private updateNavRepeat(action: NavAction, active: boolean, dt: number): void {
    if (!active) {
      this.uiNavHoldTimers.delete(action);
      return;
    }

    const elapsed = this.uiNavHoldTimers.get(action);
    if (elapsed === undefined) {
      this.justPressedUiActions.add(action);
      this.uiNavHoldTimers.set(action, 0);
      return;
    }

    if (dt <= 0) return;

    const next = elapsed + dt;
    if (next >= GAMEPAD_NAV_INITIAL_DELAY) {
      this.justPressedUiActions.add(action);
      this.uiNavHoldTimers.set(action, GAMEPAD_NAV_INITIAL_DELAY - GAMEPAD_NAV_REPEAT_INTERVAL);
    } else {
      this.uiNavHoldTimers.set(action, next);
    }
  }

  private setInputMode(mode: InputMode): void {
    if (this.currentInputMode === mode) return;
    if (mode !== 'gamepad') {
      this.gamepadSprintToggled = false;
    }
    this.currentInputMode = mode;
    for (const listener of [...this.inputModeListeners]) {
      listener(mode);
    }
  }

  private updateConnectedGamepad(name: string | null): void {
    if (this.connectedGamepadName === name) return;
    this.connectedGamepadName = name;
    for (const listener of [...this.gamepadConnectionListeners]) {
      listener(name);
    }
  }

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
