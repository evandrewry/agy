import type { DebugSnapshot } from '@/types/game';

export interface DebugActions {
  onToggleWireframe: (visible: boolean) => void;
  onToggleShadows: (enabled: boolean) => void;
  onGravityScaleChange: (scale: number) => void;
  onTimeScaleChange: (scale: number) => void;
  onCameraDistanceChange: (distance: number) => void;
  onSpawnCrate: () => void;
  onSpawnSphere: () => void;
  onResetPlayer: () => void;
  onResetBeacons: () => void;
  onClose: () => void;
}

export class DebugOverlay {
  readonly element: HTMLElement;
  private isVisible = false;

  private readonly fpsValue: HTMLElement;
  private readonly frameMsValue: HTMLElement;
  private readonly drawCallsValue: HTMLElement;
  private readonly trianglesValue: HTMLElement;
  private readonly bodiesValue: HTMLElement;
  private readonly playerPosValue: HTMLElement;
  private readonly playerSpeedValue: HTMLElement;
  private readonly groundedValue: HTMLElement;
  private readonly pointerLockValue: HTMLElement;

  private readonly wireframeToggle: HTMLInputElement;
  private readonly shadowsToggle: HTMLInputElement;
  private readonly gravitySlider: HTMLInputElement;
  private readonly gravityLabel: HTMLElement;
  private readonly timeScaleSlider: HTMLInputElement;
  private readonly timeScaleLabel: HTMLElement;
  private readonly camDistSlider: HTMLInputElement;
  private readonly camDistLabel: HTMLElement;

  constructor(parent: HTMLElement, actions: DebugActions) {
    this.element = document.createElement('aside');
    this.element.id = 'debug-panel';
    this.element.className = 'panel debug-panel is-hidden';
    this.element.setAttribute('aria-label', 'Engine Debug Inspector');

    this.element.innerHTML = `
      <div class="debug-header">
        <div>
          <h2 class="debug-title">Inspector</h2>
          <span class="debug-meta">v${__APP_VERSION__}</span>
        </div>
        <button id="btn-debug-close" class="btn btn-compact" type="button">Close</button>
      </div>
      <dl class="debug-metrics">
        <dt>FPS</dt><dd id="dbg-fps">0</dd>
        <dt>Frame Time</dt><dd id="dbg-frame-ms">0.00 ms</dd>
        <dt>Draw Calls</dt><dd id="dbg-draws">0</dd>
        <dt>Triangles</dt><dd id="dbg-tris">0</dd>
        <dt>Physics Bodies</dt><dd id="dbg-bodies">0</dd>
        <dt>Player Pos</dt><dd id="dbg-pos">0, 0, 0</dd>
        <dt>Speed</dt><dd id="dbg-speed">0.00 m/s</dd>
        <dt>Grounded</dt><dd id="dbg-grounded">No</dd>
        <dt>Pointer Lock</dt><dd id="dbg-lock">Off</dd>
      </dl>
      <div class="debug-controls">
        <label class="debug-row">
          <span>Physics Wireframe</span>
          <input id="dbg-wireframe" type="checkbox" />
        </label>
        <label class="debug-row">
          <span>Shadows</span>
          <input id="dbg-shadows" type="checkbox" checked />
        </label>
        <label class="debug-row">
          <span>Gravity <span id="dbg-gravity-val" class="setting-value">1.0x</span></span>
          <input id="dbg-gravity" type="range" min="0.2" max="2.5" step="0.1" value="1.0" />
        </label>
        <label class="debug-row">
          <span>Time Scale <span id="dbg-timescale-val" class="setting-value">1.0x</span></span>
          <input id="dbg-timescale" type="range" min="0.1" max="2.0" step="0.1" value="1.0" />
        </label>
        <label class="debug-row">
          <span>Cam Dist <span id="dbg-cam-val" class="setting-value">7.2</span></span>
          <input id="dbg-cam-dist" type="range" min="3.5" max="16" step="0.1" value="7.2" />
        </label>
        <div class="debug-actions-grid">
          <button id="dbg-spawn-crate" class="btn btn-compact" type="button">+ Crate</button>
          <button id="dbg-spawn-sphere" class="btn btn-compact" type="button">+ Sphere</button>
          <button id="dbg-reset-player" class="btn btn-compact" type="button">Reset Player</button>
          <button id="dbg-reset-beacons" class="btn btn-compact" type="button">
            Reset Landmarks
          </button>
        </div>
      </div>
    `;

    parent.appendChild(this.element);

    this.fpsValue = this.query('#dbg-fps');
    this.frameMsValue = this.query('#dbg-frame-ms');
    this.drawCallsValue = this.query('#dbg-draws');
    this.trianglesValue = this.query('#dbg-tris');
    this.bodiesValue = this.query('#dbg-bodies');
    this.playerPosValue = this.query('#dbg-pos');
    this.playerSpeedValue = this.query('#dbg-speed');
    this.groundedValue = this.query('#dbg-grounded');
    this.pointerLockValue = this.query('#dbg-lock');

    this.wireframeToggle = this.query<HTMLInputElement>('#dbg-wireframe');
    this.shadowsToggle = this.query<HTMLInputElement>('#dbg-shadows');
    this.gravitySlider = this.query<HTMLInputElement>('#dbg-gravity');
    this.gravityLabel = this.query('#dbg-gravity-val');
    this.timeScaleSlider = this.query<HTMLInputElement>('#dbg-timescale');
    this.timeScaleLabel = this.query('#dbg-timescale-val');
    this.camDistSlider = this.query<HTMLInputElement>('#dbg-cam-dist');
    this.camDistLabel = this.query('#dbg-cam-val');

    this.query('#btn-debug-close').addEventListener('click', () => actions.onClose());
    this.wireframeToggle.addEventListener('change', () => {
      actions.onToggleWireframe(this.wireframeToggle.checked);
    });
    this.shadowsToggle.addEventListener('change', () => {
      actions.onToggleShadows(this.shadowsToggle.checked);
    });
    this.gravitySlider.addEventListener('input', () => {
      const val = Number(this.gravitySlider.value);
      this.gravityLabel.textContent = `${val.toFixed(1)}x`;
      actions.onGravityScaleChange(val);
    });
    this.timeScaleSlider.addEventListener('input', () => {
      const val = Number(this.timeScaleSlider.value);
      this.timeScaleLabel.textContent = `${val.toFixed(1)}x`;
      actions.onTimeScaleChange(val);
    });
    this.camDistSlider.addEventListener('input', () => {
      const val = Number(this.camDistSlider.value);
      this.camDistLabel.textContent = val.toFixed(1);
      actions.onCameraDistanceChange(val);
    });

    this.query('#dbg-spawn-crate').addEventListener('click', () => actions.onSpawnCrate());
    this.query('#dbg-spawn-sphere').addEventListener('click', () => actions.onSpawnSphere());
    this.query('#dbg-reset-player').addEventListener('click', () => actions.onResetPlayer());
    this.query('#dbg-reset-beacons').addEventListener('click', () => actions.onResetBeacons());
  }

