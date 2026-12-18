import type { DebugSnapshot, GameState, InputMode } from '@/types/game';
import type { GameSettings } from '@/types/settings';

export type ToastTone = 'info' | 'success' | 'warning';

export interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
  visible: boolean;
}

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

export interface TouchControlActions {
  onMove: (x: number, y: number) => void;
  onJumpChange: (pressed: boolean) => void;
  onSprintChange: (active: boolean) => void;
  onInteract: () => void;
}

export interface UIActions {
  onPlay: () => void;
  onResume: () => void;
  onPause: () => void;
  onReturnToMenu: () => void;
  onRespawn: () => void;
  onToggleDebug: () => void;
  onToggleMute: () => void;
  debug: DebugActions;
  touch?: TouchControlActions;
}

export interface UIViewState {
  gameState: GameState;
  inputMode: InputMode;
  gamepadConnected: boolean;
  isMobileTouch: boolean;
  beaconsCollected: number;
  beaconsTotal: number;
  interactPrompt: string | null;
  pointerLocked: boolean;
  fatalError: string | null;
  toasts: readonly ToastItem[];
  debugVisible: boolean;
  debugSnapshot: DebugSnapshot | null;
  settings: GameSettings;
}
