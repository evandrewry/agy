import type { ShadowQuality } from './game';

export interface GameSettings {
  mouseSensitivity: number;
  gamepadSensitivity: number;
  invertY: boolean;
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  muted: boolean;
  shadowQuality: ShadowQuality;
  showControlsHint: boolean;
  retroResolution: boolean;
  retroDither: boolean;
}
