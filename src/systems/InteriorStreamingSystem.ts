import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

import type { MusicCueId } from '@/audio/MusicTypes';
import { BeaconPickup } from '@/entities/BeaconPickup';
import type { Vector3Like } from '@/types/game';
import { type Blueprint, child } from '@/world/core/Blueprint';
import { BlueprintBuilder, type WorldPointLightSpec } from '@/world/core/BlueprintBuilder';
import type {
  InteriorZoneMount,
  LevelDefinition,
  LevelId,
  LevelModule,
} from '@/world/core/LevelDefinition';
import { MaterialLibrary } from '@/world/core/MaterialLibrary';
import { PrefabRegistry } from '@/world/core/PrefabRegistry';
import { ResourceTracker } from '@/world/core/ResourceTracker';
import type { WorldSystem, WorldSystemContext } from '@/world/core/WorldSystem';
import { loadLevelModule } from '@/world/levels/LevelRegistry';

const POINT_LIGHT_POOL_SIZE = 8;
const DOOR_INTERACT_COOLDOWN_SEC = 0.35;
const DOOR_CLOSE_CLEARANCE_M = 0.9;
const DOOR_AUTO_CLOSE_DIST_M = 3.8;
const VERTICAL_INTERACT_TOLERANCE_M = 2.5;
const INTERIOR_BOUNDS_UNLOAD_PAD_M = 2.0;

export interface InteriorStreamingSystemOptions {
  readonly loader?: (id: LevelId) => Promise<LevelModule>;
  readonly getExteriorBeaconStats?: () => { collected: number; total: number };
  readonly emitPrompts?: boolean;
}

interface TaggedGroupEntry {
  readonly group: THREE.Group;
  readonly baseRotY: number;
}

interface GateArmGroupEntry {
  readonly group: THREE.Group;
  readonly baseRotZ: number;
}

interface MountedInterior {
  readonly levelModule: LevelModule;
  readonly root: THREE.Group;
  readonly tracker: ResourceTracker;
  readonly staticBodies: RAPIER.RigidBody[];
  readonly lights: WorldPointLightSpec[];
  readonly beacons: BeaconPickup[];
  collectedCount: number;
}

interface ZoneRuntimeState {
  readonly spec: InteriorZoneMount;
  status: 'unloaded' | 'loading' | 'mounted';
  loadGeneration: number;
  loadPromise: Promise<void> | null;
  doorColliderBody: RAPIER.RigidBody | null;
  occlusionMeshes: THREE.Mesh[];
  rotorGroups: TaggedGroupEntry[];
  rotorAngle: number;
  rotorAngularVel: number;
  leftLeafGroups: TaggedGroupEntry[];
  rightLeafGroups: TaggedGroupEntry[];
  gateArmGroups: GateArmGroupEntry[];
  isOpen: boolean;
  pendingOpen: boolean;
  openProgress: number;
  autoCloseTimer: number;
  doorCooldown: number;
  mounted: MountedInterior | null;
}

function horizontalDist(a: Vector3Like, b: readonly [number, number, number]): number {
  return Math.hypot(a.x - b[0], a.z - b[2]);
}

function isInsideBounds(
  pos: Vector3Like,
  min: readonly [number, number, number],
  max: readonly [number, number, number],
  pad = 0,
): boolean {
  return (
    pos.x >= min[0] - pad &&
    pos.x <= max[0] + pad &&
    pos.y >= min[1] - pad &&
    pos.y <= max[1] + pad &&
    pos.z >= min[2] - pad &&
    pos.z <= max[2] + pad
  );
}

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Streams lazy-loaded building interiors into the active WorldScene on proximity,
 * cleanly disposes GPU/physics resources when leaving, animates spinning revolving
 * doors and interactive hinged double doors, and reuses a fixed WebGL point-light
 * pool so NUM_POINT_LIGHTS never triggers shader recompilation.
 */
