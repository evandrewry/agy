import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import { PHYSICS_CONFIG } from '@/config/constants';
import type { Vector3Like } from '@/types/game';

let rapierPromise: Promise<typeof RAPIER> | null = null;

export async function initRapier(): Promise<typeof RAPIER> {
  if (!rapierPromise) {
    rapierPromise = RAPIER.init().then(() => RAPIER);
  }
  return rapierPromise;
}

export const COLLISION_GROUP = {
  world: 0x0001,
  prop: 0x0002,
  all: 0xffff,
} as const;

export function makeInteractionGroups(membership: number, filter: number): number {
  return (((membership & 0xffff) << 16) | (filter & 0xffff)) >>> 0;
}

export const COLLISION_GROUPS = {
  world: makeInteractionGroups(COLLISION_GROUP.world, COLLISION_GROUP.all),
  prop: makeInteractionGroups(COLLISION_GROUP.prop, COLLISION_GROUP.all),
  cameraRay: makeInteractionGroups(COLLISION_GROUP.all, COLLISION_GROUP.world),
} as const;

export interface DynamicBodyOptions {
  density?: number;
  friction?: number;
  restitution?: number;
  linearDamping?: number;
  angularDamping?: number;
}

export interface RaycastHit {
  distance: number;
  collider: RAPIER.Collider;
}

export class PhysicsWorld {
  readonly rapier: typeof RAPIER;
  readonly world: RAPIER.World;
  private readonly baseGravityY: number;
  private currentGravityScale = 1;
  private readonly syncedMeshes = new Map<RAPIER.RigidBody, THREE.Object3D>();
  private readonly characterControllers = new Set<RAPIER.KinematicCharacterController>();

  constructor(rapier: typeof RAPIER, gravityY: number = PHYSICS_CONFIG.gravityY) {
    this.rapier = rapier;
    this.baseGravityY = gravityY;
    this.world = new rapier.World({ x: 0, y: gravityY, z: 0 });
  }

  get gravityScale(): number {
    return this.currentGravityScale;
  }

  setGravityScale(scale: number): void {
    if (!Number.isFinite(scale)) return;
    this.currentGravityScale = Math.min(3.0, Math.max(0.1, scale));
    this.world.gravity = {
      x: 0,
      y: this.baseGravityY * this.currentGravityScale,
      z: 0,
    };
  }

  get bodyCount(): number {
    return this.world.bodies.len();
  }

  refreshBroadphase(): void {
    // Rapier 0.21 leaves BroadPhaseBvh stale for 1 tick when stepping with dt = 0
    // after removing and adding static bodies; an epsilon step flushes queries immediately.
    const prevTimestep = this.world.timestep;
    this.world.timestep = 1e-6;
    this.world.step();
    this.world.timestep = prevTimestep;
  }

  step(dt: number): void {
    if (dt <= 0) {
      this.refreshBroadphase();
      return;
    }
    this.world.timestep = dt;
    this.world.step();
  }

