import * as THREE from 'three';

import type { ResourceTracker } from '@/world/core/ResourceTracker';
import { createTowerWindowEmissiveTexture } from '@/world/textures/sharedArchitecturalTextures';
import {
  createBlackSteelTowerTexture,
  createEquitableFacadeTexture,
  createOculusSteelTexture,
  createPacMarbleTexture,
  createStPaulsBrownstoneTexture,
  createStPaulsSchistTexture,
  createStPaulsSteepleTexture,
  createStPaulsWindowTexture,
  createWtc3GlassTexture,
  createWtc4GlassTexture,
} from '@/world/textures/southLowerManhattanTextures';

export function createSouthLowerManhattanMaterials(t: ResourceTracker) {
  return {
    // ---------------------------------------------------------------------
    // St. Paul's Chapel (Trinity Parish, 1766)
    // ---------------------------------------------------------------------
    stPaulsSchist: () =>
      new THREE.MeshStandardMaterial({
        map: createStPaulsSchistTexture(t, 4, 2),
        roughness: 0.88,
        metalness: 0.04,
        flatShading: true,
      }),
    stPaulsBrownstone: () =>
      new THREE.MeshStandardMaterial({
        map: createStPaulsBrownstoneTexture(t, 2, 2),
        roughness: 0.82,
        metalness: 0.04,
        flatShading: true,
      }),
    stPaulsSteepleWhite: () =>
      new THREE.MeshStandardMaterial({
        map: createStPaulsSteepleTexture(t, 2, 2),
        roughness: 0.72,
        metalness: 0.04,
        flatShading: true,
      }),
    stPaulsWindowGlow: () =>
      new THREE.MeshStandardMaterial({
        map: createStPaulsWindowTexture(t, 1, 1),
        emissive: 0xffc870,
        emissiveMap: createStPaulsWindowTexture(t, 1, 1),
        emissiveIntensity: 0.58,
        roughness: 0.35,
      }),

    // ---------------------------------------------------------------------
    // World Trade Center Plaza — Oculus, PAC NYC, 3 WTC & 4 WTC
    // ---------------------------------------------------------------------
    oculusWhiteSteel: () =>
      new THREE.MeshStandardMaterial({
        map: createOculusSteelTexture(t, 2, 2),
        roughness: 0.45,
        metalness: 0.18,
        flatShading: true,
      }),
    oculusGlassGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0x2f4358,
        emissive: 0xd9a86c,
        emissiveIntensity: 0.34,
        roughness: 0.22,
        metalness: 0.38,
      }),
    pacTranslucentMarble: () =>
      new THREE.MeshStandardMaterial({
        map: createPacMarbleTexture(t, 2, 2),
        emissive: 0xffe0ad,
        emissiveMap: createPacMarbleTexture(t, 2, 2),
        emissiveIntensity: 0.48,
        roughness: 0.52,
        metalness: 0.08,
        flatShading: true,
      }),
    wtc3BracedGlass: () =>
      new THREE.MeshStandardMaterial({
        map: createWtc3GlassTexture(t, 4, 14),
        emissive: 0xffcf85,
        emissiveMap: createTowerWindowEmissiveTexture(t, 5, 10, 961, 4, 12),
        emissiveIntensity: 0.56,
        roughness: 0.32,
        metalness: 0.48,
      }),
    wtc4MirrorGlass: () =>
      new THREE.MeshStandardMaterial({
        map: createWtc4GlassTexture(t, 4, 12),
        emissive: 0xffd28c,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 10, 971, 3, 10),
        emissiveIntensity: 0.54,
        roughness: 0.26,
        metalness: 0.54,
      }),

    // ---------------------------------------------------------------------
    // Broadway South "Canyon of Heroes"
    // ---------------------------------------------------------------------
    canyonBlackSteel: () =>
      new THREE.MeshStandardMaterial({
        map: createBlackSteelTowerTexture(t, 4, 14),
        emissive: 0xffc878,
        emissiveMap: createTowerWindowEmissiveTexture(t, 5, 10, 977, 4, 12),
        emissiveIntensity: 0.56,
        roughness: 0.48,
        metalness: 0.45,
      }),
    equitableGranite: () =>
      new THREE.MeshStandardMaterial({
        map: createEquitableFacadeTexture(t, 4, 10),
        emissive: 0xffce82,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 8, 983, 4, 9),
        emissiveIntensity: 0.54,
        roughness: 0.78,
        metalness: 0.06,
      }),
    noguchiRedCube: () =>
      new THREE.MeshStandardMaterial({
        color: 0xd62822,
        roughness: 0.52,
        metalness: 0.08,
        flatShading: true,
      }),
  } satisfies Record<string, () => THREE.Material>;
}
