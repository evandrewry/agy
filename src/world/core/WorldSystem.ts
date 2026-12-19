import type * as THREE from 'three';

import type { MusicCueId } from '@/audio/MusicTypes';
import type { EventBus } from '@/engine/EventBus';
import type { WorldStateStore } from '@/engine/WorldStateStore';
import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import type { GameEvents } from '@/types/events';
import type { Vector3Like } from '@/types/game';
import type { PartTag } from '@/world/core/Blueprint';
import type { LevelDefinition } from '@/world/core/LevelDefinition';
import type { MaterialLibrary } from '@/world/core/MaterialLibrary';
import type { ResourceTracker } from '@/world/core/ResourceTracker';

export interface WorldSystemContext {
  readonly scene: THREE.Scene;
  readonly physics: PhysicsWorld;
  readonly level: LevelDefinition;
  readonly tracker: ResourceTracker;
  readonly materials: MaterialLibrary;
  readonly taggedMeshes: ReadonlyMap<PartTag, THREE.Mesh[]>;
  readonly taggedGroups: ReadonlyMap<PartTag, THREE.Group[]>;
  readonly eventBus: EventBus<GameEvents>;
  readonly worldState: WorldStateStore;
  readonly getPlayerPosition: () => Vector3Like;
  readonly getMusicCueOverride?: () => { cue: MusicCueId; zoneId: string } | null;
}

export interface WorldSystem {
  readonly id: string;
  init?(ctx: WorldSystemContext): void;
  fixedUpdate?(dt: number, ctx: WorldSystemContext, interactPressed: boolean): void;
  update?(dt: number, alpha: number, ctx: WorldSystemContext): void;
  dispose?(): void;
}
