import * as THREE from 'three';

import type { EventBus } from '@/engine/EventBus';
import type { WorldStateStore } from '@/engine/WorldStateStore';
import { BeaconPickup } from '@/entities/BeaconPickup';
import type { GameEvents } from '@/types/events';
import type { LevelId } from '@/world/core/LevelDefinition';
import type { WorldSystem, WorldSystemContext } from '@/world/core/WorldSystem';

export class LandmarkSystem implements WorldSystem {
  readonly id = 'landmarks';

  private readonly beacons: BeaconPickup[] = [];
  private readonly probePosition = new THREE.Vector3();
  private levelId: LevelId | null = null;
  private worldState: WorldStateStore | null = null;
  private eventBus: EventBus<GameEvents> | null = null;
  private collected = 0;

  get collectedCount(): number {
    return this.collected;
  }

  get totalCount(): number {
    return this.beacons.length;
  }

  init(ctx: WorldSystemContext): void {
    this.levelId = ctx.level.id;
    this.worldState = ctx.worldState;
    this.eventBus = ctx.eventBus;
    this.collected = 0;

    for (const def of ctx.level.landmarks) {
      const beacon = new BeaconPickup(
        def.id,
        def.label,
        { x: def.position[0], y: def.position[1], z: def.position[2] },
        def.phase,
      );
      if (ctx.worldState.isLandmarkVisited(ctx.level.id, def.id)) {
        beacon.collect();
        this.collected += 1;
      }
      this.beacons.push(beacon);
      ctx.scene.add(beacon.object3D);
    }
  }

  fixedUpdate(_dt: number, ctx: WorldSystemContext, interactPressed: boolean): void {
    const pos = ctx.getPlayerPosition();
    this.probePosition.set(pos.x, pos.y, pos.z);

    for (const beacon of this.beacons) {
      if (beacon.canCollect(this.probePosition, interactPressed)) {
        beacon.collect();
        ctx.worldState.markLandmarkVisited(ctx.level.id, beacon.id);
        this.collected += 1;
        ctx.eventBus.emit('beacon:collected', {
          id: beacon.id,
          label: beacon.label,
          collected: this.collected,
          total: this.beacons.length,
        });
      }
    }
  }

  update(dt: number): void {
    for (const beacon of this.beacons) {
      beacon.update(dt);
    }
  }

  reset(): void {
    if (this.levelId && this.worldState) {
      this.worldState.resetLevelLandmarks(this.levelId);
    }
    this.collected = 0;
    for (const beacon of this.beacons) {
      beacon.reset();
    }
    this.eventBus?.emit('beacon:reset', { total: this.beacons.length });
  }

  dispose(): void {
    for (const beacon of this.beacons) {
      beacon.dispose();
    }
    this.beacons.length = 0;
    this.levelId = null;
    this.worldState = null;
    this.eventBus = null;
    this.collected = 0;
  }
}