export class InteriorStreamingSystem implements WorldSystem {
  readonly id = 'interior-streaming';

  private readonly loader: (id: LevelId) => Promise<LevelModule>;
  private readonly getExteriorBeaconStats: () => { collected: number; total: number };
  private readonly emitPrompts: boolean;
  private readonly zones: ZoneRuntimeState[] = [];
  private readonly lightPool: THREE.PointLight[] = [];
  private readonly probePosition = new THREE.Vector3();

  private ctx: WorldSystemContext | null = null;
  private activeZone: ZoneRuntimeState | null = null;
  private activePromptText: string | null = null;
  private prevPlayerPos: { x: number; z: number } | null = null;
  private smoothedPlayerSpeed = 0;
  private disposed = false;

  constructor(options: InteriorStreamingSystemOptions = {}) {
    this.loader = options.loader ?? loadLevelModule;
    this.getExteriorBeaconStats =
      options.getExteriorBeaconStats ?? (() => ({ collected: 0, total: 0 }));
    this.emitPrompts = options.emitPrompts ?? true;
  }

  get activePrompt(): string | null {
    return this.activePromptText;
  }

  getDoorPromptCandidate(pos: Vector3Like): { prompt: string; distance: number } | null {
    let closest: ZoneRuntimeState | null = null;
    let closestDist = Infinity;

    for (const zone of this.zones) {
      if (zone.spec.door.kind !== 'hinged') continue;
      const dist = horizontalDist(pos, zone.spec.portalPosition);
      const dy = Math.abs(pos.y - zone.spec.portalPosition[1]);
      if (
        dy <= VERTICAL_INTERACT_TOLERANCE_M &&
        dist <= zone.spec.door.interactRadius &&
        dist < closestDist
      ) {
        closest = zone;
        closestDist = dist;
      }
    }

    if (!closest || closest.spec.door.kind !== 'hinged') return null;
    const door = closest.spec.door;
    return {
      prompt: closest.isOpen ? door.closePrompt : door.openPrompt,
      distance: closestDist,
    };
  }

  get activeLevelId(): LevelId | null {
    return this.activeZone?.mounted ? this.activeZone.spec.levelId : null;
  }

  get activeLevelName(): string | null {
    return this.activeZone?.mounted ? this.activeZone.mounted.levelModule.level.name : null;
  }

  get activeLevelDefinition(): LevelDefinition | null {
    return this.activeZone?.mounted ? this.activeZone.mounted.levelModule.level : null;
  }

  get loadedInteriorIds(): LevelId[] {
    const ids: LevelId[] = [];
    for (const zone of this.zones) {
      if (zone.status === 'mounted') {
        ids.push(zone.spec.levelId);
      }
    }
    return ids;
  }

  get activeBeaconStats(): { collected: number; total: number } | null {
    if (!this.activeZone?.mounted) return null;
    return {
      collected: this.activeZone.mounted.collectedCount,
      total: this.activeZone.mounted.beacons.length,
    };
  }

  get mountedBeaconCount(): number {
    let count = 0;
    for (const zone of this.zones) {
      if (zone.mounted) {
        count += zone.mounted.beacons.length;
      }
    }
    return count;
  }

  getActiveMusicOverride(): { cue: MusicCueId; zoneId: string } | null {
    const mounted = this.activeZone?.mounted;
    const defaultCue = mounted?.levelModule.level.music?.defaultCue;
    if (!mounted || !defaultCue || !this.activeZone) return null;
    return { cue: defaultCue, zoneId: `interior:${this.activeZone.spec.id}` };
  }

  async getLoadedPromise(levelId?: LevelId): Promise<void> {
    if (levelId) {
      const target = this.zones.find((z) => z.spec.levelId === levelId);
      if (target?.loadPromise) {
        await target.loadPromise;
      }
      return;
    }
    const pending = this.zones
      .map((z) => z.loadPromise)
      .filter((p): p is Promise<void> => p !== null);
    if (pending.length > 0) {
      await Promise.all(pending);
    }
  }

