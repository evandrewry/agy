import * as THREE from 'three';

import {
  type MaterialRef,
  SIGN_FINISH,
  type SignFinish,
  type SignSpec,
} from '@/world/core/Blueprint';
import type { ResourceTracker } from '@/world/core/ResourceTracker';
import type { createBarclayMaterials } from '@/world/materials/barclayMaterials';
import type { createCivicEastMaterials } from '@/world/materials/civicEastMaterials';
import type { createGarageMaterials } from '@/world/materials/garageMaterials';
import type { createInteriorMaterials } from '@/world/materials/interiorMaterials';
import type { createSharedMaterials } from '@/world/materials/sharedMaterials';
import type { createSouthLowerManhattanMaterials } from '@/world/materials/southLowerManhattanMaterials';
import type { createWoolworthMaterials } from '@/world/materials/woolworthMaterials';
import { createGlowHaloTexture, createStreetSignTexture } from '@/world/textures/streetTextures';

export type MaterialId =
  | keyof ReturnType<typeof createSharedMaterials>
  | keyof ReturnType<typeof createBarclayMaterials>
  | keyof ReturnType<typeof createWoolworthMaterials>
  | keyof ReturnType<typeof createCivicEastMaterials>
  | keyof ReturnType<typeof createInteriorMaterials>
  | keyof ReturnType<typeof createGarageMaterials>
  | keyof ReturnType<typeof createSouthLowerManhattanMaterials>;

export type MaterialFactoryMap = Partial<Record<MaterialId, () => THREE.Material>>;
export type MaterialPackFactory = (tracker: ResourceTracker) => MaterialFactoryMap;

export function getSignMaterialKey(spec: SignSpec): string {
  const finish = spec.finish ?? SIGN_FINISH.standard;
  return `${spec.label}|${spec.bg}|${spec.fg}|${spec.subtitle ?? ''}|${finish}`;
}

export function resolveSignSurface(finish: SignFinish = SIGN_FINISH.standard): {
  roughness: number;
  metalness: number;
} {
  return finish === SIGN_FINISH.marquee
    ? { roughness: 0.42, metalness: 0.35 }
    : { roughness: 0.48, metalness: 0.05 };
}

/**
 * Central lazy-cached palette of art-directed pixel-art Three.js materials.
 * Loads only the material packs required by the active LevelModule so zones can
 * be code-split cleanly while preserving strict compile-time MaterialId checks.
 */
export class MaterialLibrary {
  private readonly tracker: ResourceTracker;
  private readonly cache = new Map<MaterialId, THREE.Material>();
  private readonly signCache = new Map<string, THREE.Material>();
  private haloMaterial: THREE.SpriteMaterial | null = null;

  private readonly factories: MaterialFactoryMap;

  constructor(tracker: ResourceTracker, packs: readonly MaterialPackFactory[] = []) {
    this.tracker = tracker;
    this.factories = {};
    for (const createPack of packs) {
      Object.assign(this.factories, createPack(tracker));
    }
  }

  has(id: MaterialId): boolean {
    return Object.prototype.hasOwnProperty.call(this.factories, id);
  }

  get(ref: MaterialRef): THREE.Material {
    if (typeof ref !== 'string') {
      return this.getSignMaterial(ref.sign);
    }

    let mat = this.cache.get(ref);
    if (!mat) {
      const factory = this.factories[ref];
      if (!factory) {
        throw new Error(
          `Material "${ref}" is not registered in the active level's material packs.`,
        );
      }
      mat = this.tracker.trackMaterial(factory());
      this.cache.set(ref, mat);
    }
    return mat;
  }

  getSignMaterial(spec: SignSpec): THREE.Material {
    const key = getSignMaterialKey(spec);
    let mat = this.signCache.get(key);
    if (!mat) {
      const tex = createStreetSignTexture(
        this.tracker,
        spec.label,
        spec.bg,
        spec.fg,
        spec.subtitle,
      );
      const { roughness, metalness } = resolveSignSurface(spec.finish);
      mat = this.tracker.trackMaterial(
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness,
          metalness,
        }),
      );
      this.signCache.set(key, mat);
    }
    return mat;
  }

  getHaloSpriteMaterial(): THREE.SpriteMaterial {
    if (!this.haloMaterial) {
      const haloTex = createGlowHaloTexture(this.tracker);
      this.haloMaterial = this.tracker.trackMaterial(
        new THREE.SpriteMaterial({
          map: haloTex,
          color: 0xffd084,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
        }),
      );
    }
    return this.haloMaterial;
  }
}
