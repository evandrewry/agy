import type { SettingsStore } from '@/engine/SettingsStore';
import type { GameState, ShadowQuality } from '@/types/game';
import type { GameSettings } from '@/types/settings';
import { DebugOverlay, type DebugActions } from './DebugOverlay';

export interface UIActions {
  onPlay: () => void;
  onResume: () => void;
  onPause: () => void;
  onReturnToMenu: () => void;
  onRespawn: () => void;
  onToggleDebug: () => void;
  onToggleMute: () => void;
  debug: DebugActions;
}

export class UIManager {
  readonly debugOverlay: DebugOverlay;

  private readonly root: HTMLElement;
  private readonly settingsStore: SettingsStore;
  private readonly actions: UIActions;
  private readonly unsubscribeSettings: () => void;

  private readonly titleOverlay: HTMLElement;
  private readonly hudOverlay: HTMLElement;
  private readonly pauseOverlay: HTMLElement;
  private readonly toastContainer: HTMLElement;
  private readonly errorOverlay: HTMLElement;

  private readonly beaconCounter: HTMLElement;
  private readonly interactPrompt: HTMLElement;
  private readonly lockHint: HTMLElement;
  private readonly controlsBar: HTMLElement;
  private readonly hudMuteBtn: HTMLButtonElement;
  private readonly titleMuteBtn: HTMLButtonElement;

  private readonly sensitivityInput: HTMLInputElement;
  private readonly sensitivityVal: HTMLElement;
  private readonly invertYInput: HTMLInputElement;
  private readonly masterVolInput: HTMLInputElement;
  private readonly masterVolVal: HTMLElement;
  private readonly sfxVolInput: HTMLInputElement;
  private readonly sfxVolVal: HTMLElement;
  private readonly musicVolInput: HTMLInputElement;
  private readonly musicVolVal: HTMLElement;
  private readonly mutedInput: HTMLInputElement;
  private readonly shadowQualitySelect: HTMLSelectElement;
  private readonly showHintsInput: HTMLInputElement;

