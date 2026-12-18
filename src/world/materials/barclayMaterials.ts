import * as THREE from 'three';

import type { ResourceTracker } from '@/world/core/ResourceTracker';
import {
  createAddressTenTexture,
  createAwningStripeTexture,
  createBarclayShaftTexture,
  createBronzeLatticeTexture,
  createChurch90PostOfficeTexture,
  createChurch100CurtainWallTexture,
  createColonnadeFloorTexture,
  createFourSeasonsLimestoneTexture,
  createPlazaPaverTexture,
  createSevenWtcGlassTexture,
  createTealMosaicTexture,
  createTransportationFacadeTexture,
} from '@/world/textures/barclayTextures';
import { createIvyTexture, createWaterTileTexture } from '@/world/textures/natureTextures';
import {
  createBarclayLimestoneTexture,
  createBronzePatinaTexture,
  createDarkGranitePlinthTexture,
  createFederalLimestoneTexture,
  createStPetersGraniteTexture,
  createTowerWindowEmissiveTexture,
} from '@/world/textures/sharedArchitecturalTextures';
import { createWoodSlatTexture } from '@/world/textures/streetTextures';

export function createBarclayMaterials(t: ResourceTracker) {
  return {
    // ---------------------------------------------------------------------
    // 10 Barclay Street (Barclay Tower)
    // ---------------------------------------------------------------------
    barclayLimestone: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 3, 2),
        roughness: 0.84,
        metalness: 0.04,
        flatShading: true,
      }),
    barclayPlinth: () =>
      new THREE.MeshStandardMaterial({
        map: createDarkGranitePlinthTexture(t, 1, 1),
        roughness: 0.56,
        metalness: 0.14,
        flatShading: true,
      }),
    barclayBronze: () =>
      new THREE.MeshStandardMaterial({
        map: createBronzePatinaTexture(t, 1, 1),
        roughness: 0.45,
        metalness: 0.65,
        flatShading: true,
      }),
    barclayBrass: () =>
      new THREE.MeshStandardMaterial({
        color: 0xd4a957,
        roughness: 0.34,
        metalness: 0.82,
        flatShading: true,
      }),
    barclayGlass: () =>
      new THREE.MeshPhysicalMaterial({
        color: 0x6f94b0,
        roughness: 0.18,
        metalness: 0.14,
        transparent: true,
        opacity: 0.46,
      }),
    barclayCoffer: () =>
      new THREE.MeshStandardMaterial({
        color: 0xcfc2ae,
        roughness: 0.88,
        metalness: 0.02,
        flatShading: true,
      }),
    barclayLanternGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0xffd794,
        emissive: 0xffb347,
        emissiveIntensity: 1.7,
        roughness: 0.3,
        flatShading: true,
      }),
    barclayLattice: () =>
      new THREE.MeshStandardMaterial({
        map: createBronzeLatticeTexture(t, 5, 1),
        alphaTest: 0.4,
        roughness: 0.5,
        metalness: 0.65,
        side: THREE.DoubleSide,
      }),
    barclayColonnadeFloor: () =>
      new THREE.MeshStandardMaterial({
        map: createColonnadeFloorTexture(t, 6, 2),
        roughness: 0.45,
        metalness: 0.08,
      }),
    barclayDrapery: () =>
      new THREE.MeshStandardMaterial({
        color: 0xd9cdb8,
        emissive: 0x3b2c1a,
        emissiveIntensity: 0.2,
        roughness: 0.8,
        metalness: 0.04,
        flatShading: true,
      }),
    barclayLobbyGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0x3b2e22,
        emissive: 0xe6a85c,
        emissiveIntensity: 0.65,
        roughness: 0.6,
      }),
    barclayLobbyDesk: () =>
      new THREE.MeshStandardMaterial({
        color: 0x6b4b32,
        emissive: 0x452b16,
        emissiveIntensity: 0.38,
        roughness: 0.52,
        flatShading: true,
      }),
    barclayAddressTen: () =>
      new THREE.MeshStandardMaterial({
        map: createAddressTenTexture(t),
        alphaTest: 0.4,
        roughness: 0.3,
        metalness: 0.78,
        emissive: 0x6b511b,
        emissiveIntensity: 0.32,
      }),
    barclayMosaic: () =>
      new THREE.MeshStandardMaterial({
        map: createTealMosaicTexture(t, 2, 2),
        roughness: 0.36,
        metalness: 0.16,
      }),
    barclayWater: () =>
      new THREE.MeshStandardMaterial({
        map: createWaterTileTexture(t, 2, 2),
        emissive: 0x1b5c63,
        emissiveIntensity: 0.55,
        roughness: 0.2,
        metalness: 0.25,
      }),
    barclayMiterGlass: () =>
      new THREE.MeshStandardMaterial({
        color: 0x4f6f8f,
        emissive: 0x1e2c3b,
        emissiveIntensity: 0.25,
        roughness: 0.28,
        metalness: 0.35,
        flatShading: true,
      }),
    barclayPenthouse: () =>
      new THREE.MeshStandardMaterial({
        color: 0xa69884,
        roughness: 0.82,
        metalness: 0.16,
        flatShading: true,
      }),
    barclayShaftLower: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayShaftTexture(t, 6, 16),
        emissive: 0xffc675,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 8, 101, 6, 8),
        emissiveIntensity: 0.74,
        roughness: 0.72,
        metalness: 0.1,
      }),
    barclayShaftBay: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayShaftTexture(t, 1, 16),
        emissive: 0xffc675,
        emissiveMap: createTowerWindowEmissiveTexture(t, 2, 8, 113, 1, 8),
        emissiveIntensity: 0.72,
        roughness: 0.68,
        metalness: 0.12,
      }),
    barclayShaftSetback1: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayShaftTexture(t, 5, 6),
        emissive: 0xffc675,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 6, 127, 4, 4),
        emissiveIntensity: 0.72,
        roughness: 0.72,
        metalness: 0.1,
      }),
    barclayShaftSetback2: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayShaftTexture(t, 3, 4),
        emissive: 0xffc675,
        emissiveMap: createTowerWindowEmissiveTexture(t, 3, 4, 139, 3, 3),
        emissiveIntensity: 0.7,
        roughness: 0.72,
        metalness: 0.1,
      }),

    // ---------------------------------------------------------------------
    // Four Seasons Hotel & 30 Park Place Annex
    // ---------------------------------------------------------------------
    fourSeasonsShaft: () =>
      new THREE.MeshStandardMaterial({
        map: createFourSeasonsLimestoneTexture(t, 6, 18),
        emissive: 0xffc675,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 8, 202, 4, 9),
        emissiveIntensity: 0.72,
        roughness: 0.76,
        metalness: 0.06,
      }),
    fourSeasonsSetback: () =>
      new THREE.MeshStandardMaterial({
        map: createFourSeasonsLimestoneTexture(t, 4, 4),
        emissive: 0xffc675,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 5, 223, 3, 3),
        emissiveIntensity: 0.72,
        roughness: 0.76,
        metalness: 0.06,
      }),
    fourSeasonsLimestone: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 4, 2),
        color: 0xe6dcc9,
        roughness: 0.84,
        metalness: 0.04,
        flatShading: true,
      }),
    fourSeasonsGranite: () =>
      new THREE.MeshStandardMaterial({
        map: createStPetersGraniteTexture(t, 2, 1),
        roughness: 0.68,
        metalness: 0.06,
        flatShading: true,
      }),
    fourSeasonsGlass: () =>
      new THREE.MeshPhysicalMaterial({
        color: 0x6285a1,
        roughness: 0.18,
        metalness: 0.2,
        transparent: true,
        opacity: 0.56,
      }),
    fourSeasonsLobbyGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0x453423,
        emissive: 0xe8ad5e,
        emissiveIntensity: 0.75,
        roughness: 0.55,
      }),
    fourSeasonsMarqueeGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0xfff0d4,
        emissive: 0xffd28e,
        emissiveIntensity: 1.05,
        roughness: 0.35,
      }),
    fourSeasonsAwning: () =>
      new THREE.MeshStandardMaterial({
        map: createAwningStripeTexture(t, 2, 1),
        roughness: 0.8,
        metalness: 0.04,
        flatShading: true,
      }),
    fourSeasonsUmbrella: () =>
      new THREE.MeshStandardMaterial({
        color: 0xdccdb3,
        roughness: 0.84,
        flatShading: true,
      }),
    fourSeasonsTableWhite: () =>
      new THREE.MeshStandardMaterial({
        color: 0xe3dfd5,
        roughness: 0.58,
        metalness: 0.12,
        flatShading: true,
      }),
    fourSeasonsPinnacle: () =>
      new THREE.MeshStandardMaterial({
        color: 0xe6d8be,
        emissive: 0xffe4ad,
        emissiveIntensity: 0.35,
        roughness: 0.55,
        flatShading: true,
      }),
    flagUs: () =>
      new THREE.MeshStandardMaterial({
        color: 0x9e2330,
        roughness: 0.78,
        flatShading: true,
      }),
    flagCanada: () =>
      new THREE.MeshStandardMaterial({
        color: 0xc21b2b,
        roughness: 0.78,
        flatShading: true,
      }),
    flagNavy: () =>
      new THREE.MeshStandardMaterial({
        color: 0x1a2d4c,
        roughness: 0.78,
        flatShading: true,
      }),
    annexIvy: () =>
      new THREE.MeshStandardMaterial({
        map: createIvyTexture(t, 3, 2),
        roughness: 0.9,
        flatShading: true,
      }),

    // ---------------------------------------------------------------------
    // Public Plaza Park
    // ---------------------------------------------------------------------
    plazaPavers: () =>
      new THREE.MeshStandardMaterial({
        map: createPlazaPaverTexture(t, 5, 6),
        roughness: 0.68,
        metalness: 0.06,
      }),
    plazaOculus: () =>
      new THREE.MeshStandardMaterial({
        color: 0x565b61,
        roughness: 0.56,
        metalness: 0.08,
        flatShading: true,
      }),
    plazaCastStone: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 4, 2),
        color: 0xc2b7a5,
        roughness: 0.85,
        flatShading: true,
      }),
    plazaSoil: () =>
      new THREE.MeshStandardMaterial({
        color: 0x3b2f24,
        roughness: 0.95,
      }),

    // ---------------------------------------------------------------------
    // 225 Broadway, St. Peter's Church & West Skyline
    // ---------------------------------------------------------------------
    transportationLimestone: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 3, 2),
        color: 0xd9cbb5,
        roughness: 0.82,
        metalness: 0.04,
        flatShading: true,
      }),
    transportationShaft: () =>
      new THREE.MeshStandardMaterial({
        map: createTransportationFacadeTexture(t, 5, 13),
        emissive: 0xffc675,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 8, 404, 3, 7),
        emissiveIntensity: 0.65,
        roughness: 0.78,
        metalness: 0.05,
      }),
    transportationStorefront: () =>
      new THREE.MeshStandardMaterial({
        color: 0x2f3b47,
        emissive: 0x99703b,
        emissiveIntensity: 0.48,
        roughness: 0.28,
        metalness: 0.25,
      }),
    stPetersGranite: () =>
      new THREE.MeshStandardMaterial({
        map: createStPetersGraniteTexture(t, 4, 2),
        roughness: 0.84,
        metalness: 0.04,
        flatShading: true,
      }),
    stPetersSmoothGranite: () =>
      new THREE.MeshStandardMaterial({
        map: createStPetersGraniteTexture(t, 2, 1),
        color: 0xb2b6ba,
        roughness: 0.72,
        metalness: 0.05,
        flatShading: true,
      }),
    stPetersWoodDoor: () =>
      new THREE.MeshStandardMaterial({
        map: createWoodSlatTexture(t, 1, 2),
        color: 0x5c4230,
        roughness: 0.78,
        metalness: 0.06,
        flatShading: true,
      }),
    federalLimestone: () =>
      new THREE.MeshStandardMaterial({
        map: createFederalLimestoneTexture(t, 6, 8),
        emissive: 0xffc675,
        emissiveMap: createTowerWindowEmissiveTexture(t, 6, 8, 505, 3, 4),
        emissiveIntensity: 0.55,
        roughness: 0.78,
        metalness: 0.06,
      }),
    church90Limestone: () =>
      new THREE.MeshStandardMaterial({
        map: createChurch90PostOfficeTexture(t, 4, 4),
        emissive: 0xffcd7d,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 6, 511, 4, 3),
        emissiveIntensity: 0.56,
        roughness: 0.78,
        metalness: 0.06,
      }),
    church90UpperLimestone: () =>
      new THREE.MeshStandardMaterial({
        map: createChurch90PostOfficeTexture(t, 3, 5),
        emissive: 0xffcd7d,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 6, 521, 3, 4),
        emissiveIntensity: 0.54,
        roughness: 0.78,
        metalness: 0.06,
      }),
    church90CarvedStone: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 2, 2),
        color: 0xe6dfd0,
        roughness: 0.76,
        metalness: 0.04,
        flatShading: true,
      }),
    church90AluminumGrille: () =>
      new THREE.MeshStandardMaterial({
        color: 0x9aa3ad,
        roughness: 0.38,
        metalness: 0.68,
        flatShading: true,
      }),
    office100Glass: () =>
      new THREE.MeshStandardMaterial({
        map: createChurch100CurtainWallTexture(t, 5, 8),
        emissive: 0xffcf85,
        emissiveMap: createTowerWindowEmissiveTexture(t, 6, 8, 541, 4, 6),
        emissiveIntensity: 0.6,
        roughness: 0.36,
        metalness: 0.45,
      }),
    church100SpandrelMetal: () =>
      new THREE.MeshStandardMaterial({
        color: 0xc2cbd4,
        roughness: 0.34,
        metalness: 0.72,
        flatShading: true,
      }),
    sevenWtcGlass: () =>
      new THREE.MeshStandardMaterial({
        map: createSevenWtcGlassTexture(t, 6, 16),
        emissive: 0xffcf88,
        emissiveMap: createTowerWindowEmissiveTexture(t, 6, 12, 606, 3, 8),
        emissiveIntensity: 0.6,
        roughness: 0.28,
        metalness: 0.5,
      }),
    oneWtcGlass: () =>
      new THREE.MeshStandardMaterial({
        map: createSevenWtcGlassTexture(t, 4, 16),
        color: 0x89b3d9,
        emissive: 0x628eb8,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.55,
        flatShading: true,
      }),
    oneWtcSpire: () =>
      new THREE.MeshStandardMaterial({
        color: 0xc8ccd1,
        emissive: 0xdbeeff,
        emissiveIntensity: 0.55,
        roughness: 0.4,
        flatShading: true,
      }),
  } satisfies Record<string, () => THREE.Material>;
}
