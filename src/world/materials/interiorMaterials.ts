import * as THREE from 'three';

import type { ResourceTracker } from '@/world/core/ResourceTracker';
import {
  createAquamarinaFloorTexture,
  createBarclayFiligreeElevatorTexture,
  createBarclayOldManhattanMuralTexture,
  createBarclayScrollRugTexture,
  createBronzeElevatorTexture,
  createBronzeMeshScreenTexture,
  createByzantineVaultMosaicTexture,
  createCheckeredMarbleFloorTexture,
  createChiseledLimestoneTexture,
  createChurchCeilingMedallionTexture,
  createChurchFiligreeLunetteTexture,
  createChurchGreenAltarMarbleTexture,
  createChurchLatinFriezeTexture,
  createChurchPlasterTexture,
  createCrimsonCarpetTexture,
  createCrucifixionAltarpieceTexture,
  createCutFieryArtTexture,
  createCutGoldBackbarTexture,
  createCutParquetFloorTexture,
  createCutWineWallTexture,
  createDarkOakTexture,
  createDryCleanGarmentRackTexture,
  createFourSeasonsWingArtTexture,
  createGildedBooksTexture,
  createGothicSkylightTexture,
  createRossoAlicanteMarbleTexture,
  createServiceCardboardBoxTexture,
  createServiceMailboxBankTexture,
  createSkyrosMarbleTexture,
  createStainedGlassWindowTexture,
  createTamoWoodTexture,
  createTidalMarbleTexture,
  createTravertineFloorTexture,
  createTravertineWallTexture,
  createWalnutPanelTexture,
  createWoolworthDirectoryTexture,
  createWoolworthMosaicFloorTexture,
  createWoolworthMuralTexture,
  createWoolworthSideCofferTexture,
  createWoolworthStarburstDomeTexture,
} from '@/world/textures/interiorTextures';

