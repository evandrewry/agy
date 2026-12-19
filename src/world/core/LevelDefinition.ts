import type { MusicCueId } from '@/audio/MusicTypes';
import type { PhysicsPropKind } from '@/entities/PhysicsProp';
import type { ColliderSpec, PartTag, Vec3 } from '@/world/core/Blueprint';
import type { InteractableDefinition } from '@/world/core/InteractableSystem';
import type { MaterialPackFactory } from '@/world/core/MaterialLibrary';
import type { BlueprintFactoryMap, BlueprintId } from '@/world/core/PrefabRegistry';

export const LEVEL_ID = {
  barclayExterior: 'barclay-exterior',
  barclayLobby: '10-barclay-lobby',
  woolworthLobby: 'woolworth-lobby',
  fourSeasonsLobby: 'four-seasons-lobby',
  stPetersInterior: 'st-peters-interior',
  woolworthGarage: 'woolworth-parking-garage',
} as const;

export type LevelId = (typeof LEVEL_ID)[keyof typeof LEVEL_ID];

export const BUILDING_ID = {
  barclayTower: '10-barclay',
  woolworth: 'woolworth',
  fourSeasons: 'four-seasons',
  stPetersChurch: 'st-peters-church',
  woolworthGarage: 'woolworth-garage',
} as const;

export type BuildingId = (typeof BUILDING_ID)[keyof typeof BUILDING_ID];

export type ZoneKind = 'exterior' | 'interior' | 'underground';

export interface Bounds3D {
  readonly min: Vec3;
  readonly max: Vec3;
}

export type InteriorDoorKind = 'revolving' | 'hinged' | 'barrier';

export interface RevolvingDoorSpec {
  readonly kind: 'revolving';
  readonly rotorTag: PartTag;
  readonly triggerRadius: number;
}

export interface HingedDoorSpec {
  readonly kind: 'hinged';
  readonly label: string;
  readonly openPrompt: string;
  readonly closePrompt: string;
  readonly leftLeafTag: PartTag;
  readonly rightLeafTag: PartTag;
  readonly leftOpenAngleRad: number;
  readonly rightOpenAngleRad: number;
  readonly swingSpeed: number;
  readonly interactRadius: number;
  readonly autoCloseDelaySec?: number;
}

export interface BarrierDoorSpec {
  readonly kind: 'barrier';
  readonly gateArmTag: PartTag;
  readonly openAngleRad: number;
  readonly swingSpeed: number;
  readonly triggerRadius: number;
}

export type InteriorDoorSpec = RevolvingDoorSpec | HingedDoorSpec | BarrierDoorSpec;

export interface InteriorZoneMount {
  readonly id: string;
  readonly levelId: LevelId;
  readonly buildingId: BuildingId;
  readonly pos: Vec3;
  readonly rot?: Vec3;
  readonly scale?: Vec3;
  readonly portalPosition: Vec3;
  readonly loadRadius: number;
  readonly unloadRadius: number;
  readonly interiorBounds: Bounds3D;
  readonly exteriorOcclusionTag?: PartTag;
  readonly doorwayCollider: ColliderSpec;
  readonly door: InteriorDoorSpec;
}

export interface SpawnPoint {
  position: Vec3;
  yaw: number;
  cameraYaw?: number;
  cameraDistance?: number;
}

export interface LevelPlacement {
  id: string;
  blueprintId: BlueprintId;
  pos?: Vec3;
  rot?: Vec3;
  scale?: Vec3 | number;
}

export interface LandmarkSpec {
  id: string;
  label: string;
  position: Vec3;
  phase: number;
}

export interface InitialPropSpec {
  id: string;
  kind: PhysicsPropKind;
  position: Vec3;
}

export interface LevelSkyConfig {
  backgroundColor: number;
  fogColor: number;
  fogDensity: number;
  domeRadius: number;
  usePixelSkyDome: boolean;
}

export interface LevelLightingConfig {
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: Vec3;
  sunTarget: Vec3;
  shadowBounds: number;
  shadowNear: number;
  shadowFar: number;
  fillColor: number;
  fillIntensity: number;
  fillPos: Vec3;
}

export interface MenuShowcaseConfig {
  centerX: number;
  swayX: number;
  baseZ: number;
  height: number;
  lookAt: Vec3;
}

export interface MusicZoneSpec {
  id: string;
  cue: MusicCueId;
  min: readonly [number, number];
  max: readonly [number, number];
  priority?: number;
}

export interface LevelMusicConfig {
  defaultCue: MusicCueId;
  titleCue?: MusicCueId;
  zones?: readonly MusicZoneSpec[];
}

export interface LevelDefinition {
  id: LevelId;
  name: string;
  zoneKind: ZoneKind;
  sky: LevelSkyConfig;
  lighting: LevelLightingConfig;
  music?: LevelMusicConfig;
  playerSpawn: SpawnPoint;
  spawnPoints?: Readonly<Record<string, SpawnPoint>>;
  menuShowcaseRig: MenuShowcaseConfig;
  placements: readonly LevelPlacement[];
  boundaryColliders: readonly ColliderSpec[];
  landmarks: readonly LandmarkSpec[];
  interactables: readonly InteractableDefinition[];
  interiorZones?: readonly InteriorZoneMount[];
  initialProps: readonly InitialPropSpec[];
}

export interface LevelModule {
  readonly level: LevelDefinition;
  readonly materialPacks: readonly MaterialPackFactory[];
  readonly blueprintFactories: BlueprintFactoryMap;
}
