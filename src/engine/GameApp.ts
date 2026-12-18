import { AudioManager } from '@/audio/AudioManager';
import { AssetManager } from '@/engine/AssetManager';
import { EventBus } from '@/engine/EventBus';
import { GameLoop } from '@/engine/GameLoop';
import { GameStateManager } from '@/engine/GameStateManager';
import { Renderer, WebGLUnavailableError } from '@/engine/Renderer';
import { SceneManager } from '@/engine/SceneManager';
import { SettingsStore } from '@/engine/SettingsStore';
import { InputManager } from '@/input/InputManager';
import type { WorldScene } from '@/scenes/WorldScene';
import type { GameEvents } from '@/types/events';
import type { DebugSnapshot, SceneStats } from '@/types/game';
import { UIManager } from '@/ui/UIManager';

export interface GameAppElements {
  container: HTMLElement;
  canvas: HTMLCanvasElement;
  uiRoot: HTMLElement;
}

export class GameApp {
  readonly eventBus = new EventBus<GameEvents>();
  readonly settingsStore: SettingsStore;
  readonly stateManager: GameStateManager;
  readonly assets = new AssetManager();
  readonly input: InputManager;
  readonly audio: AudioManager;
  readonly sceneManager: SceneManager;
  readonly ui: UIManager;

  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: Renderer;
  private readonly loop: GameLoop;
  private sandboxScene: WorldScene | null = null;

  private lastDebugUpdateMs = 0;
  private pausedFromUnlockAtMs = -1000;
  private disposed = false;

  constructor(elements: GameAppElements) {
    this.canvas = elements.canvas;
    this.settingsStore = new SettingsStore(this.eventBus);
    this.stateManager = new GameStateManager('boot', this.eventBus);
    this.input = new InputManager(elements.canvas);
    this.audio = new AudioManager(this.settingsStore);
    this.sceneManager = new SceneManager(this.eventBus);

    this.ui = new UIManager(elements.uiRoot, this.settingsStore, {
      onPlay: () => this.enterSandbox(),
      onResume: () => this.resumeGame(),
      onPause: () => this.pauseGame(),
      onReturnToMenu: () => this.returnToMenu(),
      onRespawn: () => {
        this.audio.playUiClick();
        this.sandboxScene?.resetPlayer();
        this.resumeGame();
      },
      onToggleDebug: () => this.toggleDebug(),
      onToggleMute: () => {
        const nextMuted = !this.settingsStore.get().muted;
        this.settingsStore.update({ muted: nextMuted });
        if (!nextMuted) {
          this.audio.unlock();
          this.audio.playUiClick();
        }
      },
      debug: {
        onToggleWireframe: (visible) => {
          this.sandboxScene?.setWireframeVisible(visible);
        },
        onToggleShadows: (enabled) => {
          this.renderer.setShadowsEnabled(enabled);
        },
        onGravityScaleChange: (scale) => {
          this.sandboxScene?.setGravityScale(scale);
        },
        onTimeScaleChange: (scale) => {
          this.loop.timeScale = scale;
        },
        onCameraDistanceChange: (distance) => {
          this.sandboxScene?.setCameraDistance(distance);
        },
        onSpawnCrate: () => {
          this.audio.playUiClick();
          this.sandboxScene?.spawnCrate();
        },
        onSpawnSphere: () => {
          this.audio.playUiClick();
          this.sandboxScene?.spawnSphere();
        },
        onResetPlayer: () => {
          this.audio.playUiClick();
          this.sandboxScene?.resetPlayer();
        },
        onResetBeacons: () => {
          this.audio.playUiClick();
          this.sandboxScene?.resetBeacons();
        },
        onClose: () => this.setDebugVisible(false),
      },
    });

    this.renderer = new Renderer(
      elements.canvas,
      elements.container,
      (w, h) => {
        this.sceneManager.onResize(w, h);
      },
      {
        onContextLost: () => {
          if (this.stateManager.isPlaying) {
            this.stateManager.setState('paused');
          }
          this.ui.showToast('WebGL context lost — waiting for GPU recovery...', 'warning');
        },
        onContextRestored: () => {
          this.ui.showToast('Graphics context restored', 'success');
        },
      },
    );
    const initialSettings = this.settingsStore.get();
    this.renderer.setShadowQuality(initialSettings.shadowQuality);
    this.renderer.setRetroMode({
      retroResolution: initialSettings.retroResolution,
      retroDither: initialSettings.retroDither,
    });

    this.loop = new GameLoop({
      isSimulationActive: () => this.stateManager.isPlaying,
      beforeTick: (dt) => {
        this.input.pollGamepad(dt);
      },
      fixedUpdate: (dt) => {
        this.sceneManager.fixedUpdate(dt);
        this.input.endFixedStep();
      },
      render: (alpha, frameDt) => {
        this.handleGlobalUiInputs();
        this.sceneManager.update(frameDt, alpha);

        const active = this.sceneManager.current;
        if (active) {
          this.renderer.render(active.threeScene, active.activeCamera);
        }

        if (!this.stateManager.isPlaying) {
          this.input.endFixedStep();
        }
        this.updateDebugPanel();
        this.input.endFrame();
      },
    });

    this.wireSubsystems();
  }