  constructor(root: HTMLElement, settingsStore: SettingsStore, actions: UIActions) {
    this.root = root;
    this.settingsStore = settingsStore;
    this.actions = actions;

    this.root.innerHTML = `
      <section id="title-overlay" class="overlay-backdrop">
        <div class="panel title-card">
          <p class="title-eyebrow">Lower Manhattan · Broadway to Church St</p>
          <h1 class="title-heading">10 Barclay Street</h1>
          <p class="title-copy">
            Walkable architectural exterior featuring Barclay Tower, St. Peter&apos;s Church, the
            Four Seasons Hotel and public plaza park, and the Woolworth Building.
          </p>
          <div class="title-actions">
            <button id="btn-play" class="btn btn-primary" type="button">Explore Street</button>
            <button id="btn-title-mute" class="btn" type="button">Sound: On</button>
          </div>
          <div class="controls-legend">
            <div class="legend-item"><span>Move</span><span><span class="kbd">W A S D</span></span></div>
            <div class="legend-item"><span>Sprint</span><span><span class="kbd">Shift</span></span></div>
            <div class="legend-item"><span>Jump</span><span><span class="kbd">Space</span></span></div>
            <div class="legend-item"><span>Look</span><span><span class="kbd">Mouse / Drag</span></span></div>
            <div class="legend-item"><span>Inspector</span><span><span class="kbd">F3</span></span></div>
            <div class="legend-item"><span>Pause</span><span><span class="kbd">Esc</span></span></div>
          </div>
        </div>
      </section>

      <section id="hud-overlay" class="hud-layer is-hidden" aria-label="Game HUD">
        <div class="hud-top">
          <div class="hud-status-group">
            <div class="panel hud-badge" id="hud-beacons">
              <span class="beacon-dot" aria-hidden="true"></span>
              <span id="hud-beacons-text">0 / 5 Landmarks</span>
            </div>
            <div class="panel hud-subhint" id="hud-lock-hint">
              Click viewport to lock mouse or drag to orbit
            </div>
          </div>
          <div class="hud-toolbar">
            <button id="btn-mute" class="btn btn-compact panel" type="button">Sound: On</button>
            <button id="btn-debug" class="btn btn-compact panel" type="button">Debug (F3)</button>
            <button id="btn-pause" class="btn btn-compact panel" type="button">Pause (Esc)</button>
          </div>
        </div>
        <div id="hud-interact-prompt" class="hud-interact-prompt is-hidden" role="status"></div>
        <div class="hud-bottom">
          <div id="hud-controls-bar" class="panel hud-controls-bar">
            <span><span class="kbd">WASD</span> Move</span>
            <span><span class="kbd">Shift</span> Sprint</span>
            <span><span class="kbd">Space</span> Jump</span>
            <span><span class="kbd">Scroll</span> Zoom</span>
            <span><span class="kbd">P</span> Wireframe</span>
            <span><span class="kbd">H</span> Hide Hints</span>
          </div>
        </div>
      </section>

      <section id="pause-menu" class="overlay-backdrop is-hidden" role="dialog" aria-modal="true" aria-labelledby="pause-title">
        <div class="panel modal-card">
          <div class="modal-header">
            <h2 id="pause-title" class="modal-title">Paused</h2>
            <button id="btn-resume" class="btn btn-primary" type="button">Resume</button>
          </div>
          <div class="modal-actions-row">
            <button id="btn-respawn" class="btn" type="button">Respawn Player</button>
            <button id="btn-main-menu" class="btn" type="button">Return to Title</button>
          </div>
          <div class="settings-section">
            <h3 class="settings-heading">Settings</h3>
            <label class="setting-row">
              <span>Mouse Sensitivity</span>
              <span class="setting-control">
                <input id="set-sensitivity" type="range" min="0.2" max="3.0" step="0.1" />
                <span id="set-sensitivity-val" class="setting-value">1.0</span>
              </span>
            </label>
            <label class="setting-row">
              <span>Invert Y Axis</span>
              <span class="setting-control">
                <input id="set-invert-y" type="checkbox" />
              </span>
            </label>
            <label class="setting-row">
              <span>Master Volume</span>
              <span class="setting-control">
                <input id="set-master-vol" type="range" min="0" max="1" step="0.05" />
                <span id="set-master-vol-val" class="setting-value">80%</span>
              </span>
            </label>
            <label class="setting-row">
              <span>SFX Volume</span>
              <span class="setting-control">
                <input id="set-sfx-vol" type="range" min="0" max="1" step="0.05" />
                <span id="set-sfx-vol-val" class="setting-value">85%</span>
              </span>
            </label>
            <label class="setting-row">
              <span>Music Volume</span>
              <span class="setting-control">
                <input id="set-music-vol" type="range" min="0" max="1" step="0.05" />
                <span id="set-music-vol-val" class="setting-value">65%</span>
              </span>
            </label>
            <label class="setting-row">
              <span>Mute All Audio</span>
              <span class="setting-control">
                <input id="set-muted" type="checkbox" />
              </span>
            </label>
            <label class="setting-row">
              <span>Shadow Quality</span>
              <span class="setting-control">
                <select id="set-shadow-quality">
                  <option value="off">Off</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </span>
            </label>
            <label class="setting-row">
              <span>Show Controls Bar</span>
              <span class="setting-control">
                <input id="set-show-hints" type="checkbox" />
              </span>
            </label>
            <div class="modal-actions-row">
              <button id="btn-reset-settings" class="btn btn-compact" type="button">Reset Defaults</button>
            </div>
          </div>
        </div>
      </section>

      <div id="toast-container" class="toast-container" aria-live="polite"></div>

      <section id="webgl-error" class="overlay-backdrop is-hidden">
        <div class="panel error-card">
          <h2>3D Graphics Unavailable</h2>
          <p id="webgl-error-message"></p>
        </div>
      </section>
    `;

    this.titleOverlay = this.query('#title-overlay');
    this.hudOverlay = this.query('#hud-overlay');
    this.pauseOverlay = this.query('#pause-menu');
    this.toastContainer = this.query('#toast-container');
    this.errorOverlay = this.query('#webgl-error');

    this.beaconCounter = this.query('#hud-beacons-text');
    this.interactPrompt = this.query('#hud-interact-prompt');
    this.lockHint = this.query('#hud-lock-hint');
    this.controlsBar = this.query('#hud-controls-bar');
    this.hudMuteBtn = this.query<HTMLButtonElement>('#btn-mute');
    this.titleMuteBtn = this.query<HTMLButtonElement>('#btn-title-mute');

    this.sensitivityInput = this.query<HTMLInputElement>('#set-sensitivity');
    this.sensitivityVal = this.query('#set-sensitivity-val');
    this.invertYInput = this.query<HTMLInputElement>('#set-invert-y');
    this.masterVolInput = this.query<HTMLInputElement>('#set-master-vol');
    this.masterVolVal = this.query('#set-master-vol-val');
    this.sfxVolInput = this.query<HTMLInputElement>('#set-sfx-vol');
    this.sfxVolVal = this.query('#set-sfx-vol-val');
    this.musicVolInput = this.query<HTMLInputElement>('#set-music-vol');
    this.musicVolVal = this.query('#set-music-vol-val');
    this.mutedInput = this.query<HTMLInputElement>('#set-muted');
    this.shadowQualitySelect = this.query<HTMLSelectElement>('#set-shadow-quality');
    this.showHintsInput = this.query<HTMLInputElement>('#set-show-hints');

    this.debugOverlay = new DebugOverlay(this.root, actions.debug);

    this.wireEvents();
    this.syncSettings(this.settingsStore.get());
    this.unsubscribeSettings = this.settingsStore.subscribe((next) => {
      this.syncSettings(next);
    });
  }

  setGameState(state: GameState): void {
    this.titleOverlay.classList.toggle('is-hidden', state !== 'menu');
    this.hudOverlay.classList.toggle('is-hidden', state !== 'playing');
    this.pauseOverlay.classList.toggle('is-hidden', state !== 'paused');
  }

