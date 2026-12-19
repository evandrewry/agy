import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '@/config/constants';
import { EventBus } from '@/engine/EventBus';
import { SettingsStore } from '@/engine/SettingsStore';
import type { GameEvents } from '@/types/events';
import type { DebugSnapshot } from '@/types/game';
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

function createActions(): UIActions {
  return {
    onPlay: vi.fn(),
    onResume: vi.fn(),
    onPause: vi.fn(),
    onReturnToMenu: vi.fn(),
    onRespawn: vi.fn(),
    onToggleDebug: vi.fn(),
    onToggleMute: vi.fn(),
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

function findButton(root: HTMLElement, text: string): HTMLButtonElement {
  const buttons = Array.from(root.getElementsByTagName('button'));
  const match = buttons.find((btn) => btn.textContent?.trim() === text);
  if (!match) {
    throw new Error(`Button with text "${text}" not found`);
  }
  return match;
}

function findByRole(root: HTMLElement, role: string): Element | null {
  const elements = Array.from(root.getElementsByTagName('*'));
  return elements.find((el) => el.getAttribute('role') === role) ?? null;
}

describe('UIManager (Preact)', () => {
  let root: HTMLDivElement;
  let bus: EventBus<GameEvents>;
  let settingsStore: SettingsStore;
  let actions: UIActions;
  let ui: UIManager;

  beforeEach(() => {
    root = document.createElement('div');
    document.body.appendChild(root);
    bus = new EventBus<GameEvents>();
    settingsStore = new SettingsStore(bus, new MemoryStorage());
    actions = createActions();
    ui = new UIManager(root, settingsStore, actions);
  });

  afterEach(() => {
    ui.dispose();
    root.remove();
    vi.useRealTimers();
  });

  it('renders TitleOverlay in menu state and handles play and mute clicks', () => {
    ui.setGameState('menu');
    expect(root.textContent).toContain('10 Barclay Street');

    findButton(root, 'Explore Street').click();
    expect(actions.onPlay).toHaveBeenCalledTimes(1);

    findButton(root, 'Sound: On').click();
    expect(actions.onToggleMute).toHaveBeenCalledTimes(1);

    settingsStore.update({ muted: true });
    expect(findButton(root, 'Sound: Muted')).toBeDefined();
  });

  it('renders HUD landmark counter, conditional interact prompt, and hint controls', () => {
    ui.setGameState('playing');
    ui.updateBeaconCount(2, 5);
    expect(root.textContent).toContain('2 / 5 Landmarks');

    expect(findByRole(root, 'status')).toBeNull();

    ui.setInteractPrompt('Press E · Enter 10 Barclay Lobby');
    const promptEl = findByRole(root, 'status');
    expect(promptEl?.textContent).toBe('Press E · Enter 10 Barclay Lobby');

    ui.setInteractPrompt(null);
    expect(findByRole(root, 'status')).toBeNull();

    ui.setPointerLocked(true);
    expect(root.textContent).toContain('Mouse locked — press Esc to pause');

    expect(root.getElementsByClassName('hud-controls-bar')).toHaveLength(1);
    settingsStore.update({ showControlsHint: false });
    expect(root.getElementsByClassName('hud-controls-bar')).toHaveLength(0);
  });

  it('syncs pause modal settings with SettingsStore and resets defaults', () => {
    ui.setGameState('paused');

    const dialog = findByRole(root, 'dialog');
    expect(dialog).not.toBeNull();
    expect(root.textContent).toContain('Paused');

    const select = root.getElementsByTagName('select')[0];
    if (!select) throw new Error('Expected shadow quality select');
    select.value = 'high';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(settingsStore.get().shadowQuality).toBe('high');

    const checkboxes = Array.from(root.getElementsByTagName('input')).filter(
      (input) => input.type === 'checkbox',
    );
    expect(checkboxes).toHaveLength(5);
    checkboxes[0].checked = true;
    checkboxes[0].dispatchEvent(new Event('change', { bubbles: true }));
    expect(settingsStore.get().invertY).toBe(true);

    checkboxes[3].checked = false;
    checkboxes[3].dispatchEvent(new Event('change', { bubbles: true }));
    expect(settingsStore.get().retroResolution).toBe(false);

    checkboxes[4].checked = false;
    checkboxes[4].dispatchEvent(new Event('change', { bubbles: true }));
    expect(settingsStore.get().retroDither).toBe(false);

    findButton(root, 'Reset Defaults').click();
    expect(settingsStore.get()).toEqual(DEFAULT_SETTINGS);
    expect(root.textContent).toContain('Settings restored to defaults');
  });

  it('toggles DebugInspector, renders telemetry snapshots, and invokes debug actions', () => {
    expect(root.getElementsByClassName('debug-panel')).toHaveLength(0);

    ui.setDebugVisible(true);
    expect(ui.debugVisible).toBe(true);

    const snapshot: DebugSnapshot = {
      state: 'playing',
      frame: { fps: 60, frameTimeMs: 16.67, fixedStepsLastFrame: 1 },
      render: { drawCalls: 215, triangles: 14500, geometries: 40, textures: 18 },
      scene: {
        entityCount: 10,
        physicsBodies: 55,
        playerPosition: { x: -3.2, y: 1.4, z: 11.8 },
        playerSpeed: 4.5,
        playerGrounded: true,
        beaconsCollected: 1,
        beaconsTotal: 5,
      },
      pointerLocked: false,
      wireframeVisible: false,
      shadowsEnabled: true,
      gravityScale: 1.0,
      timeScale: 1.0,
      cameraDistance: 7.2,
    };

    ui.updateDebugSnapshot(snapshot);
    const panel = root.getElementsByClassName('debug-panel')[0];
    const panelText = panel?.textContent ?? '';
    expect(panelText).toContain('215');
    expect(panelText).toContain('55');
    expect(panelText).toContain('-3.2, 1.4, 11.8');
    expect(panelText).toContain('4.50 m/s');

    findButton(root, '+ Crate').click();
    findButton(root, '+ Sphere').click();
    findButton(root, 'Reset Player').click();
    findButton(root, 'Reset Landmarks').click();
    findButton(root, 'Close').click();

    expect(actions.debug.onSpawnCrate).toHaveBeenCalledTimes(1);
    expect(actions.debug.onSpawnSphere).toHaveBeenCalledTimes(1);
    expect(actions.debug.onResetPlayer).toHaveBeenCalledTimes(1);
    expect(actions.debug.onResetBeacons).toHaveBeenCalledTimes(1);
    expect(actions.debug.onClose).toHaveBeenCalledTimes(1);
  });

  it('escapes HTML payloads safely in renderBootstrapError without XSS', () => {
    const errorRoot = document.createElement('div');
    const payload = '<script>window.__xss = true</script>';

    UIManager.renderBootstrapError(errorRoot, payload);

    expect(errorRoot.getElementsByTagName('script')).toHaveLength(0);
    expect(errorRoot.getElementsByTagName('p')[0]?.textContent).toBe(payload);
  });

  it('adapts TitleOverlay and GameHud labels for controller mode and supports gamepad menu navigation', () => {
    ui.setGameState('menu');
    ui.setGamepadConnected(true);
    expect(root.textContent).toContain('Controller Ready');

    ui.setInputMode('gamepad');
    expect(root.dataset.inputMode).toBe('gamepad');
    expect(root.textContent).toContain('Left Stick');
    expect(root.textContent).toContain('A / Cross');

    ui.handleGamepadMenuAction('uiConfirm');
    expect(actions.onPlay).toHaveBeenCalledTimes(1);

    ui.handleGamepadMenuAction('uiNavDown');
    expect(document.activeElement).toBe(findButton(root, 'Sound: On'));
    ui.handleGamepadMenuAction('uiConfirm');
    expect(actions.onToggleMute).toHaveBeenCalledTimes(1);

    ui.setGameState('playing');
    ui.setInteractPrompt('Press E · Enter 10 Barclay Lobby');
    expect(findByRole(root, 'status')?.textContent).toBe('Press X · Enter 10 Barclay Lobby');
    expect(root.textContent).toContain('Controller active — press Start to pause');
    expect(findButton(root, 'Pause (Start)')).toBeDefined();

    ui.setInteractPrompt('Press E · Throw Crate · Q Drop');
    expect(findByRole(root, 'status')?.textContent).toBe('Press X · Throw Crate · B Drop');

    ui.setInputMode('keyboard');
    expect(findByRole(root, 'status')?.textContent).toBe('Press E · Throw Crate · Q Drop');
    expect(root.textContent).toContain('or use Controller');

    ui.setGameState('paused');
    ui.setInputMode('gamepad');
    expect(root.textContent).toContain('Controller Sensitivity');

    const sliders = Array.from(root.getElementsByTagName('input')).filter(
      (input) => input.type === 'range',
    );
    expect(sliders.length).toBeGreaterThanOrEqual(2);
    const controllerSlider = sliders[1];
    controllerSlider.focus();
    ui.handleGamepadMenuAction('uiNavRight');
    expect(settingsStore.get().gamepadSensitivity).toBeCloseTo(1.1, 2);
  });

  it('unmounts DOM and cleans up pending toast timers on dispose', () => {
    vi.useFakeTimers();
    ui.setGameState('playing');
    ui.showToast('Visited 10 Barclay Colonnade', 'success');
    expect(root.getElementsByClassName('toast')[0]?.textContent).toBe(
      'Visited 10 Barclay Colonnade',
    );

    ui.dispose();
    expect(root.children).toHaveLength(0);

    vi.advanceTimersByTime(5000);
    expect(root.children).toHaveLength(0);
  });
});