  async init(onStatus?: (message: string) => void): Promise<void> {
    onStatus?.('Loading physics engine & 10 Barclay St...');
    const [{ WorldScene }, { barclayExteriorLevel }] = await Promise.all([
      import('@/scenes/WorldScene'),
      import('@/world/levels/barclayExterior.level'),
    ]);

    onStatus?.('Initializing Rapier3D physics...');
    const sandbox = new WorldScene(
      {
        eventBus: this.eventBus,
        stateManager: this.stateManager,
        settingsStore: this.settingsStore,
        input: this.input,
        assets: this.assets,
      },
      barclayExteriorLevel,
    );

    await this.sceneManager.loadScene(sandbox);
    this.sandboxScene = sandbox;

    const size = this.canvas.getBoundingClientRect();
    this.sceneManager.onResize(
      Math.max(1, size.width || window.innerWidth),
      Math.max(1, size.height || window.innerHeight),
    );

    const stats = sandbox.getStats();
    this.ui.updateBeaconCount(stats.beaconsCollected, stats.beaconsTotal);

    this.stateManager.setState('menu');
    this.loop.start();
  }

  getDebugSnapshot(): DebugSnapshot | null {
    if (!this.sandboxScene) return null;
    return {
      state: this.stateManager.state,
      frame: this.loop.getStats(),
      render: this.renderer.getRenderStats(),
      scene: this.sandboxScene.getStats(),
      pointerLocked: this.input.isPointerLocked,
      wireframeVisible: this.sandboxScene.wireframeVisible,
      shadowsEnabled: this.renderer.shadowsEnabled,
      gravityScale: this.sandboxScene.gravityScale,
      timeScale: this.loop.timeScale,
      cameraDistance: this.sandboxScene.cameraDistance,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener('click', this.handleCanvasClick);
    this.loop.stop();
    this.sceneManager.dispose();
    this.ui.dispose();
    this.input.dispose();
    this.audio.dispose();
    this.renderer.dispose();
    void this.assets.dispose();
    this.eventBus.clear();
  }

  static showBootstrapError(uiRoot: HTMLElement, error: unknown): void {
    const message =
      error instanceof WebGLUnavailableError
        ? error.message
        : 'An unexpected error occurred while starting the 3D engine.';

    UIManager.renderBootstrapError(uiRoot, message);
  }

  private wireSubsystems(): void {
    this.settingsStore.subscribe((settings) => {
      this.renderer.setShadowQuality(settings.shadowQuality);
      this.renderer.setRetroMode({
        retroResolution: settings.retroResolution,
        retroDither: settings.retroDither,
      });
    });

    this.eventBus.on('game:stateChanged', ({ current }) => {
      this.ui.setGameState(current);
      if (current !== 'playing') {
        this.ui.setInteractPrompt(null);
        this.input.exitPointerLock();
        this.input.clearAll();
      } else {
        this.input.endFixedStep();
      }
    });

    this.eventBus.on('player:jumped', () => this.audio.playJump());
    this.eventBus.on('player:landed', ({ impactSpeed }) => {
      this.audio.playLand(impactSpeed);
      if (impactSpeed > 4.5) {
        const intensity = Math.min(0.65, (impactSpeed - 4.5) / 14);
        this.input.rumble({
          durationMs: 70,
          strongMagnitude: intensity * 0.65,
          weakMagnitude: intensity * 0.45,
        });
      }
    });
    this.eventBus.on('player:step', ({ sprinting }) => this.audio.playFootstep(sprinting));
    this.eventBus.on('player:bounced', () => this.audio.playBounce());
    this.eventBus.on('player:respawned', () => {
      this.ui.showToast('Respawned at Barclay Street');
    });

    this.eventBus.on('interact:prompt', ({ text }) => {
      this.ui.setInteractPrompt(text);
    });

    this.eventBus.on('door:interacted', ({ label }) => {
      this.audio.playCollect(2);
      this.input.rumble({ durationMs: 65, strongMagnitude: 0.2, weakMagnitude: 0.45 });
      this.ui.showToast(`${label} — Lobby interior coming in the next phase`, 'info');
    });

    this.eventBus.on('beacon:collected', ({ label, collected, total }) => {
      this.audio.playCollect(collected - 1);
      this.input.rumble({ durationMs: 110, strongMagnitude: 0.35, weakMagnitude: 0.65 });
      this.ui.updateBeaconCount(collected, total);
      if (collected >= total) {
        this.ui.showToast(`All ${total} landmarks visited!`, 'success');
      } else {
        this.ui.showToast(`Visited ${label} (${collected}/${total})`, 'success');
      }
    });

    this.eventBus.on('beacon:reset', ({ total }) => {
      this.ui.updateBeaconCount(0, total);
      this.ui.showToast('Landmarks reset');
    });

    this.ui.setInputMode(this.input.inputMode);
    this.ui.setGamepadConnected(this.input.connectedGamepad !== null);

    this.input.onInputModeChange((mode) => {
      this.ui.setInputMode(mode);
    });

    this.input.onGamepadConnectionChange((name) => {
      this.ui.setGamepadConnected(name !== null);
      if (name) {
        const shortName = name.split('(')[0]?.trim() || 'Controller';
        const label = shortName.length > 28 ? `${shortName.slice(0, 27)}...` : shortName;
        this.ui.showToast(`Controller connected: ${label}`, 'info');
      } else {
        this.ui.showToast('Controller disconnected', 'info');
      }
    });

    this.input.onPointerLockChange((locked) => {
      this.ui.setPointerLocked(locked);
      if (!locked && this.stateManager.isPlaying) {
        this.pausedFromUnlockAtMs = performance.now();
        this.stateManager.setState('paused');
      }
    });

    this.canvas.addEventListener('click', this.handleCanvasClick);
  }

  private readonly handleCanvasClick = (): void => {
    this.audio.unlock();
    if (this.stateManager.isPlaying && !this.input.isPointerLocked) {
      this.input.requestPointerLock();
    }
  };

  private handleGlobalUiInputs(): void {
    if (this.input.wasJustPressed('pause')) {
      const recentlyPausedOnUnlock = performance.now() - this.pausedFromUnlockAtMs < 180;
      if (!recentlyPausedOnUnlock) {
        if (this.stateManager.isPlaying) {
          this.pauseGame();
        } else if (this.stateManager.isPaused) {
          this.resumeGame();
        } else if (this.stateManager.isMenu) {
          this.enterSandbox();
        }
      }
    }

    if (this.input.wasJustPressed('toggleDebug')) {
      this.toggleDebug();
    }

    if (this.input.wasJustPressed('toggleWireframe') && this.sandboxScene) {
      const next = !this.sandboxScene.wireframeVisible;
      this.sandboxScene.setWireframeVisible(next);
      this.ui.showToast(`Physics Wireframe: ${next ? 'On' : 'Off'}`);
    }

    if (this.input.wasJustPressed('toggleHints')) {
      const next = !this.settingsStore.get().showControlsHint;
      this.settingsStore.update({ showControlsHint: next });
    }

    if (!this.stateManager.isPlaying) {
      if (this.stateManager.isPaused && this.input.wasJustPressed('uiBack')) {
        this.resumeGame();
        return;
      }

      const menuActions = ['uiNavUp', 'uiNavDown', 'uiNavLeft', 'uiNavRight', 'uiConfirm'] as const;
      for (const action of menuActions) {
        if (this.input.wasJustPressed(action)) {
          this.audio.unlock();
          this.ui.handleGamepadMenuAction(action);
        }
      }
    }
  }

  private enterSandbox(): void {
    this.audio.unlock();
    this.audio.playUiClick();
    this.stateManager.setState('playing');
    this.canvas.focus();
  }

  private pauseGame(): void {
    this.audio.playUiClick();
    this.stateManager.setState('paused');
  }

  private resumeGame(): void {
    this.audio.unlock();
    this.audio.playUiClick();
    this.stateManager.setState('playing');
    this.canvas.focus();
  }

  private returnToMenu(): void {
    this.audio.playUiClick();
    this.stateManager.setState('menu');
  }

  private toggleDebug(): void {
    this.setDebugVisible(!this.ui.debugVisible);
  }

  private setDebugVisible(visible: boolean): void {
    this.ui.setDebugVisible(visible);
    this.eventBus.emit('debug:toggled', { visible });
    if (visible) {
      this.lastDebugUpdateMs = 0;
      this.updateDebugPanel();
    }
  }

  private updateDebugPanel(): void {
    if (!this.ui.debugVisible) return;
    const now = performance.now();
    if (now - this.lastDebugUpdateMs < 100) return;
    this.lastDebugUpdateMs = now;

    const snapshot = this.getDebugSnapshot();
    if (snapshot) {
      this.ui.updateDebugSnapshot(snapshot);
    }
  }

  teleportForQa(
    x: number,
    y: number,
    z: number,
    yaw?: number,
    pitch?: number,
    distance?: number,
  ): void {
    this.sandboxScene?.teleportPlayer(x, y, z, yaw, pitch, distance);
  }

  getQaStats(): SceneStats | null {
    return this.sandboxScene ? this.sandboxScene.getStats() : null;
  }
}
