import * as THREE from 'three';

import type { ResourceTracker } from '@/world/core/ResourceTracker';
import {
  createAquamarinaFloorTexture,
  createBronzeElevatorTexture,
  createByzantineVaultMosaicTexture,
  createCheckeredMarbleFloorTexture,
  createChiseledLimestoneTexture,
  createChurchPlasterTexture,
  createCrimsonCarpetTexture,
  createCrucifixionAltarpieceTexture,
  createDarkOakTexture,
  createGildedBooksTexture,
  createGothicSkylightTexture,
  createSkyrosMarbleTexture,
  createStainedGlassWindowTexture,
  createTamoWoodTexture,
  createTidalMarbleTexture,
  createTravertineFloorTexture,
  createWoolworthMosaicFloorTexture,
} from '@/world/textures/interiorTextures';

export function createInteriorMaterials(t: ResourceTracker) {
  return {
    // ---------------------------------------------------------------------
    // Woolworth Building First-Floor Lobby
    // ---------------------------------------------------------------------
    woolworthSkyrosMarble: () =>
      new THREE.MeshStandardMaterial({
        map: createSkyrosMarbleTexture(t, 2, 2),
        roughness: 0.42,
        metalness: 0.08,
        flatShading: true,
      }),
    woolworthLobbyFloor: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthMosaicFloorTexture(t, 7, 9),
        roughness: 0.58,
        metalness: 0.03,
      }),
    woolworthByzantineMosaic: () =>
      new THREE.MeshStandardMaterial({
        map: createByzantineVaultMosaicTexture(t, 5, 6),
        emissive: 0x5c461a,
        emissiveIntensity: 0.26,
        roughness: 0.38,
        metalness: 0.35,
        flatShading: true,
      }),
    woolworthStainedSkylight: () =>
      new THREE.MeshStandardMaterial({
        map: createGothicSkylightTexture(t, 1, 1),
        emissive: 0xffd27a,
        emissiveMap: createGothicSkylightTexture(t, 1, 1),
        emissiveIntensity: 0.85,
        roughness: 0.25,
      }),
    woolworthElevatorBronze: () =>
      new THREE.MeshStandardMaterial({
        map: createBronzeElevatorTexture(t, 1, 1),
        roughness: 0.42,
        metalness: 0.68,
        flatShading: true,
      }),
    woolworthGildedCorbel: () =>
      new THREE.MeshStandardMaterial({
        color: 0xdab458,
        emissive: 0x594112,
        emissiveIntensity: 0.28,
        roughness: 0.36,
        metalness: 0.72,
        flatShading: true,
      }),

    // ---------------------------------------------------------------------
    // 10 Barclay Street (Barclay Tower) Lobby
    // ---------------------------------------------------------------------
    barclayAquamarinaFloor: () =>
      new THREE.MeshStandardMaterial({
        map: createAquamarinaFloorTexture(t, 6, 7),
        roughness: 0.64,
        metalness: 0.02,
      }),
    barclayChiseledLimestone: () =>
      new THREE.MeshStandardMaterial({
        map: createChiseledLimestoneTexture(t, 3, 2),
        roughness: 0.74,
        metalness: 0.04,
        flatShading: true,
      }),
    barclayTamoWood: () =>
      new THREE.MeshStandardMaterial({
        map: createTamoWoodTexture(t, 2, 1),
        roughness: 0.52,
        metalness: 0.08,
        flatShading: true,
      }),
    barclayVaultPlaster: () =>
      new THREE.MeshStandardMaterial({
        color: 0xe6dac4,
        emissive: 0x45351e,
        emissiveIntensity: 0.1,
        roughness: 0.85,
        flatShading: true,
      }),
    barclayLoungeUpholstery: () =>
      new THREE.MeshStandardMaterial({
        color: 0x405456,
        roughness: 0.88,
        metalness: 0.02,
        flatShading: true,
      }),

    // ---------------------------------------------------------------------
    // Four Seasons Hotel New York Downtown Lobby
    // ---------------------------------------------------------------------
    fourSeasonsTidalMarble: () =>
      new THREE.MeshStandardMaterial({
        map: createTidalMarbleTexture(t, 2, 2),
        roughness: 0.38,
        metalness: 0.08,
        flatShading: true,
      }),
    fourSeasonsTravertineFloor: () =>
      new THREE.MeshStandardMaterial({
        map: createTravertineFloorTexture(t, 7, 7),
        roughness: 0.68,
        metalness: 0.02,
      }),
    fourSeasonsDarkOak: () =>
      new THREE.MeshStandardMaterial({
        map: createDarkOakTexture(t, 2, 1),
        roughness: 0.62,
        metalness: 0.06,
        flatShading: true,
      }),
    fourSeasonsBronzeScreen: () =>
      new THREE.MeshStandardMaterial({
        color: 0x6e5435,
        roughness: 0.38,
        metalness: 0.72,
        flatShading: true,
      }),
    fourSeasonsGildedBooks: () =>
      new THREE.MeshStandardMaterial({
        map: createGildedBooksTexture(t, 2, 1),
        emissive: 0xd9a84a,
        emissiveMap: createGildedBooksTexture(t, 2, 1),
        emissiveIntensity: 0.45,
        roughness: 0.45,
      }),
    fourSeasonsVelvet: () =>
      new THREE.MeshStandardMaterial({
        color: 0x6c6560,
        roughness: 0.92,
        metalness: 0.02,
        flatShading: true,
      }),
    fourSeasonsCutRed: () =>
      new THREE.MeshStandardMaterial({
        color: 0x661722,
        emissive: 0x3b0c12,
        emissiveIntensity: 0.4,
        roughness: 0.76,
        flatShading: true,
      }),

    // ---------------------------------------------------------------------
    // St. Peter's Roman Catholic Church Interior
    // ---------------------------------------------------------------------
    churchCreamPlaster: () =>
      new THREE.MeshStandardMaterial({
        map: createChurchPlasterTexture(t, 3, 2),
        roughness: 0.84,
        metalness: 0.02,
        flatShading: true,
      }),
    churchMarbleCheckered: () =>
      new THREE.MeshStandardMaterial({
        map: createCheckeredMarbleFloorTexture(t, 7, 10),
        roughness: 0.58,
        metalness: 0.03,
      }),
    churchSanctuaryCarpet: () =>
      new THREE.MeshStandardMaterial({
        map: createCrimsonCarpetTexture(t, 1, 10),
        roughness: 0.95,
        metalness: 0.0,
      }),
    churchOakPew: () =>
      new THREE.MeshStandardMaterial({
        map: createDarkOakTexture(t, 2, 1),
        color: 0x6b472d,
        roughness: 0.68,
        metalness: 0.04,
        flatShading: true,
      }),
    churchPewCushion: () =>
      new THREE.MeshStandardMaterial({
        color: 0x6d1b22,
        roughness: 0.94,
        metalness: 0.0,
        flatShading: true,
      }),
    churchBeauxArtsMarble: () =>
      new THREE.MeshStandardMaterial({
        map: createSkyrosMarbleTexture(t, 2, 1),
        color: 0xf4eee2,
        roughness: 0.36,
        metalness: 0.08,
        flatShading: true,
      }),
    churchCrucifixionArt: () =>
      new THREE.MeshStandardMaterial({
        map: createCrucifixionAltarpieceTexture(t),
        emissive: 0x8f6b3a,
        emissiveMap: createCrucifixionAltarpieceTexture(t),
        emissiveIntensity: 0.38,
        roughness: 0.65,
      }),
    churchStainedGlass: () =>
      new THREE.MeshStandardMaterial({
        map: createStainedGlassWindowTexture(t, 1, 1),
        emissive: 0xe6b96c,
        emissiveMap: createStainedGlassWindowTexture(t, 1, 1),
        emissiveIntensity: 0.95,
        roughness: 0.25,
      }),
    churchCandleWax: () =>
      new THREE.MeshStandardMaterial({
        color: 0xf5ebd2,
        roughness: 0.72,
        flatShading: true,
      }),
    churchCandleFlame: () =>
      new THREE.MeshStandardMaterial({
        color: 0xfff3c4,
        emissive: 0xffb340,
        emissiveIntensity: 1.8,
        roughness: 0.2,
      }),
  } satisfies Record<string, () => THREE.Material>;
}
