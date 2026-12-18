import type * as THREE from 'three';

import type { AssetManager } from '@/engine/AssetManager';
import type { EventBus } from '@/engine/EventBus';
import type { GameStateManager } from '@/engine/GameStateManager';
import type { SettingsStore } from '@/engine/SettingsStore';
import type { WorldStateStore } from '@/engine/WorldStateStore';
import type { InputManager } from '@/input/InputManager';
import type { GameEvents } from '@/types/events';
import type { SceneStats } from '@/types/game';

export interface SceneContext {
  eventBus: EventBus<GameEvents>;
  stateManager: GameStateManager;
  settingsStore: SettingsStore;
  input: InputManager;
  assets: AssetManager;
  worldState: WorldStateStore;
}

export interface GameScene {
  readonly name: string;
  readonly threeScene: THREE.Scene;
  readonly activeCamera: THREE.Camera;
  load(): Promise<void>;
  fixedUpdate(dt: number): void;
  update(dt: number, alpha: number): void;
  onResize(width: number, height: number): void;
  getStats(): SceneStats;
  dispose(): void;
}
