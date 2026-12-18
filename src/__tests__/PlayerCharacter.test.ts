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
    const torso = player.object3D.getObjectByName('HeroineTorso');
    const backpack = player.object3D.getObjectByName('HeroineBackpack');
    const braidRoot = player.object3D.getObjectByName('HeroineBraidRoot');
    const braidMid = player.object3D.getObjectByName('HeroineBraidMid');
    const braidTip = player.object3D.getObjectByName('HeroineBraidTip');
    const leftHolster = player.object3D.getObjectByName('LeftHolster');
    const rightHolster = player.object3D.getObjectByName('RightHolster');

    expect(visualRoot).toBeDefined();
    expect(torso).toBeDefined();
    expect(backpack).toBeDefined();
    expect(braidRoot).toBeDefined();
    expect(braidMid).toBeDefined();
    expect(braidTip).toBeDefined();
    expect(leftHolster).toBeDefined();
    expect(rightHolster).toBeDefined();

    const idleInput = createMockInput({
      moveX: 0,
      moveY: 0,
      sprint: false,
      jumpJustPressed: false,
    });

    // Settle onto static ground
    for (let i = 0; i < 20; i += 1) {
      player.stepMovement(1 / 60, idleInput, 0, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
    }
    expect(player.isGrounded).toBe(true);

    // Sprint forward and confirm articulated braid lifts back & swings
    const sprintInput = createMockInput({
      moveX: 0,
      moveY: 1,
      sprint: true,
      jumpJustPressed: false,
    });
    for (let i = 0; i < 25; i += 1) {
      player.stepMovement(1 / 60, sprintInput, 0, -24);
      physics.step(1 / 60);
      player.afterPhysicsStep(1 / 60);
      player.update(1 / 60, 1);
    }
    expect(player.horizontalSpeed).toBeGreaterThan(2.0);
    expect(braidRoot!.rotation.x).toBeGreaterThan(0.5);
    expect(Math.abs(braidMid!.rotation.z) + Math.abs(braidTip!.rotation.z)).toBeGreaterThan(0.01);

    // Jump and confirm braid trails upward while airborne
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

    expect(() => player?.dispose()).not.toThrow();
  });
});