  createStaticBox(
    position: Vector3Like,
    halfExtents: Vector3Like,
    rotationEuler?: Vector3Like,
    collisionGroups: number = COLLISION_GROUPS.world,
  ): { body: RAPIER.RigidBody; collider: RAPIER.Collider } {
    const bodyDesc = this.rapier.RigidBodyDesc.fixed().setTranslation(
      position.x,
      position.y,
      position.z,
    );

    if (rotationEuler) {
      const quat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(rotationEuler.x, rotationEuler.y, rotationEuler.z),
      );
      bodyDesc.setRotation({ x: quat.x, y: quat.y, z: quat.z, w: quat.w });
    }

    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = this.rapier.ColliderDesc.cuboid(
      halfExtents.x,
      halfExtents.y,
      halfExtents.z,
    )
      .setFriction(0.7)
      .setCollisionGroups(collisionGroups);
    const collider = this.world.createCollider(colliderDesc, body);
    return { body, collider };
  }

  createDynamicBox(
    position: Vector3Like,
    halfExtents: Vector3Like,
    options: DynamicBodyOptions = {},
  ): { body: RAPIER.RigidBody; collider: RAPIER.Collider } {
    const bodyDesc = this.rapier.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z)
      .setLinearDamping(options.linearDamping ?? 0.25)
      .setAngularDamping(options.angularDamping ?? 0.35);

    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = this.rapier.ColliderDesc.cuboid(
      halfExtents.x,
      halfExtents.y,
      halfExtents.z,
    )
      .setDensity(options.density ?? 1.2)
      .setFriction(options.friction ?? 0.65)
      .setRestitution(options.restitution ?? 0.12)
      .setCollisionGroups(COLLISION_GROUPS.prop);

    const collider = this.world.createCollider(colliderDesc, body);
    return { body, collider };
  }

  createDynamicSphere(
    position: Vector3Like,
    radius: number,
    options: DynamicBodyOptions = {},
  ): { body: RAPIER.RigidBody; collider: RAPIER.Collider } {
    const bodyDesc = this.rapier.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z)
      .setLinearDamping(options.linearDamping ?? 0.15)
      .setAngularDamping(options.angularDamping ?? 0.2);

    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = this.rapier.ColliderDesc.ball(radius)
      .setDensity(options.density ?? 1.0)
      .setFriction(options.friction ?? 0.55)
      .setRestitution(options.restitution ?? 0.45)
      .setCollisionGroups(COLLISION_GROUPS.prop);

    const collider = this.world.createCollider(colliderDesc, body);
    return { body, collider };
  }

  createKinematicCapsule(
    position: Vector3Like,
    halfHeight: number,
    radius: number,
  ): { body: RAPIER.RigidBody; collider: RAPIER.Collider } {
    const bodyDesc = this.rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(
      position.x,
      position.y,
      position.z,
    );
    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = this.rapier.ColliderDesc.capsule(halfHeight, radius);
    const collider = this.world.createCollider(colliderDesc, body);
    return { body, collider };
  }

  createCharacterController(offset: number): RAPIER.KinematicCharacterController {
    const controller = this.world.createCharacterController(offset);
    this.characterControllers.add(controller);
    return controller;
  }

  castRay(
    origin: Vector3Like,
    direction: Vector3Like,
    maxDistance: number,
    excludeCollider?: RAPIER.Collider,
    filterGroups?: number,
  ): RaycastHit | null {
    const len = Math.hypot(direction.x, direction.y, direction.z);
    if (len < 1e-6 || maxDistance <= 0) return null;

    const ray = new this.rapier.Ray(origin, {
      x: direction.x / len,
      y: direction.y / len,
      z: direction.z / len,
    });

    const hit = this.world.castRay(
      ray,
      maxDistance,
      true,
      undefined,
      filterGroups,
      excludeCollider,
    );
    if (!hit) return null;

    return {
      distance: hit.timeOfImpact,
      collider: hit.collider,
    };
  }

  registerBodyMeshSync(body: RAPIER.RigidBody, mesh: THREE.Object3D): void {
    this.syncedMeshes.set(body, mesh);
  }

  unregisterBodyMeshSync(body: RAPIER.RigidBody): void {
    this.syncedMeshes.delete(body);
  }

  syncMeshes(): void {
    for (const [body, mesh] of this.syncedMeshes) {
      const pos = body.translation();
      const rot = body.rotation();
      mesh.position.set(pos.x, pos.y, pos.z);
      mesh.quaternion.set(rot.x, rot.y, rot.z, rot.w);
    }
  }

  removeBody(body: RAPIER.RigidBody): void {
    this.syncedMeshes.delete(body);
    this.world.removeRigidBody(body);
  }

  getDebugBuffers(): RAPIER.DebugRenderBuffers {
    return this.world.debugRender();
  }

  dispose(): void {
    this.syncedMeshes.clear();
    for (const controller of this.characterControllers) {
      this.world.removeCharacterController(controller);
    }
    this.characterControllers.clear();
    this.world.free();
  }
}
