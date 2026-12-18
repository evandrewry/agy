import * as THREE from 'three';

import type { ResourceTracker } from '@/world/core/ResourceTracker';
import {
  createBarkTexture,
  createFoliageCardTexture,
  createWaterTileTexture,
} from '@/world/textures/natureTextures';
import { createStPetersGraniteTexture } from '@/world/textures/sharedArchitecturalTextures';
import {
  createAsphaltRoadTexture,
  createCarBodyTexture,
  createPoliceBarrierStripeTexture,
  createSidewalkTexture,
  createTrafficConeTexture,
  createWoodSlatTexture,
} from '@/world/textures/streetTextures';

export function createSharedMaterials(t: ResourceTracker) {
  return {
    downlight: () =>
      new THREE.MeshStandardMaterial({
        color: 0x1e2024,
        emissive: 0xffe4b8,
        emissiveIntensity: 0.85,
        roughness: 0.35,
      }),
    darkMetal: () =>
      new THREE.MeshStandardMaterial({
        color: 0x24282e,
        roughness: 0.52,
        metalness: 0.65,
        flatShading: true,
      }),
    goldAccent: () =>
      new THREE.MeshStandardMaterial({
        color: 0xd9b359,
        emissive: 0x6b5119,
        emissiveIntensity: 0.35,
        roughness: 0.34,
        metalness: 0.82,
        flatShading: true,
      }),
    plazaStepLight: () =>
      new THREE.MeshStandardMaterial({
        color: 0xffe6ba,
        emissive: 0xffc773,
        emissiveIntensity: 1.1,
      }),
    plazaWater: () =>
      new THREE.MeshStandardMaterial({
        map: createWaterTileTexture(t, 3, 3),
        emissive: 0x1a5666,
        emissiveIntensity: 0.58,
        roughness: 0.2,
        metalness: 0.25,
        transparent: true,
        opacity: 0.88,
      }),
    plazaSteelRod: () =>
      new THREE.MeshStandardMaterial({
        color: 0xc2c8ce,
        roughness: 0.36,
        metalness: 0.82,
        flatShading: true,
      }),
    plazaGlassShingle: () =>
      new THREE.MeshPhysicalMaterial({
        color: 0xe4f0f5,
        emissive: 0x648899,
        emissiveIntensity: 0.44,
        roughness: 0.22,
        metalness: 0.12,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        flatShading: true,
      }),
    plazaBenchWood: () =>
      new THREE.MeshStandardMaterial({
        map: createWoodSlatTexture(t, 1, 2),
        roughness: 0.82,
        flatShading: true,
      }),
    asphaltRoad: () =>
      new THREE.MeshStandardMaterial({
        map: createAsphaltRoadTexture(t, 16, 12),
        roughness: 0.9,
        metalness: 0.03,
      }),
    roadPaintWhite: () =>
      new THREE.MeshStandardMaterial({
        color: 0xdedbd2,
        roughness: 0.82,
      }),
    roadPaintYellow: () =>
      new THREE.MeshStandardMaterial({
        color: 0xd9a026,
        roughness: 0.78,
      }),
    sidewalkConcrete: () =>
      new THREE.MeshStandardMaterial({
        map: createSidewalkTexture(t, 16, 3),
        roughness: 0.86,
        metalness: 0.02,
      }),
    graniteCurb: () =>
      new THREE.MeshStandardMaterial({
        map: createStPetersGraniteTexture(t, 12, 1),
        color: 0x8d9296,
        roughness: 0.68,
        flatShading: true,
      }),
    castIron: () =>
      new THREE.MeshStandardMaterial({
        color: 0x1e2226,
        roughness: 0.5,
        metalness: 0.68,
        flatShading: true,
      }),
    lampBulb: () =>
      new THREE.MeshStandardMaterial({
        color: 0xfff3d1,
        emissive: 0xffd185,
        emissiveIntensity: 1.45,
        roughness: 0.2,
      }),
    fireHydrant: () =>
      new THREE.MeshStandardMaterial({
        color: 0xa62621,
        roughness: 0.48,
        metalness: 0.4,
        flatShading: true,
      }),
    citiBikeBlue: () =>
      new THREE.MeshStandardMaterial({
        color: 0x0f5ba7,
        roughness: 0.48,
        metalness: 0.5,
        flatShading: true,
      }),
    carTaxiBody: () =>
      new THREE.MeshStandardMaterial({
        map: createCarBodyTexture(t, true),
        roughness: 0.38,
        metalness: 0.52,
        flatShading: true,
      }),
    carTownBody: () =>
      new THREE.MeshStandardMaterial({
        map: createCarBodyTexture(t, false),
        roughness: 0.38,
        metalness: 0.52,
        flatShading: true,
      }),
    carTire: () =>
      new THREE.MeshStandardMaterial({
        color: 0x1a1c20,
        roughness: 0.9,
        flatShading: true,
      }),
    carCabinGlass: () =>
      new THREE.MeshStandardMaterial({
        color: 0x1f2833,
        roughness: 0.24,
        metalness: 0.45,
        flatShading: true,
      }),
    carHeadlight: () =>
      new THREE.MeshStandardMaterial({
        color: 0xfff2bd,
        emissive: 0xffe494,
        emissiveIntensity: 1.5,
      }),
    carTaillight: () =>
      new THREE.MeshStandardMaterial({
        color: 0xd9261c,
        emissive: 0xb81a14,
        emissiveIntensity: 1.15,
      }),
    treeBark: () =>
      new THREE.MeshStandardMaterial({
        map: createBarkTexture(t, 1, 2),
        roughness: 0.94,
        metalness: 0.02,
        flatShading: true,
      }),
    treeFoliageOlive: () =>
      new THREE.MeshStandardMaterial({
        map: createFoliageCardTexture(t, 'olive'),
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.88,
        metalness: 0.0,
      }),
    treeFoliageAutumn: () =>
      new THREE.MeshStandardMaterial({
        map: createFoliageCardTexture(t, 'autumn'),
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.88,
        metalness: 0.0,
      }),
    treeTuftOlive: () =>
      new THREE.MeshStandardMaterial({
        color: 0x35592b,
        roughness: 0.92,
        flatShading: true,
      }),
    treeTuftAutumn: () =>
      new THREE.MeshStandardMaterial({
        color: 0x875628,
        roughness: 0.92,
        flatShading: true,
      }),
    woodCrate: () =>
      new THREE.MeshStandardMaterial({
        map: createWoodSlatTexture(t, 1, 1),
        roughness: 0.84,
        metalness: 0.04,
        flatShading: true,
      }),
    dynamicSphere: () =>
      new THREE.MeshStandardMaterial({
        color: 0xc26527,
        roughness: 0.65,
        metalness: 0.16,
        flatShading: true,
      }),
    policeBarrierWood: () =>
      new THREE.MeshStandardMaterial({
        map: createPoliceBarrierStripeTexture(t),
        roughness: 0.82,
        metalness: 0.04,
        flatShading: true,
      }),
    policeBarrierBlue: () =>
      new THREE.MeshStandardMaterial({
        color: 0x133a7c,
        roughness: 0.72,
        metalness: 0.05,
        flatShading: true,
      }),
    trafficConeOrange: () =>
      new THREE.MeshStandardMaterial({
        map: createTrafficConeTexture(t),
        roughness: 0.58,
        metalness: 0.06,
        flatShading: true,
      }),
  } satisfies Record<string, () => THREE.Material>;
}
