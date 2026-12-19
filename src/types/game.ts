export type GameState = 'boot' | 'menu' | 'playing' | 'paused';

export type ShadowQuality = 'off' | 'low' | 'medium' | 'high';

export type InputMode = 'keyboard' | 'gamepad' | 'touch';

export interface Vector3Like {
  x: number;
  y: number;
  z: number;
}

export interface FrameStats {
  fps: number;
  frameTimeMs: number;
  fixedStepsLastFrame: number;
}

export interface RenderStats {
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
}

export interface SceneStats {
  entityCount: number;
  beaconsCollected: number;
  beaconsTotal: number;
  playerPosition: Vector3Like;
  playerSpeed: number;
  playerGrounded: boolean;
  physicsBodies: number;
}

export interface DebugSnapshot {
  state: GameState;
  frame: FrameStats;
  render: RenderStats;
  scene: SceneStats;
  pointerLocked: boolean;
  wireframeVisible: boolean;
  shadowsEnabled: boolean;
  gravityScale: number;
  timeScale: number;
  cameraDistance: number;
  musicCue?: string | null;
  musicTrack?: string | null;
  levelId?: string;
  levelName?: string;
  loadedInteriors?: readonly string[];
}