  updateBeaconCount(collected: number, total: number): void {
    this.beaconCounter.textContent = `${collected} / ${total} Landmarks`;
  }

  setInteractPrompt(text: string | null): void {
    if (text && text.trim().length > 0) {
      this.interactPrompt.textContent = text;
      this.interactPrompt.classList.remove('is-hidden');
    } else {
      this.interactPrompt.textContent = '';
      this.interactPrompt.classList.add('is-hidden');
    }
  }

  setPointerLocked(locked: boolean): void {
    this.lockHint.textContent = locked
      ? 'Mouse locked — press Esc to pause'
      : 'Click viewport to lock mouse or drag to orbit';
  }

  showToast(message: string, tone: 'info' | 'success' | 'warning' = 'info'): void {
    const toast = document.createElement('div');
    toast.className = `toast ${tone === 'success' ? 'toast--success' : ''}`;
    toast.textContent = message;
    this.toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    window.setTimeout(() => {
      toast.classList.remove('is-visible');
      window.setTimeout(() => toast.remove(), 220);
    }, 2600);
  }

  showFatalError(message: string): void {
    this.titleOverlay.classList.add('is-hidden');
    this.hudOverlay.classList.add('is-hidden');
    this.pauseOverlay.classList.add('is-hidden');
    this.query('#webgl-error-message').textContent = message;
    this.errorOverlay.classList.remove('is-hidden');
  }

  dispose(): void {
    this.unsubscribeSettings();
    this.debugOverlay.dispose();
    this.root.innerHTML = '';
  }

  private wireEvents(): void {
    this.query('#btn-play').addEventListener('click', () => this.actions.onPlay());
    this.query('#btn-resume').addEventListener('click', () => this.actions.onResume());
    this.query('#btn-pause').addEventListener('click', () => this.actions.onPause());
    this.query('#btn-main-menu').addEventListener('click', () => this.actions.onReturnToMenu());
    this.query('#btn-respawn').addEventListener('click', () => this.actions.onRespawn());
    this.query('#btn-debug').addEventListener('click', () => this.actions.onToggleDebug());
    this.hudMuteBtn.addEventListener('click', () => this.actions.onToggleMute());
    this.titleMuteBtn.addEventListener('click', () => this.actions.onToggleMute());

    this.sensitivityInput.addEventListener('input', () => {
      this.settingsStore.update({ mouseSensitivity: Number(this.sensitivityInput.value) });
    });
    this.invertYInput.addEventListener('change', () => {
      this.settingsStore.update({ invertY: this.invertYInput.checked });
    });
    this.masterVolInput.addEventListener('input', () => {
      this.settingsStore.update({ masterVolume: Number(this.masterVolInput.value) });
    });
    this.sfxVolInput.addEventListener('input', () => {
      this.settingsStore.update({ sfxVolume: Number(this.sfxVolInput.value) });
    });
    this.musicVolInput.addEventListener('input', () => {
      this.settingsStore.update({ musicVolume: Number(this.musicVolInput.value) });
    });
    this.mutedInput.addEventListener('change', () => {
      this.settingsStore.update({ muted: this.mutedInput.checked });
    });
    this.shadowQualitySelect.addEventListener('change', () => {
      this.settingsStore.update({
        shadowQuality: this.shadowQualitySelect.value as ShadowQuality,
      });
    });
    this.showHintsInput.addEventListener('change', () => {
      this.settingsStore.update({ showControlsHint: this.showHintsInput.checked });
    });
    this.query('#btn-reset-settings').addEventListener('click', () => {
      this.settingsStore.reset();
      this.showToast('Settings restored to defaults');
    });
  }

  private syncSettings(settings: GameSettings): void {
    this.sensitivityInput.value = settings.mouseSensitivity.toFixed(1);
    this.sensitivityVal.textContent = settings.mouseSensitivity.toFixed(1);
    this.invertYInput.checked = settings.invertY;

    this.masterVolInput.value = settings.masterVolume.toFixed(2);
    this.masterVolVal.textContent = `${Math.round(settings.masterVolume * 100)}%`;
    this.sfxVolInput.value = settings.sfxVolume.toFixed(2);
    this.sfxVolVal.textContent = `${Math.round(settings.sfxVolume * 100)}%`;
    this.musicVolInput.value = settings.musicVolume.toFixed(2);
    this.musicVolVal.textContent = `${Math.round(settings.musicVolume * 100)}%`;

    this.mutedInput.checked = settings.muted;
    this.shadowQualitySelect.value = settings.shadowQuality;
    this.showHintsInput.checked = settings.showControlsHint;

    this.controlsBar.classList.toggle('is-hidden', !settings.showControlsHint);

    const soundLabel = settings.muted ? 'Sound: Muted' : 'Sound: On';
    this.hudMuteBtn.textContent = soundLabel;
    this.titleMuteBtn.textContent = soundLabel;
  }

  private query<T extends HTMLElement = HTMLElement>(selector: string): T {
    const el = this.root.querySelector<T>(selector);
    if (!el) {
      throw new Error(`UIManager missing expected element: ${selector}`);
    }
    return el;
  }
}