  init(ctx: WorldSystemContext): void {
    this.ctx = ctx;
    this.disposed = false;
    this.zones.length = 0;
    this.activeZone = null;
    this.activePromptText = null;
    this.prevPlayerPos = null;
    this.smoothedPlayerSpeed = 0;

    // Allocate fixed point-light pool once so WebGL shaders never recompile during streaming
    this.lightPool.length = 0;
    for (let i = 0; i < POINT_LIGHT_POOL_SIZE; i += 1) {
      const light = new THREE.PointLight(0xffffff, 0, 1, 1.75);
      light.visible = true;
      ctx.scene.add(light);
      this.lightPool.push(light);
    }

    const defs = ctx.level.interiorZones ?? [];
    for (const spec of defs) {
      const occlusionMeshes = spec.exteriorOcclusionTag
        ? [...(ctx.taggedMeshes.get(spec.exteriorOcclusionTag) ?? [])]
        : [];
      const rotorGroups =
        spec.door.kind === 'revolving'
          ? (ctx.taggedGroups.get(spec.door.rotorTag) ?? []).map((group) => ({
              group,
              baseRotY: group.rotation.y,
            }))
          : [];
      const leftLeafGroups =
        spec.door.kind === 'hinged'
          ? (ctx.taggedGroups.get(spec.door.leftLeafTag) ?? []).map((group) => ({
              group,
              baseRotY: group.rotation.y,
            }))
          : [];
      const rightLeafGroups =
        spec.door.kind === 'hinged'
          ? (ctx.taggedGroups.get(spec.door.rightLeafTag) ?? []).map((group) => ({
              group,
              baseRotY: group.rotation.y,
            }))
          : [];
      const gateArmGroups =
        spec.door.kind === 'barrier'
          ? (ctx.taggedGroups.get(spec.door.gateArmTag) ?? []).map((group) => ({
              group,
              baseRotZ: group.rotation.z,
            }))
          : [];

      const state: ZoneRuntimeState = {
        spec,
        status: 'unloaded',
        loadGeneration: 0,
        loadPromise: null,
        doorColliderBody: this.createDoorCollider(spec, ctx),
        occlusionMeshes,
        rotorGroups,
        rotorAngle: 0,
        rotorAngularVel: 0,
        leftLeafGroups,
        rightLeafGroups,
        gateArmGroups,
        isOpen: false,
        pendingOpen: false,
        openProgress: 0,
        autoCloseTimer: 0,
        doorCooldown: 0,
        mounted: null,
      };
      this.zones.push(state);
    }

    this.syncForPosition(ctx.getPlayerPosition());
  }

  syncForPosition(pos: Vector3Like): void {
    if (!this.ctx || this.disposed) return;
    this.evaluateStreaming(pos);
    this.evaluateActiveZone(pos, this.ctx);
    this.refreshLightPool(pos);
  }

