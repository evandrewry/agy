import * as THREE from 'three';

import type { ResourceTracker } from '@/world/core/ResourceTracker';
import {
  createCaissonVaultDoorTexture,
  createGarageCarBodyTexture,
  createGarageColumnBandTexture,
  createGarageConcreteFloorTexture,
  createGarageConcreteWallTexture,
  createGarageRampGrooveTexture,
  createHazardStripeTexture,
} from '@/world/textures/garageTextures';

export function createGarageMaterials(t: ResourceTracker) {
  return {
    garageFloor: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageConcreteFloorTexture(t, 8, 6),
        roughness: 0.88,
        metalness: 0.06,
      }),
    garageWall: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageConcreteWallTexture(t, 5, 2),
        roughness: 0.86,
        metalness: 0.04,
        flatShading: true,
      }),
    garageCeiling: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageConcreteWallTexture(t, 6, 4),
        color: 0x9aa0a8,
        roughness: 0.92,
        metalness: 0.02,
        flatShading: true,
      }),
    garageRampDeck: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageRampGrooveTexture(t, 1, 4),
        roughness: 0.86,
        metalness: 0.05,
      }),
    garageHazardStripe: () =>
      new THREE.MeshStandardMaterial({
        map: createHazardStripeTexture(t, 2, 1),
        roughness: 0.68,
        metalness: 0.06,
        flatShading: true,
      }),
    garageColumnP1: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageColumnBandTexture(t, '#e88b26'),
        roughness: 0.78,
        metalness: 0.04,
        flatShading: true,
      }),
    garageColumnP2: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageColumnBandTexture(t, '#2ea89c'),
        roughness: 0.78,
        metalness: 0.04,
        flatShading: true,
      }),
    garageColumnP3: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageColumnBandTexture(t, '#c7483a'),
        roughness: 0.78,
        metalness: 0.04,
        flatShading: true,
      }),
    garageFluorescentTube: () =>
      new THREE.MeshStandardMaterial({
        color: 0xeaf8ff,
        emissive: 0xdff4ff,
        emissiveIntensity: 1.35,
        roughness: 0.25,
      }),
    garageSodiumLight: () =>
      new THREE.MeshStandardMaterial({
        color: 0xffe0b2,
        emissive: 0xffb85c,
        emissiveIntensity: 1.3,
        roughness: 0.25,
      }),
    garageEvGreenGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0x9bffc8,
        emissive: 0x42f598,
        emissiveIntensity: 1.45,
        roughness: 0.22,
      }),
    garageOccupiedRedGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0xff9a9a,
        emissive: 0xff3838,
        emissiveIntensity: 1.35,
        roughness: 0.22,
      }),
    garagePipeSteel: () =>
      new THREE.MeshStandardMaterial({
        color: 0x7c848d,
        roughness: 0.44,
        metalness: 0.68,
        flatShading: true,
      }),
    garageFirePipeRed: () =>
      new THREE.MeshStandardMaterial({
        color: 0x9e2926,
        roughness: 0.48,
        metalness: 0.32,
        flatShading: true,
      }),
    garageCopperPipe: () =>
      new THREE.MeshStandardMaterial({
        color: 0x9e6340,
        roughness: 0.4,
        metalness: 0.72,
        flatShading: true,
      }),
    garageCaissonConcrete: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageConcreteWallTexture(t, 2, 2),
        color: 0x756f66,
        roughness: 0.9,
        metalness: 0.04,
        flatShading: true,
      }),
    garageVaultDoor: () =>
      new THREE.MeshStandardMaterial({
        map: createCaissonVaultDoorTexture(t),
        roughness: 0.48,
        metalness: 0.65,
        flatShading: true,
      }),
    garageCarSilver: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageCarBodyTexture(t, '#aeb6bf', '#7a828c', '#d5dde6'),
        roughness: 0.38,
        metalness: 0.56,
        flatShading: true,
      }),
    garageCarNavy: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageCarBodyTexture(t, '#273c5c', '#18263b', '#4d6a94'),
        roughness: 0.42,
        metalness: 0.45,
        flatShading: true,
      }),
    garageCarBurgundy: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageCarBodyTexture(t, '#6e232e', '#47151d', '#9c414f'),
        roughness: 0.42,
        metalness: 0.42,
        flatShading: true,
      }),
    garageCarSlate: () =>
      new THREE.MeshStandardMaterial({
        map: createGarageCarBodyTexture(t, '#4d5b61', '#313b40', '#778991'),
        roughness: 0.44,
        metalness: 0.48,
        flatShading: true,
      }),
  } satisfies Record<string, () => THREE.Material>;
}
