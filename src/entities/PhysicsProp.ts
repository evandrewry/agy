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
  private readonly spawnPosition: Vector3Like;
  private readonly physics: PhysicsWorld;

  constructor(physics: PhysicsWorld, options: PhysicsPropOptions) {
    this.id = options.id;
    this.kind = options.kind;
    this.physics = physics;
    this.spawnPosition = { ...options.position };

    if (options.kind === 'crate') {
      const half = options.halfExtent ?? 0.5;
      const created = physics.createDynamicBox(options.position, {
        x: half,
        y: half,
        z: half,
      });
      this.body = created.body;
    } else {
      const radius = options.radius ?? 0.55;
      const created = physics.createDynamicSphere(options.position, radius);
      this.body = created.body;
    }

    this.object3D = new THREE.Mesh(options.geometry, options.material);
    this.object3D.position.set(options.position.x, options.position.y, options.position.z);
    this.object3D.castShadow = true;
    this.object3D.receiveShadow = true;

    physics.registerBodyMeshSync(this.body, this.object3D);
  }

  fixedUpdate(): void {
    const pos = this.body.translation();
    if (pos.y < PLAYER_CONFIG.respawnBelowY) {
      this.resetToSpawn();
    }
  }

  resetToSpawn(): void {
    this.body.setTranslation(this.spawnPosition, true);
    this.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  }

  dispose(): void {
    this.physics.removeBody(this.body);
    this.object3D.removeFromParent();
  }
}
