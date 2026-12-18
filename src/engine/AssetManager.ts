import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { resolveAssetUrl } from '@/config/assets';

function disposeObject3DResources(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const material of materials) {
        if (material) {
          disposeMaterialTextures(material);
          material.dispose();
        }
      }
    }
  });
}

function disposeMaterialTextures(material: THREE.Material): void {
  const candidate = material as unknown as Record<string, unknown>;
  for (const key of Object.keys(candidate)) {
    const value = candidate[key];
    if (value instanceof THREE.Texture) {
      value.dispose();
    }
  }
}

export class AssetManager {
  private readonly gltfLoader = new GLTFLoader();
  private readonly textureLoader = new THREE.TextureLoader();
  private readonly gltfCache = new Map<string, Promise<GLTF>>();
  private readonly textureCache = new Map<string, Promise<THREE.Texture>>();
  private readonly proceduralTextures: THREE.Texture[] = [];

  async loadGLTF(url: string): Promise<THREE.Group> {
    const resolvedUrl = resolveAssetUrl(url);
    let pending = this.gltfCache.get(resolvedUrl);
    if (!pending) {
      pending = this.gltfLoader.loadAsync(resolvedUrl);
      this.gltfCache.set(resolvedUrl, pending);
    }
    const gltf = await pending;
    return gltf.scene.clone(true);
  }

  loadTexture(
    url: string,
    options?: { repeatX?: number; repeatY?: number },
  ): Promise<THREE.Texture> {
    const resolvedUrl = resolveAssetUrl(url);
    const cacheKey = `${resolvedUrl}:${options?.repeatX ?? 1}x${options?.repeatY ?? 1}`;
    let pending = this.textureCache.get(cacheKey);
    if (!pending) {
      pending = this.textureLoader.loadAsync(resolvedUrl).then((texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        if (options?.repeatX !== undefined || options?.repeatY !== undefined) {
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.RepeatWrapping;
          texture.repeat.set(options?.repeatX ?? 1, options?.repeatY ?? 1);
        }
        texture.needsUpdate = true;
        return texture;
      });
      this.textureCache.set(cacheKey, pending);
    }
    return pending;
  }

  /**
   * Generates a crisp procedural warm limestone courtyard tile texture
   * with subtle grain and mortar lines so surfaces retain visual depth offline.
   */
  createLimestoneTileTexture(repeatX = 14, repeatY = 14): THREE.CanvasTexture {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = '#ddd6ca';
      ctx.fillRect(0, 0, size, size);

      // Subtle mineral speckles
      for (let i = 0; i < 650; i++) {
        const x = (i * 73) % size;
        const y = (i * 139) % size;
        const alpha = 0.04 + (i % 5) * 0.01;
        ctx.fillStyle =
          i % 2 === 0 ? `rgba(110, 102, 92, ${alpha})` : `rgba(255, 252, 245, ${alpha})`;
        ctx.fillRect(x, y, 2, 2);
      }

      // Alternating warm tile variation
      ctx.fillStyle = 'rgba(202, 193, 178, 0.25)';
      ctx.fillRect(0, 0, size / 2, size / 2);
      ctx.fillRect(size / 2, size / 2, size / 2, size / 2);

      // Crisp architectural grout seams
      ctx.strokeStyle = 'rgba(130, 123, 114, 0.42)';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, size - 3, size - 3);
      ctx.beginPath();
      ctx.moveTo(size / 2, 0);
      ctx.lineTo(size / 2, size);
      ctx.moveTo(0, size / 2);
      ctx.lineTo(size, size / 2);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    this.proceduralTextures.push(texture);
    return texture;
  }

  /**
   * Generates a subtle architectural concrete/travertine texture for walls and platforms.
   */
  createArchitecturalStoneTexture(repeatX = 2, repeatY = 2): THREE.CanvasTexture {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = '#cfc8bc';
      ctx.fillRect(0, 0, size, size);

      for (let y = 0; y < size; y += 64) {
        ctx.fillStyle = y % 128 === 0 ? 'rgba(255, 250, 240, 0.14)' : 'rgba(105, 98, 88, 0.08)';
        ctx.fillRect(0, y, size, 64);
        ctx.fillStyle = 'rgba(98, 92, 84, 0.28)';
        ctx.fillRect(0, y, size, 2);
      }

      for (let i = 0; i < 420; i++) {
        const x = (i * 97) % size;
        const y = (i * 53) % size;
        ctx.fillStyle = 'rgba(90, 84, 76, 0.06)';
        ctx.fillRect(x, y, 2, 1);
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    this.proceduralTextures.push(texture);
    return texture;
  }

  /**
   * Generates a wooden/composite crate face texture for physics props.
   */
  createCrateTexture(): THREE.CanvasTexture {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = '#c58b52';
      ctx.fillRect(0, 0, size, size);

      // Horizontal planks
      ctx.fillStyle = 'rgba(130, 78, 34, 0.22)';
      for (let y = 32; y < size; y += 32) {
        ctx.fillRect(0, y, size, 2);
      }

      // Outer structural frame
      ctx.strokeStyle = '#8b572a';
      ctx.lineWidth = 22;
      ctx.strokeRect(11, 11, size - 22, size - 22);

      // Diagonal brace
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(26, size - 26);
      ctx.lineTo(size - 26, 26);
      ctx.stroke();

      // Inner trim line
      ctx.strokeStyle = 'rgba(72, 42, 18, 0.45)';
      ctx.lineWidth = 3;
      ctx.strokeRect(22, 22, size - 44, size - 44);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    this.proceduralTextures.push(texture);
    return texture;
  }

  async dispose(): Promise<void> {
    for (const texture of this.proceduralTextures) {
      texture.dispose();
    }
    this.proceduralTextures.length = 0;

    for (const pendingTex of this.textureCache.values()) {
      try {
        const tex = await pendingTex;
        tex.dispose();
      } catch {
        // Ignore failed loads during cleanup.
      }
    }
    this.textureCache.clear();

    for (const pendingGltf of this.gltfCache.values()) {
      try {
        const gltf = await pendingGltf;
        disposeObject3DResources(gltf.scene);
      } catch {
        // Ignore failed loads during cleanup.
      }
    }
    this.gltfCache.clear();
  }
}
