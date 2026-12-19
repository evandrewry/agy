import * as THREE from 'three';

import type { ResourceTracker } from '@/world/core/ResourceTracker';
import {
  createAttLongLinesGraniteTexture,
  createAttLouverTexture,
  createBroadwayBeauxArtsTexture,
  createBrooklynBridgeGraniteTexture,
  createBrooklynBridgeWoodDeckTexture,
  createCharcoalBrickLoftTexture,
  createCityHallBluestoneTexture,
  createCityHallFacadeTexture,
  createCityHallForecourtStoneTexture,
  createCityHallHexPaverTexture,
  createCityHallMulchBedTexture,
  createDobSunBuildingTexture,
  createEmigrantBankTexture,
  createIrisGlassTowerTexture,
  createJavitsFederalTexture,
  createJengaGlassFacadeTexture,
  createModernGlassTowerTexture,
  createMunicipalArchCofferTexture,
  createMunicipalArchReliefTexture,
  createMunicipalBuildingTexture,
  createMunicipalSubwaySignTexture,
  createNycSubwayGreenTexture,
  createParkMurrayFacadeTexture,
  createParkRowArtDecoTexture,
  createParkRowBeauxArtsTexture,
  createParkRowRedBrickTexture,
  createParkRowRomanesqueStoneTexture,
  createSurrogatesCourtTexture,
  createTedWeissFederalTexture,
  createTweedCourthouseTexture,
  createWarren101GridTexture,
} from '@/world/textures/civicEastTextures';
import { createGrassTexture } from '@/world/textures/natureTextures';
import {
  createBarclayLimestoneTexture,
  createBronzePatinaTexture,
  createFederalLimestoneTexture,
  createTowerWindowEmissiveTexture,
} from '@/world/textures/sharedArchitecturalTextures';