  fixedUpdate(dt: number, ctx: WorldSystemContext, interactPressed: boolean): void {
    if (this.disposed) return;
    const pos = ctx.getPlayerPosition();
    this.probePosition.set(pos.x, pos.y, pos.z);

    if (this.prevPlayerPos && dt > 0) {
      const instSpeed = Math.hypot(pos.x - this.prevPlayerPos.x, pos.z - this.prevPlayerPos.z) / dt;
      this.smoothedPlayerSpeed = instSpeed > 25 ? 0 : instSpeed;
    }
    this.prevPlayerPos = { x: pos.x, z: pos.z };

    this.evaluateStreaming(pos);

    let closestHinged: ZoneRuntimeState | null = null;
    let closestHingedDist = Infinity;

    for (const zone of this.zones) {
      if (zone.doorCooldown > 0) {
        zone.doorCooldown = Math.max(0, zone.doorCooldown - dt);
      }

      if (zone.spec.door.kind === 'hinged') {
        const dist = horizontalDist(pos, zone.spec.portalPosition);
        const dy = Math.abs(pos.y - zone.spec.portalPosition[1]);
        if (
          dy <= VERTICAL_INTERACT_TOLERANCE_M &&
          dist <= zone.spec.door.interactRadius &&
          dist < closestHingedDist
        ) {
          closestHinged = zone;
          closestHingedDist = dist;
        }

        // Auto-close open hinged doors once player walks clear
        if (zone.isOpen) {
          if (dist > DOOR_AUTO_CLOSE_DIST_M) {
            zone.autoCloseTimer += dt;
            const delay = zone.spec.door.autoCloseDelaySec ?? 6.5;
            if (zone.autoCloseTimer >= delay) {
              this.setHingedDoorOpen(zone, false, ctx);
            }
          } else {
            zone.autoCloseTimer = 0;
          }
        }
      }

      // Interior landmark collection
      if (zone.mounted) {
        for (const beacon of zone.mounted.beacons) {
          if (beacon.canCollect(this.probePosition, interactPressed)) {
            beacon.collect();
            ctx.worldState.markLandmarkVisited(zone.spec.levelId, beacon.id);
            zone.mounted.collectedCount += 1;
            ctx.eventBus.emit('beacon:collected', {
              id: beacon.id,
              label: beacon.label,
              collected: zone.mounted.collectedCount,
              total: zone.mounted.beacons.length,
            });
          }
        }
      }
    }

    // Hinged door prompts & interaction
    if (closestHinged && closestHinged.spec.door.kind === 'hinged') {
      const door = closestHinged.spec.door;
      const prompt = closestHinged.isOpen ? door.closePrompt : door.openPrompt;
      this.setPrompt(prompt, ctx);

      if (interactPressed && closestHinged.doorCooldown <= 0) {
        closestHinged.doorCooldown = DOOR_INTERACT_COOLDOWN_SEC;
        if (!closestHinged.isOpen) {
          if (closestHinged.status === 'mounted') {
            this.setHingedDoorOpen(closestHinged, true, ctx);
          } else {
            closestHinged.pendingOpen = true;
            this.beginLoad(closestHinged);
          }
        } else if (closestHingedDist >= DOOR_CLOSE_CLEARANCE_M) {
          this.setHingedDoorOpen(closestHinged, false, ctx);
        }
      }
    } else {
      this.clearPrompt();
    }

    this.evaluateActiveZone(pos, ctx);
    this.refreshLightPool(pos);
  }

