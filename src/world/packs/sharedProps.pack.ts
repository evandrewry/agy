import type { Blueprint } from '@/world/core/Blueprint';
import {
  createCutCafeUnitBlueprint,
  createPlazaBistroSetBlueprint,
} from '@/world/prefabs/BistroSet';
import { createCitiBikeDockBlueprint } from '@/world/prefabs/CitiBikeDock';
import { createClassicParkBenchBlueprint } from '@/world/prefabs/ClassicParkBench';
import { createFireHydrantBlueprint } from '@/world/prefabs/FireHydrant';
import { createHistoricParkLampBlueprint } from '@/world/prefabs/HistoricParkLamp';
import { createLanternChandelierBlueprint } from '@/world/prefabs/LanternChandelier';
import {
  createCurvedPlazaBenchBlueprint,
  createParkBenchBlueprint,
} from '@/world/prefabs/ParkBench';
import { createPlazaDeskLampBlueprint } from '@/world/prefabs/PlazaDeskLamp';
import {
  createPoliceBarrierBlueprint,
  createTrafficConeBlueprint,
} from '@/world/prefabs/PoliceBarrier';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';
import { createRevolvingDoorBlueprint } from '@/world/prefabs/RevolvingDoor';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createStreetSignPostBlueprint } from '@/world/prefabs/StreetSignPost';
import { createVehicleBlueprint } from '@/world/prefabs/Vehicle';

export const SHARED_PROP_BLUEPRINTS = {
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
  'police-barrier': createPoliceBarrierBlueprint,
  'traffic-cone': createTrafficConeBlueprint,
} satisfies Record<string, () => Blueprint>;
