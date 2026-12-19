import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PLAYER_CONFIG } from '@/config/constants';
import { EventBus } from '@/engine/EventBus';
import { WorldStateStore } from '@/engine/WorldStateStore';
import { COLLISION_GROUPS, initRapier, PhysicsWorld } from '@/physics/PhysicsWorld';
import { InteriorStreamingSystem } from '@/systems/InteriorStreamingSystem';
import type { GameEvents } from '@/types/events';
import {
  type Blueprint,
  box,
  child,
  collider,
  type MeshPartSpec,
  PART_TAG,
  pointedArch,
  SIGN_FINISH,
  trianglePrism,
} from '@/world/core/Blueprint';
import { BlueprintBuilder } from '@/world/core/BlueprintBuilder';
import { InteractableSystem } from '@/world/core/InteractableSystem';
import { BUILDING_ID, type BuildingId, LEVEL_ID } from '@/world/core/LevelDefinition';
import {
  getSignMaterialKey,
  MaterialLibrary,
  resolveSignSurface,
} from '@/world/core/MaterialLibrary';
import { PrefabRegistry } from '@/world/core/PrefabRegistry';
import { ResourceTracker } from '@/world/core/ResourceTracker';
import type { WorldSystemContext } from '@/world/core/WorldSystem';
import { barclayExteriorLevel } from '@/world/levels/barclayExterior.level';
import { loadLevelModule } from '@/world/levels/LevelRegistry';
import {
  BARCLAY_EXTERIOR_BLUEPRINTS,
  BARCLAY_EXTERIOR_MATERIAL_PACKS,
  barclayExteriorModule,
} from '@/world/packs/barclayExterior.pack';
import { SHARED_PROP_BLUEPRINTS } from '@/world/packs/sharedProps.pack';

function createStubMaterialLibrary(tracker: ResourceTracker): MaterialLibrary {
  const defaultMat = tracker.trackMaterial(new THREE.MeshBasicMaterial());
  const haloMat = tracker.trackMaterial(new THREE.SpriteMaterial());
  return {
    get: () => defaultMat,
    getSignMaterial: () => defaultMat,
    getHaloSpriteMaterial: () => haloMat,
  } as unknown as MaterialLibrary;
}

function collectPartMaterials(bp: Blueprint, out: MeshPartSpec[] = []): void {
  if (bp.parts) {
    out.push(...bp.parts);
  }
  if (bp.children) {
    for (const c of bp.children) {
      collectPartMaterials(c.blueprint, out);
    }
  }
}