  update(dt: number, _alpha: number, ctx: WorldSystemContext): void {
    if (this.disposed) return;
    const clampedDt = Math.max(0, Math.min(dt, 0.1));
    const pos = ctx.getPlayerPosition();

    for (const zone of this.zones) {
      if (zone.spec.door.kind === 'revolving') {
        const dist = horizontalDist(pos, zone.spec.portalPosition);
        if (zone.status === 'mounted' && dist <= zone.spec.door.triggerRadius) {
          const minSpin = dist <= 1.5 ? 2.0 : 0.85;
          const targetVel = Math.min(4.5, Math.max(minSpin, this.smoothedPlayerSpeed * 0.55));
          const blend = 1 - Math.exp(-8.0 * clampedDt);
          zone.rotorAngularVel = THREE.MathUtils.lerp(zone.rotorAngularVel, targetVel, blend);
        } else {
          zone.rotorAngularVel *= Math.exp(-3.5 * clampedDt);
          if (Math.abs(zone.rotorAngularVel) < 0.01) {
            zone.rotorAngularVel = 0;
          }
        }
        zone.rotorAngle += zone.rotorAngularVel * clampedDt;
        for (const entry of zone.rotorGroups) {
          entry.group.rotation.y = entry.baseRotY + zone.rotorAngle;
        }
      } else if (zone.spec.door.kind === 'barrier') {
        const door = zone.spec.door;
        const dist = horizontalDist(pos, zone.spec.portalPosition);
        const dy = Math.abs(pos.y - zone.spec.portalPosition[1]);
        const target = zone.status === 'mounted' && dist <= door.triggerRadius && dy <= 4.0 ? 1 : 0;
        if (zone.openProgress !== target) {
          const step = door.swingSpeed * clampedDt;
          if (zone.openProgress < target) {
            zone.openProgress = Math.min(1, zone.openProgress + step);
          } else {
            zone.openProgress = Math.max(0, zone.openProgress - step);
          }
          this.applyBarrierGateAngle(zone);
        }
      } else {
        const door = zone.spec.door;
        const target = zone.isOpen ? 1 : 0;
        if (zone.openProgress !== target) {
          const step = door.swingSpeed * clampedDt;
          if (zone.openProgress < target) {
            zone.openProgress = Math.min(1, zone.openProgress + step);
          } else {
            zone.openProgress = Math.max(0, zone.openProgress - step);
          }
          this.applyHingedDoorAngles(zone);
        }
      }

      if (zone.mounted) {
        for (const beacon of zone.mounted.beacons) {
          beacon.update(clampedDt);
        }
      }
    }
  }

  clearPrompt(): void {
    if (this.activePromptText !== null) {
      this.activePromptText = null;
      if (this.emitPrompts && this.ctx) {
        this.ctx.eventBus.emit('interact:prompt', { text: null });
      }
    }
  }

  resetAllLandmarks(): void {
    for (const zone of this.zones) {
      this.ctx?.worldState.resetLevelLandmarks(zone.spec.levelId);
      if (zone.mounted) {
        zone.mounted.collectedCount = 0;
        for (const beacon of zone.mounted.beacons) {
          beacon.reset();
        }
      }
    }
  }

  dispose(): void {
    this.disposed = true;
    this.clearPrompt();
    for (const zone of this.zones) {
      this.unmountZone(zone, false);
      if (zone.doorColliderBody && this.ctx) {
        this.ctx.physics.removeBody(zone.doorColliderBody);
        zone.doorColliderBody = null;
      }
    }
    this.zones.length = 0;
    for (const light of this.lightPool) {
      light.removeFromParent();
    }
    this.lightPool.length = 0;
    this.activeZone = null;
    this.ctx = null;
    this.prevPlayerPos = null;
  }

  private setPrompt(text: string, ctx: WorldSystemContext): void {
    if (this.activePromptText !== text) {
      this.activePromptText = text;
      if (this.emitPrompts) {
        ctx.eventBus.emit('interact:prompt', { text });
      }
    }
  }

  private evaluateStreaming(pos: Vector3Like): void {
    for (const zone of this.zones) {
      const dist = horizontalDist(pos, zone.spec.portalPosition);
      const dy = Math.abs(pos.y - zone.spec.portalPosition[1]);
      const nearPortal = dist <= zone.spec.loadRadius && dy <= 6.5;
      const insideOrNear =
        nearPortal ||
        isInsideBounds(pos, zone.spec.interiorBounds.min, zone.spec.interiorBounds.max, 1.5);

      if (insideOrNear) {
        if (zone.status === 'unloaded') {
          this.beginLoad(zone);
        }
      } else if (
        (dist > zone.spec.unloadRadius || dy > 8.5) &&
        !isInsideBounds(
          pos,
          zone.spec.interiorBounds.min,
          zone.spec.interiorBounds.max,
          INTERIOR_BOUNDS_UNLOAD_PAD_M,
        )
      ) {
        if (zone.status === 'mounted' || zone.status === 'loading') {
          this.unmountZone(zone, true);
        }
      }
    }
  }

