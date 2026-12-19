import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PLAYER_CONFIG } from '@/config/constants';
import { EventBus } from '@/engine/EventBus';
import { WorldStateStore } from '@/engine/WorldStateStore';
import { PlayerController } from '@/entities/PlayerController';
import type { InputManager } from '@/input/InputManager';
import { initRapier, PhysicsWorld } from '@/physics/PhysicsWorld';
import {
  PhysicsPropSystem,
  PROMPT_PICKUP_CRATE,
  PROMPT_THROW_CRATE,
  type PropCarryHost,
} from '@/systems/PhysicsPropSystem';
import type { GameEvents } from '@/types/events';
import type { LevelDefinition } from '@/world/core/LevelDefinition';
import type { MaterialLibrary } from '@/world/core/MaterialLibrary';
import { ResourceTracker } from '@/world/core/ResourceTracker';
import type { WorldSystemContext } from '@/world/core/WorldSystem';

function createMockInput(
  overrides: Partial<{
    moveX: number;
    moveY: number;
    sprint: boolean;
    jumpJustPressed: boolean;
  }> = {},
): InputManager {
  const moveX = overrides.moveX ?? 0;
  const moveY = overrides.moveY ?? 0;
  const sprint = overrides.sprint ?? false;
  const jumpJustPressed = overrides.jumpJustPressed ?? false;
  return {
    getMoveVector: () => ({ x: moveX, y: moveY }),
    isPressed: (action: string) => action === 'sprint' && sprint,
    wasJustPressed: (action: string) => action === 'jump' && jumpJustPressed,
  } as unknown as InputManager;
}

function makeTestLevel(initialProps: LevelDefinition['initialProps']): LevelDefinition {
  return {
    id: 'barclay-exterior',
    name: 'Test Plaza',
    zoneKind: 'exterior',
    sky: {
      backgroundColor: 0x000000,
      fogColor: 0x000000,
      fogDensity: 0,
      usePixelSkyDome: false,
      domeRadius: 100,
    },
    lighting: {
      hemiSky: 0xffffff,
      hemiGround: 0x444444,
      hemiIntensity: 1,
      sunColor: 0xffffff,
      sunIntensity: 1,
      sunPos: [10, 20, 10],
      sunTarget: [0, 0, 0],
      shadowBounds: 20,
      shadowNear: 1,
      shadowFar: 50,
      fillColor: 0x8888ff,
      fillIntensity: 0.4,
      fillPos: [-10, 10, -10],
    },
    menuShowcaseRig: { centerX: 0, swayX: 0, baseZ: 10, height: 4, lookAt: [0, 0, 0] },
    playerSpawn: { position: [0, 1, 0], yaw: 0 },
    placements: [],
    boundaryColliders: [],
    landmarks: [],
    interactables: [],
    initialProps,
  };
}

function createHostFromPlayer(player: PlayerController): PropCarryHost {
  return {
    getPosition: () => player.position,
    getRenderPosition: () => player.renderPosition,
    getVelocity: () => player.linearVelocity,
    getFacingYaw: () => player.yaw,
    getCarryBounceY: () => player.carryBounceY,
    getCollider: () => player.collider,
    setCarrying: (carrying) => player.setCarrying(carrying),
    onThrow: () => player.onThrow(),
  };
}

