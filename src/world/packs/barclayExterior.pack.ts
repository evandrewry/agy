import { createBarclayRoadwayBlueprint } from '@/world/buildings/BarclayRoadway';
import { createBlockBarricadesBlueprint } from '@/world/buildings/BlockBarricades';
import { createCivicCenterBackdropBlueprint } from '@/world/buildings/CivicCenterBackdrop';
import { createBarclayTowerBlueprint } from '@/world/buildings/BarclayTower';
import { createBrooklynBridgeBlueprint } from '@/world/buildings/BrooklynBridge';
import { createCanyonOfHeroesBackdropBlueprint } from '@/world/buildings/CanyonOfHeroesBackdrop';
import { createCityHallParkBlueprint } from '@/world/buildings/CityHallPark';
import { createFourSeasonsHotelBlueprint } from '@/world/buildings/FourSeasonsHotel';
import { createNorthBroadwayBackdropBlueprint } from '@/world/buildings/NorthBroadwayBackdrop';
import { createParkPlaceAnnexBlueprint } from '@/world/buildings/ParkPlaceAnnex';
import { createParkRowFacadesBlueprint } from '@/world/buildings/ParkRowFacades';
import { createPublicPlazaParkBlueprint } from '@/world/buildings/PublicPlazaPark';
import { createStPaulsChapelBlueprint } from '@/world/buildings/StPaulsChapel';
import { createStPetersChurchBlueprint } from '@/world/buildings/StPetersChurch';
import { createTransportationBuildingBlueprint } from '@/world/buildings/TransportationBuilding';
import { createTribecaNorthBackdropBlueprint } from '@/world/buildings/TribecaNorthBackdrop';
import { createWestSkylineBackdropBlueprint } from '@/world/buildings/WestSkylineBackdrop';
import { createWoolworthBuildingBlueprint } from '@/world/buildings/WoolworthBuilding';
import { createWtcChurchStreetBackdropBlueprint } from '@/world/buildings/WtcChurchStreetBackdrop';
import type { Blueprint } from '@/world/core/Blueprint';
import type { LevelModule } from '@/world/core/LevelDefinition';
import { barclayExteriorLevel } from '@/world/levels/barclayExterior.level';
import { createBarclayMaterials } from '@/world/materials/barclayMaterials';
import { createCivicEastMaterials } from '@/world/materials/civicEastMaterials';
import { createSharedMaterials } from '@/world/materials/sharedMaterials';
import { createSouthLowerManhattanMaterials } from '@/world/materials/southLowerManhattanMaterials';
import { createWoolworthMaterials } from '@/world/materials/woolworthMaterials';
import { SHARED_PROP_BLUEPRINTS } from '@/world/packs/sharedProps.pack';
import { createGothicArchBayBlueprint } from '@/world/prefabs/GothicArchBay';
import { createGothicFlyingButtressBlueprint } from '@/world/prefabs/GothicFlyingButtress';
import {
  createGothicGargoyleBlueprint,
  createGothicOwlBlueprint,
} from '@/world/prefabs/GothicGargoyle';
import { createGothicPinnacleBlueprint } from '@/world/prefabs/GothicPinnacle';
import { createWoolworthStorefrontBayBlueprint } from '@/world/prefabs/WoolworthStorefrontBay';

export const BARCLAY_EXTERIOR_BLUEPRINTS = {
  'barclay-tower': createBarclayTowerBlueprint,
  'four-seasons-hotel': createFourSeasonsHotelBlueprint,
  'public-plaza-park': createPublicPlazaParkBlueprint,
  'park-place-annex': createParkPlaceAnnexBlueprint,
  'woolworth-building': createWoolworthBuildingBlueprint,
  'transportation-building': createTransportationBuildingBlueprint,
  'st-peters-church': createStPetersChurchBlueprint,
  'st-pauls-chapel': createStPaulsChapelBlueprint,
  'city-hall-park': createCityHallParkBlueprint,
  'park-row-facades': createParkRowFacadesBlueprint,
  'brooklyn-bridge': createBrooklynBridgeBlueprint,
  'west-skyline-backdrop': createWestSkylineBackdropBlueprint,
  'wtc-church-street-backdrop': createWtcChurchStreetBackdropBlueprint,
  'canyon-of-heroes-backdrop': createCanyonOfHeroesBackdropBlueprint,
  'barclay-roadway': createBarclayRoadwayBlueprint,
  'block-barricades': createBlockBarricadesBlueprint,
  'north-broadway-backdrop': createNorthBroadwayBackdropBlueprint,
  'civic-center-backdrop': createCivicCenterBackdropBlueprint,
  'tribeca-north-backdrop': createTribecaNorthBackdropBlueprint,
  'gothic-gargoyle': createGothicGargoyleBlueprint,
  'gothic-owl': createGothicOwlBlueprint,
  'gothic-pinnacle': () => createGothicPinnacleBlueprint('tall'),
  'gothic-pinnacle-compact': () => createGothicPinnacleBlueprint('compact'),
  'gothic-flying-buttress': createGothicFlyingButtressBlueprint,
  'gothic-arch-grand': () => createGothicArchBayBlueprint('grand'),
  'gothic-arch-narrow': () => createGothicArchBayBlueprint('narrow'),
  'gothic-arch-storefront': () => createGothicArchBayBlueprint('storefront'),
  'woolworth-storefront-retail': () => createWoolworthStorefrontBayBlueprint('retail'),
  'woolworth-storefront-portal': () => createWoolworthStorefrontBayBlueprint('portal'),
  'woolworth-storefront-portal-marquee': () =>
    createWoolworthStorefrontBayBlueprint('portal-marquee'),
} satisfies Record<string, () => Blueprint>;

export const BARCLAY_EXTERIOR_MATERIAL_PACKS = [
  createSharedMaterials,
  createBarclayMaterials,
  createWoolworthMaterials,
  createCivicEastMaterials,
  createSouthLowerManhattanMaterials,
] as const;

export const barclayExteriorModule: LevelModule = {
  level: barclayExteriorLevel,
  materialPacks: BARCLAY_EXTERIOR_MATERIAL_PACKS,
  blueprintFactories: {
    ...SHARED_PROP_BLUEPRINTS,
    ...BARCLAY_EXTERIOR_BLUEPRINTS,
  },
};
