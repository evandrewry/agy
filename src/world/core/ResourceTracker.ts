import type * as THREE from 'three';

/**
 * Tracks dynamically created Three.js geometries, materials, and textures
 * so scene teardown disposes every GPU allocation cleanly without leaks.
 */
export class ResourceTracker {
  private readonly geometries = new Set<THREE.BufferGeometry>();
  private readonly materials = new Set<THREE.Material>();
  private readonly textures = new Set<THREE.Texture>();
  private readonly disposables = new Set<{ dispose(): void }>();

  trackGeometry<T extends THREE.BufferGeometry>(geometry: T): T {
    this.geometries.add(geometry);
    return geometry;
  }

  trackMaterial<T extends THREE.Material>(material: T): T {
    this.materials.add(material);
    return material;
  }

  trackTexture<T extends THREE.Texture>(texture: T): T {
    this.textures.add(texture);
    return texture;
  }

  trackDisposable<T extends { dispose(): void }>(resource: T): T {
    this.disposables.add(resource);
    return resource;
  }

  disposeAll(): void {
    for (const disposable of this.disposables) {
      disposable.dispose();
    }
    this.disposables.clear();

    for (const geometry of this.geometries) {
      geometry.dispose();
    }
    this.geometries.clear();

    for (const material of this.materials) {
      material.dispose();
    }
    this.materials.clear();

    for (const texture of this.textures) {
      texture.dispose();
    }
    this.textures.clear();
  }
}
