import type { GameScene } from '@/scenes/GameScene';
import type { GameEvents } from '@/types/events';
import type { EventBus } from './EventBus';

export class SceneManager {
  private activeScene: GameScene | null = null;
  private readonly eventBus?: EventBus<GameEvents>;

  constructor(eventBus?: EventBus<GameEvents>) {
    this.eventBus = eventBus;
  }

  get current(): GameScene | null {
    return this.activeScene;
  }

  async loadScene(scene: GameScene): Promise<void> {
    if (this.activeScene) {
      this.activeScene.dispose();
      this.activeScene = null;
    }

    await scene.load();
    this.activeScene = scene;
    this.eventBus?.emit('scene:loaded', { name: scene.name });
  }

  fixedUpdate(dt: number): void {
    this.activeScene?.fixedUpdate(dt);
  }

  update(dt: number, alpha: number): void {
    this.activeScene?.update(dt, alpha);
  }

  onResize(width: number, height: number): void {
    this.activeScene?.onResize(width, height);
  }

  dispose(): void {
    if (this.activeScene) {
      this.activeScene.dispose();
      this.activeScene = null;
    }
  }
}
