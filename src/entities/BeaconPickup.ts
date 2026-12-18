import * as THREE from 'three';
import type { Vector3Like } from '@/types/game';
import type { Entity } from './Entity';

export class BeaconPickup implements Entity {
  readonly id: string;
  readonly label: string;
  readonly object3D: THREE.Group;
  readonly worldPosition: THREE.Vector3;

  private readonly coreMesh: THREE.Mesh;
  private readonly ringMesh: THREE.Mesh;
  private readonly plinthMesh: THREE.Mesh;
  private readonly coreMaterial: THREE.MeshStandardMaterial;
  private readonly ringMaterial: THREE.MeshStandardMaterial;
  private readonly plinthMaterial: THREE.MeshStandardMaterial;
  private readonly geometries: THREE.BufferGeometry[] = [];

  private collectedState = false;
  private elapsed: number;

  constructor(id: string, label: string, position: Vector3Like, phaseOffset = 0) {
    this.id = id;
    this.label = label;
    this.elapsed = phaseOffset;
    this.worldPosition = new THREE.Vector3(position.x, position.y, position.z);

    this.object3D = new THREE.Group();
    this.object3D.name = `Beacon_${id}`;
    this.object3D.position.copy(this.worldPosition);

    const plinthGeo = new THREE.CylinderGeometry(0.68, 0.78, 0.1, 20);
    const coreGeo = new THREE.OctahedronGeometry(0.36, 0);
    const ringGeo = new THREE.TorusGeometry(0.56, 0.045, 10, 28);
    this.geometries.push(plinthGeo, coreGeo, ringGeo);

    this.plinthMaterial = new THREE.MeshStandardMaterial({
      color: 0x3b414c,
      roughness: 0.7,
      metalness: 0.25,
    });
    this.coreMaterial = new THREE.MeshStandardMaterial({
      color: 0xf4a236,
      emissive: 0xc96b10,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.3,
    });
    this.ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xf2dfd0,
      roughness: 0.3,
      metalness: 0.7,
    });

    this.plinthMesh = new THREE.Mesh(plinthGeo, this.plinthMaterial);
    this.plinthMesh.position.y = 0.05;
    this.plinthMesh.receiveShadow = true;

    this.coreMesh = new THREE.Mesh(coreGeo, this.coreMaterial);
    this.coreMesh.position.y = 1.05;
    this.coreMesh.castShadow = true;

    this.ringMesh = new THREE.Mesh(ringGeo, this.ringMaterial);
    this.ringMesh.position.y = 1.05;
    this.ringMesh.rotation.x = Math.PI * 0.35;
    this.ringMesh.castShadow = true;

    this.object3D.add(this.plinthMesh, this.coreMesh, this.ringMesh);
  }

  get isCollected(): boolean {
    return this.collectedState;
  }

  canCollect(playerPos: THREE.Vector3, interactPressed: boolean): boolean {
    if (this.collectedState) return false;
    const dx = playerPos.x - this.worldPosition.x;
    const dy = playerPos.y - (this.worldPosition.y + 0.95);
    const dz = playerPos.z - this.worldPosition.z;
    const distSq = dx * dx + dy * dy + dz * dz;

    if (distSq <= 1.65 * 1.65) return true;
    return interactPressed && distSq <= 2.6 * 2.6;
  }

  collect(): void {
    if (this.collectedState) return;
    this.collectedState = true;
    this.coreMesh.visible = false;
    this.ringMesh.visible = false;
    this.plinthMaterial.color.setHex(0x69707a);
  }

  reset(): void {
    this.collectedState = false;
    this.coreMesh.visible = true;
    this.ringMesh.visible = true;
    this.plinthMaterial.color.setHex(0x3b414c);
  }

  update(dt: number): void {
    if (this.collectedState) return;
    this.elapsed += dt;
    const bobY = 1.05 + Math.sin(this.elapsed * 2.6) * 0.14;
    this.coreMesh.position.y = bobY;
    this.coreMesh.rotation.y += dt * 1.4;
    this.ringMesh.position.y = bobY;
    this.ringMesh.rotation.z += dt * 1.8;
    this.ringMesh.rotation.y += dt * 0.7;
  }

  dispose(): void {
    this.object3D.removeFromParent();
    for (const geo of this.geometries) {
      geo.dispose();
    }
    this.coreMaterial.dispose();
    this.ringMaterial.dispose();
    this.plinthMaterial.dispose();
  }
}
