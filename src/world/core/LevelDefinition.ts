import type { PhysicsPropKind } from '@/entities/PhysicsProp';
import type { ColliderSpec, Vec3 } from '@/world/core/Blueprint';
import type { InteractableDefinition } from '@/world/core/InteractableSystem';
import type { BlueprintId } from '@/world/core/PrefabRegistry';

export const LEVEL_ID = {
  barclayExterior: 'barclay-exterior',
} as const;

export type LevelId = (typeof LEVEL_ID)[keyof typeof LEVEL_ID];

export const BUILDING_ID = {
  barclayTower: '10-barclay',
  woolworth: 'woolworth',
} as const;

export type BuildingId = (typeof BUILDING_ID)[keyof typeof BUILDING_ID];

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

export interface LevelDefinition {
  id: LevelId;
  name: string;
  sky: LevelSkyConfig;
  lighting: LevelLightingConfig;
  playerSpawn: {
    position: Vec3;
    yaw: number;
  };
  menuShowcaseRig: MenuShowcaseConfig;
  placements: readonly LevelPlacement[];
  boundaryColliders: readonly ColliderSpec[];
  landmarks: readonly LandmarkSpec[];
  interactables: readonly InteractableDefinition[];
  initialProps: readonly InitialPropSpec[];
}