  private beginLoad(zone: ZoneRuntimeState): void {
    if (!this.ctx || zone.status !== 'unloaded' || this.disposed) return;
    const ctx = this.ctx;
    const generation = ++zone.loadGeneration;
    zone.status = 'loading';

    const promise = this.loader(zone.spec.levelId)
      .then((levelModule) => {
        if (this.disposed || this.ctx !== ctx || zone.loadGeneration !== generation) {
          return;
        }
        this.mountZone(zone, levelModule, ctx);
      })
      .catch((err) => {
        console.error(`Failed to stream interior "${zone.spec.levelId}":`, err);
        if (zone.loadGeneration === generation) {
          zone.status = 'unloaded';
        }
      })
      .finally(() => {
        if (zone.loadGeneration === generation) {
          zone.loadPromise = null;
        }
      });

    zone.loadPromise = promise;
  }

  private mountZone(
    zone: ZoneRuntimeState,
    levelModule: LevelModule,
    ctx: WorldSystemContext,
  ): void {
    const childTracker = new ResourceTracker();
    const childMaterials = new MaterialLibrary(childTracker, levelModule.materialPacks);
    const childRegistry = new PrefabRegistry(levelModule.blueprintFactories);
    const childBuilder = new BlueprintBuilder(childTracker, childMaterials);

    const interiorComposite: Blueprint = {
      name: `${zone.spec.levelId}_Composite`,
      colliders: levelModule.level.boundaryColliders,
      children: levelModule.level.placements.map((placement) =>
        child(
          childRegistry.get(placement.blueprintId),
          placement.pos,
          placement.rot,
          placement.scale,
        ),
      ),
    };
    const wrapped: Blueprint = {
      name: `${zone.spec.levelId}_Mount`,
      children: [child(interiorComposite, zone.spec.pos, zone.spec.rot, zone.spec.scale)],
    };

    const built = childBuilder.build(wrapped, ctx.physics, { collectLights: true });
    ctx.scene.add(built.root);

    // Transform local interior landmarks into exterior world coordinates
    const mountMatrix = new THREE.Matrix4();
    const mountPos = new THREE.Vector3(zone.spec.pos[0], zone.spec.pos[1], zone.spec.pos[2]);
    const mountEuler = new THREE.Euler(
      zone.spec.rot?.[0] ?? 0,
      zone.spec.rot?.[1] ?? 0,
      zone.spec.rot?.[2] ?? 0,
      'XYZ',
    );
    const mountQuat = new THREE.Quaternion().setFromEuler(mountEuler);
    const mountScale = new THREE.Vector3(
      zone.spec.scale?.[0] ?? 1,
      zone.spec.scale?.[1] ?? 1,
      zone.spec.scale?.[2] ?? 1,
    );
    mountMatrix.compose(mountPos, mountQuat, mountScale);

    const beacons: BeaconPickup[] = [];
    let collectedCount = 0;
    const tempPos = new THREE.Vector3();
    for (const def of levelModule.level.landmarks) {
      tempPos.set(def.position[0], def.position[1], def.position[2]).applyMatrix4(mountMatrix);
      const beacon = new BeaconPickup(
        def.id,
        def.label,
        { x: tempPos.x, y: tempPos.y, z: tempPos.z },
        def.phase,
      );
      if (ctx.worldState.isLandmarkVisited(zone.spec.levelId, def.id)) {
        beacon.collect();
        collectedCount += 1;
      }
      beacons.push(beacon);
      ctx.scene.add(beacon.object3D);
    }

    // Hide exterior fake lobby occlusion panels so the real interior shines through doorways/glass
    for (const mesh of zone.occlusionMeshes) {
      mesh.visible = false;
    }

    zone.mounted = {
      levelModule,
      root: built.root,
      tracker: childTracker,
      staticBodies: built.staticBodies,
      lights: built.collectedLights,
      beacons,
      collectedCount,
    };
    zone.status = 'mounted';

    if (zone.spec.door.kind === 'revolving' || zone.spec.door.kind === 'barrier') {
      this.removeDoorCollider(zone, ctx);
    } else if (zone.pendingOpen) {
      zone.pendingOpen = false;
      this.setHingedDoorOpen(zone, true, ctx);
    }

    // Refresh Rapier broadphase immediately so doorway raycasts & movement see the mounted interior
    ctx.physics.refreshBroadphase();
    const pos = ctx.getPlayerPosition();
    this.evaluateActiveZone(pos, ctx);
    this.refreshLightPool(pos);
  }