export function createInteriorMaterials(t: ResourceTracker) {
  return {
    // ---------------------------------------------------------------------
    // Woolworth Building First-Floor Lobby (233 Broadway)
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
        roughness: 0.56,
        metalness: 0.04,
      }),
    woolworthByzantineMosaic: () =>
      new THREE.MeshStandardMaterial({
        map: createByzantineVaultMosaicTexture(t, 5, 6),
        emissive: 0x5c461a,
        emissiveIntensity: 0.3,
        roughness: 0.38,
        metalness: 0.35,
        flatShading: true,
      }),
    woolworthStarburstDome: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthStarburstDomeTexture(t),
        emissive: 0x6e531d,
        emissiveIntensity: 0.38,
        roughness: 0.36,
        metalness: 0.4,
      }),
    woolworthSideCoffer: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthSideCofferTexture(t, 2, 5),
        emissive: 0x453517,
        emissiveIntensity: 0.2,
        roughness: 0.48,
        metalness: 0.32,
        flatShading: true,
      }),
    woolworthStainedSkylight: () =>
      new THREE.MeshStandardMaterial({
        map: createGothicSkylightTexture(t, 1, 1),
        emissive: 0xffd27a,
        emissiveMap: createGothicSkylightTexture(t, 1, 1),
        emissiveIntensity: 0.78,
        roughness: 0.28,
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
    woolworthMuralCommerce: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthMuralTexture(t, 'commerce'),
        emissive: 0x6e5326,
        emissiveMap: createWoolworthMuralTexture(t, 'commerce'),
        emissiveIntensity: 0.32,
        roughness: 0.58,
      }),
    woolworthMuralLabor: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthMuralTexture(t, 'labor'),
        emissive: 0x6e5326,
        emissiveMap: createWoolworthMuralTexture(t, 'labor'),
        emissiveIntensity: 0.32,
        roughness: 0.58,
      }),
    woolworthStairMarble: () =>
      new THREE.MeshStandardMaterial({
        color: 0x5c545b,
        roughness: 0.54,
        metalness: 0.06,
        flatShading: true,
      }),
    woolworthVerdigrisDesk: () =>
      new THREE.MeshStandardMaterial({
        color: 0x3e6359,
        roughness: 0.46,
        metalness: 0.42,
        flatShading: true,
      }),
    woolworthMezzCarpet: () =>
      new THREE.MeshStandardMaterial({
        map: createCrimsonCarpetTexture(t, 6, 1),
        roughness: 0.94,
        metalness: 0.0,
      }),
    woolworthDirectoryBoard: () =>
      new THREE.MeshStandardMaterial({
        map: createWoolworthDirectoryTexture(t),
        emissive: 0x382d1c,
        emissiveIntensity: 0.24,
        roughness: 0.45,
        metalness: 0.3,
      }),

    // ---------------------------------------------------------------------
    // 10 Barclay Street (Barclay Tower) Lobby
    // ---------------------------------------------------------------------
    barclayAquamarinaFloor: () =>
      new THREE.MeshStandardMaterial({
        map: createAquamarinaFloorTexture(t, 6, 7),
        roughness: 0.62,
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
        color: 0xece3d2,
        emissive: 0x45351e,
        emissiveIntensity: 0.12,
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
    barclayRossoAlicante: () =>
      new THREE.MeshStandardMaterial({
        map: createRossoAlicanteMarbleTexture(t, 2, 2, false),
        roughness: 0.46,
        metalness: 0.06,
        flatShading: true,
      }),
    barclayRossoFloor: () =>
      new THREE.MeshStandardMaterial({
        map: createRossoAlicanteMarbleTexture(t, 4, 3, true),
        roughness: 0.58,
        metalness: 0.04,
      }),
    barclayFiligreeElevator: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayFiligreeElevatorTexture(t),
        roughness: 0.4,
        metalness: 0.58,
        flatShading: true,
      }),
    barclayOldManhattanMural: () => {
      const map = createBarclayOldManhattanMuralTexture(t);
      return new THREE.MeshStandardMaterial({
        map,
        emissive: 0x99784a,
        emissiveMap: map,
        emissiveIntensity: 0.34,
        roughness: 0.62,
        metalness: 0.04,
      });
    },
    serviceCardboardBox: () =>
      new THREE.MeshStandardMaterial({
        map: createServiceCardboardBoxTexture(t),
        roughness: 0.88,
        metalness: 0.02,
        flatShading: true,
      }),
    dryCleanGarmentRack: () => {
      const map = createDryCleanGarmentRackTexture(t);
      return new THREE.MeshStandardMaterial({
        map,
        emissive: 0x263230,
        emissiveMap: map,
        emissiveIntensity: 0.25,
        roughness: 0.56,
        metalness: 0.08,
      });
    },
    serviceMailboxBank: () =>
      new THREE.MeshStandardMaterial({
        map: createServiceMailboxBankTexture(t),
        roughness: 0.42,
        metalness: 0.58,
        flatShading: true,
      }),
    barclayScrollRug: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayScrollRugTexture(t),
        roughness: 0.94,
        metalness: 0.0,
      }),
    barclayCopperDrapery: () =>
      new THREE.MeshStandardMaterial({
        color: 0x8d5738,
        roughness: 0.72,
        metalness: 0.16,
        flatShading: true,
      }),
    barclayOchreVelvet: () =>
      new THREE.MeshStandardMaterial({
        color: 0xb58c3c,
        roughness: 0.86,
        metalness: 0.04,
        flatShading: true,
      }),
    barclaySageDamask: () =>
      new THREE.MeshStandardMaterial({
        color: 0x5c6b58,
        roughness: 0.9,
        metalness: 0.02,
        flatShading: true,
      }),
    barclayAlabasterGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0xf8ecd4,
        emissive: 0xffcf82,
        emissiveIntensity: 0.95,
        roughness: 0.35,
      }),

    // ---------------------------------------------------------------------
    // Four Seasons Hotel Lobby + CUT by Wolfgang Puck (99 Church St)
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
    fourSeasonsTravertineWall: () =>
      new THREE.MeshStandardMaterial({
        map: createTravertineWallTexture(t, 3, 2),
        roughness: 0.64,
        metalness: 0.02,
        flatShading: true,
      }),
    fourSeasonsWalnutPanel: () =>
      new THREE.MeshStandardMaterial({
        map: createWalnutPanelTexture(t, 2, 2),
        roughness: 0.56,
        metalness: 0.08,
        flatShading: true,
      }),
    fourSeasonsBronzeMesh: () =>
      new THREE.MeshStandardMaterial({
        map: createBronzeMeshScreenTexture(t, 3, 4),
        roughness: 0.44,
        metalness: 0.62,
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
    fourSeasonsOatmealLinen: () =>
      new THREE.MeshStandardMaterial({
        color: 0xdcd4c8,
        roughness: 0.92,
        metalness: 0.0,
        flatShading: true,
      }),
    fourSeasonsDarkRug: () =>
      new THREE.MeshStandardMaterial({
        color: 0x3e3834,
        roughness: 0.96,
        metalness: 0.0,
      }),
    fourSeasonsPlasterSoffit: () =>
      new THREE.MeshStandardMaterial({
        color: 0xebe3d6,
        roughness: 0.78,
        metalness: 0.0,
        flatShading: true,
      }),
    fourSeasonsWingArt: () =>
      new THREE.MeshStandardMaterial({
        map: createFourSeasonsWingArtTexture(t),
        roughness: 0.62,
      }),
    cutParquetFloor: () =>
      new THREE.MeshStandardMaterial({
        map: createCutParquetFloorTexture(t, 6, 8),
        roughness: 0.56,
        metalness: 0.04,
      }),
    cutCharcoalMillwork: () =>
      new THREE.MeshStandardMaterial({
        color: 0x242120,
        roughness: 0.62,
        metalness: 0.12,
        flatShading: true,
      }),
    cutCrimsonVelvet: () =>
      new THREE.MeshStandardMaterial({
        color: 0x7a1422,
        roughness: 0.9,
        metalness: 0.02,
        flatShading: true,
      }),
    cutBurgundyLeather: () =>
      new THREE.MeshStandardMaterial({
        color: 0x4e131b,
        roughness: 0.58,
        metalness: 0.06,
        flatShading: true,
      }),
    cutMustardSilk: () =>
      new THREE.MeshStandardMaterial({
        color: 0xb8933c,
        roughness: 0.72,
        metalness: 0.08,
        flatShading: true,
      }),
    cutGoldBackbar: () =>
      new THREE.MeshStandardMaterial({
        map: createCutGoldBackbarTexture(t, 2, 1),
        emissive: 0xc9963b,
        emissiveMap: createCutGoldBackbarTexture(t, 2, 1),
        emissiveIntensity: 0.52,
        roughness: 0.36,
        metalness: 0.52,
      }),
    cutCrimsonNeon: () =>
      new THREE.MeshStandardMaterial({
        color: 0xff4048,
        emissive: 0xff1c2b,
        emissiveIntensity: 1.75,
        roughness: 0.2,
      }),
    cutFieryArt: () =>
      new THREE.MeshStandardMaterial({
        map: createCutFieryArtTexture(t),
        emissive: 0xeb5a24,
        emissiveMap: createCutFieryArtTexture(t),
        emissiveIntensity: 0.68,
        roughness: 0.42,
      }),
    cutWineWall: () =>
      new THREE.MeshStandardMaterial({
        map: createCutWineWallTexture(t, 2, 1),
        emissive: 0x6b4520,
        emissiveIntensity: 0.32,
        roughness: 0.32,
        metalness: 0.36,
      }),
    cutGoldLeafCeiling: () =>
      new THREE.MeshStandardMaterial({
        color: 0xc2a052,
        emissive: 0x4a3914,
        emissiveIntensity: 0.22,
        roughness: 0.42,
        metalness: 0.62,
        flatShading: true,
      }),
    cutKitchenGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0xe6edf5,
        emissive: 0xd9e8ff,
        emissiveIntensity: 0.72,
        roughness: 0.28,
        metalness: 0.4,
      }),

    // ---------------------------------------------------------------------
    // St. Peter's Roman Catholic Church Interior (22 Barclay St)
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
        emissiveIntensity: 0.88,
        roughness: 0.25,
      }),
    churchLatinFrieze: () =>
      new THREE.MeshStandardMaterial({
        map: createChurchLatinFriezeTexture(t, 4, 1),
        roughness: 0.72,
        metalness: 0.14,
        flatShading: true,
      }),
    churchCeilingMedallion: () =>
      new THREE.MeshStandardMaterial({
        map: createChurchCeilingMedallionTexture(t),
        roughness: 0.72,
        metalness: 0.18,
      }),
    churchFiligreeLunette: () =>
      new THREE.MeshStandardMaterial({
        map: createChurchFiligreeLunetteTexture(t, 3, 1),
        emissive: 0x4f402a,
        emissiveIntensity: 0.22,
        roughness: 0.72,
      }),
    churchGreenAltarMarble: () =>
      new THREE.MeshStandardMaterial({
        map: createChurchGreenAltarMarbleTexture(t),
        roughness: 0.4,
        metalness: 0.1,
        flatShading: true,
      }),
    churchCrystalGlow: () =>
      new THREE.MeshStandardMaterial({
        color: 0xfff5d6,
        emissive: 0xffd98a,
        emissiveIntensity: 1.15,
        roughness: 0.2,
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
