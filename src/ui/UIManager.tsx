import { render } from 'preact';
import type { InputAction } from '@/config/constants';
import type { SettingsStore } from '@/engine/SettingsStore';
import type { DebugSnapshot, GameState, InputMode } from '@/types/game';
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
      inputMode: 'keyboard',
      gamepadConnected: false,
      isMobileTouch: false,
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

    this.root.dataset.inputMode = this.state.inputMode;
    this.root.dataset.mobileTouch = 'false';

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

  setInputMode(inputMode: InputMode): void {
    if (this.state.inputMode === inputMode) return;
    this.root.dataset.inputMode = inputMode;
    this.setState({ inputMode });
  }

  setGamepadConnected(gamepadConnected: boolean): void {
    if (this.state.gamepadConnected === gamepadConnected) return;
    this.setState({ gamepadConnected });
  }

  setMobileTouch(isMobileTouch: boolean): void {
    if (this.state.isMobileTouch === isMobileTouch) return;
    this.root.dataset.mobileTouch = String(isMobileTouch);
    this.setState({ isMobileTouch });
  }

  handleGamepadMenuAction(action: InputAction): void {
    if (this.state.gameState !== 'menu' && this.state.gameState !== 'paused') {
      return;
    }

    const elements = this.getFocusableMenuElements();
    if (elements.length === 0) return;

    const active = typeof document !== 'undefined' ? document.activeElement : null;
    const currentIndex = elements.findIndex((el) => el === active);

    if (action === 'uiNavDown') {
      const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % elements.length;
      this.focusMenuElement(elements[nextIndex]);
      return;
    }

    if (action === 'uiNavUp') {
      const nextIndex =
        currentIndex < 0
          ? elements.length - 1
          : (currentIndex - 1 + elements.length) % elements.length;
      this.focusMenuElement(elements[nextIndex]);
      return;
    }

    if (action === 'uiNavLeft' || action === 'uiNavRight') {
      const dir = action === 'uiNavRight' ? 1 : -1;
      const target = currentIndex >= 0 ? elements[currentIndex] : elements[0];
      if (!target) return;

      if (target instanceof HTMLInputElement && target.type === 'range') {
        this.focusMenuElement(target);
        const min = Number.parseFloat(target.min || '0');
        const max = Number.parseFloat(target.max || '1');
        const step = Number.parseFloat(target.step || '0.1') || 0.1;
        const currVal = Number.parseFloat(target.value || '0');
        const nextVal = Math.max(
          min,
          Math.min(max, Math.round((currVal + dir * step) * 1000) / 1000),
        );
        target.value = String(nextVal);
        target.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }

      if (target instanceof HTMLSelectElement) {
        this.focusMenuElement(target);
        if (target.options.length > 0) {
          target.selectedIndex =
            (target.selectedIndex + dir + target.options.length) % target.options.length;
          target.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
      }

      if (target instanceof HTMLInputElement && target.type === 'checkbox') {
        this.focusMenuElement(target);
        const wantChecked = action === 'uiNavRight';
        if (target.checked !== wantChecked) {
          target.click();
        }
        return;
      }

      const nextIndex =
        currentIndex < 0 ? 0 : (currentIndex + dir + elements.length) % elements.length;
      this.focusMenuElement(elements[nextIndex]);
      return;
    }

    if (action === 'uiConfirm') {
      const target = currentIndex >= 0 ? elements[currentIndex] : elements[0];
      if (!target) return;
      this.focusMenuElement(target);

      if (target instanceof HTMLButtonElement) {
        target.click();
      } else if (target instanceof HTMLInputElement && target.type === 'checkbox') {
        target.click();
      } else if (target instanceof HTMLSelectElement && target.options.length > 0) {
        target.selectedIndex = (target.selectedIndex + 1) % target.options.length;
        target.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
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

  private getFocusableMenuElements(): (HTMLButtonElement | HTMLInputElement | HTMLSelectElement)[] {
    const rootElements = Array.from(this.root.getElementsByTagName('*'));
    const scope =
      this.state.gameState === 'paused'
        ? (rootElements.find((el) => el.getAttribute('role') === 'dialog') ?? this.root)
        : this.root;
    const scopedElements =
      scope === this.root ? rootElements : Array.from(scope.getElementsByTagName('*'));

    const candidates: (HTMLButtonElement | HTMLInputElement | HTMLSelectElement)[] = [];
    for (const el of scopedElements) {
      if (
        (el instanceof HTMLButtonElement ||
          el instanceof HTMLInputElement ||
          el instanceof HTMLSelectElement) &&
        !el.disabled &&
        el.getAttribute('aria-hidden') !== 'true'
      ) {
        candidates.push(el);
      }
    }
    return candidates;
  }

  private focusMenuElement(el: HTMLElement | undefined): void {
    if (!el) return;
    el.focus();
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' });
    }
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
