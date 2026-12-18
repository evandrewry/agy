import * as THREE from 'three';
import type { PhysicsWorld } from './PhysicsWorld';

export class PhysicsDebugRenderer {
  readonly lineSegments: THREE.LineSegments;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.LineBasicMaterial;

  constructor(scene: THREE.Scene, initiallyVisible = false) {
    this.geometry = new THREE.BufferGeometry();
    this.material = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    this.lineSegments = new THREE.LineSegments(this.geometry, this.material);
    this.lineSegments.visible = initiallyVisible;
    this.lineSegments.frustumCulled = false;
    this.lineSegments.name = 'PhysicsDebugWireframe';
    scene.add(this.lineSegments);
  }

  get visible(): boolean {
    return this.lineSegments.visible;
  }

  setVisible(visible: boolean): void {
    this.lineSegments.visible = visible;
  }

  update(physics: PhysicsWorld): void {
    if (!this.lineSegments.visible) return;

    const { vertices, colors } = physics.getDebugBuffers();
    if (vertices.length === 0) {
      this.geometry.setDrawRange(0, 0);
      return;
    }

    const posAttr = this.geometry.getAttribute('position');
    if (posAttr instanceof THREE.BufferAttribute && posAttr.array.length === vertices.length) {
      (posAttr.array as Float32Array).set(vertices);
      posAttr.needsUpdate = true;
    } else {
      this.geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(new Float32Array(vertices), 3),
      );
    }

    const colAttr = this.geometry.getAttribute('color');
    if (colAttr instanceof THREE.BufferAttribute && colAttr.array.length === colors.length) {
      (colAttr.array as Float32Array).set(colors);
      colAttr.needsUpdate = true;
    } else {
      this.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 4));
    }

    this.geometry.setDrawRange(0, vertices.length / 3);
    this.geometry.computeBoundingSphere();
  }

  dispose(): void {
    this.lineSegments.removeFromParent();
    this.geometry.dispose();
    this.material.dispose();
  }
}
