import type { MusicCueId } from '@/audio/MusicTypes';
import type { BuildingId, LevelId, ZoneKind } from '@/world/core/LevelDefinition';

import type { GameState, Vector3Like } from './game';
import type { GameSettings } from './settings';

export interface GameEvents {
  'game:stateChanged': { previous: GameState; current: GameState };
  'settings:changed': { settings: GameSettings };
  'player:jumped': { position: Vector3Like };
  'player:landed': { position: Vector3Like; impactSpeed: number };
  'player:step': { position: Vector3Like; sprinting: boolean };
  'player:respawned': { position: Vector3Like };
  'player:bounced': { position: Vector3Like; impulse: number };
  'beacon:collected': {
    id: string;
    label: string;
    collected: number;
    total: number;
  };
  'beacon:reset': { total: number };
  'door:interacted': {
    buildingId: BuildingId;
    label: string;
    targetLevel?: LevelId;
    targetSpawn?: string;
  };
  'door:toggled': {
    buildingId: BuildingId;
    label: string;
    open: boolean;
  };
  'zone:changed': {
    levelId: LevelId;
    levelName: string;
    zoneKind: ZoneKind;
    entered: boolean;
    beaconsCollected: number;
    beaconsTotal: number;
  };
  'interact:prompt': { text: string | null };
  'prop:pickedUp': { id: string; kind: 'crate' | 'sphere'; position: Vector3Like };
  'prop:thrown': { id: string; kind: 'crate' | 'sphere'; position: Vector3Like; dropped: boolean };
  'music:zoneChanged': { cue: MusicCueId; zoneId: string | null };
  'debug:toggled': { visible: boolean };
  'scene:loaded': { name: string };
  'ui:notification': { message: string; tone?: 'info' | 'success' | 'warning' };
}
