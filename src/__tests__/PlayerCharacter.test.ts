import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EventBus } from '@/engine/EventBus';
import type { InputManager } from '@/input/InputManager';
import { PlayerController } from '@/entities/PlayerController';
import { createPlayerTextures } from '@/entities/PlayerTextures';
import { initRapier, PhysicsWorld } from '@/physics/PhysicsWorld';
import type { GameEvents } from '@/types/events';

interface MockInputState {
  moveX: number;
  moveY: number;
  sprint: boolean;
  jumpJustPressed: boolean;
}

function createMockInput(state: MockInputState): InputManager {
  return {
    getMoveVector: () => ({ x: state.moveX, y: state.moveY }),
    isPressed: (action: string) => action === 'sprint' && state.sprint,
    wasJustPressed: (action: string) => action === 'jump' && state.jumpJustPressed,
  } as unknown as InputManager;
}

describe('PlayerCharacter', () => {
  let physics: PhysicsWorld | null = null;
  let player: PlayerController | null = null;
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
    player?.dispose();
    player = null;
    physics?.dispose();
    physics = null;
    getContextSpy?.mockRestore();
    getContextSpy = null;
  });

  it('creates 7 distinct nearest-neighbor sRGB pixel textures in createPlayerTextures()', () => {
    const textures = createPlayerTextures();

    expect(textures.all).toHaveLength(7);
    expect(textures.all).toEqual([
      textures.tankTop,
      textures.shorts,
      textures.skin,
      textures.hair,
      textures.head,
      textures.leather,
      textures.boots,
    ]);
    expect(new Set(textures.all).size).toBe(7);

    for (const tex of textures.all) {
      expect(tex.magFilter).toBe(THREE.NearestFilter);
      expect(tex.minFilter).toBe(THREE.NearestFilter);
      expect(tex.colorSpace).toBe(THREE.SRGBColorSpace);
      expect(tex.generateMipmaps).toBe(false);
      tex.dispose();
    }
  });

  it('builds Tomb Raider heroine rig parts and animates braid cleanly across walk, jump & dispose', async () => {
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier, -24);
    physics.createStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 20, y: 0.5, z: 20 });

    const bus = new EventBus<GameEvents>();
    player = new PlayerController(physics, bus, { x: 0, y: 1.0, z: 0 }, 0);

    const visualRoot = player.object3D.getObjectByName('HeroineVisualRoot');
    const hips = player.object3D.getObjectByName('HeroineHips');
    const torso = player.object3D.getObjectByName('HeroineTorso');
    const upperTorso = player.object3D.getObjectByName('HeroineUpperTorso');
    const head = player.object3D.getObjectByName('HeroineHead');
    const backpack = player.object3D.getObjectByName('HeroineBackpack');
    const braidRoot = player.object3D.getObjectByName('HeroineBraidRoot');
    const braidMid = player.object3D.getObjectByName('HeroineBraidMid');
    const braidTip = player.object3D.getObjectByName('HeroineBraidTip');
    const leftHolster = player.object3D.getObjectByName('LeftHolster');
    const rightHolster = player.object3D.getObjectByName('RightHolster');
    const leftHip = player.object3D.getObjectByName('LeftHip');
    const rightHip = player.object3D.getObjectByName('RightHip');
    const leftKnee = player.object3D.getObjectByName('LeftKnee');
    const rightKnee = player.object3D.getObjectByName('RightKnee');
    const leftAnkle = player.object3D.getObjectByName('LeftAnkle');
    const rightAnkle = player.object3D.getObjectByName('RightAnkle');
    const leftShoulder = player.object3D.getObjectByName('LeftShoulder');
    const rightShoulder = player.object3D.getObjectByName('RightShoulder');
    const leftElbow = player.object3D.getObjectByName('LeftElbow');
    const rightElbow = player.object3D.getObjectByName('RightElbow');

    expect(visualRoot).toBeDefined();
    expect(hips).toBeDefined();
    expect(torso).toBeDefined();
    expect(upperTorso).toBeDefined();
    expect(head).toBeDefined();
    expect(backpack).toBeDefined();
    expect(braidRoot).toBeDefined();
    expect(braidMid).toBeDefined();
    expect(braidTip).toBeDefined();
    expect(leftHolster).toBeDefined();
    expect(rightHolster).toBeDefined();
    expect(leftHip).toBeDefined();
    expect(rightHip).toBeDefined();
    expect(leftKnee).toBeDefined();
    expect(rightKnee).toBeDefined();
    expect(leftAnkle).toBeDefined();
    expect(rightAnkle).toBeDefined();
    expect(leftShoulder).toBeDefined();
    expect(rightShoulder).toBeDefined();
    expect(leftElbow).toBeDefined();
    expect(rightElbow).toBeDefined();

    const idleInput = createMockInput({
      moveX: 0,
      moveY: 0,
      sprint: false,
      jumpJustPressed: false,
    });

    // Settle onto static ground and verify relaxed idle stance (unlocked knees, bent elbows)
    for (let i = 0; i < 20; i += 1) {
      player.stepMovement(1 / 60, idleInput, 0, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
    }
    expect(player.isGrounded).toBe(true);
    player.object3D.updateMatrixWorld(true);
    const settledBounds = new THREE.Box3().setFromObject(player.object3D);
    const settledHeight = settledBounds.max.y - settledBounds.min.y;
    expect(settledHeight).toBeGreaterThan(1.15);
    expect(settledHeight).toBeLessThan(1.45);
    expect(Math.abs(settledBounds.min.y)).toBeLessThan(0.08);
    expect(leftKnee!.rotation.x).toBeGreaterThan(0.02);
    expect(rightKnee!.rotation.x).toBeGreaterThan(0.02);
    expect(leftElbow!.rotation.x).toBeLessThan(-0.1);
    expect(rightElbow!.rotation.x).toBeLessThan(-0.1);

    // Sprint forward and confirm anatomical joint limits, knee/elbow pumping, spine lean/twist & braid whip
    const sprintInput = createMockInput({
      moveX: 0,
      moveY: 1,
      sprint: true,
      jumpJustPressed: false,
    });
    let maxKneeBend = 0;
    let minElbowBend = 0;
    let maxTorsoTwist = 0;
    for (let i = 0; i < 45; i += 1) {
      player.stepMovement(1 / 60, sprintInput, 0, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);

      expect(leftKnee!.rotation.x).toBeGreaterThanOrEqual(0);
      expect(rightKnee!.rotation.x).toBeGreaterThanOrEqual(0);
      expect(leftElbow!.rotation.x).toBeLessThanOrEqual(0);
      expect(rightElbow!.rotation.x).toBeLessThanOrEqual(0);

      maxKneeBend = Math.max(maxKneeBend, leftKnee!.rotation.x, rightKnee!.rotation.x);
      minElbowBend = Math.min(minElbowBend, leftElbow!.rotation.x, rightElbow!.rotation.x);
      maxTorsoTwist = Math.max(maxTorsoTwist, Math.abs(upperTorso!.rotation.y));
    }
    expect(player.horizontalSpeed).toBeGreaterThan(2.0);
    expect(maxKneeBend).toBeGreaterThan(0.55);
    expect(minElbowBend).toBeLessThan(-0.75);
    expect(upperTorso!.rotation.x).toBeGreaterThan(0.1);
    expect(maxTorsoTwist).toBeGreaterThan(0.04);
    expect(braidRoot!.rotation.x).toBeGreaterThan(0.5);
    expect(Math.abs(braidMid!.rotation.z) + Math.abs(braidTip!.rotation.z)).toBeGreaterThan(0.01);

    // Jump and confirm knees/elbows bend expressively & braid trails upward while airborne
    const jumpInput = createMockInput({
      moveX: 0,
      moveY: 0,
      sprint: false,
      jumpJustPressed: true,
    });
    player.stepMovement(1 / 60, jumpInput, 0, -24);
    physics.step(1 / 60);
    player.afterPhysicsStep(1 / 60);
    player.update(1 / 60, 1);

    // While rising rapidly after jump takeoff, braid drops tighter toward the pack;
    // once falling downward, it trails upward behind her.
    for (let i = 0; i < 6; i += 1) {
      player.stepMovement(1 / 60, idleInput, 0, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
    }
    expect(player.isGrounded).toBe(false);
    expect(Math.max(leftKnee!.rotation.x, rightKnee!.rotation.x)).toBeGreaterThan(0.45);
    expect(Math.min(leftElbow!.rotation.x, rightElbow!.rotation.x)).toBeLessThan(-0.5);
    const ascentPitch = braidRoot!.rotation.x;

    for (let i = 0; i < 30; i += 1) {
      player.stepMovement(1 / 60, idleInput, 0, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
    }
    expect(player.isGrounded).toBe(false);
    expect(braidRoot!.rotation.x).toBeGreaterThan(ascentPitch);
    expect(braidRoot!.rotation.x).toBeGreaterThan(0.45);

    // Continue falling until touchdown to verify landing knee-crouch absorption & recovery
    let minHipsYOnLand = 0;
    let maxKneeOnLand = 0;
    for (let i = 0; i < 60; i += 1) {
      player.stepMovement(1 / 60, idleInput, 0, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
      if (player.isGrounded) {
        minHipsYOnLand = Math.min(minHipsYOnLand, hips!.position.y);
        maxKneeOnLand = Math.max(maxKneeOnLand, leftKnee!.rotation.x, rightKnee!.rotation.x);
      }
    }
    expect(player.isGrounded).toBe(true);
    expect(minHipsYOnLand).toBeLessThan(-0.015);
    expect(maxKneeOnLand).toBeGreaterThan(0.25);

    // Wait for crouch recovery back toward upright idle height
    for (let i = 0; i < 60; i += 1) {
      player.stepMovement(1 / 60, idleInput, 0, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
    }
    expect(hips!.position.y).toBeGreaterThan(minHipsYOnLand + 0.01);

    expect(() => player?.dispose()).not.toThrow();
  });
});