export function createCivicEastMaterials(t: ResourceTracker) {
  return {
    cityHallLawn: () =>
      new THREE.MeshStandardMaterial({
        map: createGrassTexture(t, 10, 14),
        roughness: 0.94,
      }),
    cityHallLimestone: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 3, 2),
        color: 0xe3ddcf,
        roughness: 0.78,
        flatShading: true,
      }),
    cityHallBluestone: () =>
      new THREE.MeshStandardMaterial({
        map: createCityHallBluestoneTexture(t, 6, 6),
        roughness: 0.78,
        metalness: 0.04,
      }),
    cityHallHexPaver: () =>
      new THREE.MeshStandardMaterial({
        map: createCityHallHexPaverTexture(t, 6, 6),
        roughness: 0.82,
        metalness: 0.04,
      }),
    cityHallForecourtStone: () =>
      new THREE.MeshStandardMaterial({
        map: createCityHallForecourtStoneTexture(t, 6, 4),
        roughness: 0.76,
        metalness: 0.04,
      }),
    cityHallMulchBed: () =>
      new THREE.MeshStandardMaterial({
        map: createCityHallMulchBedTexture(t, 2, 2),
        roughness: 0.96,
      }),
    nycSubwayGreen: () =>
      new THREE.MeshStandardMaterial({
        map: createNycSubwayGreenTexture(t, 2, 2),
        roughness: 0.46,
        metalness: 0.56,
        flatShading: true,
      }),
    cityHallMarble: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 2, 2),
        color: 0xefeae0,
        roughness: 0.72,
        metalness: 0.04,
        flatShading: true,
      }),
    cityHallFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createCityHallFacadeTexture(t, 4, 2),
        emissive: 0xffcf82,
        emissiveMap: createTowerWindowEmissiveTexture(t, 6, 4, 701, 4, 2),
        emissiveIntensity: 0.58,
        roughness: 0.78,
        metalness: 0.04,
      }),
    cityHallBronze: () =>
      new THREE.MeshStandardMaterial({
        map: createBronzePatinaTexture(t, 1, 1),
        color: 0x36473d,
        roughness: 0.48,
        metalness: 0.62,
        flatShading: true,
      }),
    parkRowBeauxArts: () =>
      new THREE.MeshStandardMaterial({
        map: createParkRowBeauxArtsTexture(t, 4, 14),
        emissive: 0xffc978,
        emissiveMap: createTowerWindowEmissiveTexture(t, 5, 10, 711, 3, 7),
        emissiveIntensity: 0.64,
        roughness: 0.78,
        metalness: 0.05,
      }),
    parkRowLimestone: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 3, 2),
        color: 0xdcd0bc,
        roughness: 0.8,
        metalness: 0.04,
        flatShading: true,
      }),
    parkRowArtDeco: () =>
      new THREE.MeshStandardMaterial({
        map: createParkRowArtDecoTexture(t, 4, 18),
        emissive: 0xffd28c,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 12, 723, 3, 9),
        emissiveIntensity: 0.68,
        roughness: 0.66,
        metalness: 0.14,
      }),
    parkRowCopperScreen: () =>
      new THREE.MeshStandardMaterial({
        map: createBronzePatinaTexture(t, 2, 8),
        color: 0x594235,
        emissive: 0x3d2415,
        emissiveIntensity: 0.2,
        roughness: 0.52,
        metalness: 0.58,
        flatShading: true,
      }),
    parkRowRedBrick: () =>
      new THREE.MeshStandardMaterial({
        map: createParkRowRedBrickTexture(t, 4, 9),
        emissive: 0xffc270,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 8, 737, 3, 6),
        emissiveIntensity: 0.62,
        roughness: 0.84,
        metalness: 0.04,
      }),
    parkRowTerracotta: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 2, 2),
        color: 0xb85638,
        roughness: 0.78,
        metalness: 0.04,
        flatShading: true,
      }),
    parkRowRomanesque: () =>
      new THREE.MeshStandardMaterial({
        map: createParkRowRomanesqueStoneTexture(t, 4, 10),
        emissive: 0xffc778,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 8, 751, 3, 6),
        emissiveIntensity: 0.58,
        roughness: 0.8,
        metalness: 0.05,
      }),
    paceConcrete: () =>
      new THREE.MeshStandardMaterial({
        map: createFederalLimestoneTexture(t, 4, 4),
        color: 0xc7c2b8,
        emissive: 0xffcb80,
        emissiveMap: createTowerWindowEmissiveTexture(t, 6, 4, 769, 3, 3),
        emissiveIntensity: 0.5,
        roughness: 0.84,
        metalness: 0.05,
      }),
    brooklynBridgeGranite: () =>
      new THREE.MeshStandardMaterial({
        map: createBrooklynBridgeGraniteTexture(t, 3, 6),
        roughness: 0.86,
        metalness: 0.04,
        flatShading: true,
      }),
    brooklynBridgeCable: () =>
      new THREE.MeshStandardMaterial({
        color: 0xaeb4bc,
        emissive: 0x3e4552,
        emissiveIntensity: 0.25,
        roughness: 0.55,
        metalness: 0.45,
        flatShading: true,
      }),
    brooklynBridgeDeck: () =>
      new THREE.MeshStandardMaterial({
        color: 0x363b42,
        emissive: 0x21242b,
        emissiveIntensity: 0.15,
        roughness: 0.65,
        metalness: 0.55,
        flatShading: true,
      }),
    brooklynBridgeBeacon: () =>
      new THREE.MeshStandardMaterial({
        color: 0xff6842,
        emissive: 0xff4422,
        emissiveIntensity: 2.2,
        roughness: 0.2,
        flatShading: true,
      }),
    tweedMarbleFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createTweedCourthouseTexture(t, 6, 2),
        emissive: 0xffcf82,
        emissiveMap: createTowerWindowEmissiveTexture(t, 6, 4, 787, 6, 2),
        emissiveIntensity: 0.54,
        roughness: 0.74,
        metalness: 0.04,
      }),
    dobSunFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createDobSunBuildingTexture(t, 5, 5),
        emissive: 0xffcf82,
        emissiveMap: createTowerWindowEmissiveTexture(t, 5, 6, 797, 5, 4),
        emissiveIntensity: 0.58,
        roughness: 0.76,
        metalness: 0.05,
      }),
    emigrantBankFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createEmigrantBankTexture(t, 3, 10),
        emissive: 0xffcb78,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 8, 811, 3, 8),
        emissiveIntensity: 0.6,
        roughness: 0.76,
        metalness: 0.05,
      }),
    emigrantMansardRoof: () =>
      new THREE.MeshStandardMaterial({
        color: 0x313d3b,
        roughness: 0.62,
        metalness: 0.25,
        flatShading: true,
      }),
    municipalGraniteFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createMunicipalBuildingTexture(t, 5, 16),
        emissive: 0xffce82,
        emissiveMap: createTowerWindowEmissiveTexture(t, 5, 16, 823, 4, 4),
        emissiveIntensity: 0.42,
        roughness: 0.78,
        metalness: 0.06,
      }),
    municipalGraniteTrim: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 2, 2),
        color: 0xd9d4ca,
        roughness: 0.78,
        flatShading: true,
      }),
    brooklynBridgeWoodDeck: () =>
      new THREE.MeshStandardMaterial({
        map: createBrooklynBridgeWoodDeckTexture(t, 1, 2),
        roughness: 0.84,
        metalness: 0.04,
      }),
    municipalArchCoffer: () =>
      new THREE.MeshStandardMaterial({
        map: createMunicipalArchCofferTexture(t, 3, 2),
        emissive: 0x5c4b2c,
        emissiveIntensity: 0.16,
        roughness: 0.72,
        metalness: 0.08,
        flatShading: true,
      }),
    municipalArchRelief: () =>
      new THREE.MeshStandardMaterial({
        map: createMunicipalArchReliefTexture(t, 2, 1),
        roughness: 0.76,
        metalness: 0.06,
        flatShading: true,
      }),
    municipalSubwaySign: () => {
      const map = createMunicipalSubwaySignTexture(t);
      return new THREE.MeshStandardMaterial({
        map,
        emissive: 0x555c58,
        emissiveMap: map,
        emissiveIntensity: 0.38,
        roughness: 0.36,
        metalness: 0.25,
      });
    },
    javitsFederalFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createJavitsFederalTexture(t, 6, 16),
        emissive: 0xffce82,
        emissiveMap: createTowerWindowEmissiveTexture(t, 6, 12, 839, 5, 10),
        emissiveIntensity: 0.54,
        roughness: 0.78,
        metalness: 0.08,
      }),
    javitsDarkGranite: () =>
      new THREE.MeshStandardMaterial({
        map: createFederalLimestoneTexture(t, 2, 2),
        color: 0x30343b,
        roughness: 0.72,
        metalness: 0.12,
        flatShading: true,
      }),
    tedWeissGraniteFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createTedWeissFederalTexture(t, 4, 14),
        emissive: 0xffcf85,
        emissiveMap: createTowerWindowEmissiveTexture(t, 5, 10, 853, 4, 10),
        emissiveIntensity: 0.56,
        roughness: 0.76,
        metalness: 0.08,
      }),
    surrogatesCourtFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createSurrogatesCourtTexture(t, 5, 4),
        emissive: 0xffcf82,
        emissiveMap: createTowerWindowEmissiveTexture(t, 5, 4, 863, 4, 3),
        emissiveIntensity: 0.54,
        roughness: 0.76,
        metalness: 0.05,
      }),
    broadway250Glass: () =>
      new THREE.MeshStandardMaterial({
        map: createModernGlassTowerTexture(t, 5, 12),
        emissive: 0xffd188,
        emissiveMap: createTowerWindowEmissiveTexture(t, 6, 10, 877, 4, 9),
        emissiveIntensity: 0.62,
        roughness: 0.42,
        metalness: 0.35,
      }),
    broadwayBeauxArtsMarble: () =>
      new THREE.MeshStandardMaterial({
        map: createBroadwayBeauxArtsTexture(t, 4, 10),
        emissive: 0xffcc7c,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 8, 887, 3, 7),
        emissiveIntensity: 0.56,
        roughness: 0.76,
        metalness: 0.05,
      }),
    parkMurrayFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createParkMurrayFacadeTexture(t, 4, 3),
        emissive: 0xffcf82,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 4, 907, 3, 3),
        emissiveIntensity: 0.6,
        roughness: 0.76,
        metalness: 0.05,
      }),
    irisBronzeGlass: () =>
      new THREE.MeshStandardMaterial({
        map: createIrisGlassTowerTexture(t, 3, 12),
        emissive: 0xffd28c,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 12, 919, 3, 10),
        emissiveIntensity: 0.65,
        roughness: 0.42,
        metalness: 0.35,
      }),
    parkPlaceCharcoalBrick: () =>
      new THREE.MeshStandardMaterial({
        map: createCharcoalBrickLoftTexture(t, 4, 3),
        emissive: 0xffc878,
        emissiveMap: createTowerWindowEmissiveTexture(t, 4, 4, 929, 3, 3),
        emissiveIntensity: 0.56,
        roughness: 0.84,
        metalness: 0.05,
      }),
    warren101GridFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createWarren101GridTexture(t, 6, 14),
        emissive: 0xffd088,
        emissiveMap: createTowerWindowEmissiveTexture(t, 6, 12, 941, 5, 11),
        emissiveIntensity: 0.62,
        roughness: 0.7,
        metalness: 0.08,
      }),
    attLongLinesGranite: () =>
      new THREE.MeshStandardMaterial({
        map: createAttLongLinesGraniteTexture(t, 4, 16),
        roughness: 0.86,
        metalness: 0.06,
        flatShading: true,
      }),
    attLouverDark: () =>
      new THREE.MeshStandardMaterial({
        map: createAttLouverTexture(t, 4, 2),
        roughness: 0.9,
        metalness: 0.2,
        flatShading: true,
      }),
    jengaGlassFacade: () =>
      new THREE.MeshStandardMaterial({
        map: createJengaGlassFacadeTexture(t, 4, 2),
        emissive: 0xffe0a8,
        emissiveMap: createTowerWindowEmissiveTexture(t, 5, 2, 953, 4, 2),
        emissiveIntensity: 0.68,
        roughness: 0.36,
        metalness: 0.42,
      }),
    jengaConcreteSlab: () =>
      new THREE.MeshStandardMaterial({
        map: createBarclayLimestoneTexture(t, 2, 1),
        color: 0xe6e4de,
        roughness: 0.72,
        metalness: 0.06,
        flatShading: true,
      }),
  } satisfies Record<string, () => THREE.Material>;
}