describe('Crate pickup, overhead carry, and throw', () => {
  let physics: PhysicsWorld | null = null;
  let player: PlayerController | null = null;
  let propSystem: PhysicsPropSystem | null = null;
  let tracker: ResourceTracker | null = null;
  let getContextSpy: ReturnType<typeof vi.spyOn> | null = null;

  beforeEach(() => {
    getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      return {
        imageSmoothingEnabled: false,
        fillStyle: '',
        fillRect: () => undefined,
      } as unknown as CanvasRenderingContext2D;
    });
  });

  afterEach(() => {
    propSystem?.dispose();
    propSystem = null;
    player?.dispose();
    player = null;
    tracker?.disposeAll();
    tracker = null;
    physics?.dispose();
    physics = null;
    getContextSpy?.mockRestore();
    getContextSpy = null;
  });

  function setupWorld(
    initialProps: LevelDefinition['initialProps'],
    spawnPos = { x: 0, y: 1.0, z: 0 },
    spawnYaw = 0,
  ) {
    const bus = new EventBus<GameEvents>();
    const prompts: (string | null)[] = [];
    const pickedUp: string[] = [];
    const thrown: { id: string; dropped: boolean }[] = [];
    bus.on('interact:prompt', ({ text }) => prompts.push(text));
    bus.on('prop:pickedUp', ({ id }) => pickedUp.push(id));
    bus.on('prop:thrown', ({ id, dropped }) => thrown.push({ id, dropped }));

    tracker = new ResourceTracker();
    const crateMat = tracker.trackMaterial(new THREE.MeshStandardMaterial({ color: 0xaa8855 }));
    const sphereMat = tracker.trackMaterial(new THREE.MeshStandardMaterial({ color: 0x5588aa }));
    const stubMaterials = {
      get: (id: string) => (id === 'woodCrate' ? crateMat : sphereMat),
    } as unknown as MaterialLibrary;

    const scene = new THREE.Scene();
    player = new PlayerController(physics!, bus, spawnPos, spawnYaw);
    scene.add(player.object3D);

    propSystem = new PhysicsPropSystem({
      host: createHostFromPlayer(player),
      emitPrompts: true,
    });

    const ctx: WorldSystemContext = {
      scene,
      physics: physics!,
      level: makeTestLevel(initialProps),
      tracker,
      materials: stubMaterials,
      taggedMeshes: new Map(),
      taggedGroups: new Map(),
      eventBus: bus,
      worldState: new WorldStateStore(),
      getPlayerPosition: () => player!.position,
    };

    propSystem.init(ctx);
    physics!.step(0);

    return { bus, prompts, pickedUp, thrown, ctx };
  }

  it('animates heroine overhead carry pose, throw whip, recovery, and carry speed multiplier', async () => {
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier, -24);
    physics.createStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 40, y: 0.5, z: 40 });

    const bus = new EventBus<GameEvents>();
    player = new PlayerController(physics, bus, { x: 0, y: 1.0, z: 0 }, 0);
    const leftShoulder = player.object3D.getObjectByName('LeftShoulder')!;
    const rightShoulder = player.object3D.getObjectByName('RightShoulder')!;
    const leftElbow = player.object3D.getObjectByName('LeftElbow')!;
    const rightElbow = player.object3D.getObjectByName('RightElbow')!;

    // Measure normal sprint speed
    const idleInput = createMockInput();
    const walkInput = createMockInput({ moveY: 1, sprint: false });
    for (let i = 0; i < 30; i += 1) {
      player.stepMovement(1 / 60, walkInput, Math.PI, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
    }
    const normalWalkSpeed = player.horizontalSpeed;

    // Switch to carrying and verify arm raise pose + slower max walk speed
    player.setCarrying(true);
    for (let i = 0; i < 40; i += 1) {
      player.stepMovement(1 / 60, walkInput, Math.PI, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
      expect(leftElbow.rotation.x).toBeLessThanOrEqual(0);
      expect(rightElbow.rotation.x).toBeLessThanOrEqual(0);
    }
    expect(leftShoulder.rotation.x).toBeLessThan(-2.4);
    expect(rightShoulder.rotation.x).toBeLessThan(-2.4);
    expect(leftShoulder.rotation.z).toBeLessThan(-0.2);
    expect(rightShoulder.rotation.z).toBeGreaterThan(0.2);
    expect(player.horizontalSpeed).toBeLessThan(normalWalkSpeed * 0.94);
    expect(player.horizontalSpeed).toBeCloseTo(
      PLAYER_CONFIG.walkSpeed * PLAYER_CONFIG.carrySpeedMultiplier,
      1,
    );

    // Trigger throw whip and verify forward arm swing
    player.setCarrying(false);
    player.onThrow();
    for (let i = 0; i < 8; i += 1) {
      player.stepMovement(1 / 60, idleInput, Math.PI, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
      expect(leftElbow.rotation.x).toBeLessThanOrEqual(0);
      expect(rightElbow.rotation.x).toBeLessThanOrEqual(0);
    }
    expect(leftShoulder.rotation.x).toBeGreaterThan(-1.9);
    expect(leftShoulder.rotation.x).toBeLessThan(-0.6);

    // Recover to relaxed idle pose
    for (let i = 0; i < 60; i += 1) {
      player.stepMovement(1 / 60, idleInput, Math.PI, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
    }
    expect(leftShoulder.rotation.x).toBeGreaterThan(-0.2);
    expect(rightShoulder.rotation.x).toBeGreaterThan(-0.2);
  });

  it('picks up nearby crates, wakes stacked crates, tracks overhead, throws > 4m, drops gently, and releases on respawn', async () => {
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier, -24);
    physics.createStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 40, y: 0.5, z: 40 });

    const { ctx, prompts, pickedUp, thrown } = setupWorld(
      [
        { id: 'crate_bottom', kind: 'crate', position: [0, 0.45, 1.4] },
        { id: 'crate_top', kind: 'crate', position: [0, 1.35, 1.4] },
        { id: 'far_crate', kind: 'crate', position: [8, 0.45, 0] },
        { id: 'ball_near', kind: 'sphere', position: [-1.0, 0.45, 0.8] },
      ],
      { x: 0, y: 0.64, z: 0 },
      0,
    );

    const idleInput = createMockInput();
    // Let crates settle
    for (let i = 0; i < 30; i += 1) {
      player!.stepMovement(1 / 60, idleInput, Math.PI, -24);
      physics.step(1 / 60);
      physics.syncMeshes();
      player!.afterPhysicsStep(1 / 60);
      propSystem!.fixedUpdate(1 / 60, ctx, false, false);
      propSystem!.update(1 / 60, 1, ctx);
    }

    // Should target bottom crate and show pickup prompt (not sphere, not far crate)
    expect(propSystem!.getInteractCandidate(player!.position, player!.yaw)?.prompt).toBe(
      PROMPT_PICKUP_CRATE,
    );
    expect(prompts.at(-1)).toBe(PROMPT_PICKUP_CRATE);

    // Out-of-range vertical tolerance rejects pickup
    expect(propSystem!.getInteractCandidate({ x: 0, y: 5, z: 1.4 }, 0)).toBeNull();

    // Facing directly away at dist >= 1.3m rejects pickup
    expect(propSystem!.getInteractCandidate({ x: 0, y: 0.64, z: 0 }, Math.PI)).toBeNull();

    // Pick up crate_bottom
    propSystem!.fixedUpdate(1 / 60, ctx, true, false);
    expect(propSystem!.isHolding).toBe(true);
    expect(propSystem!.heldPropId).toBe('crate_bottom');
    expect(player!.isCarrying).toBe(true);
    expect(pickedUp).toEqual(['crate_bottom']);
    expect(prompts.at(-1)).toBe(PROMPT_THROW_CRATE);

    // Walk forward while holding; verify smooth lift, overhead tracking, and crate_top falling down
    const moveForwardInput = createMockInput({ moveY: 1 });
    for (let i = 0; i < 30; i += 1) {
      player!.stepMovement(1 / 60, moveForwardInput, Math.PI, -24);
      physics.step(1 / 60);
      physics.syncMeshes();
      player!.afterPhysicsStep(1 / 60);
      player!.update(1 / 60, 1);
      propSystem!.fixedUpdate(1 / 60, ctx, false, false);
      propSystem!.update(1 / 60, 1, ctx);
    }

    const snapshotsWhileHeld = propSystem!.getPropSnapshots();
    const heldSnap = snapshotsWhileHeld.find((s) => s.id === 'crate_bottom')!;
    const topSnap = snapshotsWhileHeld.find((s) => s.id === 'crate_top')!;
    expect(heldSnap.held).toBe(true);
    expect(heldSnap.position.y).toBeGreaterThan(player!.position.y + 0.9);
    expect(
      Math.hypot(
        heldSnap.position.x - player!.position.x,
        heldSnap.position.z - player!.position.z,
      ),
    ).toBeLessThan(0.2);
    // Stacked upper crate woke up and dropped to ground level (~0.45)
    expect(topSnap.position.y).toBeLessThan(0.65);

    // Throw crate forward (+Z since yaw = 0)
    const throwOrigin = { ...heldSnap.position };
    propSystem!.fixedUpdate(1 / 60, ctx, true, false);
    expect(propSystem!.isHolding).toBe(false);
    expect(player!.isCarrying).toBe(false);
    expect(thrown).toEqual([{ id: 'crate_bottom', dropped: false }]);

    for (let i = 0; i < 90; i += 1) {
      physics.step(1 / 60);
      physics.syncMeshes();
      propSystem!.fixedUpdate(1 / 60, ctx, false, false);
    }

    const landedSnap = propSystem!.getPropSnapshots().find((s) => s.id === 'crate_bottom')!;
    const horizDist = Math.hypot(
      landedSnap.position.x - throwOrigin.x,
      landedSnap.position.z - throwOrigin.z,
    );
    expect(horizDist).toBeGreaterThan(4.0);
    expect(landedSnap.position.y).toBeGreaterThan(0.35);
    expect(landedSnap.position.y).toBeLessThan(0.75);

    // Pick up crate_top and gently drop it with dropPressed = true
    player!.respawn({ x: 0, y: 0.64, z: 0.2 }, true);
    for (let i = 0; i < 15; i += 1) {
      physics.step(1 / 60);
      physics.syncMeshes();
      propSystem!.fixedUpdate(1 / 60, ctx, false, false);
    }
    propSystem!.fixedUpdate(1 / 60, ctx, true, false);
    expect(propSystem!.heldPropId).toBe('crate_top');

    // Wait out cooldown, then drop gently
    for (let i = 0; i < 20; i += 1) {
      propSystem!.fixedUpdate(1 / 60, ctx, false, false);
      propSystem!.update(1 / 60, 1, ctx);
    }
    const dropOrigin = {
      ...propSystem!.getPropSnapshots().find((s) => s.id === 'crate_top')!.position,
    };
    propSystem!.fixedUpdate(1 / 60, ctx, false, true);
    expect(propSystem!.isHolding).toBe(false);
    expect(thrown.at(-1)).toEqual({ id: 'crate_top', dropped: true });
    for (let i = 0; i < 60; i += 1) {
      physics.step(1 / 60);
      physics.syncMeshes();
      propSystem!.fixedUpdate(1 / 60, ctx, false, false);
    }
    const droppedSnap = propSystem!.getPropSnapshots().find((s) => s.id === 'crate_top')!;
    expect(
      Math.hypot(droppedSnap.position.x - dropOrigin.x, droppedSnap.position.z - dropOrigin.z),
    ).toBeLessThan(2.5);

    // Move near the dropped crate and pick it back up, then verify respawn releases it cleanly
    player!.respawn({ x: droppedSnap.position.x, y: 0.64, z: droppedSnap.position.z - 0.8 }, true);
    propSystem!.fixedUpdate(1 / 60, ctx, true, false);
    expect(propSystem!.isHolding).toBe(true);
    player!.respawn({ x: 0, y: 1.0, z: 0 }, false);
    expect(propSystem!.isHolding).toBe(false);
    expect(player!.isCarrying).toBe(false);
  });

  it('prevents wall-clipping when throwing directly into a close static wall', async () => {
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier, -24);
    physics.createStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 40, y: 0.5, z: 40 });
    // Solid wall at z = 1.0..2.0 right in front of the player
    physics.createStaticBox({ x: 0, y: 2.0, z: 1.5 }, { x: 10, y: 2.5, z: 0.5 });

    const { ctx } = setupWorld(
      [{ id: 'wall_crate', kind: 'crate', position: [0, 0.45, 0.7] }],
      { x: 0, y: 0.64, z: 0.35 },
      0,
    );

    propSystem!.fixedUpdate(1 / 60, ctx, true, false);
    expect(propSystem!.heldPropId).toBe('wall_crate');

    for (let i = 0; i < 20; i += 1) {
      propSystem!.fixedUpdate(1 / 60, ctx, false, false);
      propSystem!.update(1 / 60, 1, ctx);
    }

    // Throw into the wall at z = 1.0
    propSystem!.fixedUpdate(1 / 60, ctx, true, false);
    expect(propSystem!.isHolding).toBe(false);

    for (let i = 0; i < 40; i += 1) {
      physics.step(1 / 60);
      physics.syncMeshes();
    }

    const afterWallSnap = propSystem!.getPropSnapshots().find((s) => s.id === 'wall_crate')!;
    // Must stay on player side of wall (z < 1.0), never tunneling through!
    expect(afterWallSnap.position.z).toBeLessThan(1.0);
  });
});
