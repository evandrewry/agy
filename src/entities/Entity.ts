import type * as THREE from 'three';

export interface Entity {
  readonly id: string;
  readonly object3D: THREE.Object3D;
  fixedUpdate?(dt: number): void;
  update?(dt: number, alpha: number): void;
  dispose(): void;
}
