import { render } from 'preact';
import type { SettingsStore } from '@/engine/SettingsStore';
import type { DebugSnapshot, GameState } from '@/types/game';
import type { GameSettings } from '@/types/settings';
import { ErrorOverlay } from '@/ui/components/ErrorOverlay';
import { GameUI } from '@/ui/components/GameUI';
import type { ToastItem, ToastTone, UIActions, UIViewState } from '@/ui/types';

export type { DebugActions, ToastTone, UIActions } from '@/ui/types';

interface ToastTimers {
  rafId?: number;
  hideTimer?: number;
  removeTimer?: number;
}

export class UIManager {
  private readonly root: HTMLElement;
  private readonly settingsStore: SettingsStore;
  private readonly actions: UIActions;
  private readonly unsubscribeSettings: () => void;
  private readonly toastTimers = new Map<number, ToastTimers>();

  private nextToastId = 1;
  private disposed = false;
  private state: UIViewState;

  constructor(root: HTMLElement, settingsStore: SettingsStore, actions: UIActions) {
    this.root = root;
    this.settingsStore = settingsStore;
    this.actions = actions;

    this.state = {
      gameState: 'boot',
      beaconsCollected: 0,
      beaconsTotal: 5,
      interactPrompt: null,
      pointerLocked: false,
      fatalError: null,
      toasts: [],
      debugVisible: false,
      debugSnapshot: null,
      settings: settingsStore.get(),
    };

    this.unsubscribeSettings = this.settingsStore.subscribe((next) => {
      this.setState({ settings: next });
    });

    this.renderTree();
  }

  get debugVisible(): boolean {
    return this.state.debugVisible;
  }

  setDebugVisible(visible: boolean): void {
    this.setState({ debugVisible: visible });
  }

  updateDebugSnapshot(snapshot: DebugSnapshot): void {
    if (!this.state.debugVisible) return;
    this.setState({ debugSnapshot: snapshot });
  }

  setGameState(gameState: GameState): void {
    this.setState({ gameState });
  }

  updateBeaconCount(beaconsCollected: number, beaconsTotal: number): void {
    this.setState({ beaconsCollected, beaconsTotal });
  }

  setInteractPrompt(interactPrompt: string | null): void {
    this.setState({ interactPrompt });
  }

  setPointerLocked(pointerLocked: boolean): void {
    this.setState({ pointerLocked });
  }

  showToast(message: string, tone: ToastTone = 'info'): void {
    if (this.disposed) return;

    const id = this.nextToastId;
    this.nextToastId += 1;

    const nextToast: ToastItem = { id, message, tone, visible: false };
    this.setState({ toasts: [...this.state.toasts, nextToast] });

    const timers: ToastTimers = {};
    this.toastTimers.set(id, timers);

    timers.rafId = window.requestAnimationFrame(() => {
      if (this.disposed) return;
      this.setState({
        toasts: this.state.toasts.map((t) => (t.id === id ? { ...t, visible: true } : t)),
      });
    });

    timers.hideTimer = window.setTimeout(() => {
      if (this.disposed) return;
      this.setState({
        toasts: this.state.toasts.map((t) => (t.id === id ? { ...t, visible: false } : t)),
      });
      timers.removeTimer = window.setTimeout(() => {
        if (this.disposed) return;
        this.toastTimers.delete(id);
        this.setState({
          toasts: this.state.toasts.filter((t) => t.id !== id),
        });
      }, 220);
    }, 2600);
  }

  showFatalError(message: string): void {
    this.setState({ fatalError: message });
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.unsubscribeSettings();

    for (const timers of this.toastTimers.values()) {
      if (timers.rafId !== undefined) window.cancelAnimationFrame(timers.rafId);
      if (timers.hideTimer !== undefined) window.clearTimeout(timers.hideTimer);
      if (timers.removeTimer !== undefined) window.clearTimeout(timers.removeTimer);
    }
    this.toastTimers.clear();

    render(null, this.root);
  }

  static renderBootstrapError(root: HTMLElement, message: string): void {
    render(<ErrorOverlay title="Unable to Start 3D Engine" message={message} />, root);
  }

  private readonly handleUpdateSettings = (patch: Partial<GameSettings>): void => {
    this.settingsStore.update(patch);
  };

  private readonly handleResetSettings = (): void => {
    this.settingsStore.reset();
    this.showToast('Settings restored to defaults');
  };

  private setState(partial: Partial<UIViewState>): void {
    if (this.disposed) return;
    this.state = { ...this.state, ...partial };
    this.renderTree();
  }

  private renderTree(): void {
    render(
      <GameUI
        state={this.state}
        actions={this.actions}
        onUpdateSettings={this.handleUpdateSettings}
        onResetSettings={this.handleResetSettings}
      />,
      this.root,
    );
  }
}
