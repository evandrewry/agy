import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';

import { EventBus } from '@/engine/EventBus';
import { initRapier, PhysicsWorld } from '@/physics/PhysicsWorld';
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
    expect(new Set(interactableIds).size).toBe(interactableIds.length);
    expect(interactableIds).toEqual([
      '10-barclay-lobby',
      'woolworth-arcade-door',
      'four-seasons-lobby-door',
      'st-peters-church-door',
    ]);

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
      { x: -1.5, y: 2.0, z: -30.2 },
      { x: 0, y: -1, z: 0 },
      3.0,
    );
    expect(northFloorHit).not.toBeNull();
    expect(2.0 - northFloorHit!.distance).toBeCloseTo(0.91, 1);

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
    const woolworthDoor = barclayExteriorLevel.interactables.find(
      (i) => i.id === 'woolworth-arcade-door',
    );
    expect(woolworthDoor?.position[0]).toBeGreaterThan(47);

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
      { x: 81.5, y: 0.7, z: -4.0 },
      { x: 1, y: 0, z: 0 },
      6.0,
    );
    expect(mouldFountainHit).not.toBeNull();
    expect(mouldFountainHit!.distance).toBeGreaterThan(2.0);
    expect(mouldFountainHit!.distance).toBeLessThan(3.0);

    // City Hall security perimeter fence closes north of forecourt at z = -40.5
    const cityHallFenceHit = physics.castRay(
      { x: 96.0, y: 1.0, z: -36.0 },
      { x: 0, y: 0, z: -1 },
      8.0,
    );
    expect(cityHallFenceHit).not.toBeNull();
    expect(cityHallFenceHit!.distance).toBeGreaterThan(3.5);
    expect(cityHallFenceHit!.distance).toBeLessThan(4.5);

    // Park Row roadway to 25 Park Row building facade blocks walking past Park Row east building line
    const parkRowFacadeHit = physics.castRay(
      { x: 102.6, y: 2.0, z: 8.24 },
      { x: 0.808, y: 0, z: 0.589 },
      16.0,
    );
    expect(parkRowFacadeHit).not.toBeNull();
    expect(parkRowFacadeHit!.distance).toBeGreaterThan(8.5);
    expect(parkRowFacadeHit!.distance).toBeLessThan(10.5);

    // Police barricade & 12m invisible walls seal off-block exits at pedestrian & jump height
    const perimeterChecks = [
      // Barclay St West (Church St barrier + invisible wall at x ≈ -45.85)
      {
        origin: { x: -40.0, y: 1.0, z: 0.0 },
        dir: { x: -1, y: 0, z: 0 },
        min: 5.0,
        max: 6.4,
      },
      {
        origin: { x: -40.0, y: 4.5, z: 0.0 },
        dir: { x: -1, y: 0, z: 0 },
        min: 5.4,
        max: 6.4,
      },
      // Broadway South (z = +10.6)
      {
        origin: { x: 60.0, y: 1.0, z: 5.0 },
        dir: { x: 0, y: 0, z: 1 },
        min: 5.0,
        max: 6.2,
      },
      {
        origin: { x: 60.0, y: 4.5, z: 5.0 },
        dir: { x: 0, y: 0, z: 1 },
        min: 5.0,
        max: 6.2,
      },
      // Broadway North (z = -38.4)
      {
        origin: { x: 60.0, y: 1.0, z: -30.0 },
        dir: { x: 0, y: 0, z: -1 },
        min: 7.5,
        max: 9.0,
      },
      {
        origin: { x: 60.0, y: 4.5, z: -30.0 },
        dir: { x: 0, y: 0, z: -1 },
        min: 7.5,
        max: 9.0,
      },
      // City Hall Park SW Broadway gate (x = 72.0, z = 27.0)
      {
        origin: { x: 66.0, y: 1.0, z: 27.0 },
        dir: { x: 1, y: 0, z: 0 },
        min: 5.0,
        max: 6.2,
      },
      {
        origin: { x: 66.0, y: 4.5, z: 27.0 },
        dir: { x: 1, y: 0, z: 0 },
        min: 5.0,
        max: 6.2,
      },
      // Public Plaza Park North invisible border wall (z = -37.4)
      {
        origin: { x: -1.5, y: 4.5, z: -30.0 },
        dir: { x: 0, y: 0, z: -1 },
        min: 6.5,
        max: 8.0,
      },
    ];

    for (const check of perimeterChecks) {
      const hit = physics.castRay(check.origin, check.dir, 14.0);
      expect(hit).not.toBeNull();
      expect(hit!.distance).toBeGreaterThan(check.min);
      expect(hit!.distance).toBeLessThan(check.max);
    }

    // Barclay Street looking north through Public Plaza Park: unobstructed sky sightlines to 33 Thomas & 56 Leonard
    built.root.updateMatrixWorld(true);
    const sightRaycaster = new THREE.Raycaster();
    sightRaycaster.camera = new THREE.PerspectiveCamera();
    const barclayOrigin = new THREE.Vector3(0.0, 2.5, 4.0);

    sightRaycaster.far = 350.0;
    sightRaycaster.set(
      barclayOrigin,
      new THREE.Vector3(-17.0, 155.0, -239.0).sub(barclayOrigin).normalize(),
    );
    const longLinesHit = sightRaycaster.intersectObject(built.root, true)[0];
    expect(longLinesHit).toBeDefined();
    expect(longLinesHit.distance).toBeGreaterThan(255.0);
    expect(longLinesHit.distance).toBeLessThan(295.0);

    sightRaycaster.far = 450.0;
    sightRaycaster.set(
      barclayOrigin,
      new THREE.Vector3(-79.5, 225.0, -345.0).sub(barclayOrigin).normalize(),
    );
    const jengaHit = sightRaycaster.intersectObject(built.root, true)[0];
    expect(jengaHit).toBeDefined();
    expect(jengaHit.distance).toBeGreaterThan(390.0);
    expect(jengaHit.distance).toBeLessThan(435.0);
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

  it('models Brooklyn Bridge with twin Gothic granite towers at x=0 and x=97 featuring open pointed arches', async () => {
    const { createBrooklynBridgeBlueprint } = await import('@/world/buildings/BrooklynBridge');
    tracker = new ResourceTracker();
    const builder = new BlueprintBuilder(tracker, createStubMaterialLibrary(tracker));
    const built = builder.build(createBrooklynBridgeBlueprint());
    built.root.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    raycaster.camera = new THREE.PerspectiveCamera();

    // Rays along +Z at y = 85m hit upper masonry of both Manhattan (x=0) and Brooklyn (x=97) towers
    const dirSouth = new THREE.Vector3(0, 0, 1);
    for (const tx of [0, 97]) {
      raycaster.set(new THREE.Vector3(tx, 85, -30), dirSouth);
      const hit = raycaster.intersectObject(built.root, true)[0];
      expect(hit).toBeDefined();
      expect(hit.distance).toBeGreaterThan(14.0);
      expect(hit.distance).toBeLessThan(16.5);
    }

    // Rays along +X at arch center altitude (y = 52m, z = ±6.4m) pass clear through both towers' pointed arches
    const dirEast = new THREE.Vector3(1, 0, 0);
    for (const az of [-6.4, 6.4]) {
      raycaster.set(new THREE.Vector3(-10, 52, az), dirEast);
      expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);
    }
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

    // 1. Tweed Courthouse at [104, 0, -104]
    raycaster.far = 40.0;
    raycaster.set(new THREE.Vector3(104.0, 8.0, -75.0), dirNorth);
    const tweedHit = raycaster.intersectObject(built.root, true)[0];
    expect(tweedHit).toBeDefined();
    expect(tweedHit.distance).toBeGreaterThan(17.5);
    expect(tweedHit.distance).toBeLessThan(22.0);

    // 2. 280 Broadway (Dept. of Buildings) at [86, 0, -149]
    raycaster.far = 40.0;
    raycaster.set(new THREE.Vector3(86.0, 20.0, -120.0), dirNorth);
    const dobSouthHit = raycaster.intersectObject(built.root, true)[0];
    expect(dobSouthHit).toBeDefined();
    expect(dobSouthHit.distance).toBeGreaterThan(16.5);
    expect(dobSouthHit.distance).toBeLessThan(19.0);

    raycaster.set(new THREE.Vector3(50.0, 20.0, -149.0), dirEast);
    const dobWestHit = raycaster.intersectObject(built.root, true)[0];
    expect(dobWestHit).toBeDefined();
    expect(dobWestHit.distance).toBeGreaterThan(21.5);
    expect(dobWestHit.distance).toBeLessThan(23.2);

    // 3. 51 Chambers St (Emigrant Savings Bank) H-shaped tower at [114, 0, -149]
    raycaster.set(new THREE.Vector3(105.5, 45.0, -125.0), dirNorth);
    const bankWestWingHit = raycaster.intersectObject(built.root, true)[0];
    expect(bankWestWingHit).toBeDefined();
    expect(bankWestWingHit.distance).toBeGreaterThan(12.0);
    expect(bankWestWingHit.distance).toBeLessThan(14.5);

    raycaster.set(new THREE.Vector3(122.5, 45.0, -125.0), dirNorth);
    const bankEastWingHit = raycaster.intersectObject(built.root, true)[0];
    expect(bankEastWingHit).toBeDefined();
    expect(bankEastWingHit.distance).toBeGreaterThan(12.0);
    expect(bankEastWingHit.distance).toBeLessThan(14.5);

    raycaster.set(new THREE.Vector3(114.0, 45.0, -125.0), dirNorth);
    const bankRecessedCourtHit = raycaster.intersectObject(built.root, true)[0];
    expect(bankRecessedCourtHit).toBeDefined();
    expect(bankRecessedCourtHit.distance).toBeGreaterThan(18.5);
    expect(bankRecessedCourtHit.distance).toBeLessThan(21.2);

    // 4. 31 Chambers St (Surrogate's Courthouse) at [143, 0, -149]
    raycaster.set(new THREE.Vector3(143.0, 20.0, -120.0), dirNorth);
    const surrogatesHit = raycaster.intersectObject(built.root, true)[0];
    expect(surrogatesHit).toBeDefined();
    expect(surrogatesHit.distance).toBeGreaterThan(16.5);
    expect(surrogatesHit.distance).toBeLessThan(19.0);

    // 5. Manhattan Municipal Building east of Centre St at [189, 0, -132.2], rot Y = -0.08:
    // open Chambers St triumphal arch & towering >145m lantern cupola
    const up = new THREE.Vector3(0, 1, 0);
    const munCenter = new THREE.Vector3(189.0, 0, -132.2);
    const munYaw = -0.08;
    const munLocalToWorld = (lx: number, ly: number, lz: number) =>
      new THREE.Vector3(lx, ly, lz).applyAxisAngle(up, munYaw).add(munCenter);
    const munDirX = new THREE.Vector3(1, 0, 0).applyAxisAngle(up, munYaw);

    raycaster.far = 44.0;
    raycaster.set(munLocalToWorld(-22.0, 10.0, 0), munDirX);
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    for (const pierZ of [-16.8, 16.8]) {
      raycaster.set(munLocalToWorld(-22.0, 10.0, pierZ), munDirX);
      const pierHit = raycaster.intersectObject(built.root, true)[0];
      expect(pierHit).toBeDefined();
      expect(pierHit.distance).toBeGreaterThan(5.5);
      expect(pierHit.distance).toBeLessThan(8.5);
    }

    const cupolaTarget = munLocalToWorld(3.2, 147.0, 0);
    raycaster.far = 35.0;
    raycaster.set(new THREE.Vector3(cupolaTarget.x, 147.0, cupolaTarget.z + 20.0), dirNorth);
    const cupolaHit = raycaster.intersectObject(built.root, true)[0];
    expect(cupolaHit).toBeDefined();
    expect(cupolaHit.distance).toBeGreaterThan(15.0);
    expect(cupolaHit.distance).toBeLessThan(18.5);

    // 6. 290 Broadway (Ted Weiss Federal Building) at [86, 0, -181]
    raycaster.far = 40.0;
    raycaster.set(new THREE.Vector3(86.0, 100.0, -155.0), dirNorth);
    const weissShaftHit = raycaster.intersectObject(built.root, true)[0];
    expect(weissShaftHit).toBeDefined();
    expect(weissShaftHit.distance).toBeGreaterThan(13.5);
    expect(weissShaftHit.distance).toBeLessThan(16.0);

    raycaster.set(new THREE.Vector3(86.0, 122.0, -160.0), dirNorth);
    const weissCrownHit = raycaster.intersectObject(built.root, true)[0];
    expect(weissCrownHit).toBeDefined();
    expect(weissCrownHit.distance).toBeGreaterThan(12.0);
    expect(weissCrownHit.distance).toBeLessThan(17.0);

    // 7. 26 Federal Plaza (Jacob K. Javits Federal Building) at [128, 0, -217]
    raycaster.far = 45.0;
    raycaster.set(new THREE.Vector3(135.8, 140.0, -185.0), dirNorth);
    const javitsHit = raycaster.intersectObject(built.root, true)[0];
    expect(javitsHit).toBeDefined();
    expect(javitsHit.distance).toBeGreaterThan(17.5);
    expect(javitsHit.distance).toBeLessThan(20.5);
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
    for (const cz of [-41.2, -71.2, -101.2, -132.2]) {
      raycaster.set(new THREE.Vector3(46.0, 10.0, cz), dirWest);
      expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);
    }

    // Broadway West streetwall towers (250 Bway, 256 Home Life, 270 Bway, 277 Bway)
    raycaster.far = 30.0;
    for (const bz of [-56.2, -86.7, -120.7, -144.6]) {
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

    // 1. Open cross streets (Park Place, Murray, Warren, Chambers) & open Church St corridor (x = -58 up to z = -355)
    raycaster.far = 140.0;
    for (const cz of [-41.2, -71.2, -101.2, -132.2]) {
      raycaster.set(new THREE.Vector3(-20.0, 10.0, cz), dirWest);
      expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);
    }
    raycaster.far = 335.0;
    raycaster.set(new THREE.Vector3(-58.0, 10.0, -20.0), dirNorth);
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    // 2. Park Place North Row is strictly low-rise (<= 22m) west of 250 Broadway
    raycaster.far = 25.0;
    const parkPlaceSamples = [5.2, -9.2, -18.4, -27.5, -39.3, -77.75, -93.75, -115.0];
    for (const px of parkPlaceSamples) {
      raycaster.set(new THREE.Vector3(px, 13.0, -30.0), dirNorth);
      const hit = raycaster.intersectObject(built.root, true)[0];
      expect(hit).toBeDefined();
      expect(hit.distance).toBeGreaterThan(14.5);
      expect(hit.distance).toBeLessThan(17.5);
    }
    raycaster.far = 38.0;
    for (const px of parkPlaceSamples) {
      raycaster.set(new THREE.Vector3(px, 26.0, -30.0), dirNorth);
      expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);
    }

    // 3. 101 Warren Street (50m wide Jura limestone grid tower at [-126, 0, -86.2])
    raycaster.far = 30.0;
    for (const wx of [-140.0, -126.0, -112.0]) {
      raycaster.set(new THREE.Vector3(wx, 100.0, -60.0), dirNorth);
      const warrenHit = raycaster.intersectObject(built.root, true)[0];
      expect(warrenHit).toBeDefined();
      expect(warrenHit.distance).toBeGreaterThan(17.0);
      expect(warrenHit.distance).toBeLessThan(20.0);
    }

    // 4. 33 Thomas Street (AT&T Long Lines windowless monolith & shafts at [-17, 0, -239])
    raycaster.far = 35.0;
    for (const ax of [-34.4, -17.0, 0.4]) {
      raycaster.set(new THREE.Vector3(ax, 150.0, -210.0), dirNorth);
      const attHit = raycaster.intersectObject(built.root, true)[0];
      expect(attHit).toBeDefined();
      expect(attHit.distance).toBeGreaterThan(14.0);
      expect(attHit.distance).toBeLessThan(18.5);
    }

    // 5. 56 Leonard Street (Jenga Building cantilevered upper tiers & >260m penthouse at [-79.5, 0, -345])
    raycaster.far = 55.0;
    raycaster.set(new THREE.Vector3(-79.5, 185.0, -310.0), dirNorth);
    const tierAHit = raycaster.intersectObject(built.root, true)[0];
    raycaster.set(new THREE.Vector3(-79.5, 193.0, -310.0), dirNorth);
    const tierBHit = raycaster.intersectObject(built.root, true)[0];
    expect(tierAHit).toBeDefined();
    expect(tierBHit).toBeDefined();
    expect(Math.abs(tierBHit.distance - tierAHit.distance)).toBeGreaterThan(2.0);

    raycaster.set(new THREE.Vector3(-80.9, 262.0, -310.0), dirNorth);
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
        // Every target level must contain a return portal pointing back to the origin level
        const hasReturn = targetMod!.level.interactables.some((ret) => ret.targetLevel === id);
        expect(hasReturn).toBe(true);
      }
    }

    // Validate each interior's blueprints, MaterialId coverage, sign labels, and Rapier collision layout
    const interiorIds = [
      LEVEL_ID.barclayLobby,
      LEVEL_ID.woolworthLobby,
      LEVEL_ID.fourSeasonsLobby,
      LEVEL_ID.stPetersInterior,
    ];
    for (const id of interiorIds) {
      const mod = modules.get(id)!;
      const { level } = mod;
      expect(level.zoneKind).toBe('interior');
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
        const floorHit = levelPhysics.castRay(
          { x: sx, y: sy + 1.0, z: sz },
          { x: 0, y: -1, z: 0 },
          5.0,
        );
        expect(floorHit).not.toBeNull();
        expect(sy + 1.0 - floorHit!.distance).toBeCloseTo(0, 1);

        // Unobstructed initial forward sightline/aisle (-Z from spawn)
        const aisleClearance =
          id === LEVEL_ID.barclayLobby ? 7.0 : id === LEVEL_ID.fourSeasonsLobby ? 12.0 : 13.5;
        const aisleRay = levelPhysics.castRay(
          { x: sx, y: 1.0, z: sz },
          { x: 0, y: 0, z: -1 },
          aisleClearance,
        );
        expect(aisleRay).toBeNull();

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

    // North facade of the 1766 nave at z = 64.5
    raycaster.far = 30.0;
    raycaster.set(new THREE.Vector3(15.5, 6.0, 50.0), new THREE.Vector3(0, 0, 1));
    const naveHit = raycaster.intersectObject(built.root, true)[0];
    expect(naveHit).toBeDefined();
    expect(naveHit.distance).toBeGreaterThan(13.8);
    expect(naveHit.distance).toBeLessThan(15.2);

    // East portico column facing Broadway at x = 39.0
    raycaster.far = 15.0;
    raycaster.set(new THREE.Vector3(46.0, 6.0, 71.1), new THREE.Vector3(-1, 0, 0));
    const porticoHit = raycaster.intersectObject(built.root, true)[0];
    expect(porticoHit).toBeDefined();
    expect(porticoHit.distance).toBeGreaterThan(6.0);
    expect(porticoHit.distance).toBeLessThan(7.4);

    // Tiered Georgian west steeple spire at y = 38m (x = -5.5, z = 73.0)
    raycaster.far = 30.0;
    raycaster.set(new THREE.Vector3(-5.5, 38.0, 50.0), new THREE.Vector3(0, 0, 1));
    const steepleHit = raycaster.intersectObject(built.root, true)[0];
    expect(steepleHit).toBeDefined();
    expect(steepleHit.distance).toBeGreaterThan(20.5);
    expect(steepleHit.distance).toBeLessThan(24.0);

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

    // Open Church St roadway from z = 10 to z = 220 at y = 10m
    raycaster.far = 210.0;
    raycaster.set(new THREE.Vector3(-58.0, 10.0, 10.0), new THREE.Vector3(0, 0, 1));
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    // Clear sightline over low 2 WTC podium (8.5m) straight to soaring Oculus wings (y = 24m)
    raycaster.far = 90.0;
    raycaster.set(new THREE.Vector3(-96.5, 24.0, 40.0), new THREE.Vector3(0, 0, 1));
    const oculusHit = raycaster.intersectObject(built.root, true)[0];
    expect(oculusHit).toBeDefined();
    expect(oculusHit.distance).toBeGreaterThan(50.0);
    expect(oculusHit.distance).toBeLessThan(72.0);

    // PAC NYC glowing translucent marble cube
    raycaster.far = 40.0;
    raycaster.set(new THREE.Vector3(-124.0, 20.0, 40.0), new THREE.Vector3(0, 0, 1));
    const pacHit = raycaster.intersectObject(built.root, true)[0];
    expect(pacHit).toBeDefined();
    expect(pacHit.distance).toBeGreaterThan(17.0);
    expect(pacHit.distance).toBeLessThan(19.5);

    // 3 WTC (150), 4 WTC (191), and 55 Church St Millennium Downtown (117)
    raycaster.far = 35.0;
    raycaster.set(new THREE.Vector3(-58.0, 180.0, 150.0), new THREE.Vector3(-1, 0, 0));
    expect(raycaster.intersectObject(built.root, true)[0]?.distance).toBeGreaterThan(12.0);

    raycaster.set(new THREE.Vector3(-58.0, 170.0, 191.0), new THREE.Vector3(-1, 0, 0));
    expect(raycaster.intersectObject(built.root, true)[0]?.distance).toBeGreaterThan(16.0);

    raycaster.set(new THREE.Vector3(-58.0, 120.0, 117.0), new THREE.Vector3(1, 0, 0));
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

    // Open Broadway roadway from z = 10 to z = 275 at y = 10m
    raycaster.far = 265.0;
    raycaster.set(new THREE.Vector3(58.0, 10.0, 10.0), new THREE.Vector3(0, 0, 1));
    expect(raycaster.intersectObject(built.root, true)).toHaveLength(0);

    // West wall: 195 Broadway, One Liberty Plaza, and Trinity Church spire
    raycaster.far = 30.0;
    raycaster.set(new THREE.Vector3(58.0, 50.0, 116.0), new THREE.Vector3(-1, 0, 0));
    expect(raycaster.intersectObject(built.root, true)[0]?.distance).toBeLessThan(12.0);

    raycaster.set(new THREE.Vector3(58.0, 120.0, 192.0), new THREE.Vector3(-1, 0, 0));
    expect(raycaster.intersectObject(built.root, true)[0]?.distance).toBeLessThan(12.0);

    raycaster.set(new THREE.Vector3(58.0, 72.0, 299.0), new THREE.Vector3(-1, 0, 0));
    const trinitySpireHit = raycaster.intersectObject(built.root, true)[0];
    expect(trinitySpireHit).toBeDefined();
    expect(trinitySpireHit.distance).toBeGreaterThan(10.0);
    expect(trinitySpireHit.distance).toBeLessThan(24.0);

    // East wall: 222 Broadway, Fulton Center dome, 140 Broadway + Noguchi Red Cube, 120 Broadway Equitable
    raycaster.set(new THREE.Vector3(58.0, 60.0, 73.0), new THREE.Vector3(1, 0, 0));
    expect(raycaster.intersectObject(built.root, true)[0]?.distance).toBeLessThan(16.0);

    raycaster.set(new THREE.Vector3(58.0, 26.0, 110.5), new THREE.Vector3(1, 0, 0));
    const fultonDomeHit = raycaster.intersectObject(built.root, true)[0];
    expect(fultonDomeHit).toBeDefined();
    expect(fultonDomeHit.distance).toBeGreaterThan(16.0);
    expect(fultonDomeHit.distance).toBeLessThan(24.0);

    raycaster.set(new THREE.Vector3(58.0, 3.6, 196.0), new THREE.Vector3(1, 0, 0));
    const redCubeHit = raycaster.intersectObject(built.root, true)[0];
    expect(redCubeHit).toBeDefined();
    expect(redCubeHit.distance).toBeGreaterThan(12.5);
    expect(redCubeHit.distance).toBeLessThan(18.0);

    raycaster.set(new THREE.Vector3(58.0, 100.0, 192.0), new THREE.Vector3(1, 0, 0));
    const bway140Hit = raycaster.intersectObject(built.root, true)[0];
    expect(bway140Hit).toBeDefined();
    expect(bway140Hit.distance).toBeGreaterThan(17.0);
    expect(bway140Hit.distance).toBeLessThan(19.0);

    raycaster.set(new THREE.Vector3(58.0, 80.0, 232.0), new THREE.Vector3(1, 0, 0));
    const equitableHit = raycaster.intersectObject(built.root, true)[0];
    expect(equitableHit).toBeDefined();
    expect(equitableHit.distance).toBeGreaterThan(13.0);
    expect(equitableHit.distance).toBeLessThan(15.0);
  });
});
