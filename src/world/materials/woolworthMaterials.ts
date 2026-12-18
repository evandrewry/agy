import * as THREE from 'three';

import type { ResourceTracker } from '@/world/core/ResourceTracker';
import {
  createBarclayLimestoneTexture,
  createBronzePatinaTexture,
  createTowerWindowEmissiveTexture,
  createVerdigrisCopperTexture,
} from '@/world/textures/sharedArchitecturalTextures';
import {
  createWoolworthBaseLimestoneTexture,
  createWoolworthBronzeTraceryTexture,
  createWoolworthCarvedStoneTexture,
  createWoolworthCobaltSpandrelTexture,
  createWoolworthSpireCopperTexture,
  createWoolworthTerracottaTexture,
} from '@/world/textures/woolworthTextures';

export function createWoolworthMaterials(t: ResourceTracker) {
  return {
    woolworthShaftLower: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthTerracottaTexture(t, 6, 16),
        emissive: 0xffc675,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 8, 303, 3, 8),
        emissiveIntensity: 0.68,
        roughness: 0.7,
        metalness: 0.06,
      }),
    woolworthShaftUpper: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthTerracottaTexture(t, 4, 8),
        emissive: 0xffc675,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 6, 331, 3, 5),
        emissiveIntensity: 0.68,
        roughness: 0.7,
        metalness: 0.06,
      }),
    woolworthIvory: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 4, 2),
        color: 0xf0e7d4,
        roughness: 0.76,
        metalness: 0.05,
        flatShading: true,
      }),
    woolworthVerdigris: () =>
      new THREE.MeshStandardMaterial({
        map: createVerdigrisCopperTexture(t, 3, 3),
        roughness: 0.54,
        metalness: 0.28,
        flatShading: true,
      }),
    woolworthCarvedStone: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthCarvedStoneTexture(t, 1, 1),
        roughness: 0.82,
        metalness: 0.04,
        flatShading: true,
      }),
    woolworthBaseLimestone: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthBaseLimestoneTexture(t, 4, 2),
        roughness: 0.8,
        metalness: 0.05,
        flatShading: true,
      }),
    woolworthBronzeTracery: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthBronzeTraceryTexture(t, 1, 2),
        alphaTest: 0.4,
        roughness: 0.46,
        metalness: 0.68,
        side: THREE.DoubleSide,
      }),
    woolworthCobaltGold: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthCobaltSpandrelTexture(t, 1, 1),
        roughness: 0.44,
        metalness: 0.24,
        flatShading: true,
      }),
    woolworthVerdigrisGold: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthSpireCopperTexture(t, 4, 3),
        roughness: 0.48,
        metalness: 0.34,
        flatShading: true,
      }),
    woolworthLanternGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0xffdf99,
        emissive: 0xffb84d,
        emissiveIntensity: 1.65,
        roughness: 0.28,
        flatShading: true,
      }),
    woolworthDarkBronze: () =>
      new THREE.MeshStandardMaterial({
        map: createBronzePatinaTexture(t, 1, 1),
        color: 0x3b2c1d,
        roughness: 0.42,
        metalness: 0.72,
        flatShading: true,
      }),
  } satisfies Record<string, () => THREE.Material>;
}
