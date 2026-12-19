import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import { PLAYER_CONFIG } from '@/config/constants';
import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import type { Vector3Like } from '@/types/game';
import type { Entity } from './Entity';

export type PhysicsPropKind = 'crate' | 'sphere';

export interface PhysicsPropOptions {
  id: string;
  kind: PhysicsPropKind;
  position: Vector3Like;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  halfExtent?: number;
  radius?: number;
}

export class PhysicsProp implements Entity {
  readonly id: string;
  readonly kind: PhysicsPropKind;
  readonly object3D: THREE.Mesh;
  readonly body: RAPIER.RigidBody;
  readonly collider: RAPIER.Collider;
  readonly halfExtent: number;
  private readonly spawnPosition: Vector3Like;
  private readonly physics: PhysicsWorld;
  private held = false;

  constructor(physics: PhysicsWorld, options: PhysicsPropOptions) {
    this.id = options.id;
    this.kind = options.kind;
    this.physics = physics;
    this.spawnPosition = { ...options.position };

    if (options.kind === 'crate') {
      const half = options.halfExtent ?? 0.5;
      this.halfExtent = half;
      const created = physics.createDynamicBox(options.position, {
        x: half,
        y: half,
        z: half,
      });
      this.body = created.body;
      this.collider = created.collider;
    } else {
      const radius = options.radius ?? 0.55;
      this.halfExtent = radius;
      const created = physics.createDynamicSphere(options.position, radius);
      this.body = created.body;
      this.collider = created.collider;
    }

    this.object3D = new THREE.Mesh(options.geometry, options.material);
    this.object3D.position.set(options.position.x, options.position.y, options.position.z);
    this.object3D.castShadow = true;
    this.object3D.receiveShadow = true;

    physics.registerBodyMeshSync(this.body, this.object3D);
  }

  get isHeld(): boolean {
    return this.held;
  }

  setHeld(): void {
    if (this.held) return;
    this.held = true;
    this.physics.unregisterBodyMeshSync(this.body);
    this.collider.setEnabled(false);
    this.body.setEnabled(false);
  }

  release(
    position: Vector3Like,
    rotation: { x: number; y: number; z: number; w: number },
    linvel: Vector3Like,
    angvel: Vector3Like,
  ): void {
    this.held = false;
    this.body.setTranslation(position, true);
    this.body.setRotation(rotation, true);
    this.body.setLinvel(linvel, true);
    this.body.setAngvel(angvel, true);
    this.collider.setEnabled(true);
    this.body.setEnabled(true);
    this.physics.registerBodyMeshSync(this.body, this.object3D);
    this.object3D.position.set(position.x, position.y, position.z);
    this.object3D.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
  }

  fixedUpdate(): void {
    if (this.held) return;
    const pos = this.body.translation();
    if (pos.y < PLAYER_CONFIG.respawnBelowY) {
      this.resetToSpawn();
    }
  }

  resetToSpawn(): void {
    if (this.held) {
      this.held = false;
      this.collider.setEnabled(true);
      this.body.setEnabled(true);
      this.physics.registerBodyMeshSync(this.body, this.object3D);
    }
    this.body.setTranslation(this.spawnPosition, true);
    this.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  }

  dispose(): void {
    this.held = false;
    this.physics.removeBody(this.body);
    this.object3D.removeFromParent();
  }
}
