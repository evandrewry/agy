import { createBarclayRoadwayBlueprint } from '@/world/buildings/BarclayRoadway';
import { createBarclayTowerBlueprint } from '@/world/buildings/BarclayTower';
import { createBrooklynBridgeBlueprint } from '@/world/buildings/BrooklynBridge';
import { createCityHallParkBlueprint } from '@/world/buildings/CityHallPark';
import { createFourSeasonsHotelBlueprint } from '@/world/buildings/FourSeasonsHotel';
import { createParkPlaceAnnexBlueprint } from '@/world/buildings/ParkPlaceAnnex';
import { createParkRowFacadesBlueprint } from '@/world/buildings/ParkRowFacades';
import { createPublicPlazaParkBlueprint } from '@/world/buildings/PublicPlazaPark';
import { createStPetersChurchBlueprint } from '@/world/buildings/StPetersChurch';
import { createTransportationBuildingBlueprint } from '@/world/buildings/TransportationBuilding';
import { createWestSkylineBackdropBlueprint } from '@/world/buildings/WestSkylineBackdrop';
import { createWoolworthBuildingBlueprint } from '@/world/buildings/WoolworthBuilding';
import type { Blueprint } from '@/world/core/Blueprint';
import {
  createCutCafeUnitBlueprint,
  createPlazaBistroSetBlueprint,
} from '@/world/prefabs/BistroSet';
import { createCitiBikeDockBlueprint } from '@/world/prefabs/CitiBikeDock';
import { createClassicParkBenchBlueprint } from '@/world/prefabs/ClassicParkBench';
import { createFireHydrantBlueprint } from '@/world/prefabs/FireHydrant';
import { createGothicArchBayBlueprint } from '@/world/prefabs/GothicArchBay';
import { createGothicFlyingButtressBlueprint } from '@/world/prefabs/GothicFlyingButtress';
import {
  createGothicGargoyleBlueprint,
  createGothicOwlBlueprint,
} from '@/world/prefabs/GothicGargoyle';
import { createGothicPinnacleBlueprint } from '@/world/prefabs/GothicPinnacle';
import { createHistoricParkLampBlueprint } from '@/world/prefabs/HistoricParkLamp';
import { createLanternChandelierBlueprint } from '@/world/prefabs/LanternChandelier';
import {
  createCurvedPlazaBenchBlueprint,
  createParkBenchBlueprint,
} from '@/world/prefabs/ParkBench';
import { createPlazaDeskLampBlueprint } from '@/world/prefabs/PlazaDeskLamp';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';
import { createRevolvingDoorBlueprint } from '@/world/prefabs/RevolvingDoor';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createStreetSignPostBlueprint } from '@/world/prefabs/StreetSignPost';
import { createVehicleBlueprint } from '@/world/prefabs/Vehicle';
import { createWoolworthStorefrontBayBlueprint } from '@/world/prefabs/WoolworthStorefrontBay';

export type BlueprintId =
  | 'barclay-tower'
  | 'four-seasons-hotel'
  | 'public-plaza-park'
  | 'park-place-annex'
  | 'woolworth-building'
  | 'transportation-building'
  | 'st-peters-church'
  | 'city-hall-park'
  | 'park-row-facades'
  | 'brooklyn-bridge'
  | 'west-skyline-backdrop'
  | 'barclay-roadway'
  | 'retro-tree-olive'
  | 'retro-tree-autumn'
  | 'street-lamp'
  | 'historic-park-lamp'
  | 'sign-broadway'
  | 'sign-church'
  | 'vehicle-taxi'
  | 'vehicle-town-car'
  | 'plaza-bistro-set'
  | 'cut-cafe-unit'
  | 'park-bench'
  | 'curved-park-bench'
  | 'classic-park-bench'
  | 'plaza-desk-lamp'
  | 'citi-bike-dock'
  | 'fire-hydrant'
  | 'lantern-chandelier'
  | 'revolving-door'
  | 'gothic-gargoyle'
  | 'gothic-owl'
  | 'gothic-pinnacle'
  | 'gothic-pinnacle-compact'
  | 'gothic-flying-buttress'
  | 'gothic-arch-grand'
  | 'gothic-arch-narrow'
  | 'gothic-arch-storefront'
  | 'woolworth-storefront-retail'
  | 'woolworth-storefront-portal'
  | 'woolworth-storefront-portal-marquee';

const BLUEPRINT_FACTORIES: Record<BlueprintId, () => Blueprint> = {
  'barclay-tower': createBarclayTowerBlueprint,
  'four-seasons-hotel': createFourSeasonsHotelBlueprint,
  'public-plaza-park': createPublicPlazaParkBlueprint,
  'park-place-annex': createParkPlaceAnnexBlueprint,
  'woolworth-building': createWoolworthBuildingBlueprint,
  'transportation-building': createTransportationBuildingBlueprint,
  'st-peters-church': createStPetersChurchBlueprint,
  'city-hall-park': createCityHallParkBlueprint,
  'park-row-facades': createParkRowFacadesBlueprint,
  'brooklyn-bridge': createBrooklynBridgeBlueprint,
  'west-skyline-backdrop': createWestSkylineBackdropBlueprint,
  'barclay-roadway': createBarclayRoadwayBlueprint,
  'retro-tree-olive': () => createRetroTreeBlueprint('olive'),
  'retro-tree-autumn': () => createRetroTreeBlueprint('autumn'),
  'street-lamp': createStreetLampBlueprint,
  'historic-park-lamp': createHistoricParkLampBlueprint,
  'sign-broadway': () => createStreetSignPostBlueprint('BROADWAY'),
  'sign-church': () => createStreetSignPostBlueprint('CHURCH ST'),
  'vehicle-taxi': () => createVehicleBlueprint('taxi'),
  'vehicle-town-car': () => createVehicleBlueprint('townCar'),
  'plaza-bistro-set': createPlazaBistroSetBlueprint,
  'cut-cafe-unit': createCutCafeUnitBlueprint,
  'park-bench': createParkBenchBlueprint,
  'curved-park-bench': createCurvedPlazaBenchBlueprint,
  'classic-park-bench': createClassicParkBenchBlueprint,
  'plaza-desk-lamp': createPlazaDeskLampBlueprint,
  'citi-bike-dock': createCitiBikeDockBlueprint,
  'fire-hydrant': createFireHydrantBlueprint,
  'lantern-chandelier': createLanternChandelierBlueprint,
  'revolving-door': createRevolvingDoorBlueprint,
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
};

/**
 * Central catalog mapping declarative BlueprintIds to cached Blueprint specs.
 */
export class PrefabRegistry {
  private readonly cache = new Map<BlueprintId, Blueprint>();

  get(id: BlueprintId): Blueprint {
    let bp = this.cache.get(id);
    if (!bp) {
      bp = BLUEPRINT_FACTORIES[id]();
      this.cache.set(id, bp);
    }
    return bp;
  }

  has(id: BlueprintId): boolean {
    return id in BLUEPRINT_FACTORIES;
  }
}

export const defaultPrefabRegistry = new PrefabRegistry();
export { BLUEPRINT_FACTORIES };
