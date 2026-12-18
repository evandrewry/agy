import * as THREE from 'three';

import { PhysicsProp, type PhysicsPropKind } from '@/entities/PhysicsProp';
import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import type { Vector3Like } from '@/types/game';
import type { WorldSystem, WorldSystemContext } from '@/world/core/WorldSystem';

export class PhysicsPropSystem implements WorldSystem {
  readonly id = 'physics-props';

  private readonly props: PhysicsProp[] = [];
  private propGeometry!: THREE.BufferGeometry;
  private sphereGeometry!: THREE.BufferGeometry;
  private crateMaterial!: THREE.MeshStandardMaterial;
  private sphereMaterial!: THREE.MeshStandardMaterial;
  private scene: THREE.Scene | null = null;
  private physics: PhysicsWorld | null = null;
  private propCounter = 0;

  get count(): number {
    return this.props.length;
  }

  init(ctx: WorldSystemContext): void {
    this.scene = ctx.scene;
    this.physics = ctx.physics;
    this.propCounter = 0;

    this.propGeometry = ctx.tracker.trackGeometry(new THREE.BoxGeometry(0.9, 0.9, 0.9));
    this.sphereGeometry = ctx.tracker.trackGeometry(new THREE.IcosahedronGeometry(0.45, 0));
    this.crateMaterial = ctx.materials.get('woodCrate') as THREE.MeshStandardMaterial;
    this.sphereMaterial = ctx.materials.get('dynamicSphere') as THREE.MeshStandardMaterial;

    for (const spec of ctx.level.initialProps) {
      this.propCounter += 1;
      this.addProp(spec.id, spec.kind, {
        x: spec.position[0],
        y: spec.position[1],
        z: spec.position[2],
      });
    }
  }

  spawnNearPlayer(kind: PhysicsPropKind, playerPos: Vector3Like): void {
    this.propCounter += 1;
    const offsetAngle = ((this.propCounter - 1) % 8) * (Math.PI * 0.25);
    this.addProp(`spawned_${kind}_${this.propCounter}`, kind, {
      x: playerPos.x + Math.cos(offsetAngle) * 1.4,
      y: playerPos.y + 2.2,
      z: playerPos.z + Math.sin(offsetAngle) * 1.4,
    });
  }

  fixedUpdate(): void {
    for (const prop of this.props) {
      prop.fixedUpdate();
    }
  }

  dispose(): void {
    for (const prop of this.props) {
      prop.dispose();
    }
    this.props.length = 0;
    this.scene = null;
    this.physics = null;
    this.propCounter = 0;
  }

  private addProp(id: string, kind: PhysicsPropKind, position: Vector3Like): void {
    if (!this.physics || !this.scene) return;
    const prop = new PhysicsProp(this.physics, {
      id,
      kind,
      position,
      geometry: kind === 'crate' ? this.propGeometry : this.sphereGeometry,
      material: kind === 'crate' ? this.crateMaterial : this.sphereMaterial,
      halfExtent: 0.45,
      radius: 0.45,
    });
    this.props.push(prop);
    this.scene.add(prop.object3D);
  }
}
