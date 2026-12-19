import type { GameSettings } from '@/types/settings';

export type InputAction =
  | 'moveForward'
  | 'moveBack'
  | 'moveLeft'
  | 'moveRight'
  | 'jump'
  | 'sprint'
  | 'interact'
  | 'drop'
  | 'pause'
  | 'toggleDebug'
  | 'toggleWireframe'
  | 'toggleHints'
  | 'uiConfirm'
  | 'uiBack'
  | 'uiNavUp'
  | 'uiNavDown'
  | 'uiNavLeft'
  | 'uiNavRight';

export const GAME_CONFIG = {
  fixedTimeStep: 1 / 60,
  maxFrameDelta: 0.1,
  settingsStorageKey: 'agy_settings_v1',
} as const;

export const PHYSICS_CONFIG = {
  gravityY: -24,
} as const;

export const PLAYER_CONFIG = {
  visualScale: 0.76,
  capsuleRadius: 0.28,
  capsuleHalfHeight: 0.36,
  characterOffset: 0.02,
  walkSpeed: 5.2,
  sprintSpeed: 8.4,
  carrySpeedMultiplier: 0.88,
  groundAcceleration: 54,
  groundDeceleration: 44,
  airAcceleration: 20,
  airDeceleration: 6,
  jumpSpeed: 8.2,
  fallGravityMultiplier: 1.35,
  coyoteTime: 0.12,
  jumpBufferTime: 0.12,
  autostepMaxHeight: 0.42,
  autostepMinWidth: 0.25,
  snapToGroundDistance: 0.35,
  maxSlopeAngleRad: (45 * Math.PI) / 180,
  minSlopeSlideAngleRad: (48 * Math.PI) / 180,
  respawnBelowY: -28,
  spawnPosition: { x: 0, y: 1.4, z: 2.0 },
  footstepIntervalWalk: 0.42,
  footstepIntervalSprint: 0.28,
} as const;

export const CAMERA_CONFIG = {
  minDistance: 1.8,
  maxDistance: 16,
  defaultDistance: 5.4,
  minPitchRad: -0.95,
  maxPitchRad: 1.1,
  defaultYawRad: Math.PI,
  defaultPitchRad: 0.14,
  pivotHeightOffset: 0.62,
  baseFov: 58,
  sprintFov: 64,
  farPlane: 1350,
  collisionOffset: 0.35,
  followSmoothing: 14,
  fovSmoothing: 8,
  lookSensitivityRad: 0.0024,
  dragLookMultiplier: 1.3,
  touchLookMultiplier: 1.75,
  pinchZoomMultiplier: 4.5,
  gamepadLookSpeedRad: 2.4,
  gamepadZoomSpeed: 420,
  zoomStep: 0.0045,
  menuOrbitSpeedRad: 0.18,
} as const;

export const DEFAULT_SETTINGS: GameSettings = {
  mouseSensitivity: 1.0,
  gamepadSensitivity: 1.0,
  invertY: false,
  masterVolume: 0.8,
  sfxVolume: 0.85,
  musicVolume: 0.65,
  muted: false,
  shadowQuality: 'medium',
  showControlsHint: true,
  retroResolution: true,
  retroDither: true,
};

export const DEFAULT_BINDINGS: Record<InputAction, readonly string[]> = {
  moveForward: ['KeyW', 'ArrowUp'],
  moveBack: ['KeyS', 'ArrowDown'],
  moveLeft: ['KeyA', 'ArrowLeft'],
  moveRight: ['KeyD', 'ArrowRight'],
  jump: ['Space'],
  sprint: ['ShiftLeft', 'ShiftRight'],
  interact: ['KeyE'],
  drop: ['KeyQ'],
  pause: ['Escape'],
  toggleDebug: ['F3', 'Backquote'],
  toggleWireframe: ['KeyP'],
  toggleHints: ['KeyH'],
  uiConfirm: [],
  uiBack: [],
  uiNavUp: [],
  uiNavDown: [],
  uiNavLeft: [],
  uiNavRight: [],
};
