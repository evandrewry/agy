import * as THREE from 'three';

import type { MaterialId, MaterialRef, SignSpec } from '@/world/core/Blueprint';
import type { ResourceTracker } from '@/world/core/ResourceTracker';
import {
  createAddressTenTexture,
  createAwningStripeTexture,
  createBarclayLimestoneTexture,
  createBarclayShaftTexture,
  createBrooklynBridgeGraniteTexture,
  createBronzeLatticeTexture,
  createBronzePatinaTexture,
  createCityHallBluestoneTexture,
  createCityHallFacadeTexture,
  createColonnadeFloorTexture,
  createDarkGranitePlinthTexture,
  createFederalLimestoneTexture,
  createFourSeasonsLimestoneTexture,
  createParkRowArtDecoTexture,
  createParkRowBeauxArtsTexture,
  createParkRowRedBrickTexture,
  createParkRowRomanesqueStoneTexture,
  createPlazaPaverTexture,
  createSevenWtcGlassTexture,
  createStPetersGraniteTexture,
  createTealMosaicTexture,
  createTowerWindowEmissiveTexture,
  createTransportationFacadeTexture,
  createVerdigrisCopperTexture,
  createWoolworthBaseLimestoneTexture,
  createWoolworthBronzeTraceryTexture,
  createWoolworthCarvedStoneTexture,
  createWoolworthCobaltSpandrelTexture,
  createWoolworthSpireCopperTexture,
  createWoolworthTerracottaTexture,
} from '@/world/textures/architecturalTextures';
import {
  createBarkTexture,
  createFoliageCardTexture,
  createGrassTexture,
  createIvyTexture,
  createWaterTileTexture,
} from '@/world/textures/natureTextures';
import {
  createAsphaltRoadTexture,
  createCarBodyTexture,
  createGlowHaloTexture,
  createSidewalkTexture,
  createStreetSignTexture,
  createWoodSlatTexture,
} from '@/world/textures/streetTextures';

/**
 * Central lazy-cached palette of art-directed pixel-art Three.js materials.
 * Every material and procedural canvas texture is registered on the scene's
 * ResourceTracker so scene switching disposes all GPU memory cleanly.
 */
export class MaterialLibrary {
  private readonly tracker: ResourceTracker;
  private readonly cache = new Map<MaterialId, THREE.Material>();
  private readonly signCache = new Map<string, THREE.Material>();
  private haloMaterial: THREE.SpriteMaterial | null = null;

  private readonly factories: Record<MaterialId, () => THREE.Material>;

  constructor(tracker: ResourceTracker) {
    this.tracker = tracker;
    this.factories = this.buildFactories();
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
      mat = this.tracker.trackMaterial(factory());
      this.cache.set(ref, mat);
    }
    return mat;
  }

  getSignMaterial(spec: SignSpec): THREE.Material {
    const key = `${spec.label}|${spec.bg}|${spec.fg}|${spec.subtitle ?? ''}`;
    let mat = this.signCache.get(key);
    if (!mat) {
      const tex = createStreetSignTexture(
        this.tracker,
        spec.label,
        spec.bg,
        spec.fg,
        spec.subtitle,
      );
      const isMarquee = spec.label === 'FOUR SEASONS';
      mat = this.tracker.trackMaterial(
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: isMarquee ? 0.42 : 0.48,
          metalness: isMarquee ? 0.35 : 0.05,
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

  private buildFactories(): Record<MaterialId, () => THREE.Material> {
    const t = this.tracker;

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
      downlight: () =>
        new THREE.MeshStandardMaterial({
          color: 0x1e2024,
          emissive: 0xffe4b8,
          emissiveIntensity: 0.85,
          roughness: 0.35,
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
      plazaStepLight: () =>
        new THREE.MeshStandardMaterial({
          color: 0xffe6ba,
          emissive: 0xffc773,
          emissiveIntensity: 1.1,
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

      // ---------------------------------------------------------------------
      // The Woolworth Building
      // ---------------------------------------------------------------------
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

      // ---------------------------------------------------------------------
      // 225 Broadway, St. Peter's Church, Cross-Street Backdrops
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
      darkMetal: () =>
        new THREE.MeshStandardMaterial({
          color: 0x24282e,
          roughness: 0.52,
          metalness: 0.65,
          flatShading: true,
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
      goldAccent: () =>
        new THREE.MeshStandardMaterial({
          color: 0xd9b359,
          emissive: 0x6b5119,
          emissiveIntensity: 0.35,
          roughness: 0.34,
          metalness: 0.82,
          flatShading: true,
        }),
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
      federalLimestone: () =>
        new THREE.MeshStandardMaterial({
          map: createFederalLimestoneTexture(t, 6, 8),
          emissive: 0xffc675,
          emissiveMap: createTowerWindowEmissiveTexture(t, 6, 8, 505, 3, 4),
          emissiveIntensity: 0.55,
          roughness: 0.78,
          metalness: 0.06,
        }),
      office100Glass: () =>
        new THREE.MeshStandardMaterial({
          map: createSevenWtcGlassTexture(t, 5, 10),
          color: 0x4e5966,
          emissive: 0xffca80,
          emissiveMap: createTowerWindowEmissiveTexture(t, 6, 10, 541, 3, 6),
          emissiveIntensity: 0.62,
          roughness: 0.42,
          metalness: 0.4,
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

      // ---------------------------------------------------------------------
      // Streetscape, Trees & Props
      // ---------------------------------------------------------------------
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
    };
  }
}