  private unmountZone(zone: ZoneRuntimeState, restoreDoorCollider: boolean): void {
    zone.loadGeneration += 1;
    zone.loadPromise = null;
    zone.pendingOpen = false;

    const wasActive = this.activeZone === zone;
    if (zone.mounted) {
      const mounted = zone.mounted;
      mounted.root.removeFromParent();
      for (const beacon of mounted.beacons) {
        beacon.dispose();
      }
      if (this.ctx) {
        for (const body of mounted.staticBodies) {
          this.ctx.physics.removeBody(body);
        }
      }
      mounted.tracker.disposeAll();
      zone.mounted = null;
    }

    zone.status = 'unloaded';
    for (const mesh of zone.occlusionMeshes) {
      mesh.visible = true;
    }

    if (zone.spec.door.kind === 'hinged') {
      zone.isOpen = false;
      zone.openProgress = 0;
      zone.autoCloseTimer = 0;
      this.applyHingedDoorAngles(zone);
    } else if (zone.spec.door.kind === 'barrier') {
      zone.openProgress = 0;
      this.applyBarrierGateAngle(zone);
    } else {
      zone.rotorAngularVel = 0;
    }

    if (restoreDoorCollider && this.ctx && !zone.doorColliderBody) {
      zone.doorColliderBody = this.createDoorCollider(zone.spec, this.ctx);
      this.ctx.physics.refreshBroadphase();
    }

    if (wasActive && this.ctx) {
      this.activeZone = null;
      const ext = this.getExteriorBeaconStats();
      this.ctx.eventBus.emit('zone:changed', {
        levelId: this.ctx.level.id,
        levelName: this.ctx.level.name,
        zoneKind: this.ctx.level.zoneKind,
        entered: false,
        beaconsCollected: ext.collected,
        beaconsTotal: ext.total,
      });
    }

    if (this.ctx && !this.disposed) {
      this.refreshLightPool(this.ctx.getPlayerPosition());
    }
  }

  private evaluateActiveZone(pos: Vector3Like, ctx: WorldSystemContext): void {
    let nextActive: ZoneRuntimeState | null = null;
    for (const zone of this.zones) {
      if (
        zone.status === 'mounted' &&
        zone.mounted &&
        isInsideBounds(pos, zone.spec.interiorBounds.min, zone.spec.interiorBounds.max)
      ) {
        nextActive = zone;
        break;
      }
    }

    if (nextActive === this.activeZone) return;
    this.activeZone = nextActive;

    if (nextActive?.mounted) {
      ctx.eventBus.emit('zone:changed', {
        levelId: nextActive.spec.levelId,
        levelName: nextActive.mounted.levelModule.level.name,
        zoneKind: nextActive.mounted.levelModule.level.zoneKind,
        entered: true,
        beaconsCollected: nextActive.mounted.collectedCount,
        beaconsTotal: nextActive.mounted.beacons.length,
      });
    } else {
      const ext = this.getExteriorBeaconStats();
      ctx.eventBus.emit('zone:changed', {
        levelId: ctx.level.id,
        levelName: ctx.level.name,
        zoneKind: ctx.level.zoneKind,
        entered: false,
        beaconsCollected: ext.collected,
        beaconsTotal: ext.total,
      });
    }
  }