describe('WorldArchitecture', () => {
  let physics: PhysicsWorld | null = null;
  let tracker: ResourceTracker | null = null;

  afterEach(() => {
    tracker?.disposeAll();
    tracker = null;
    physics?.dispose();
    physics = null;
  });

  it('batches repeated untagged static parts into InstancedMesh while keeping tagged parts individual', () => {
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));

    const repeatedPillar = {
      name: 'Pillar',
      parts: [
        box([1, 4, 1], 'barclayLimestone', { pos: [0, 2, 0] }),
        box([1, 0.2, 1], 'barclayWater', { pos: [0, 0.1, 0], tag: PART_TAG.water }),
      ],
    };

    const rootBlueprint = {
      name: 'Colonnade',
      parts: [trianglePrism(6, 2, 1, 'barclayLimestone')],
      children: [
        child(repeatedPillar, [-4, 0, 0]),
        child(repeatedPillar, [0, 0, 0]),
        child(repeatedPillar, [4, 0, 0]),
      ],
    };

    const result = builder.build(rootBlueprint);

    expect(result.meshCount).toBe(7);
    expect(result.instancedBatchCount).toBe(1);
    expect(result.drawCallCount).toBe(5);
    expect(result.geometryCacheSize).toBe(3);
    expect(result.taggedMeshes.get(PART_TAG.water)).toHaveLength(3);

    // Negative determinant (mirrored scale) falls back cleanly to individual Mesh instances
    const mirrored = builder.build({
      name: 'MirroredPair',
      parts: [
        box([1, 2, 1], 'barclayLimestone', { pos: [-2, 1, 0] }),
        box([1, 2, 1], 'barclayLimestone', { pos: [2, 1, 0], scale: [-1, 1, 1] }),
      ],
    });
    expect(mirrored.meshCount).toBe(2);
    expect(mirrored.instancedBatchCount).toBe(0);
    expect(mirrored.drawCallCount).toBe(2);
  });

  it('transforms nested rotated and scaled colliders into Rapier world space', async () => {
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier);
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));

    // Local wall at (4, 1, 0) rotated +90 deg around Y and scaled x2:
    // center -> (0, 2, -8), halfExtents [0.5, 1, 2] -> [4, 2, 1] in world axes (x in [-4, 4], y in [0, 4], z in [-9, -7])
    const wallPrefab = {
      name: 'RotatedWall',
      parts: [box([1, 2, 4], 'castIron', { pos: [4, 1, 0] })],
      colliders: [collider([4, 1, 0], [0.5, 1, 2])],
    };

    const worldBp = {
      name: 'RotatedRoot',
      children: [child(wallPrefab, [0, 0, 0], [0, Math.PI * 0.5, 0], 2)],
    };

    const built = builder.build(worldBp, physics);
    expect(built.colliderCount).toBe(1);
    physics.step(0);

    // Rays along -Z from x=0 and x=3.5 at y=2 both strike the front face at z = -7 (distance 7)
    const centerHit = physics.castRay({ x: 0, y: 2, z: 0 }, { x: 0, y: 0, z: -1 }, 20);
    expect(centerHit).not.toBeNull();
    expect(centerHit?.distance).toBeCloseTo(7, 1);

    const spanHit = physics.castRay({ x: 3.5, y: 2, z: 0 }, { x: 0, y: 0, z: -1 }, 20);
    expect(spanHit).not.toBeNull();
    expect(spanHit?.distance).toBeCloseTo(7, 1);
  });

  it('emits proximity prompts, enforces cooldown, and clears prompt when paused', () => {
    const bus = new EventBus<GameEvents>();
    const prompts: (string | null)[] = [];
    const interactions: { buildingId: BuildingId; label: string }[] = [];

    bus.on('interact:prompt', ({ text }) => prompts.push(text));
    bus.on('door:interacted', (payload) => interactions.push(payload));

    const system = new InteractableSystem(
      [
        {
          id: 'lobby',
          buildingId: BUILDING_ID.barclayTower,
          label: '10 Barclay Lobby',
          prompt: 'Press E · Enter 10 Barclay Lobby',
          position: [0, 0, 12],
          radius: 3.0,
        },
      ],
      bus,
    );

    // Out of horizontal range -> no event emitted initially
    system.update(0.1, { x: 0, y: 0, z: 0 }, false);
    expect(prompts).toHaveLength(0);

    // Out of vertical tolerance -> no prompt
    system.update(0.1, { x: 0, y: 4.0, z: 12 }, false);
    expect(prompts).toHaveLength(0);

    // Enter range and trigger interaction
    system.update(0.1, { x: 1, y: 0.2, z: 11 }, true);
    expect(prompts).toEqual(['Press E · Enter 10 Barclay Lobby']);
    expect(interactions).toHaveLength(1);

    // Cooldown prevents double trigger within 0.6s
    system.update(0.2, { x: 1, y: 0.2, z: 11 }, true);
    expect(interactions).toHaveLength(1);

    // After cooldown expires (> 0.6s total), second interaction succeeds
    system.update(0.5, { x: 1, y: 0.2, z: 11 }, true);
    expect(interactions).toHaveLength(2);

    // clearPrompt resets active prompt once
    system.clearPrompt();
    system.clearPrompt();
    expect(prompts).toEqual(['Press E · Enter 10 Barclay Lobby', null]);
  });

  it('validates every pack blueprint, MaterialId reference, sign label, and async LevelRegistry loader', async () => {
    tracker = new ResourceTracker();
    const loadedModule = await loadLevelModule(LEVEL_ID.barclayExterior);
    expect(loadedModule).toBe(barclayExteriorModule);

    const realMaterials = new MaterialLibrary(tracker, BARCLAY_EXTERIOR_MATERIAL_PACKS);
    const registry = new PrefabRegistry({
      ...SHARED_PROP_BLUEPRINTS,
      ...BARCLAY_EXTERIOR_BLUEPRINTS,
    });
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));

    const blueprintIds = registry.ids();
    expect(blueprintIds.length).toBeGreaterThanOrEqual(41);

    for (const id of blueprintIds) {
      expect(registry.has(id)).toBe(true);
      const bp = registry.get(id);
      expect(bp.name.length).toBeGreaterThan(0);

      const built = builder.build(bp);
      expect(built.meshCount).toBeGreaterThan(0);

      const allParts: MeshPartSpec[] = [];
      collectPartMaterials(bp, allParts);
      for (const part of allParts) {
        if (typeof part.material === 'string') {
          expect(realMaterials.has(part.material)).toBe(true);
        } else {
          expect(part.material.sign.label.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('resolves explicit sign finishes without special-casing display text', () => {
    expect(resolveSignSurface()).toEqual({ roughness: 0.48, metalness: 0.05 });
    expect(resolveSignSurface(SIGN_FINISH.standard)).toEqual({ roughness: 0.48, metalness: 0.05 });
    expect(resolveSignSurface(SIGN_FINISH.marquee)).toEqual({ roughness: 0.42, metalness: 0.35 });

    const standardKey = getSignMaterialKey({
      label: 'FOUR SEASONS',
      bg: '#201c18',
      fg: '#e3cca0',
    });
    const marqueeKey = getSignMaterialKey({
      label: 'FOUR SEASONS',
      bg: '#201c18',
      fg: '#e3cca0',
      finish: SIGN_FINISH.marquee,
    });
    expect(marqueeKey).not.toBe(standardKey);

    const registry = new PrefabRegistry(barclayExteriorModule.blueprintFactories);
    const fourSeasonsParts: MeshPartSpec[] = [];
    collectPartMaterials(registry.get('four-seasons-hotel'), fourSeasonsParts);
    const marqueePart = fourSeasonsParts.find(
      (part) => typeof part.material !== 'string' && part.material.sign.label === 'FOUR SEASONS',
    );
    expect(marqueePart).toBeDefined();
    if (marqueePart && typeof marqueePart.material !== 'string') {
      expect(marqueePart.material.sign.finish).toBe(SIGN_FINISH.marquee);
    }

    const cutSigns = fourSeasonsParts.filter(
      (part) =>
        typeof part.material !== 'string' &&
        (part.material.sign.label === 'CUT' || part.material.sign.label === '99'),
    );
    expect(cutSigns.length).toBeGreaterThanOrEqual(2);
    for (const part of cutSigns) {
      expect(part.pos?.[0]).toBeLessThan(-45);
    }
    const eastCutSign = fourSeasonsParts.find(
      (part) =>
        typeof part.material !== 'string' &&
        part.material.sign.label === 'CUT' &&
        (part.pos?.[0] ?? 0) > -20,
    );
    expect(eastCutSign).toBeUndefined();
  });

  it('validates barclayExteriorLevel unique IDs, batched draw calls, tagged water meshes, and walkable entrances', async () => {
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier);
    tracker = new ResourceTracker();
    const registry = new PrefabRegistry(barclayExteriorModule.blueprintFactories);
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));

    expect(barclayExteriorLevel.zoneKind).toBe('exterior');
    expect(barclayExteriorLevel.spawnPoints?.['from-10-barclay-lobby']).toBeDefined();

    const placementIds = barclayExteriorLevel.placements.map((p) => p.id);
    expect(new Set(placementIds).size).toBe(placementIds.length);

    const landmarkIds = barclayExteriorLevel.landmarks.map((l) => l.id);
    expect(new Set(landmarkIds).size).toBe(landmarkIds.length);
    expect(landmarkIds).toHaveLength(6);

    const interactableIds = barclayExteriorLevel.interactables.map((i) => i.id);
    expect(interactableIds).toHaveLength(0);

    const interiorZones = barclayExteriorLevel.interiorZones ?? [];
    expect(interiorZones.map((z) => z.id)).toEqual([
      '10-barclay-lobby',
      'woolworth-lobby',
      'four-seasons-lobby',
      'st-peters-interior',
      'woolworth-parking-garage',
    ]);
    for (const zone of interiorZones) {
      expect(zone.loadRadius).toBeLessThan(zone.unloadRadius);
    }

    const propIds = barclayExteriorLevel.initialProps.map((p) => p.id);
    expect(new Set(propIds).size).toBe(propIds.length);
    expect(propIds).toHaveLength(4);

    const levelBlueprint: Blueprint = {
      name: `${barclayExteriorLevel.id}_TestRoot`,
      children: barclayExteriorLevel.placements.map((p) =>
        child(registry.get(p.blueprintId), p.pos, p.rot, p.scale),
      ),
    };

    const built = builder.build(levelBlueprint, physics);
    builder.buildStaticColliders(barclayExteriorLevel.boundaryColliders, physics);
    physics.step(0);

    // InstancedMesh batching cuts static architectural draw calls by >50%
    expect(built.instancedBatchCount).toBeGreaterThan(20);
    expect(built.drawCallCount).toBeLessThan(built.meshCount * 0.5);

    // 10 Barclay fountain + Public Plaza fountains + City Hall Jacob Wrey Mould Fountain pools
    expect((built.taggedMeshes.get(PART_TAG.water) ?? []).length).toBeGreaterThanOrEqual(5);

    // North into Public Plaza South Third from sidewalk (z = -7.5 to -12.5, south of centered fountain) must be unobstructed
    const plazaEntryRay = physics.castRay({ x: -1.5, y: 1.0, z: -7.5 }, { x: 0, y: 0, z: -1 }, 5.0);
    expect(plazaEntryRay).toBeNull();

    // East South->Middle & West Middle->North ADA ramp channels must stay walkable and unobstructed
    const eastRampWalkRay = physics.castRay(
      { x: 4.0, y: 1.5, z: -17.0 },
      { x: 0, y: 0, z: -1 },
      3.0,
    );
    expect(eastRampWalkRay).toBeNull();

    const westRampWalkRay = physics.castRay(
      { x: -7.1, y: 1.8, z: -26.2 },
      { x: 0, y: 0, z: -1 },
      3.0,
    );
    expect(westRampWalkRay).toBeNull();

    // Ascending Middle Third (y = 0.55m) and North Third (y = 0.91m) terrace colliders
    const midFloorHit = physics.castRay({ x: -1.5, y: 2.0, z: -23.0 }, { x: 0, y: -1, z: 0 }, 3.0);
    expect(midFloorHit).not.toBeNull();
    expect(2.0 - midFloorHit!.distance).toBeCloseTo(0.55, 1);

    const northFloorHit = physics.castRay(
      { x: -1.5, y: 2.0, z: -29.6 },
      { x: 0, y: -1, z: 0 },
      3.0,
    );
    expect(northFloorHit).not.toBeNull();
    expect(2.0 - northFloorHit!.distance).toBeCloseTo(0.91, 1);

    // Exterior prop collision checks (raycast downwards onto solid prop tops / centers)
    const propHitPoints: readonly { label: string; x: number; y: number; z: number }[] = [
      { label: 'streetlamp', x: -15.0, y: 4.5, z: 5.85 },
      { label: 'street-sign', x: 46.8, y: 4.5, z: -5.85 },
      { label: 'fire-hydrant', x: 29.5, y: 2.0, z: 5.7 },
      { label: 'citibike-dock', x: 42.0, y: 2.0, z: -6.17 },
      { label: 'barclay-tree', x: -21.5, y: 4.0, z: 6.25 },
      { label: 'cityhall-tree', x: 80.0, y: 4.5, z: 4.0 },
      { label: 'cityhall-bench', x: 77.0, y: 2.0, z: 11.5 },
      { label: 'cityhall-lamp', x: 75.4, y: 4.5, z: 8.5 },
      { label: 'liberty-pole', x: 90.0, y: 4.5, z: -50.0 },
      { label: 'plaza-straight-bench', x: 5.2, y: 2.5, z: -30.8 },
      { label: 'plaza-curved-bench', x: -8.33, y: 2.5, z: -23.8 },
      { label: 'plaza-granite-bench', x: 5.4, y: 2.0, z: -14.0 },
      { label: 'plaza-bistro-table', x: -1.5, y: 2.5, z: -30.6 },
      { label: 'plaza-waste-bin', x: -4.8, y: 2.0, z: -10.5 },
      { label: 'plaza-boom-lamp', x: -7.2, y: 4.5, z: -13.4 },
      { label: 'plaza-drinking-fountain', x: 5.96, y: 2.5, z: -21.0 },
      { label: 'plaza-bike-rack', x: -7.2, y: 2.5, z: -36.0 },
      { label: 'annex-bollard', x: 8.95, y: 2.0, z: -9.8 },
      { label: 'annex-stanchion', x: 9.38, y: 2.0, z: -10.45 },
      { label: 'barclay-alcove-fountain', x: -12.48, y: 2.5, z: 12.1 },
      { label: 'traffic-cone', x: -69.6, y: 2.0, z: -4.6 },
    ];
    for (const p of propHitPoints) {
      const hit = physics.castRay({ x: p.x, y: p.y, z: p.z }, { x: 0, y: -1, z: 0 }, 5.0);
      expect(hit, `expected solid collider hit on ${p.label}`).not.toBeNull();
      expect(p.y - hit!.distance, `expected elevated top on ${p.label}`).toBeGreaterThan(0.42);
    }

    // Orbiting camera raycast ignores streetlamp prop collider and hits 10 Barclay podium wing behind it
    const lampHitDefault = physics.castRay(
      { x: -15.0, y: 1.5, z: 3.0 },
      { x: 0, y: 0, z: 1 },
      10.0,
    );
    expect(lampHitDefault).not.toBeNull();
    expect(lampHitDefault!.distance).toBeLessThan(3.0);

    const lampIgnoredByCamera = physics.castRay(
      { x: -15.0, y: 1.5, z: 3.0 },
      { x: 0, y: 0, z: 1 },
      10.0,
      undefined,
      COLLISION_GROUPS.cameraRay,
    );
    expect(lampIgnoredByCamera).not.toBeNull();
    expect(lampIgnoredByCamera!.distance).toBeGreaterThan(6.5);

    // South into 10 Barclay Colonnade from sidewalk (z = 8.0 to 12.0) must be unobstructed
    const colonnadeRay = physics.castRay({ x: 0, y: 1.0, z: 8.0 }, { x: 0, y: 0, z: 1 }, 4.0);
    expect(colonnadeRay).toBeNull();

    // Barclay Street sidewalk past 30 Park Place parking garage & Woolworth retail (x = 8..46) must be unobstructed
    const woolworthSidewalkRay = physics.castRay(
      { x: 8.0, y: 1.0, z: -8.0 },
      { x: 1, y: 0, z: 0 },
      38.0,
    );
    expect(woolworthSidewalkRay).toBeNull();

    const woolworthBroadwayPortalRay = physics.castRay(
      { x: 52.0, y: 1.0, z: -23.6 },
      { x: -1, y: 0, z: 0 },
      3.8,
    );
    expect(woolworthBroadwayPortalRay).toBeNull();
    const woolworthZone = interiorZones.find((z) => z.id === 'woolworth-lobby');
    expect(woolworthZone?.portalPosition[0]).toBeGreaterThan(47);

    // 30 Park Place Annex closes the east side of Public Plaza Park at x = 7.0 up to ~10.8m
    const plazaEastWallHit = physics.castRay(
      { x: -1.5, y: 3.0, z: -24.0 },
      { x: 1, y: 0, z: 0 },
      12.0,
    );
    expect(plazaEastWallHit).not.toBeNull();
    expect(plazaEastWallHit!.distance).toBeGreaterThan(8.0);
    expect(plazaEastWallHit!.distance).toBeLessThan(9.0);

    // Above the 3-story annex roof (y = 14.0m), the sightline into Woolworth's open west light court remains clear
    const plazaToUpperCourtRay = physics.castRay(
      { x: -1.5, y: 14.0, z: -23.6 },
      { x: 1, y: 0, z: 0 },
      30.0,
    );
    expect(plazaToUpperCourtRay).toBeNull();

    // Crossing Broadway from Barclay St into City Hall Park Main Gateway (z = 0, x = 46..82) must be unobstructed
    const crossBroadwayRay = physics.castRay({ x: 46.0, y: 1.0, z: 0 }, { x: 1, y: 0, z: 0 }, 36.0);
    expect(crossBroadwayRay).toBeNull();

    // Jacob Wrey Mould Fountain granite basin stops players from walking through the basin water
    const mouldFountainHit = physics.castRay(
      { x: 95.0, y: 0.7, z: -34.0 },
      { x: 1, y: 0, z: 0 },
      6.0,
    );
    expect(mouldFountainHit).not.toBeNull();
    expect(mouldFountainHit!.distance).toBeGreaterThan(2.0);
    expect(mouldFountainHit!.distance).toBeLessThan(3.0);

    // City Hall security perimeter fence closes north of forecourt at z = -56.0
    const cityHallFenceHit = physics.castRay(
      { x: 115.0, y: 1.0, z: -50.0 },
      { x: 0, y: 0, z: -1 },
      8.0,
    );
    expect(cityHallFenceHit).not.toBeNull();
    expect(cityHallFenceHit!.distance).toBeGreaterThan(5.0);
    expect(cityHallFenceHit!.distance).toBeLessThan(6.2);

    // Park Row Seg 1 ([63.9, 0, 58.8], rotY = 0.72) roadway to 25 Park Row facade (xL = 68, zL = 0)
    const prCos = Math.cos(0.72);
    const prSin = Math.sin(0.72);
    const parkRowFacadeHit = physics.castRay(
      {
        x: 63.9 + 68.0 * prCos + -10.0 * prSin,
        y: 2.0,
        z: 58.8 - 68.0 * prSin + -10.0 * prCos,
      },
      { x: prSin, y: 0, z: prCos },
      16.0,
    );
    expect(parkRowFacadeHit).not.toBeNull();
    expect(parkRowFacadeHit!.distance).toBeGreaterThan(9.2);
    expect(parkRowFacadeHit!.distance).toBeLessThan(10.6);

    // Open-walkability checks across all 7 perimeter edges, Plaza north steps & St. Paul's churchyard gates
    const seg2StartX = 63.9 + 142.0 * prCos + -9.0 * prSin;
    const seg2StartZ = 58.8 - 142.0 * prSin + -9.0 * prCos;
    const pr2Yaw = 0.72 + 0.267;
    const pr2Cos = Math.cos(pr2Yaw);
    const pr2Sin = Math.sin(pr2Yaw);
    const openCorridorChecks = [
      // Public Plaza Park north steps open onto Park Place
      {
        label: 'plaza-north-steps',
        origin: { x: -1.5, y: 1.6, z: -34.2 },
        dir: { x: 0, y: 0, z: -1 },
        dist: 8.0,
      },
      // St. Paul's churchyard open west & east gates
      {
        label: 'st-pauls-west-gate',
        origin: { x: -49.0, y: 1.0, z: 74.5 },
        dir: { x: 1, y: 0, z: 0 },
        dist: 6.0,
      },
      {
        label: 'st-pauls-east-gate',
        origin: { x: 48.0, y: 1.0, z: 74.5 },
        dir: { x: -1, y: 0, z: 0 },
        dist: 6.0,
      },
      // Previously blocked internal corridors now open
      {
        label: 'barclay-west-to-church',
        origin: { x: -40.0, y: 1.0, z: 0.0 },
        dir: { x: -1, y: 0, z: 0 },
        dist: 22.0,
      },
      {
        label: 'broadway-north-to-chambers',
        origin: { x: 58.0, y: 1.0, z: -10.0 },
        dir: { x: 0, y: 0, z: -1 },
        dist: 165.0,
      },
      {
        label: 'broadway-south-to-fulton',
        origin: { x: 58.0, y: 1.0, z: 0.0 },
        dir: { x: 0, y: 0, z: 1 },
        dist: 95.0,
      },
      {
        label: 'park-pl-bway-to-church',
        origin: { x: 55.0, y: 1.0, z: -43.7 },
        dir: { x: -1, y: 0, z: 0 },
        dist: 115.0,
      },
      {
        label: 'church-park-pl-to-fulton',
        origin: { x: -58.0, y: 1.0, z: -43.0 },
        dir: { x: 0, y: 0, z: 1 },
        dist: 140.0,
      },
      {
        label: 'fulton-church-to-bway',
        origin: { x: -58.0, y: 1.0, z: 97.0 },
        dir: { x: 1, y: 0, z: 0 },
        dist: 116.0,
      },
      {
        label: 'park-row-seg1',
        origin: {
          x: 63.9 + 10.0 * prCos + -9.0 * prSin,
          y: 1.0,
          z: 58.8 - 10.0 * prSin + -9.0 * prCos,
        },
        dir: { x: prCos, y: 0, z: -prSin },
        dist: 128.0,
      },
      {
        label: 'park-row-seg2',
        origin: { x: seg2StartX + 2.0 * pr2Cos, y: 1.0, z: seg2StartZ - 2.0 * pr2Sin },
        dir: { x: pr2Cos, y: 0, z: -pr2Sin },
        dist: 68.0,
      },
      {
        label: 'chambers-centre-to-bway',
        origin: { x: 215.0, y: 1.0, z: -181.1 },
        dir: { x: -1, y: 0, z: 0 },
        dist: 157.0,
      },
    ];
    for (const check of openCorridorChecks) {
      expect(
        physics.castRay(check.origin, check.dir, check.dist),
        `expected unobstructed corridor: ${check.label}`,
      ).toBeNull();
    }

    // Solid walkable floor exists at every expanded corner of the polygon
    for (const [fx, fz] of [
      [58.0, -181.1],
      [215.0, -181.1],
      [-58.0, -43.7],
      [-58.0, 52.0],
      [-58.0, 97.0],
      [58.0, 97.0],
      [185.0, -73.0],
    ] as const) {
      const floorHit = physics.castRay({ x: fx, y: 2.0, z: fz }, { x: 0, y: -1, z: 0 }, 4.0);
      expect(floorHit, `expected floor under (${fx}, ${fz})`).not.toBeNull();
      expect(2.0 - floorHit!.distance).toBeCloseTo(0.0, 1);
    }

    // Relocated NYPD barricades & 12m invisible walls seal every external exit at pedestrian & jump height
    const cYaw = -0.183;
    const cCos = Math.cos(cYaw);
    const cSin = Math.sin(cYaw);
    const centreWorld = (lx: number, y: number, lz: number) => ({
      x: 206.0 + lx * cCos + lz * cSin,
      y,
      z: -104.0 - lx * cSin + lz * cCos,
    });
    const bbYaw = -0.24;
    const bbCos = Math.cos(bbYaw);
    const bbSin = Math.sin(bbYaw);
    const bbWorld = (lx: number, y: number, lz: number) => ({
      x: 206.0 + lx * bbCos + lz * bbSin,
      y,
      z: -104.0 - lx * bbSin + lz * bbCos,
    });

    const perimeterChecks = [
      // Broadway North (z = -189.2)
      ...[1.0, 4.5].map((y) => ({
        label: `broadway-north-y${y}`,
        origin: { x: 58.0, y, z: -182.0 },
        dir: { x: 0, y: 0, z: -1 },
        min: 6.0,
        max: 7.6,
      })),
      // Chambers West (x = 47.6)
      ...[1.0, 4.5].map((y) => ({
        label: `chambers-west-y${y}`,
        origin: { x: 55.0, y, z: -181.1 },
        dir: { x: -1, y: 0, z: 0 },
        min: 6.2,
        max: 7.8,
      })),
      // Warren West (x = 47.6)
      ...[1.0, 4.5].map((y) => ({
        label: `warren-west-y${y}`,
        origin: { x: 55.0, y, z: -133.9 },
        dir: { x: -1, y: 0, z: 0 },
        min: 6.2,
        max: 7.8,
      })),
      // Murray West (x = 47.6)
      ...[1.0, 4.5].map((y) => ({
        label: `murray-west-y${y}`,
        origin: { x: 55.0, y, z: -88.0 },
        dir: { x: -1, y: 0, z: 0 },
        min: 6.2,
        max: 7.8,
      })),
      // Church North of Park Pl (z = -50.4)
      ...[1.0, 4.5].map((y) => ({
        label: `church-north-y${y}`,
        origin: { x: -58.0, y, z: -43.0 },
        dir: { x: 0, y: 0, z: -1 },
        min: 6.2,
        max: 7.8,
      })),
      // Park Pl West of Church (x = -70.4)
      ...[1.0, 4.5].map((y) => ({
        label: `park-pl-west-y${y}`,
        origin: { x: -62.0, y, z: -43.7 },
        dir: { x: -1, y: 0, z: 0 },
        min: 7.2,
        max: 8.8,
      })),
      // Barclay West of Church (x = -70.4)
      ...[1.0, 4.5].map((y) => ({
        label: `barclay-west-y${y}`,
        origin: { x: -62.0, y, z: 0.0 },
        dir: { x: -1, y: 0, z: 0 },
        min: 7.2,
        max: 8.8,
      })),
      // Vesey West of Church (x = -70.4)
      ...[1.0, 4.5].map((y) => ({
        label: `vesey-west-y${y}`,
        origin: { x: -62.0, y, z: 52.0 },
        dir: { x: -1, y: 0, z: 0 },
        min: 7.2,
        max: 8.8,
      })),
      // Fulton West of Church (x = -70.4)
      ...[1.0, 4.5].map((y) => ({
        label: `fulton-west-y${y}`,
        origin: { x: -62.0, y, z: 97.0 },
        dir: { x: -1, y: 0, z: 0 },
        min: 7.2,
        max: 8.8,
      })),
      // Church South of Fulton (z = +104.0)
      ...[1.0, 4.5].map((y) => ({
        label: `church-south-y${y}`,
        origin: { x: -58.0, y, z: 97.0 },
        dir: { x: 0, y: 0, z: 1 },
        min: 5.8,
        max: 7.4,
      })),
      // Broadway South of Fulton (z = +103.8)
      ...[1.0, 4.5].map((y) => ({
        label: `broadway-south-y${y}`,
        origin: { x: 58.0, y, z: 97.0 },
        dir: { x: 0, y: 0, z: 1 },
        min: 5.6,
        max: 7.2,
      })),
      // Fulton East of Broadway (x = +72.0)
      ...[1.0, 4.5].map((y) => ({
        label: `fulton-east-y${y}`,
        origin: { x: 64.0, y, z: 97.0 },
        dir: { x: 1, y: 0, z: 0 },
        min: 6.8,
        max: 8.4,
      })),
      // Elk North of Chambers (z = -189.2)
      ...[1.0, 4.5].map((y) => ({
        label: `elk-north-y${y}`,
        origin: { x: 153.5, y, z: -182.0 },
        dir: { x: 0, y: 0, z: -1 },
        min: 6.0,
        max: 7.6,
      })),
      // Centre St North (zC = -88.5)
      ...[1.0, 4.5].map((y) => ({
        label: `centre-north-y${y}`,
        origin: centreWorld(0, y, -80.0),
        dir: { x: -cSin, y: 0, z: -cCos },
        min: 7.2,
        max: 9.0,
      })),
      // Municipal Arch / Chambers East (xC = +9.0)
      ...[1.0, 4.5].map((y) => ({
        label: `municipal-arch-east-y${y}`,
        origin: centreWorld(0, y, -80.0),
        dir: { x: cCos, y: 0, z: -cSin },
        min: 7.8,
        max: 9.4,
      })),
      // Brooklyn Bridge Ramp Mouth (lx = 0.4)
      ...[1.0, 4.5].map((y) => ({
        label: `brooklyn-bridge-ramp-y${y}`,
        origin: bbWorld(-6.0, y, 0),
        dir: { x: bbCos, y: 0, z: -bbSin },
        min: 5.0,
        max: 7.0,
      })),
    ];

    for (const check of perimeterChecks) {
      const hit = physics.castRay(check.origin, check.dir, 14.0);
      expect(hit, `expected barricade hit: ${check.label}`).not.toBeNull();
      expect(hit!.distance, `distance min for ${check.label}`).toBeGreaterThan(check.min);
      expect(hit!.distance, `distance max for ${check.label}`).toBeLessThan(check.max);
    }

    // Solid building colliders along expanded perimeter
    const buildingColliderChecks = [
      {
        label: '250-broadway',
        origin: { x: 55.0, y: 2.0, z: -65.85 },
        dir: { x: -1, y: 0, z: 0 },
        min: 6.5,
        max: 8.0,
      },
      {
        label: '270-broadway',
        origin: { x: 55.0, y: 2.0, z: -163.8 },
        dir: { x: -1, y: 0, z: 0 },
        min: 6.5,
        max: 8.0,
      },
      {
        label: '100-church',
        origin: { x: -62.0, y: 2.0, z: -23.6 },
        dir: { x: -1, y: 0, z: 0 },
        min: 7.5,
        max: 9.5,
      },
      {
        label: '90-church',
        origin: { x: -62.0, y: 2.0, z: 28.0 },
        dir: { x: -1, y: 0, z: 0 },
        min: 7.5,
        max: 9.5,
      },
      {
        label: '195-broadway',
        origin: { x: 55.0, y: 2.0, z: 121.0 },
        dir: { x: -1, y: 0, z: 0 },
        min: 6.0,
        max: 8.0,
      },
      {
        label: '222-broadway',
        origin: { x: 64.0, y: 2.0, z: 74.5 },
        dir: { x: 1, y: 0, z: 0 },
        min: 7.0,
        max: 9.0,
      },
      {
        label: '280-broadway',
        origin: { x: 91.0, y: 2.0, z: -182.0 },
        dir: { x: 0, y: 0, z: -1 },
        min: 6.5,
        max: 8.5,
      },
      {
        label: '51-chambers',
        origin: { x: 129.0, y: 2.0, z: -182.0 },
        dir: { x: 0, y: 0, z: -1 },
        min: 6.5,
        max: 8.5,
      },
      {
        label: '31-chambers',
        origin: { x: 186.0, y: 2.0, z: -182.0 },
        dir: { x: 0, y: 0, z: -1 },
        min: 6.5,
        max: 8.5,
      },
      {
        label: 'st-pauls-nave',
        origin: { x: 15.5, y: 2.0, z: 62.0 },
        dir: { x: 0, y: 0, z: 1 },
        min: 3.5,
        max: 5.5,
      },
    ];
    for (const check of buildingColliderChecks) {
      const hit = physics.castRay(check.origin, check.dir, 14.0);
      expect(hit, `expected building collider hit: ${check.label}`).not.toBeNull();
      expect(hit!.distance, `distance min for ${check.label}`).toBeGreaterThan(check.min);
      expect(hit!.distance, `distance max for ${check.label}`).toBeLessThan(check.max);
    }

    // Barclay Street looking north through Public Plaza Park: unobstructed sky sightlines to 33 Thomas & 56 Leonard
    built.root.updateMatrixWorld(true);
    const sightRaycaster = new THREE.Raycaster();
    sightRaycaster.camera = new THREE.PerspectiveCamera();
    const barclayOrigin = new THREE.Vector3(0.0, 2.5, 4.0);

    sightRaycaster.far = 420.0;
    sightRaycaster.set(
      barclayOrigin,
      new THREE.Vector3(-22.0, 155.0, -335.8).sub(barclayOrigin).normalize(),
    );
    const longLinesHit = sightRaycaster.intersectObject(built.root, true)[0];
    expect(longLinesHit).toBeDefined();
    expect(longLinesHit.distance).toBeGreaterThan(345.0);
    expect(longLinesHit.distance).toBeLessThan(380.0);

    sightRaycaster.far = 520.0;
    sightRaycaster.set(
      barclayOrigin,
      new THREE.Vector3(-81.0, 225.0, -420.0).sub(barclayOrigin).normalize(),
    );
    const jengaHit = sightRaycaster.intersectObject(built.root, true)[0];
    expect(jengaHit).toBeDefined();
    expect(jengaHit.distance).toBeGreaterThan(455.0);
    expect(jengaHit.distance).toBeLessThan(505.0);
  });

  it('builds and caches pointedArch geometry with valid vertex and UV buffers', () => {
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));

    const archBp: Blueprint = {
      name: 'TwinArches',
      parts: [
        pointedArch(4.6, 10.4, 0.8, 'woolworthBaseLimestone', { pos: [-3, 0, 0] }),
        pointedArch(4.6, 10.4, 0.8, 'woolworthBaseLimestone', { pos: [3, 0, 0] }),
      ],
    };

    const built = builder.build(archBp);
    expect(built.meshCount).toBe(2);
    expect(built.geometryCacheSize).toBe(1);

    const mesh = built.root.children[0] as THREE.Mesh;
    const posAttr = mesh.geometry.getAttribute('position');
    const uvAttr = mesh.geometry.getAttribute('uv');
    expect(posAttr.count).toBeGreaterThan(24);
    expect(uvAttr.count).toBe(posAttr.count);
  });

  it('models Woolworth Building as U-shaped wings framing an open west court and taller Broadway tower', async () => {
    const { createWoolworthBuildingBlueprint } =
      await import('@/world/buildings/WoolworthBuilding');
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const built = builder.build(createWoolworthBuildingBlueprint());
    built.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();
    const dirEast = new THREE.Vector3(1, 0, 0);

    // Mid-wing elevation (y = 50m, clear of the 4 court sky-ties at y = 28/44/60/74m):
    // south & north wings project west to x ≈ 14m, while the center court stays open to the tower at x ≈ 33.4m.
    raycaster.set(new THREE.Vector3(5, 50, -14.0), dirEast);
    const southWingHit = raycaster.intersectObject(built.root, true)[0];
    expect(southWingHit).toBeDefined();
    expect(southWingHit.distance).toBeGreaterThan(8.0);
    expect(southWingHit.distance).toBeLessThan(10.0);

    raycaster.set(new THREE.Vector3(5, 50, -33.2), dirEast);
    const northWingHit = raycaster.intersectObject(built.root, true)[0];
    expect(northWingHit).toBeDefined();
    expect(northWingHit.distance).toBeGreaterThan(8.0);
    expect(northWingHit.distance).toBeLessThan(10.0);

    raycaster.set(new THREE.Vector3(5, 50, -23.6), dirEast);
    const courtCenterHit = raycaster.intersectObject(built.root, true)[0];
    expect(courtCenterHit).toBeDefined();
    expect(courtCenterHit.distance).toBeGreaterThan(27.0);
    expect(courtCenterHit.distance).toBeLessThan(30.0);

    // Above wing roofs (y = 100m): both wings stop below (~86.4m), while central square tower rises past.
    raycaster.set(new THREE.Vector3(5, 100, -14.0), dirEast);
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    raycaster.set(new THREE.Vector3(5, 100, -33.2), dirEast);
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    raycaster.set(new THREE.Vector3(5, 100, -23.6), dirEast);
    const upperTowerHit = raycaster.intersectObject(built.root, true)[0];
    expect(upperTowerHit).toBeDefined();
    expect(upperTowerHit.distance).toBeGreaterThan(27.0);
    expect(upperTowerHit.distance).toBeLessThan(30.0);
  });

  it('models Brooklyn Bridge with twin Gothic granite towers at lx=415 and lx=755 featuring open pointed arches, Park Row entrance ramp, and cloverleaf loop', async () => {
    const { createBrooklynBridgeBlueprint } = await import('@/world/buildings/BrooklynBridge');
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const bp = createBrooklynBridgeBlueprint();
    const built = builder.build(bp);
    built.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();

    // Rays along +Z at y = 85m hit upper masonry of both Manhattan (lx=415) and Brooklyn (lx=755) towers
    const dirSouth = new THREE.Vector3(0, 0, 1);
    for (const tx of [415, 755]) {
      raycaster.set(new THREE.Vector3(tx, 85, -30), dirSouth);
      const hit = raycaster.intersectObject(built.root, true)[0];
      expect(hit).toBeDefined();
      expect(hit.distance).toBeGreaterThan(14.0);
      expect(hit.distance).toBeLessThan(16.5);
    }

    // Rays along +X at arch center altitude (y = 52m, z = ±6.4m) pass clear through both towers' pointed arches
    const dirEast = new THREE.Vector3(1, 0, 0);
    raycaster.far = 400.0;
    for (const az of [-6.4, 6.4]) {
      raycaster.set(new THREE.Vector3(395, 52, az), dirEast);
      expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);
    }

    // Entrance ramp gantry at lx = 4.5, cloverleaf loop lawn at [66, 0.125, -34], and Park Row junction alignment
    const parts: MeshPartSpec[] = [];
    collectPartMaterials(bp, parts);
    const signLabels = parts
      .map((p) => (typeof p.material === 'string' ? null : p.material.sign.label))
      .filter((label): label is string => label !== null);
    expect(signLabels).toContain('BROOKLYN BRIDGE');
    expect(parts.some((p) => p.material === 'brooklynBridgeWoodDeck')).toBe(true);

    raycaster.far = 10.0;
    raycaster.set(new THREE.Vector3(66.0, 2.0, -34.0), new THREE.Vector3(0, -1, 0));
    const loopLawnHit = raycaster.intersectObject(built.root, true)[0];
    expect(loopLawnHit).toBeDefined();
    expect(2.0 - loopLawnHit.distance).toBeCloseTo(0.25, 1);

    // Park Row Seg 2 ends at Centre St & Brooklyn Bridge anchor [206.0, 0, -104.0] south of Municipal Bldg
    const seg1Cos = Math.cos(0.72);
    const seg1Sin = Math.sin(0.72);
    const seg2StartX = 63.9 + 142.0 * seg1Cos + -9.0 * seg1Sin;
    const seg2StartZ = 58.8 - 142.0 * seg1Sin + -9.0 * seg1Cos;
    const seg2EndX = seg2StartX + 74.8 * Math.cos(0.72 + 0.267);
    const seg2EndZ = seg2StartZ - 74.8 * Math.sin(0.72 + 0.267);
    expect(Math.hypot(seg2EndX - 206.0, seg2EndZ - -104.0)).toBeLessThan(1.5);
  });

  it('models CivicCenterBackdrop with realigned Tweed Courthouse, DOB, H-shaped 51 Chambers, 31 Chambers Surrogate Court, east Municipal arch & cupola, and Federal Buildings', async () => {
    const { createCivicCenterBackdropBlueprint } =
      await import('@/world/buildings/CivicCenterBackdrop');
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const built = builder.build(createCivicCenterBackdropBlueprint());
    built.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();
    const dirNorth = new THREE.Vector3(0, 0, -1);
    const dirEast = new THREE.Vector3(1, 0, 0);

    // 1. Tweed Courthouse at [134, 0, -158] (42m x 20m)
    raycaster.far = 40.0;
    raycaster.set(new THREE.Vector3(134.0, 8.0, -125.0), dirNorth);
    const tweedHit = raycaster.intersectObject(built.root, true)[0];
    expect(tweedHit).toBeDefined();
    expect(tweedHit.distance).toBeGreaterThan(20.0);
    expect(tweedHit.distance).toBeLessThan(25.0);

    // 2. 280 Broadway (Dept. of Buildings) at [91, 0, -203.7] (36m x 28m)
    raycaster.far = 40.0;
    raycaster.set(new THREE.Vector3(91.0, 20.0, -170.0), dirNorth);
    const dobSouthHit = raycaster.intersectObject(built.root, true)[0];
    expect(dobSouthHit).toBeDefined();
    expect(dobSouthHit.distance).toBeGreaterThan(18.5);
    expect(dobSouthHit.distance).toBeLessThan(21.0);

    raycaster.set(new THREE.Vector3(50.0, 20.0, -203.7), dirEast);
    const dobWestHit = raycaster.intersectObject(built.root, true)[0];
    expect(dobWestHit).toBeDefined();
    expect(dobWestHit.distance).toBeGreaterThan(21.5);
    expect(dobWestHit.distance).toBeLessThan(24.0);

    // 3. 51 Chambers St (Emigrant Savings Bank) H-shaped tower at [129, 0, -203.7] (wings at xL = ±12)
    raycaster.set(new THREE.Vector3(117.0, 45.0, -175.0), dirNorth);
    const bankWestWingHit = raycaster.intersectObject(built.root, true)[0];
    expect(bankWestWingHit).toBeDefined();
    expect(bankWestWingHit.distance).toBeGreaterThan(14.0);
    expect(bankWestWingHit.distance).toBeLessThan(16.5);

    raycaster.set(new THREE.Vector3(141.0, 45.0, -175.0), dirNorth);
    const bankEastWingHit = raycaster.intersectObject(built.root, true)[0];
    expect(bankEastWingHit).toBeDefined();
    expect(bankEastWingHit.distance).toBeGreaterThan(14.0);
    expect(bankEastWingHit.distance).toBeLessThan(16.5);

    raycaster.set(new THREE.Vector3(129.0, 45.0, -175.0), dirNorth);
    const bankRecessedCourtHit = raycaster.intersectObject(built.root, true)[0];
    expect(bankRecessedCourtHit).toBeDefined();
    expect(bankRecessedCourtHit.distance).toBeGreaterThan(22.0);
    expect(bankRecessedCourtHit.distance).toBeLessThan(25.0);

    // 4. 31 Chambers St (Surrogate's Courthouse) at [186, 0, -203.7]
    raycaster.set(new THREE.Vector3(186.0, 20.0, -170.0), dirNorth);
    const surrogatesHit = raycaster.intersectObject(built.root, true)[0];
    expect(surrogatesHit).toBeDefined();
    expect(surrogatesHit.distance).toBeGreaterThan(18.0);
    expect(surrogatesHit.distance).toBeLessThan(21.5);

    // 5. Manhattan Municipal Building east of Centre St at [246, 0, -181.1], rot Y = -0.183:
    // open Chambers St triumphal arch & towering >145m lantern cupola, south wing ends ≈ -140.8
    const up = new THREE.Vector3(0, 1, 0);
    const munCenter = new THREE.Vector3(246.0, 0, -181.1);
    const munYaw = -0.183;
    const munLocalToWorld = (lx: number, ly: number, lz: number) =>
      new THREE.Vector3(lx, ly, lz).applyAxisAngle(up, munYaw).add(munCenter);
    const munDirX = new THREE.Vector3(1, 0, 0).applyAxisAngle(up, munYaw);

    raycaster.far = 44.0;
    raycaster.set(munLocalToWorld(-22.0, 10.0, 0), munDirX);
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    for (const pierZ of [-24.5, 24.5]) {
      raycaster.set(munLocalToWorld(-22.0, 10.0, pierZ), munDirX);
      const pierHit = raycaster.intersectObject(built.root, true)[0];
      expect(pierHit).toBeDefined();
      expect(pierHit.distance).toBeGreaterThan(4.5);
      expect(pierHit.distance).toBeLessThan(8.5);
    }

    const cupolaTarget = munLocalToWorld(3.6, 147.0, 0);
    raycaster.far = 35.0;
    raycaster.set(new THREE.Vector3(cupolaTarget.x, 147.0, cupolaTarget.z + 20.0), dirNorth);
    const cupolaHit = raycaster.intersectObject(built.root, true)[0];
    expect(cupolaHit).toBeDefined();
    expect(cupolaHit.distance).toBeGreaterThan(15.0);
    expect(cupolaHit.distance).toBeLessThan(18.5);

    const civicParts: MeshPartSpec[] = [];
    collectPartMaterials(createCivicCenterBackdropBlueprint(), civicParts);
    expect(civicParts.some((p) => p.material === 'municipalArchCoffer')).toBe(true);
    expect(civicParts.some((p) => p.material === 'municipalArchRelief')).toBe(true);
    expect(
      civicParts.filter((p) => p.kind === 'plane' && p.material === 'municipalSubwaySign').length,
    ).toBeGreaterThanOrEqual(4);

    // 6. 290 Broadway (Ted Weiss Federal Building) at [95, 0, -247.9] (42m x 33m)
    raycaster.far = 40.0;
    raycaster.set(new THREE.Vector3(95.0, 100.0, -215.0), dirNorth);
    const weissShaftHit = raycaster.intersectObject(built.root, true)[0];
    expect(weissShaftHit).toBeDefined();
    expect(weissShaftHit.distance).toBeGreaterThan(15.5);
    expect(weissShaftHit.distance).toBeLessThan(18.0);

    raycaster.set(new THREE.Vector3(95.0, 122.0, -215.0), dirNorth);
    const weissCrownHit = raycaster.intersectObject(built.root, true)[0];
    expect(weissCrownHit).toBeDefined();
    expect(weissCrownHit.distance).toBeGreaterThan(20.0);
    expect(weissCrownHit.distance).toBeLessThan(25.0);

    // 7. 26 Federal Plaza (Jacob K. Javits Federal Building) at [126, 0, -314]
    raycaster.far = 45.0;
    raycaster.set(new THREE.Vector3(136.0, 140.0, -275.0), dirNorth);
    const javitsHit = raycaster.intersectObject(built.root, true)[0];
    expect(javitsHit).toBeDefined();
    expect(javitsHit.distance).toBeGreaterThan(22.0);
    expect(javitsHit.distance).toBeLessThan(26.5);
  });

  it('models NorthBroadwayBackdrop with open Park Place, Murray, Warren & Chambers cross streets and Broadway streetwall towers', async () => {
    const { createNorthBroadwayBackdropBlueprint } =
      await import('@/world/buildings/NorthBroadwayBackdrop');
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const built = builder.build(createNorthBroadwayBackdropBlueprint());
    built.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();
    const dirWest = new THREE.Vector3(-1, 0, 0);

    // Open cross-street canyons extending west from Broadway at pedestrian & canopy altitude (y = 10m)
    raycaster.far = 66.0;
    for (const cz of [-43.7, -88.0, -133.9, -181.1]) {
      raycaster.set(new THREE.Vector3(46.0, 10.0, cz), dirWest);
      expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);
    }

    // Broadway West streetwall towers (250 Bway, 256 Home Life, 270 Bway, 277 Bway)
    raycaster.far = 30.0;
    for (const bz of [-65.85, -111.0, -163.8, -197.6]) {
      raycaster.set(new THREE.Vector3(55.0, 50.0, bz), dirWest);
      const towerHit = raycaster.intersectObject(built.root, true)[0];
      expect(towerHit).toBeDefined();
      expect(towerHit.distance).toBeGreaterThan(6.5);
      expect(towerHit.distance).toBeLessThan(9.0);
    }
  });

  it('models TribecaNorthBackdrop with open Church & Warren cross streets, low-rise Park Place north row, 101 Warren, 33 Thomas, and cantilevered 56 Leonard', async () => {
    const { createTribecaNorthBackdropBlueprint } =
      await import('@/world/buildings/TribecaNorthBackdrop');
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const built = builder.build(createTribecaNorthBackdropBlueprint());
    built.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();
    const dirWest = new THREE.Vector3(-1, 0, 0);
    const dirNorth = new THREE.Vector3(0, 0, -1);

    // 1. Open cross streets (Park Place, Murray, Warren, Chambers) & open Church St corridor (x = -58 up to z = -430)
    raycaster.far = 140.0;
    for (const cz of [-43.7, -88.0, -133.9, -181.1]) {
      raycaster.set(new THREE.Vector3(-20.0, 10.0, cz), dirWest);
      expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);
    }
    raycaster.far = 410.0;
    raycaster.set(new THREE.Vector3(-58.0, 10.0, -20.0), dirNorth);
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    // 2. Park Place North Row is strictly low-rise (<= 22m) west of 250 Broadway (south face -50.45)
    raycaster.far = 25.0;
    const parkPlaceSamples = [5.2, -9.2, -18.4, -27.5, -39.3, -77.75, -93.75, -115.0];
    for (const px of parkPlaceSamples) {
      raycaster.set(new THREE.Vector3(px, 13.0, -30.0), dirNorth);
      const hit = raycaster.intersectObject(built.root, true)[0];
      expect(hit).toBeDefined();
      expect(hit.distance).toBeGreaterThan(19.5);
      expect(hit.distance).toBeLessThan(22.5);
    }
    raycaster.far = 38.0;
    for (const px of parkPlaceSamples) {
      raycaster.set(new THREE.Vector3(px, 26.0, -30.0), dirNorth);
      expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);
    }

    // 3. 101 Warren Street (50m wide Jura limestone grid tower at [-126, 0, -111])
    raycaster.far = 30.0;
    for (const wx of [-140.0, -126.0, -112.0]) {
      raycaster.set(new THREE.Vector3(wx, 100.0, -85.0), dirNorth);
      const warrenHit = raycaster.intersectObject(built.root, true)[0];
      expect(warrenHit).toBeDefined();
      expect(warrenHit.distance).toBeGreaterThan(15.0);
      expect(warrenHit.distance).toBeLessThan(18.5);
    }

    // 4. 33 Thomas Street (AT&T Long Lines windowless monolith & shafts at [-22, 0, -335.8])
    raycaster.far = 35.0;
    for (const ax of [-39.4, -22.0, -4.6]) {
      raycaster.set(new THREE.Vector3(ax, 150.0, -305.0), dirNorth);
      const attHit = raycaster.intersectObject(built.root, true)[0];
      expect(attHit).toBeDefined();
      expect(attHit.distance).toBeGreaterThan(15.5);
      expect(attHit.distance).toBeLessThan(20.5);
    }

    // 5. 56 Leonard Street (Jenga Building cantilevered upper tiers & >260m penthouse at [-81, 0, -420])
    raycaster.far = 55.0;
    raycaster.set(new THREE.Vector3(-81.0, 185.0, -385.0), dirNorth);
    const tierAHit = raycaster.intersectObject(built.root, true)[0];
    raycaster.set(new THREE.Vector3(-81.0, 193.0, -385.0), dirNorth);
    const tierBHit = raycaster.intersectObject(built.root, true)[0];
    expect(tierAHit).toBeDefined();
    expect(tierBHit).toBeDefined();
    expect(Math.abs(tierBHit.distance - tierAHit.distance)).toBeGreaterThan(2.0);

    raycaster.set(new THREE.Vector3(-82.4, 262.0, -385.0), dirNorth);
    const jengaTopHit = raycaster.intersectObject(built.root, true)[0];
    expect(jengaTopHit).toBeDefined();
    expect(jengaTopHit.distance).toBeGreaterThan(20.0);
    expect(jengaTopHit.distance).toBeLessThan(35.0);
  });

  it('models WestSkylineBackdrop with 100 Church St north of Barclay, 90 Church St H-tower U.S. Post Office south of Barclay, and open Barclay West', async () => {
    const { createWestSkylineBackdropBlueprint } =
      await import('@/world/buildings/WestSkylineBackdrop');
    const westBp = createWestSkylineBackdropBlueprint();
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const built = builder.build(westBp);
    built.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();
    const dirWest = new THREE.Vector3(-1, 0, 0);

    // 1. Open Barclay Street West corridor at z = 0, y = 10m
    raycaster.far = 90.0;
    raycaster.set(new THREE.Vector3(-58.0, 10.0, 0.0), dirWest);
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    // 2. 100 Church Street (north of Barclay St, z = -23.6): main curtain wall & 14th-floor setback
    raycaster.far = 40.0;
    raycaster.set(new THREE.Vector3(-58.0, 25.0, -23.6), dirWest);
    const church100BaseHit = raycaster.intersectObject(built.root, true)[0];
    expect(church100BaseHit).toBeDefined();
    expect(church100BaseHit.distance).toBeGreaterThan(11.5);
    expect(church100BaseHit.distance).toBeLessThan(14.0);

    raycaster.set(new THREE.Vector3(-58.0, 58.0, -23.6), dirWest);
    const church100SetbackHit = raycaster.intersectObject(built.root, true)[0];
    expect(church100SetbackHit).toBeDefined();
    expect(church100SetbackHit.distance - church100BaseHit.distance).toBeGreaterThan(2.5);

    // 3. 90 Church Street (U.S. Post Office, south of Barclay St): 6-story classical base & H-shaped upper tower
    raycaster.far = 30.0;
    for (const pz of [16.0, 28.0, 40.0]) {
      raycaster.set(new THREE.Vector3(-58.0, 18.0, pz), dirWest);
      const poBaseHit = raycaster.intersectObject(built.root, true)[0];
      expect(poBaseHit).toBeDefined();
      expect(poBaseHit.distance).toBeGreaterThan(11.5);
      expect(poBaseHit.distance).toBeLessThan(14.0);
    }

    raycaster.far = 40.0;
    raycaster.set(new THREE.Vector3(-58.0, 45.0, 17.8), dirWest);
    const northWingHit = raycaster.intersectObject(built.root, true)[0];
    raycaster.set(new THREE.Vector3(-58.0, 45.0, 38.2), dirWest);
    const southWingHit = raycaster.intersectObject(built.root, true)[0];
    raycaster.set(new THREE.Vector3(-58.0, 45.0, 28.0), dirWest);
    const centerCourtHit = raycaster.intersectObject(built.root, true)[0];
    expect(northWingHit).toBeDefined();
    expect(southWingHit).toBeDefined();
    expect(centerCourtHit).toBeDefined();
    expect(centerCourtHit.distance - northWingHit.distance).toBeGreaterThan(3.5);
    expect(centerCourtHit.distance - southWingHit.distance).toBeGreaterThan(3.5);

    // 4. Verify address signage labels for both Church St landmarks
    const parts: MeshPartSpec[] = [];
    collectPartMaterials(westBp, parts);
    const signLabels = parts
      .map((p) => (typeof p.material === 'string' ? null : p.material.sign.label))
      .filter((label): label is string => label !== null);
    expect(signLabels).toContain('UNITED STATES POST OFFICE');
    expect(signLabels).toContain('100 CHURCH STREET');
  });

  it('loads all interior zones via LevelRegistry and validates materials, bidirectional portals, and Rapier walkability', async () => {
    const rapier = await initRapier();
    tracker = new ResourceTracker();

    const allLevelIds = [
      LEVEL_ID.barclayExterior,
      LEVEL_ID.barclayLobby,
      LEVEL_ID.woolworthLobby,
      LEVEL_ID.fourSeasonsLobby,
      LEVEL_ID.stPetersInterior,
      LEVEL_ID.woolworthGarage,
    ];
    const modules = new Map<string, Awaited<ReturnType<typeof loadLevelModule>>>();
    for (const id of allLevelIds) {
      const mod = await loadLevelModule(id);
      expect(mod.level.id).toBe(id);
      modules.set(id, mod);
    }

    // Bidirectional portal integrity across every registered level
    for (const [id, mod] of modules) {
      const { level } = mod;
      const placementIds = level.placements.map((p) => p.id);
      expect(new Set(placementIds).size).toBe(placementIds.length);
      const landmarkIds = level.landmarks.map((l) => l.id);
      expect(new Set(landmarkIds).size).toBe(landmarkIds.length);
      const interactableIds = level.interactables.map((i) => i.id);
      expect(new Set(interactableIds).size).toBe(interactableIds.length);

      for (const portal of level.interactables) {
        if (!portal.targetLevel) continue;
        const targetMod = modules.get(portal.targetLevel);
        expect(targetMod).toBeDefined();
        if (portal.targetSpawn) {
          expect(targetMod!.level.spawnPoints?.[portal.targetSpawn]).toBeDefined();
        }
        // Every target level must contain a return portal or seamless interiorZone pointing back to the origin level
        const hasReturn =
          targetMod!.level.interactables.some((ret) => ret.targetLevel === id) ||
          (targetMod!.level.interiorZones?.some((z) => z.levelId === id) ?? false);
        expect(hasReturn).toBe(true);
      }
    }

    // Validate each interior/underground zone's blueprints, MaterialId coverage, sign labels, and Rapier collision layout
    const interiorIds = [
      LEVEL_ID.barclayLobby,
      LEVEL_ID.woolworthLobby,
      LEVEL_ID.fourSeasonsLobby,
      LEVEL_ID.stPetersInterior,
      LEVEL_ID.woolworthGarage,
    ];
    for (const id of interiorIds) {
      const mod = modules.get(id)!;
      const { level } = mod;
      const expectedZoneKind = id === LEVEL_ID.woolworthGarage ? 'underground' : 'interior';
      expect(level.zoneKind).toBe(expectedZoneKind);
      expect(level.sky.usePixelSkyDome).toBe(false);
      expect(level.landmarks.length).toBeGreaterThanOrEqual(2);
      expect(level.interactables.length).toBeGreaterThanOrEqual(1);

      const levelTracker = new ResourceTracker();
      const levelPhysics = new PhysicsWorld(rapier);
      try {
        const realMaterials = new MaterialLibrary(levelTracker, mod.materialPacks);
        const registry = new PrefabRegistry(mod.blueprintFactories);
        const builder = new BlueprintBuilder(levelTracker, createStubMaterialLibrary(levelTracker));

        for (const bpId of registry.ids()) {
          const bp = registry.get(bpId);
          expect(bp.name.length).toBeGreaterThan(0);
          const allParts: MeshPartSpec[] = [];
          collectPartMaterials(bp, allParts);
          for (const part of allParts) {
            if (typeof part.material === 'string') {
              expect(realMaterials.has(part.material)).toBe(true);
            } else {
              expect(part.material.sign.label.length).toBeGreaterThan(0);
            }
          }
        }

        const rootBp: Blueprint = {
          name: `${level.id}_TestRoot`,
          children: level.placements.map((p) =>
            child(registry.get(p.blueprintId), p.pos, p.rot, p.scale),
          ),
        };
        const built = builder.build(rootBp, levelPhysics);
        builder.buildStaticColliders(level.boundaryColliders, levelPhysics);
        levelPhysics.step(0);

        expect(built.meshCount).toBeGreaterThan(0);
        expect(built.colliderCount).toBeGreaterThan(0);

        // Solid floor directly under spawn
        const [sx, sy, sz] = level.playerSpawn.position;
        const expectedFloorY = id === LEVEL_ID.woolworthGarage ? -4.2 : 0;
        const floorHit = levelPhysics.castRay(
          { x: sx, y: sy + 1.0, z: sz },
          { x: 0, y: -1, z: 0 },
          5.0,
        );
        expect(floorHit).not.toBeNull();
        expect(sy + 1.0 - floorHit!.distance).toBeCloseTo(expectedFloorY, 1);

        if (id === LEVEL_ID.woolworthGarage) {
          // Deck floor elevations: P1 = -4.20, P2 = -8.40, P3 = -12.60
          for (const [probeY, expectedY] of [
            [-2.2, -4.2],
            [-6.4, -8.4],
            [-10.6, -12.6],
          ] as const) {
            const deckHit = levelPhysics.castRay(
              { x: 0, y: probeY, z: 0 },
              { x: 0, y: -1, z: 0 },
              4.0,
            );
            expect(deckHit).not.toBeNull();
            expect(probeY - deckHit!.distance).toBeCloseTo(expectedY, 1);

            // Open central drive aisle along X on each deck
            const aisleHit = levelPhysics.castRay(
              { x: -10.0, y: expectedY + 1.2, z: 0 },
              { x: 1, y: 0, z: 0 },
              20.0,
            );
            expect(aisleHit).toBeNull();
          }

          // Entry Ramp (Street +0.10 at z=+13.4 -> P1 -4.20 at z=+0.4, x=-16.2)
          for (const [rz, expectedY] of [
            [12.6, -0.16],
            [6.9, -2.05],
            [1.2, -3.94],
          ] as const) {
            const hit = levelPhysics.castRay(
              { x: -16.2, y: expectedY + 1.5, z: rz },
              { x: 0, y: -1, z: 0 },
              4.0,
            );
            expect(hit).not.toBeNull();
            expect(expectedY + 1.5 - hit!.distance).toBeCloseTo(expectedY, 1);
          }

          // Ramp 1 (P1 -4.20 at x=-7.5 -> P2 -8.40 at x=+5.5, z=-10.5)
          for (const [rx, expectedY] of [
            [-6.7, -4.46],
            [-1.0, -6.3],
            [4.7, -8.14],
          ] as const) {
            const hit = levelPhysics.castRay(
              { x: rx, y: expectedY + 1.5, z: -10.5 },
              { x: 0, y: -1, z: 0 },
              4.0,
            );
            expect(hit).not.toBeNull();
            expect(expectedY + 1.5 - hit!.distance).toBeCloseTo(expectedY, 1);
          }

          // Ramp 2 (P2 -8.40 at x=+5.5 -> P3 -12.60 at x=-7.5, z=+10.5)
          for (const [rx, expectedY] of [
            [4.7, -8.66],
            [-1.0, -10.5],
            [-6.7, -12.34],
          ] as const) {
            const hit = levelPhysics.castRay(
              { x: rx, y: expectedY + 1.5, z: 10.5 },
              { x: 0, y: -1, z: 0 },
              4.0,
            );
            expect(hit).not.toBeNull();
            expect(expectedY + 1.5 - hit!.distance).toBeCloseTo(expectedY, 1);
          }
        } else {
          // Unobstructed initial forward sightline/aisle (-Z from spawn)
          const aisleClearance =
            id === LEVEL_ID.barclayLobby ? 7.0 : id === LEVEL_ID.fourSeasonsLobby ? 12.0 : 13.5;
          const aisleRay = levelPhysics.castRay(
            { x: sx, y: 1.0, z: sz },
            { x: 0, y: 0, z: -1 },
            aisleClearance,
          );
          expect(aisleRay).toBeNull();
        }

        if (id === LEVEL_ID.woolworthLobby) {
          // 16-step grand stair ascends z = -3.8..-11.0 to mezzanine at y = 3.6m
          const midStepHit = levelPhysics.castRay(
            { x: 0, y: 4.5, z: -7.4 },
            { x: 0, y: -1, z: 0 },
            6.0,
          );
          expect(midStepHit).not.toBeNull();
          const midStepY = 4.5 - midStepHit!.distance;
          expect(midStepY).toBeGreaterThan(1.4);
          expect(midStepY).toBeLessThan(2.2);

          const mezzHit = levelPhysics.castRay(
            { x: 0, y: 5.5, z: -13.5 },
            { x: 0, y: -1, z: 0 },
            4.0,
          );
          expect(mezzHit).not.toBeNull();
          expect(5.5 - mezzHit!.distance).toBeCloseTo(3.6, 1);
        }

        if (id === LEVEL_ID.fourSeasonsLobby) {
          // 14-step suspended stair ascends z = -5.0..-10.6 to mezzanine at y = 3.2m
          const midStepHit = levelPhysics.castRay(
            { x: 0, y: 4.5, z: -7.8 },
            { x: 0, y: -1, z: 0 },
            6.0,
          );
          expect(midStepHit).not.toBeNull();
          const midStepY = 4.5 - midStepHit!.distance;
          expect(midStepY).toBeGreaterThan(1.2);
          expect(midStepY).toBeLessThan(2.0);

          const mezzHit = levelPhysics.castRay(
            { x: 0, y: 5.5, z: -11.6 },
            { x: 0, y: -1, z: 0 },
            4.0,
          );
          expect(mezzHit).not.toBeNull();
          expect(5.5 - mezzHit!.distance).toBeCloseTo(3.2, 1);

          // Walkable west archway connecting Four Seasons lobby into CUT by Wolfgang Puck (z = 0)
          const cutArchRay = levelPhysics.castRay(
            { x: 0, y: 1.0, z: 0 },
            { x: -1, y: 0, z: 0 },
            18.0,
          );
          expect(cutArchRay).toBeNull();

          for (const fz of [2.0, -6.0]) {
            const cutFloorHit = levelPhysics.castRay(
              { x: -20.0, y: 2.0, z: fz },
              { x: 0, y: -1, z: 0 },
              4.0,
            );
            expect(cutFloorHit).not.toBeNull();
            expect(2.0 - cutFloorHit!.distance).toBeCloseTo(0, 1);
          }

          // CUT barstool & dining chair colliders
          const barstoolHit = levelPhysics.castRay(
            { x: -19.2, y: 2.0, z: 6.45 },
            { x: 0, y: -1, z: 0 },
            4.0,
          );
          expect(barstoolHit).not.toBeNull();
          expect(2.0 - barstoolHit!.distance).toBeGreaterThan(0.95);

          const diningChairHit = levelPhysics.castRay(
            { x: -14.4, y: 2.0, z: -3.8 },
            { x: 0, y: -1, z: 0 },
            4.0,
          );
          expect(diningChairHit).not.toBeNull();
          expect(2.0 - diningChairHit!.distance).toBeGreaterThan(0.5);
        }

        if (id === LEVEL_ID.barclayLobby) {
          // Left seating wing terracotta amphora urn collider
          const urnHit = levelPhysics.castRay(
            { x: -11.9, y: 2.0, z: -1.6 },
            { x: 0, y: -1, z: 0 },
            4.0,
          );
          expect(urnHit).not.toBeNull();
          expect(2.0 - urnHit!.distance).toBeGreaterThan(0.8);

          // Clear cross-lobby passage into both left (-X) and right (+X) seating wings at z = 2.8
          for (const dirX of [-1, 1] as const) {
            expect(
              levelPhysics.castRay({ x: 0, y: 1.0, z: 2.8 }, { x: dirX, y: 0, z: 0 }, 11.0),
            ).toBeNull();
            const wingWallHit = levelPhysics.castRay(
              { x: 0, y: 1.0, z: 2.8 },
              { x: dirX, y: 0, z: 0 },
              15.0,
            );
            expect(wingWallHit).not.toBeNull();
            expect(wingWallHit!.distance).toBeGreaterThan(12.4);
            expect(wingWallHit!.distance).toBeLessThan(13.2);
          }

          // Solid Aquamarina marble floor throughout both left & right seating wings (open floor beside tables)
          for (const [wx, wz] of [
            [-9.0, 10.2],
            [-9.0, 2.8],
            [9.0, 10.2],
            [9.0, 2.8],
          ] as const) {
            const wingFloorHit = levelPhysics.castRay(
              { x: wx, y: 2.0, z: wz },
              { x: 0, y: -1, z: 0 },
              4.0,
            );
            expect(wingFloorHit).not.toBeNull();
            expect(2.0 - wingFloorHit!.distance).toBeCloseTo(0, 1);
          }

          // No solid limestone interior wall may block the double-height colonnade window bays (z=11.72, y=3.0)
          const lobbyBp = registry.get('barclay-lobby-interior');
          const windowBays: readonly [number, number][] = [
            [-12.3, -8.7],
            [-7.6, -5.2],
            [5.2, 7.6],
            [8.7, 12.3],
          ];
          for (const part of lobbyBp.parts ?? []) {
            if (part.kind !== 'box' || part.material !== 'barclayChiseledLimestone') continue;
            const [px, py, pz] = part.pos ?? [0, 0, 0];
            const [sx, sy, sz] = part.size;
            const overlapsFrontZ = pz - sz * 0.5 < 11.9 && pz + sz * 0.5 > 11.5;
            const overlapsMidY = py - sy * 0.5 < 3.0 && py + sy * 0.5 > 3.0;
            if (!overlapsFrontZ || !overlapsMidY) continue;
            for (const [bxMin, bxMax] of windowBays) {
              const overlapsBayX = px - sx * 0.5 < bxMax && px + sx * 0.5 > bxMin;
              expect(
                overlapsBayX,
                `unexpected limestone wall blocking colonnade window bay [${bxMin}, ${bxMax}] at x=${px}`,
              ).toBe(false);
            }
          }

          // Exterior 10 Barclay storefront must provide double-height glass panes on both wings (x = ±8.25)
          const { createBarclayTowerBlueprint } = await import('@/world/buildings/BarclayTower');
          const towerBp = createBarclayTowerBlueprint();
          for (const expectedX of [-8.25, 8.25]) {
            const tallGlass = (towerBp.parts ?? []).find(
              (p) =>
                p.kind === 'box' &&
                p.material === 'barclayGlass' &&
                Math.abs((p.pos?.[0] ?? 0) - expectedX) < 0.1 &&
                p.size[1] > 5.0,
            );
            expect(
              tallGlass,
              `expected double-height colonnade window at x=${expectedX}`,
            ).toBeDefined();
          }

          // 6 bronze filigree elevator doors total:
          // - 3 low-rise (floors 1–30) on the NORTH wall of the main elevator hall (local z = -5.82)
          // - 3 high-rise (floors 31–58) on the WEST wall of the perpendicular offshoot (local x = -10.25)
          const elevatorDoors = (lobbyBp.parts ?? []).filter(
            (p) => p.material === 'barclayFiligreeElevator',
          );
          expect(elevatorDoors.length).toBe(6);
          const lowRiseDoors = elevatorDoors.filter(
            (p) => Math.abs((p.pos?.[2] ?? 0) - -5.82) < 0.05,
          );
          const highRiseDoors = elevatorDoors.filter(
            (p) => Math.abs((p.pos?.[0] ?? 0) - -10.25) < 0.05,
          );
          expect(lowRiseDoors.length).toBe(3);
          expect(highRiseDoors.length).toBe(3);
          for (const door of lowRiseDoors) {
            expect(door.pos?.[0]).toBeLessThan(-9.0);
          }
          for (const door of highRiseDoors) {
            expect(door.pos?.[2]).toBeLessThan(-11.5);
            expect(door.pos?.[2]).toBeGreaterThan(-18.5);
          }

          // Archival mural depicting 10 Barclay Tower in old Manhattan sits on the east wall of the offshoot
          const mural = (lobbyBp.parts ?? []).find(
            (p) => p.kind === 'plane' && p.material === 'barclayOldManhattanMural',
          );
          expect(mural).toBeDefined();
          expect(mural!.pos?.[0]).toBeLessThan(-14.0);
          expect(mural!.pos?.[2]).toBeCloseTo(-15.05, 1);

          // Bench opposite the middle high-rise elevator on the east side
          const benchHit = levelPhysics.castRay(
            { x: -13.95, y: 2.0, z: -15.05 },
            { x: 0, y: -1, z: 0 },
            3.0,
          );
          expect(benchHit).not.toBeNull();
          expect(2.0 - benchHit!.distance).toBeGreaterThan(0.45);

          // Clear corridor sightline west into the hidden elevator hall, hitting the far-east end wall
          const hallClearRay = levelPhysics.castRay(
            { x: 0, y: 1.0, z: -8.1 },
            { x: -1, y: 0, z: 0 },
            16.0,
          );
          expect(hallClearRay).toBeNull();

          // Door 1 opens east from the elevator lobby onto the slight incline ramp into the service wing
          expect(
            levelPhysics.castRay({ x: -16.5, y: 1.5, z: -8.1 }, { x: -1, y: 0, z: 0 }, 8.0),
          ).toBeNull();
          const rampHits = [-18.8, -21.25, -23.8].map((rx) => {
            const hit = levelPhysics.castRay(
              { x: rx, y: 2.5, z: -8.1 },
              { x: 0, y: -1, z: 0 },
              4.0,
            );
            expect(hit).not.toBeNull();
            return 2.5 - hit!.distance;
          });
          expect(rampHits[0]).toBeGreaterThan(-0.05);
          expect(rampHits[1]).toBeGreaterThan(rampHits[0] + 0.15);
          expect(rampHits[2]).toBeGreaterThan(rampHits[1] + 0.15);
          expect(rampHits[2]).toBeCloseTo(0.57, 1);

          // Solid floor throughout package room, rear hallway & Barclay Tower Garage (local y = 0.64)
          for (const [sx, sz] of [
            [-28.6, -8.5],
            [-34.8, -8.5],
            [-41.8, -12.6],
          ] as const) {
            const hit = levelPhysics.castRay({ x: sx, y: 2.5, z: sz }, { x: 0, y: -1, z: 0 }, 4.0);
            expect(hit).not.toBeNull();
            expect(2.5 - hit!.distance).toBeCloseTo(0.64, 1);
          }

          // Clear corridor through package room -> rear hallway -> Vesey St garage east wall
          expect(
            levelPhysics.castRay({ x: -24.8, y: 1.8, z: -8.5 }, { x: -1, y: 0, z: 0 }, 18.0),
          ).toBeNull();
          const garageEastWall = levelPhysics.castRay(
            { x: -37.2, y: 1.8, z: -8.5 },
            { x: -1, y: 0, z: 0 },
            11.0,
          );
          expect(garageEastWall).not.toBeNull();
          expect(garageEastWall!.distance).toBeGreaterThan(9.0);
          expect(garageEastWall!.distance).toBeLessThan(10.0);

          // Service wing child includes dry cleaner garment rack, mailbox bank & Vesey St garage signage
          const serviceWing = (lobbyBp.children ?? []).find(
            (c) => c.blueprint.name === 'Barclay_Service_Wing',
          );
          expect(serviceWing).toBeDefined();
          expect(
            (serviceWing!.blueprint.parts ?? []).some(
              (p) => p.kind === 'plane' && p.material === 'dryCleanGarmentRack',
            ),
          ).toBe(true);
          expect(
            (serviceWing!.blueprint.parts ?? []).some(
              (p) => p.kind === 'plane' && p.material === 'serviceMailboxBank',
            ),
          ).toBe(true);

          // Clear perpendicular sightline south from middle low-rise elevator (-12.4, -8.1) into high-rise offshoot
          expect(
            levelPhysics.castRay({ x: -12.4, y: 1.0, z: -8.1 }, { x: 0, y: 0, z: -1 }, 10.0),
          ).toBeNull();
          const offshootEndWallHit = levelPhysics.castRay(
            { x: -12.4, y: 1.0, z: -8.1 },
            { x: 0, y: 0, z: -1 },
            14.0,
          );
          expect(offshootEndWallHit).not.toBeNull();
          expect(offshootEndWallHit!.distance).toBeGreaterThan(10.5);
          expect(offshootEndWallHit!.distance).toBeLessThan(11.4);

          // Solid floor throughout the hidden main elevator hall and high-rise offshoot
          for (const [fx, fz] of [
            [-9.5, -8.1],
            [-12.4, -8.1],
            [-16.0, -8.1],
            [-12.4, -12.6],
            [-12.4, -15.05],
            [-12.4, -17.5],
          ] as const) {
            const hallFloorHit = levelPhysics.castRay(
              { x: fx, y: 2.0, z: fz },
              { x: 0, y: -1, z: 0 },
              4.0,
            );
            expect(hallFloorHit).not.toBeNull();
            expect(2.0 - hallFloorHit!.distance).toBeCloseTo(0, 1);
          }

          // Enclosing north wall (main hall) + west/east walls (perpendicular offshoot)
          expect(
            levelPhysics.castRay({ x: -12.4, y: 1.0, z: -8.1 }, { x: 0, y: 0, z: 1 }, 3.0),
          ).not.toBeNull();
          expect(
            levelPhysics.castRay({ x: -12.4, y: 1.0, z: -15.05 }, { x: 1, y: 0, z: 0 }, 3.0),
          ).not.toBeNull();
          expect(
            levelPhysics.castRay({ x: -12.4, y: 1.0, z: -15.05 }, { x: -1, y: 0, z: 0 }, 3.0),
          ).not.toBeNull();
        }

        if (id === LEVEL_ID.stPetersInterior) {
          // Crimson runner aisle unobstructed up to sanctuary steps, sanctuary raised to y = 0.54m
          const naveRay = levelPhysics.castRay(
            { x: 0, y: 1.0, z: 10.6 },
            { x: 0, y: 0, z: -1 },
            20.0,
          );
          expect(naveRay).toBeNull();

          // Single-volume Greek Revival hall has no freestanding interior columns above pew height
          const columnFreeRay = levelPhysics.castRay(
            { x: -5.5, y: 2.0, z: 4.0 },
            { x: 0, y: 0, z: -1 },
            10.0,
          );
          expect(columnFreeRay).toBeNull();

          const sanctuaryHit = levelPhysics.castRay(
            { x: 0, y: 2.0, z: -13.0 },
            { x: 0, y: -1, z: 0 },
            4.0,
          );
          expect(sanctuaryHit).not.toBeNull();
          expect(2.0 - sanctuaryHit!.distance).toBeCloseTo(0.54, 1);
        }
      } finally {
        levelTracker.disposeAll();
        levelPhysics.dispose();
      }
    }
  });

  it('models StPaulsChapel with schist nave, Broadway east portico, tall west steeple, and Trinity Parish signage', async () => {
    const { createStPaulsChapelBlueprint } = await import('@/world/buildings/StPaulsChapel');
    const bp = createStPaulsChapelBlueprint();
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const built = builder.build(bp);
    built.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();

    // North facade of the 1766 nave at z = 66.5 (zCenter = 74.5, half depth = 8.0)
    raycaster.far = 30.0;
    raycaster.set(new THREE.Vector3(15.5, 6.0, 50.0), new THREE.Vector3(0, 0, 1));
    const naveHit = raycaster.intersectObject(built.root, true)[0];
    expect(naveHit).toBeDefined();
    expect(naveHit.distance).toBeGreaterThan(15.8);
    expect(naveHit.distance).toBeLessThan(17.2);

    // East portico column facing Broadway at x = 39.0 (z = 72.6)
    raycaster.far = 15.0;
    raycaster.set(new THREE.Vector3(46.0, 6.0, 72.6), new THREE.Vector3(-1, 0, 0));
    const porticoHit = raycaster.intersectObject(built.root, true)[0];
    expect(porticoHit).toBeDefined();
    expect(porticoHit.distance).toBeGreaterThan(6.0);
    expect(porticoHit.distance).toBeLessThan(7.4);

    // Tiered Georgian west steeple spire at y = 38m (x = -5.5, z = 74.5)
    raycaster.far = 30.0;
    raycaster.set(new THREE.Vector3(-5.5, 38.0, 50.0), new THREE.Vector3(0, 0, 1));
    const steepleHit = raycaster.intersectObject(built.root, true)[0];
    expect(steepleHit).toBeDefined();
    expect(steepleHit.distance).toBeGreaterThan(22.0);
    expect(steepleHit.distance).toBeLessThan(25.5);

    const parts: MeshPartSpec[] = [];
    collectPartMaterials(bp, parts);
    const signLabels = parts
      .map((p) => (typeof p.material === 'string' ? null : p.material.sign.label))
      .filter((label): label is string => label !== null);
    expect(signLabels).toContain("ST. PAUL'S CHAPEL");
  });

  it('models WtcChurchStreetBackdrop with open Church St, soaring Oculus wings over low 2 WTC, PAC NYC, 3/4 WTC, and 55 Church St', async () => {
    const { createWtcChurchStreetBackdropBlueprint } =
      await import('@/world/buildings/WtcChurchStreetBackdrop');
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const built = builder.build(createWtcChurchStreetBackdropBlueprint());
    built.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();

    // Open Church St roadway from z = 10 to z = 285 at y = 10m
    raycaster.far = 275.0;
    raycaster.set(new THREE.Vector3(-58.0, 10.0, 10.0), new THREE.Vector3(0, 0, 1));
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    // Clear sightline over low 2 WTC podium (8.5m) straight to soaring Oculus wings (y = 24m, z = 124)
    raycaster.far = 100.0;
    raycaster.set(new THREE.Vector3(-96.5, 24.0, 40.0), new THREE.Vector3(0, 0, 1));
    const oculusHit = raycaster.intersectObject(built.root, true)[0];
    expect(oculusHit).toBeDefined();
    expect(oculusHit.distance).toBeGreaterThan(60.0);
    expect(oculusHit.distance).toBeLessThan(84.0);

    // PAC NYC glowing translucent marble cube (z = 74.5, half depth = 14.0 -> north face 60.5)
    raycaster.far = 40.0;
    raycaster.set(new THREE.Vector3(-124.0, 20.0, 40.0), new THREE.Vector3(0, 0, 1));
    const pacHit = raycaster.intersectObject(built.root, true)[0];
    expect(pacHit).toBeDefined();
    expect(pacHit.distance).toBeGreaterThan(19.0);
    expect(pacHit.distance).toBeLessThan(22.0);

    // 3 WTC (172), 4 WTC (216), and 55 Church St Millennium Downtown (124)
    raycaster.far = 35.0;
    raycaster.set(new THREE.Vector3(-58.0, 180.0, 172.0), new THREE.Vector3(-1, 0, 0));
    expect(raycaster.intersectObject(built.root, true)[0]?.distance).toBeGreaterThan(12.0);

    raycaster.set(new THREE.Vector3(-58.0, 170.0, 216.0), new THREE.Vector3(-1, 0, 0));
    expect(raycaster.intersectObject(built.root, true)[0]?.distance).toBeGreaterThan(16.0);

    raycaster.set(new THREE.Vector3(-58.0, 120.0, 124.0), new THREE.Vector3(1, 0, 0));
    const millenniumHit = raycaster.intersectObject(built.root, true)[0];
    expect(millenniumHit).toBeDefined();
    expect(millenniumHit.distance).toBeGreaterThan(12.0);
    expect(millenniumHit.distance).toBeLessThan(15.0);
  });

  it('models CanyonOfHeroesBackdrop with open Broadway, 195/222/140/120 Broadway, Fulton Center, One Liberty Plaza, Red Cube, and Trinity Church', async () => {
    const { createCanyonOfHeroesBackdropBlueprint } =
      await import('@/world/buildings/CanyonOfHeroesBackdrop');
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const built = builder.build(createCanyonOfHeroesBackdropBlueprint());
    built.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();

    // Open Broadway roadway from z = 10 to z = 345 at y = 10m
    raycaster.far = 335.0;
    raycaster.set(new THREE.Vector3(58.0, 10.0, 10.0), new THREE.Vector3(0, 0, 1));
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    // West wall: 195 Broadway (121), One Liberty Plaza (213), and Trinity Church spire (358)
    raycaster.far = 30.0;
    raycaster.set(new THREE.Vector3(58.0, 50.0, 121.0), new THREE.Vector3(-1, 0, 0));
    expect(raycaster.intersectObject(built.root, true)[0]?.distance).toBeLessThan(12.0);

    raycaster.set(new THREE.Vector3(58.0, 120.0, 213.0), new THREE.Vector3(-1, 0, 0));
    expect(raycaster.intersectObject(built.root, true)[0]?.distance).toBeLessThan(12.0);

    raycaster.set(new THREE.Vector3(58.0, 72.0, 358.0), new THREE.Vector3(-1, 0, 0));
    const trinitySpireHit = raycaster.intersectObject(built.root, true)[0];
    expect(trinitySpireHit).toBeDefined();
    expect(trinitySpireHit.distance).toBeGreaterThan(10.0);
    expect(trinitySpireHit.distance).toBeLessThan(24.0);

    // East wall: 222 Broadway (74.5), Fulton Center dome (114), 140 Broadway (213) + Red Cube (218), 120 Broadway (262)
    raycaster.set(new THREE.Vector3(58.0, 60.0, 74.5), new THREE.Vector3(1, 0, 0));
    expect(raycaster.intersectObject(built.root, true)[0]?.distance).toBeLessThan(16.0);

    raycaster.set(new THREE.Vector3(58.0, 26.0, 114.0), new THREE.Vector3(1, 0, 0));
    const fultonDomeHit = raycaster.intersectObject(built.root, true)[0];
    expect(fultonDomeHit).toBeDefined();
    expect(fultonDomeHit.distance).toBeGreaterThan(16.0);
    expect(fultonDomeHit.distance).toBeLessThan(24.0);

    raycaster.set(new THREE.Vector3(58.0, 3.6, 218.0), new THREE.Vector3(1, 0, 0));
    const redCubeHit = raycaster.intersectObject(built.root, true)[0];
    expect(redCubeHit).toBeDefined();
    expect(redCubeHit.distance).toBeGreaterThan(12.5);
    expect(redCubeHit.distance).toBeLessThan(18.0);

    raycaster.set(new THREE.Vector3(58.0, 100.0, 213.0), new THREE.Vector3(1, 0, 0));
    const bway140Hit = raycaster.intersectObject(built.root, true)[0];
    expect(bway140Hit).toBeDefined();
    expect(bway140Hit.distance).toBeGreaterThan(17.0);
    expect(bway140Hit.distance).toBeLessThan(19.0);

    raycaster.set(new THREE.Vector3(58.0, 80.0, 262.0), new THREE.Vector3(1, 0, 0));
    const equitableHit = raycaster.intersectObject(built.root, true)[0];
    expect(equitableHit).toBeDefined();
    expect(equitableHit.distance).toBeGreaterThan(13.0);
    expect(equitableHit.distance).toBeLessThan(15.0);
  });

  it('streams interiors lazily via InteriorStreamingSystem with spinning revolving doors, hinged doors, occlusion swap, and clean unload', async () => {
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier);
    tracker = new ResourceTracker();

    const defaultMat = tracker.trackMaterial(new THREE.MeshBasicMaterial());
    const haloMat = tracker.trackMaterial(new THREE.SpriteMaterial());
    const stubMatLib = {
      get: () => defaultMat,
      getSignMaterial: () => defaultMat,
      getHaloSpriteMaterial: () => haloMat,
    } as unknown as MaterialLibrary;

    const getSpy = vi.spyOn(MaterialLibrary.prototype, 'get').mockReturnValue(defaultMat);
    const signSpy = vi
      .spyOn(MaterialLibrary.prototype, 'getSignMaterial')
      .mockReturnValue(defaultMat);
    const haloSpy = vi
      .spyOn(MaterialLibrary.prototype, 'getHaloSpriteMaterial')
      .mockReturnValue(haloMat);

    const streaming = new InteriorStreamingSystem({
      loader: (id) => loadLevelModule(id),
      getExteriorBeaconStats: () => ({ collected: 0, total: 6 }),
    });

    try {
      const registry = new PrefabRegistry(barclayExteriorModule.blueprintFactories);
      const builder = new BlueprintBuilder(tracker, stubMatLib);
      const scene = new THREE.Scene();
      const rootBlueprint: Blueprint = {
        name: `${barclayExteriorLevel.id}_StreamingTestRoot`,
        children: barclayExteriorLevel.placements.map((p) =>
          child(registry.get(p.blueprintId), p.pos, p.rot, p.scale),
        ),
      };
      const built = builder.build(rootBlueprint, physics);
      builder.buildStaticColliders(barclayExteriorLevel.boundaryColliders, physics);
      scene.add(built.root);

      const playerPos: { x: number; y: number; z: number } = { ...PLAYER_CONFIG.spawnPosition };
      const eventBus = new EventBus<GameEvents>();
      const prompts: (string | null)[] = [];
      const doorEvents: { buildingId: BuildingId; label: string; open: boolean }[] = [];
      eventBus.on('interact:prompt', ({ text }) => prompts.push(text));
      eventBus.on('door:toggled', (payload) => doorEvents.push(payload));

      const ctx: WorldSystemContext = {
        scene,
        physics,
        level: barclayExteriorLevel,
        tracker,
        materials: stubMatLib,
        taggedMeshes: built.taggedMeshes,
        taggedGroups: built.taggedGroups,
        eventBus,
        worldState: new WorldStateStore(),
        getPlayerPosition: () => playerPos,
      };

      streaming.init(ctx);
      physics.step(0);

      // 1. Lazy boot: 0 interiors mounted at real spawnPosition, all 5 doorways sealed by doorwayCollider
      expect(streaming.loadedInteriorIds).toEqual([]);
      const baselineBodyCount = physics.bodyCount;

      const barclayOcclusion = built.taggedMeshes.get(PART_TAG.barclayOcclusion) ?? [];
      const woolworthOcclusion = built.taggedMeshes.get(PART_TAG.woolworthOcclusion) ?? [];
      const fourSeasonsOcclusion = built.taggedMeshes.get(PART_TAG.fourSeasonsOcclusion) ?? [];
      const garageOcclusion = built.taggedMeshes.get(PART_TAG.woolworthGarageOcclusion) ?? [];
      expect(barclayOcclusion.length).toBeGreaterThan(0);
      expect(woolworthOcclusion.length).toBeGreaterThan(0);
      expect(fourSeasonsOcclusion.length).toBeGreaterThan(0);
      expect(garageOcclusion.length).toBeGreaterThan(0);
      expect(barclayOcclusion.every((m) => m.visible)).toBe(true);
      expect(woolworthOcclusion.every((m) => m.visible)).toBe(true);
      expect(fourSeasonsOcclusion.every((m) => m.visible)).toBe(true);
      expect(garageOcclusion.every((m) => m.visible)).toBe(true);

      // All 5 closed doorways block rays from outside
      expect(physics.castRay({ x: 0, y: 1.0, z: 12.0 }, { x: 0, y: 0, z: 1 }, 3.5)).not.toBeNull();
      expect(
        physics.castRay({ x: 49.5, y: 1.0, z: -23.6 }, { x: -1, y: 0, z: 0 }, 3.5),
      ).not.toBeNull();
      expect(
        physics.castRay({ x: -26.0, y: 1.0, z: -8.0 }, { x: 0, y: 0, z: -1 }, 3.5),
      ).not.toBeNull();
      expect(
        physics.castRay({ x: -32.5, y: 2.0, z: 14.0 }, { x: 0, y: 0, z: 1 }, 3.5),
      ).not.toBeNull();
      expect(
        physics.castRay({ x: 11.2, y: 1.2, z: -8.5 }, { x: 0, y: 0, z: -1 }, 3.5),
      ).not.toBeNull();

      // 2. Revolving door: 10 Barclay Street
      playerPos.x = 0;
      playerPos.y = 1.15;
      playerPos.z = 11.8;
      streaming.fixedUpdate(1 / 60, ctx, false);
      await streaming.getLoadedPromise(LEVEL_ID.barclayLobby);

      expect(streaming.loadedInteriorIds).toContain(LEVEL_ID.barclayLobby);
      expect(barclayOcclusion.every((m) => !m.visible)).toBe(true);

      const barclayRotors = built.taggedGroups.get(PART_TAG.barclayRevolvingRotor) ?? [];
      expect(barclayRotors.length).toBeGreaterThan(0);
      const barclayRotorStart = barclayRotors[0].rotation.y;
      streaming.update(0.1, 1, ctx);
      streaming.update(0.1, 1, ctx);
      expect(barclayRotors[0].rotation.y).not.toBeCloseTo(barclayRotorStart, 4);

      expect(physics.castRay({ x: 0, y: 1.0, z: 11.8 }, { x: 0, y: 0, z: 1 }, 10.0)).toBeNull();
      // Left elevator hallway extends east (+X) inside the hollowed 10 Barclay podium pocket
      expect(physics.castRay({ x: 0, y: 1.2, z: 34.35 }, { x: 1, y: 0, z: 0 }, 16.0)).toBeNull();
      playerPos.x = 14.0;
      playerPos.y = 1.15;
      playerPos.z = 34.35;
      streaming.fixedUpdate(1 / 60, ctx, false);
      expect(streaming.activeLevelId).toBe(LEVEL_ID.barclayLobby);
      // Cross-lobby openings into both left (+X world) and right (-X world) seating wings at worldZ = 23.45 (localZ = 2.8)
      expect(physics.castRay({ x: 0, y: 1.2, z: 23.45 }, { x: 1, y: 0, z: 0 }, 11.0)).toBeNull();
      expect(physics.castRay({ x: 0, y: 1.2, z: 23.45 }, { x: -1, y: 0, z: 0 }, 11.0)).toBeNull();
      playerPos.x = 9.0;
      playerPos.y = 1.15;
      playerPos.z = 20.0;
      streaming.fixedUpdate(1 / 60, ctx, false);
      expect(streaming.activeLevelId).toBe(LEVEL_ID.barclayLobby);
      playerPos.x = -9.0;
      playerPos.y = 1.15;
      playerPos.z = 20.0;
      streaming.fixedUpdate(1 / 60, ctx, false);
      expect(streaming.activeLevelId).toBe(LEVEL_ID.barclayLobby);
      // Perpendicular high-rise elevator offshoot extends south (+Z) through split rear podium & Vesey infill ground floor
      expect(physics.castRay({ x: 12.4, y: 1.2, z: 34.35 }, { x: 0, y: 0, z: 1 }, 10.0)).toBeNull();
      playerPos.x = 12.4;
      playerPos.y = 1.15;
      playerPos.z = 41.3;
      streaming.fixedUpdate(1 / 60, ctx, false);
      expect(streaming.activeLevelId).toBe(LEVEL_ID.barclayLobby);
      // East service ramp doorway, package room, rear hallway & Vesey St garage remain clear and active
      expect(physics.castRay({ x: 16.5, y: 1.6, z: 34.35 }, { x: 1, y: 0, z: 0 }, 8.0)).toBeNull();
      expect(physics.castRay({ x: 25.0, y: 1.9, z: 34.75 }, { x: 1, y: 0, z: 0 }, 18.0)).toBeNull();
      playerPos.x = 28.6;
      playerPos.y = 1.8;
      playerPos.z = 34.75;
      streaming.fixedUpdate(1 / 60, ctx, false);
      expect(streaming.activeLevelId).toBe(LEVEL_ID.barclayLobby);
      playerPos.x = 41.8;
      playerPos.y = 1.8;
      playerPos.z = 38.0;
      streaming.fixedUpdate(1 / 60, ctx, false);
      expect(streaming.activeLevelId).toBe(LEVEL_ID.barclayLobby);

      // 3. Revolving door: Woolworth 233 Broadway
      playerPos.x = 49.2;
      playerPos.y = 1.15;
      playerPos.z = -23.6;
      streaming.fixedUpdate(1 / 60, ctx, false);
      await streaming.getLoadedPromise(LEVEL_ID.woolworthLobby);

      expect(streaming.loadedInteriorIds).toContain(LEVEL_ID.woolworthLobby);
      expect(woolworthOcclusion.every((m) => !m.visible)).toBe(true);

      const woolworthRotors = built.taggedGroups.get(PART_TAG.woolworthRevolvingRotor) ?? [];
      expect(woolworthRotors.length).toBeGreaterThan(0);
      const woolworthRotorStart = woolworthRotors[0].rotation.y;
      streaming.update(0.1, 1, ctx);
      streaming.update(0.1, 1, ctx);
      expect(woolworthRotors[0].rotation.y).not.toBeCloseTo(woolworthRotorStart, 4);

      expect(
        physics.castRay({ x: 49.5, y: 1.0, z: -23.6 }, { x: -1, y: 0, z: 0 }, 10.0),
      ).toBeNull();

      // 4. Hinged doors: Four Seasons Hotel
      playerPos.x = -26.0;
      playerPos.y = 1.15;
      playerPos.z = -8.2;
      streaming.fixedUpdate(1 / 60, ctx, false);
      await streaming.getLoadedPromise(LEVEL_ID.fourSeasonsLobby);

      expect(streaming.loadedInteriorIds).toContain(LEVEL_ID.fourSeasonsLobby);
      expect(fourSeasonsOcclusion.every((m) => !m.visible)).toBe(true);
      expect(prompts.at(-1)).toBe('Press E · Open Four Seasons Hotel Doors');
      // Remains blocked while hinged doors are closed
      expect(
        physics.castRay({ x: -26.0, y: 1.0, z: -8.0 }, { x: 0, y: 0, z: -1 }, 4.0),
      ).not.toBeNull();

      const fsLeftLeaves = built.taggedGroups.get(PART_TAG.fourSeasonsDoorLeft) ?? [];
      const fsRightLeaves = built.taggedGroups.get(PART_TAG.fourSeasonsDoorRight) ?? [];
      expect(fsLeftLeaves.length).toBeGreaterThan(0);
      expect(fsRightLeaves.length).toBeGreaterThan(0);
      const fsLeftStart = fsLeftLeaves[0].rotation.y;
      const fsRightStart = fsRightLeaves[0].rotation.y;

      streaming.fixedUpdate(1 / 60, ctx, true);
      expect(doorEvents.at(-1)).toMatchObject({
        buildingId: BUILDING_ID.fourSeasons,
        open: true,
      });
      streaming.update(0.1, 1, ctx);
      streaming.update(0.1, 1, ctx);
      expect(fsLeftLeaves[0].rotation.y).not.toBeCloseTo(fsLeftStart, 3);
      expect(fsRightLeaves[0].rotation.y).not.toBeCloseTo(fsRightStart, 3);
      expect(
        physics.castRay({ x: -26.0, y: 1.0, z: -8.0 }, { x: 0, y: 0, z: -1 }, 10.0),
      ).toBeNull();

      // 5. Hinged doors: St. Peter's Church
      playerPos.x = -32.5;
      playerPos.y = 2.05;
      playerPos.z = 13.8;
      streaming.fixedUpdate(0.5, ctx, false);
      await streaming.getLoadedPromise(LEVEL_ID.stPetersInterior);

      expect(streaming.loadedInteriorIds).toContain(LEVEL_ID.stPetersInterior);
      expect(prompts.at(-1)).toBe("Press E · Open St. Peter's Church Doors");
      expect(
        physics.castRay({ x: -32.5, y: 2.0, z: 14.0 }, { x: 0, y: 0, z: 1 }, 4.0),
      ).not.toBeNull();

      const spLeftLeaves = built.taggedGroups.get(PART_TAG.stPetersDoorLeft) ?? [];
      const spRightLeaves = built.taggedGroups.get(PART_TAG.stPetersDoorRight) ?? [];
      expect(spLeftLeaves.length).toBeGreaterThan(0);
      expect(spRightLeaves.length).toBeGreaterThan(0);
      const spLeftStart = spLeftLeaves[0].rotation.y;
      const spRightStart = spRightLeaves[0].rotation.y;

      streaming.fixedUpdate(1 / 60, ctx, true);
      expect(doorEvents.at(-1)).toMatchObject({
        buildingId: BUILDING_ID.stPetersChurch,
        open: true,
      });
      streaming.update(0.1, 1, ctx);
      streaming.update(0.1, 1, ctx);
      expect(spLeftLeaves[0].rotation.y).not.toBeCloseTo(spLeftStart, 3);
      expect(spRightLeaves[0].rotation.y).not.toBeCloseTo(spRightStart, 3);
      expect(physics.castRay({ x: -32.5, y: 2.0, z: 14.0 }, { x: 0, y: 0, z: 1 }, 10.0)).toBeNull();

      // 6. Proximity barrier gate: Woolworth Multi-Level Underground Parking Garage
      playerPos.x = 11.2;
      playerPos.y = 1.15;
      playerPos.z = -8.5;
      streaming.fixedUpdate(1 / 60, ctx, false);
      await streaming.getLoadedPromise(LEVEL_ID.woolworthGarage);

      expect(streaming.loadedInteriorIds).toContain(LEVEL_ID.woolworthGarage);
      expect(garageOcclusion.every((m) => !m.visible)).toBe(true);

      const gateArms = built.taggedGroups.get(PART_TAG.woolworthGarageGateArm) ?? [];
      expect(gateArms.length).toBeGreaterThan(0);
      const gateArmStart = gateArms[0].rotation.z;
      streaming.update(0.1, 1, ctx);
      streaming.update(0.1, 1, ctx);
      expect(gateArms[0].rotation.z).not.toBeCloseTo(gateArmStart, 3);
      // Clear sightline/entry from Barclay St down into the hollowed garage ramp throat
      expect(physics.castRay({ x: 11.2, y: 1.2, z: -8.5 }, { x: 0, y: 0, z: -1 }, 6.0)).toBeNull();

      // Deep P3 sub-basement sets activeLevelId and prioritizes P3 pooled PointLights (y < -8.8)
      playerPos.x = 27.4;
      playerPos.y = -11.4;
      playerPos.z = -23.6;
      streaming.fixedUpdate(1 / 60, ctx, false);
      expect(streaming.activeLevelId).toBe(LEVEL_ID.woolworthGarage);
      expect(streaming.loadedInteriorIds).not.toContain(LEVEL_ID.woolworthLobby);
      const activePoolLights = scene.children.filter(
        (obj): obj is THREE.PointLight => obj instanceof THREE.PointLight && obj.intensity > 0,
      );
      expect(activePoolLights.length).toBeGreaterThan(0);
      expect(activePoolLights.some((l) => l.position.y < -8.8)).toBe(true);

      // 7. Unload hygiene when moving to City Hall Park
      playerPos.x = 95.0;
      playerPos.y = 1.15;
      playerPos.z = -34.0;
      streaming.fixedUpdate(1 / 60, ctx, false);

      expect(streaming.loadedInteriorIds).toEqual([]);
      expect(physics.bodyCount).toBe(baselineBodyCount);
      expect(barclayOcclusion.every((m) => m.visible)).toBe(true);
      expect(woolworthOcclusion.every((m) => m.visible)).toBe(true);
      expect(fourSeasonsOcclusion.every((m) => m.visible)).toBe(true);
      expect(garageOcclusion.every((m) => m.visible)).toBe(true);
    } finally {
      streaming.dispose();
      getSpy.mockRestore();
      signSpy.mockRestore();
      haloSpy.mockRestore();
    }
  });

  it('models CityHallPark and northern Greenway/Transit Plaza matching real satellite layout with zero road bleed', async () => {
    const { createCityHallParkBlueprint, eastFenceX } =
      await import('@/world/buildings/CityHallPark');
    const { createCivicCenterBackdropBlueprint } =
      await import('@/world/buildings/CivicCenterBackdrop');
    const parkBp = createCityHallParkBlueprint();
    const civicBp = createCivicCenterBackdropBlueprint();

    // 1. Zero road bleed of ground/walkway parts west of x = 71.7 or east of eastFenceX(z) + 0.6
    const groundMats = new Set([
      'cityHallLawn',
      'cityHallHexPaver',
      'cityHallForecourtStone',
      'cityHallBluestone',
    ]);
    for (const part of parkBp.parts ?? []) {
      const mat = typeof part.material === 'string' ? part.material : null;
      if (!mat || !groundMats.has(mat)) {
        continue;
      }
      const [px, py, pz] = part.pos ?? [0, 0, 0];
      if (py >= 0.5) {
        continue;
      }
      const yaw = part.rot?.[1] ?? 0;
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      const samplePts: [number, number][] = [];
      if (part.kind === 'box') {
        const [w, , d] = part.size;
        for (const sx of [-w * 0.5, w * 0.5]) {
          for (const sz of [-d * 0.5, d * 0.5]) {
            samplePts.push([px + sx * cos + sz * sin, pz - sx * sin + sz * cos]);
          }
        }
      } else if (part.kind === 'cylinder') {
        const r = Math.max(part.radiusTop, part.radiusBottom);
        for (let i = 0; i < 8; i += 1) {
          const a = (i / 8) * Math.PI * 2;
          samplePts.push([px + Math.cos(a) * r, pz + Math.sin(a) * r]);
        }
      }
      for (const [wx, wz] of samplePts) {
        expect(wx, `ground bleed west of Broadway at z=${wz.toFixed(2)}`).toBeGreaterThanOrEqual(
          71.7,
        );
        expect(
          wx,
          `ground bleed east of park fence at z=${wz.toFixed(2)} (x=${wx.toFixed(2)}, fence=${eastFenceX(wz).toFixed(2)})`,
        ).toBeLessThanOrEqual(eastFenceX(wz) + 0.6);
      }
    }

    // 2. Build both blueprints into Three.js + Rapier to test geometry, skylights, cupola & walkability
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier);
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const parkBuilt = builder.build(parkBp, physics);
    const civicBuilt = builder.build(civicBp, physics);
    physics.step(0);
    parkBuilt.root.updateMatrixWorld(true);
    civicBuilt.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();

    // Twin rooftop skylights flanking clock tower at x = 142 ± 14.5, y ≈ 16.5..17.8
    raycaster.far = 20.0;
    for (const sx of [142.0 - 14.5, 142.0 + 14.5]) {
      raycaster.set(new THREE.Vector3(sx, 25.0, -101.5), new THREE.Vector3(0, -1, 0));
      const skyHit = raycaster.intersectObject(parkBuilt.root, true)[0];
      expect(skyHit, `expected City Hall rooftop skylight at x=${sx}`).toBeDefined();
      const hitY = 25.0 - skyHit.distance;
      expect(hitY).toBeGreaterThan(16.4);
      expect(hitY).toBeLessThan(18.2);
    }

    // 1917 clock cupola & gilded Justice statue rise past y = 30m
    raycaster.far = 30.0;
    raycaster.set(new THREE.Vector3(142.0, 31.8, -85.0), new THREE.Vector3(0, 0, -1));
    expect(raycaster.intersectObject(parkBuilt.root, true)[0]).toBeDefined();

    // 3. Real transit & monument signage
    const allParts: MeshPartSpec[] = [];
    collectPartMaterials(civicBp, allParts);
    const signLabels = allParts
      .map((p) => (typeof p.material === 'string' ? null : p.material.sign.label))
      .filter((label): label is string => label !== null);
    expect(signLabels).toContain('CITY HALL');
    expect(signLabels).toContain('BROOKLYN BRIDGE');
    expect(signLabels).toContain('SUBWAY ELEVATOR');

    // 4. Rapier physics checks for Greenway walkability, East Transit Plaza floor, security fence & Greeley statue
    const greenwayWaypoints = [
      [69.0, -133.9],
      [92.0, -131.5],
      [134.0, -128.5],
      [176.0, -126.0],
    ] as const;
    for (let i = 0; i < greenwayWaypoints.length - 1; i += 1) {
      const [x0, z0] = greenwayWaypoints[i];
      const [x1, z1] = greenwayWaypoints[i + 1];
      const dx = x1 - x0;
      const dz = z1 - z0;
      const len = Math.hypot(dx, dz);
      expect(
        physics.castRay({ x: x0, y: 1.0, z: z0 }, { x: dx / len, y: 0, z: dz / len }, len),
        `expected unobstructed Greenway segment ${i}`,
      ).toBeNull();
    }

    // Solid walkable floor under Greenway & East Transit Plaza
    for (const [fx, fz] of [
      [92.0, -131.5],
      [134.0, -128.5],
      [176.0, -126.0],
      [184.0, -132.0],
    ] as const) {
      const floorHit = physics.castRay({ x: fx, y: 2.0, z: fz }, { x: 0, y: -1, z: 0 }, 4.0);
      expect(floorHit, `expected floor under (${fx}, ${fz})`).not.toBeNull();
      expect(2.0 - floorHit!.distance).toBeCloseTo(0.16, 1);
    }

    // North City Hall security fence closes off rear yard at z = -119.5
    const northFenceHit = physics.castRay(
      { x: 134.0, y: 1.0, z: -125.0 },
      { x: 0, y: 0, z: 1 },
      10.0,
    );
    expect(northFenceHit).not.toBeNull();
    expect(northFenceHit!.distance).toBeGreaterThan(4.8);
    expect(northFenceHit!.distance).toBeLessThan(6.0);

    // Horace Greeley statue collider blocks (180.5, -115.0)
    const greeleyHit = physics.castRay({ x: 176.0, y: 1.2, z: -115.0 }, { x: 1, y: 0, z: 0 }, 7.0);
    expect(greeleyHit).not.toBeNull();
    expect(greeleyHit!.distance).toBeGreaterThan(3.0);
    expect(greeleyHit!.distance).toBeLessThan(4.2);
  });
});
