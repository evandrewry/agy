import { afterEach, describe, expect, it } from 'vitest';
import { COLLISION_GROUPS, initRapier, PhysicsWorld } from '@/physics/PhysicsWorld';

describe('PhysicsWorld', () => {
  let physics: PhysicsWorld | null = null;

  afterEach(() => {
    physics?.dispose();
    physics = null;
  });

  it('initializes Rapier WASM, simulates gravity, and collides with static floor', async () => {
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier, -24);

    // Static floor top at y = 0.
    physics.createStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 10, y: 0.5, z: 10 });

    // Dynamic 1m cube starting at y = 4.
    const { body } = physics.createDynamicBox({ x: 0, y: 4, z: 0 }, { x: 0.5, y: 0.5, z: 0.5 });

    for (let i = 0; i < 90; i++) {
      physics.step(1 / 60);
    }

    const finalY = body.translation().y;
    expect(finalY).toBeGreaterThan(0.45);
    expect(finalY).toBeLessThan(0.6);
  });

  it('casts rays and supports excluding colliders', async () => {
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier);

    const wall = physics.createStaticBox({ x: 0, y: 1, z: -5 }, { x: 2, y: 2, z: 0.5 });
    const player = physics.createKinematicCapsule({ x: 0, y: 1, z: 0 }, 0.55, 0.38);
    physics.step(0);

    // Ray starting inside/near player aiming at wall (-Z), excluding player collider.
    const hit = physics.castRay({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }, 10, player.collider);

    expect(hit).not.toBeNull();
    expect(hit?.collider.handle).toBe(wall.collider.handle);
    expect(hit?.distance).toBeCloseTo(4.5, 2);
  });

  it('blocks character movement on prop colliders while letting cameraRay ignore props', async () => {
    const rapier = await initRapier();
    physics = new PhysicsWorld(rapier);

    physics.createStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 10, y: 0.5, z: 10 });
    const prop = physics.createStaticBox(
      { x: 0, y: 1.0, z: -2.0 },
      { x: 0.25, y: 1.0, z: 0.25 },
      undefined,
      COLLISION_GROUPS.prop,
    );
    const wall = physics.createStaticBox(
      { x: 0, y: 2.0, z: -5.0 },
      { x: 2.0, y: 2.0, z: 0.5 },
      undefined,
      COLLISION_GROUPS.world,
    );
    const player = physics.createKinematicCapsule({ x: 0, y: 1.0, z: 0 }, 0.36, 0.28);
    const controller = physics.createCharacterController(0.02);
    physics.step(0);

    // Kinematic character controller stops short of the prop collider.
    controller.computeColliderMovement(player.collider, { x: 0, y: 0, z: -3.0 });
    const resolved = controller.computedMovement();
    expect(Math.abs(resolved.z)).toBeLessThan(1.55);

    // Default raycast strikes the prop collider.
    const defaultHit = physics.castRay(
      { x: 0, y: 1.0, z: 0 },
      { x: 0, y: 0, z: -1 },
      10,
      player.collider,
    );
    expect(defaultHit?.collider.handle).toBe(prop.collider.handle);

    // Camera raycast ignores props and hits the solid world wall behind it.
    const cameraHit = physics.castRay(
      { x: 0, y: 1.0, z: 0 },
      { x: 0, y: 0, z: -1 },
      10,
      player.collider,
      COLLISION_GROUPS.cameraRay,
    );
    expect(cameraHit?.collider.handle).toBe(wall.collider.handle);
    expect(cameraHit?.distance).toBeCloseTo(4.5, 2);
  });
});