  private setHingedDoorOpen(zone: ZoneRuntimeState, open: boolean, ctx: WorldSystemContext): void {
    if (zone.spec.door.kind !== 'hinged' || zone.isOpen === open) return;
    zone.isOpen = open;
    zone.autoCloseTimer = 0;

    if (open) {
      this.removeDoorCollider(zone, ctx);
    } else if (!zone.doorColliderBody) {
      zone.doorColliderBody = this.createDoorCollider(zone.spec, ctx);
      ctx.physics.refreshBroadphase();
    }

    ctx.eventBus.emit('door:toggled', {
      buildingId: zone.spec.buildingId,
      label: zone.spec.door.label,
      open,
    });
  }

  private applyHingedDoorAngles(zone: ZoneRuntimeState): void {
    if (zone.spec.door.kind !== 'hinged') return;
    const eased = smoothstep01(zone.openProgress);
    for (const entry of zone.leftLeafGroups) {
      entry.group.rotation.y = entry.baseRotY + zone.spec.door.leftOpenAngleRad * eased;
    }
    for (const entry of zone.rightLeafGroups) {
      entry.group.rotation.y = entry.baseRotY + zone.spec.door.rightOpenAngleRad * eased;
    }
  }

  private applyBarrierGateAngle(zone: ZoneRuntimeState): void {
    if (zone.spec.door.kind !== 'barrier') return;
    const eased = smoothstep01(zone.openProgress);
    for (const entry of zone.gateArmGroups) {
      entry.group.rotation.z = entry.baseRotZ + zone.spec.door.openAngleRad * eased;
    }
  }

  private createDoorCollider(spec: InteriorZoneMount, ctx: WorldSystemContext): RAPIER.RigidBody {
    const col = spec.doorwayCollider;
    return ctx.physics.createStaticBox(
      { x: col.center[0], y: col.center[1], z: col.center[2] },
      { x: col.halfExtents[0], y: col.halfExtents[1], z: col.halfExtents[2] },
      col.rot ? { x: col.rot[0], y: col.rot[1], z: col.rot[2] } : undefined,
    ).body;
  }

  private removeDoorCollider(zone: ZoneRuntimeState, ctx: WorldSystemContext): void {
    if (zone.doorColliderBody) {
      ctx.physics.removeBody(zone.doorColliderBody);
      zone.doorColliderBody = null;
      ctx.physics.refreshBroadphase();
    }
  }

  private refreshLightPool(pos: Vector3Like): void {
    if (this.lightPool.length === 0) return;

    const candidates: ZoneRuntimeState[] = [];
    for (const zone of this.zones) {
      if (zone.status === 'mounted' && zone.mounted) {
        candidates.push(zone);
      }
    }

    candidates.sort((a, b) => {
      if (a === this.activeZone) return -1;
      if (b === this.activeZone) return 1;
      return (
        horizontalDist(pos, a.spec.portalPosition) - horizontalDist(pos, b.spec.portalPosition)
      );
    });

    const weightedDistSq = (spec: WorldPointLightSpec): number => {
      const dx = spec.pos[0] - pos.x;
      const dy = spec.pos[1] - pos.y;
      const dz = spec.pos[2] - pos.z;
      return dx * dx + dy * dy * 16 + dz * dz;
    };

    let slot = 0;
    for (const zone of candidates) {
      if (!zone.mounted) continue;
      const sortedLights = [...zone.mounted.lights].sort(
        (a, b) => weightedDistSq(a) - weightedDistSq(b),
      );
      for (const spec of sortedLights) {
        if (slot >= this.lightPool.length) break;
        const light = this.lightPool[slot];
        light.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
        light.color.setHex(spec.color);
        light.intensity = spec.intensity;
        light.distance = spec.distance;
        light.decay = spec.decay;
        slot += 1;
      }
      if (slot >= this.lightPool.length) break;
    }

    while (slot < this.lightPool.length) {
      this.lightPool[slot].intensity = 0;
      slot += 1;
    }
  }
}
