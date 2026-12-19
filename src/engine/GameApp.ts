import { AudioManager } from '@/audio/AudioManager';
import { MUSIC_CUE_ID, type MusicCueId } from '@/audio/MusicTypes';
import { AssetManager } from '@/engine/AssetManager';
import { EventBus } from '@/engine/EventBus';
import { GameLoop } from '@/engine/GameLoop';
import { GameStateManager } from '@/engine/GameStateManager';
import { Renderer, WebGLUnavailableError } from '@/engine/Renderer';
import { SceneManager } from '@/engine/SceneManager';
import { SettingsStore } from '@/engine/SettingsStore';
import { WorldStateStore } from '@/engine/WorldStateStore';
import { InputManager } from '@/input/InputManager';
import { isPhoneTouchDevice, subscribePhoneTouchDevice } from '@/input/MobileDevice';
import type { WorldScene } from '@/scenes/WorldScene';
import type { GameEvents } from '@/types/events';
import type { DebugSnapshot, SceneStats } from '@/types/game';
import { UIManager } from '@/ui/UIManager';
import type { LevelId } from '@/world/core/LevelDefinition';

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
  readonly worldState = new WorldStateStore();
  readonly input: InputManager;
  readonly audio: AudioManager;
  readonly sceneManager: SceneManager;
  readonly ui: UIManager;

  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: Renderer;
  private readonly loop: GameLoop;
  private worldSceneCtor: typeof WorldScene | null = null;
  private sandboxScene: WorldScene | null = null;

  private lastDebugUpdateMs = 0;
  private lastZoneToastAtMs = -2000;
  private pausedFromUnlockAtMs = -1000;
  private currentZoneMusicCue: MusicCueId | null = null;
  private isMobileTouch = isPhoneTouchDevice();
  private unsubscribeMobileTouch: (() => void) | null = null;
  private isTransitioningLevel = false;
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
      touch: {
        onMove: (x, y) => {
          this.audio.unlock();
          this.input.setVirtualMove(x, y);
        },
        onJumpChange: (pressed) => {
          if (pressed) this.audio.unlock();
          this.input.setVirtualAction('jump', pressed);
        },
        onSprintChange: (active) => {
          if (active) this.audio.unlock();
          this.input.setVirtualAction('sprint', active);
        },
        onInteract: () => {
          this.audio.unlock();
          this.input.triggerVirtualAction('interact');
        },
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
    const { LEVEL_ID } = await import('@/world/core/LevelDefinition');
    await this.loadLevel(LEVEL_ID.barclayExterior, undefined, onStatus);
    this.stateManager.setState('menu');
    this.loop.start();
  }

  async loadLevel(
    levelId: LevelId,
    spawnId?: string,
    onStatus?: (message: string) => void,
  ): Promise<void> {
    onStatus?.('Loading physics engine & zone...');
    const [worldSceneMod, { loadLevelModule }] = await Promise.all([
      this.worldSceneCtor
        ? Promise.resolve({ WorldScene: this.worldSceneCtor })
        : import('@/scenes/WorldScene'),
      import('@/world/levels/LevelRegistry'),
    ]);
    this.worldSceneCtor = worldSceneMod.WorldScene;

    const levelModule = await loadLevelModule(levelId);
    onStatus?.(`Initializing ${levelModule.level.name}...`);

    const scene = new this.worldSceneCtor(
      {
        eventBus: this.eventBus,
        stateManager: this.stateManager,
        settingsStore: this.settingsStore,
        input: this.input,
        assets: this.assets,
        worldState: this.worldState,
      },
      levelModule,
      { spawnId },
    );

    this.currentZoneMusicCue = null;
    await this.sceneManager.loadScene(scene);
    this.sandboxScene = scene;

    const size = this.canvas.getBoundingClientRect();
    this.sceneManager.onResize(
      Math.max(1, size.width || window.innerWidth),
      Math.max(1, size.height || window.innerHeight),
    );

    const stats = scene.getStats();
    this.ui.updateBeaconCount(stats.beaconsCollected, stats.beaconsTotal);
  }

  private async transitionToLevel(
    targetLevel: LevelId,
    targetSpawn?: string,
    label?: string,
  ): Promise<void> {
    if (this.isTransitioningLevel) return;
    this.isTransitioningLevel = true;
    try {
      this.ui.setInteractPrompt(null);
      this.input.clearAll();
      await this.loadLevel(targetLevel, targetSpawn);
      if (this.sandboxScene) {
        this.ui.showToast(`Entered ${this.sandboxScene.name}`, 'success');
      } else if (label) {
        this.ui.showToast(`Entered ${label}`, 'success');
      }
      if (!this.stateManager.isPlaying) {
        this.stateManager.setState('playing');
      }
      this.canvas.focus();
    } finally {
      this.isTransitioningLevel = false;
    }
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
      musicCue: this.audio.getActiveMusicCue(),
      musicTrack: this.audio.getActiveMusicTitle(),
      levelId: this.sandboxScene.levelId,
      levelName: this.sandboxScene.activeLevelName,
      loadedInteriors: this.sandboxScene.loadedInteriors,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.unsubscribeMobileTouch?.();
    this.unsubscribeMobileTouch = null;
    this.removeFirstGestureUnlockListeners();
    this.canvas.removeEventListener('click', this.handleCanvasClick);
    this.loop.stop();
    this.sceneManager.dispose();
    this.sandboxScene = null;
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

    this.eventBus.on('music:zoneChanged', ({ cue }) => {
      this.currentZoneMusicCue = cue;
      if (this.stateManager.isPlaying || this.stateManager.isPaused) {
        this.audio.setMusicCue(cue);
      }
    });

    this.eventBus.on('game:stateChanged', ({ current }) => {
      this.ui.setGameState(current);
      if (current === 'menu') {
        this.audio.setMusicPaused(false);
        this.audio.setMusicCue(this.sandboxScene?.musicConfig?.titleCue ?? MUSIC_CUE_ID.title, 1.6);
      } else if (current === 'playing') {
        this.audio.setMusicPaused(false);
        this.audio.setMusicCue(
          this.currentZoneMusicCue ??
            this.sandboxScene?.musicConfig?.defaultCue ??
            MUSIC_CUE_ID.barclayDusk,
          1.4,
        );
      } else if (current === 'paused') {
        this.audio.setMusicPaused(true);
      }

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

    this.eventBus.on('door:interacted', ({ label, targetLevel, targetSpawn }) => {
      this.audio.playCollect(2);
      this.input.rumble({ durationMs: 65, strongMagnitude: 0.2, weakMagnitude: 0.45 });
      if (targetLevel) {
        void this.transitionToLevel(targetLevel, targetSpawn, label);
        return;
      }
      this.ui.showToast(`${label} — Lobby interior coming in the next phase`, 'info');
    });

    this.eventBus.on('door:toggled', ({ open }) => {
      this.audio.playDoorToggle(open);
      this.input.rumble({ durationMs: 55, strongMagnitude: 0.18, weakMagnitude: 0.35 });
    });

    this.eventBus.on('prop:pickedUp', () => {
      this.audio.playPickup();
      this.input.rumble({ durationMs: 55, strongMagnitude: 0.22, weakMagnitude: 0.35 });
    });

    this.eventBus.on('prop:thrown', ({ dropped }) => {
      this.audio.playThrow(dropped);
      this.input.rumble({
        durationMs: dropped ? 45 : 85,
        strongMagnitude: dropped ? 0.15 : 0.45,
        weakMagnitude: dropped ? 0.25 : 0.5,
      });
    });

    this.eventBus.on('zone:changed', ({ levelName, entered, beaconsCollected, beaconsTotal }) => {
      this.ui.updateBeaconCount(beaconsCollected, beaconsTotal);
      const now = performance.now();
      if (now - this.lastZoneToastAtMs >= 1500) {
        this.lastZoneToastAtMs = now;
        this.ui.showToast(
          entered ? `Entered ${levelName}` : 'Returned to Barclay Street',
          entered ? 'success' : 'info',
        );
      }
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
    this.ui.setMobileTouch(this.isMobileTouch);
    this.unsubscribeMobileTouch = subscribePhoneTouchDevice((isPhone) => {
      this.isMobileTouch = isPhone;
      this.ui.setMobileTouch(isPhone);
    });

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

    window.addEventListener('pointerdown', this.handleFirstGestureUnlock, { passive: true });
    window.addEventListener('touchend', this.handleFirstGestureUnlock, { passive: true });
    window.addEventListener('keydown', this.handleFirstGestureUnlock, { passive: true });
    this.canvas.addEventListener('click', this.handleCanvasClick);
  }

  private readonly handleFirstGestureUnlock = (): void => {
    this.audio.unlock();
    this.removeFirstGestureUnlockListeners();
  };

  private removeFirstGestureUnlockListeners(): void {
    window.removeEventListener('pointerdown', this.handleFirstGestureUnlock);
    window.removeEventListener('touchend', this.handleFirstGestureUnlock);
    window.removeEventListener('keydown', this.handleFirstGestureUnlock);
  }

  private readonly handleCanvasClick = (): void => {
    this.audio.unlock();
    if (this.isMobileTouch || this.input.inputMode === 'touch') {
      return;
    }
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

  getQaPropState(): ReturnType<WorldScene['getPropState']> | null {
    return this.sandboxScene ? this.sandboxScene.getPropState() : null;
  }
}