  get visible(): boolean {
    return this.isVisible;
  }

  setVisible(visible: boolean): void {
    this.isVisible = visible;
    this.element.classList.toggle('is-hidden', !visible);
  }

  update(snapshot: DebugSnapshot): void {
    if (!this.isVisible) return;

    this.fpsValue.textContent = String(snapshot.frame.fps);
    this.frameMsValue.textContent = `${snapshot.frame.frameTimeMs.toFixed(2)} ms`;
    this.drawCallsValue.textContent = String(snapshot.render.drawCalls);
    this.trianglesValue.textContent = snapshot.render.triangles.toLocaleString();
    this.bodiesValue.textContent = String(snapshot.scene.physicsBodies);

    const p = snapshot.scene.playerPosition;
    this.playerPosValue.textContent = `${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}`;
    this.playerSpeedValue.textContent = `${snapshot.scene.playerSpeed.toFixed(2)} m/s`;
    this.groundedValue.textContent = snapshot.scene.playerGrounded ? 'Yes' : 'No';
    this.pointerLockValue.textContent = snapshot.pointerLocked ? 'Locked' : 'Unlocked';

    this.wireframeToggle.checked = snapshot.wireframeVisible;
    this.shadowsToggle.checked = snapshot.shadowsEnabled;

    if (document.activeElement !== this.gravitySlider) {
      this.gravitySlider.value = snapshot.gravityScale.toFixed(1);
      this.gravityLabel.textContent = `${snapshot.gravityScale.toFixed(1)}x`;
    }
    if (document.activeElement !== this.timeScaleSlider) {
      this.timeScaleSlider.value = snapshot.timeScale.toFixed(1);
      this.timeScaleLabel.textContent = `${snapshot.timeScale.toFixed(1)}x`;
    }
    if (document.activeElement !== this.camDistSlider) {
      this.camDistSlider.value = snapshot.cameraDistance.toFixed(1);
      this.camDistLabel.textContent = snapshot.cameraDistance.toFixed(1);
    }
  }

  dispose(): void {
    this.element.remove();
  }

  private query<T extends HTMLElement = HTMLElement>(selector: string): T {
    const el = this.element.querySelector<T>(selector);
    if (!el) {
      throw new Error(`DebugOverlay missing expected element: ${selector}`);
    }
    return el;
  }
}
