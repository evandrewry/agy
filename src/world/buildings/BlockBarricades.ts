import {
  type Blueprint,
  type BlueprintChild,
  child,
  collider,
  type ColliderSpec,
} from '@/world/core/Blueprint';
import {
  createPoliceBarrierBlueprint,
  createTrafficConeBlueprint,
} from '@/world/prefabs/PoliceBarrier';

/**
 * Physical NYPD sawhorse police barricades, traffic cones, and full-height invisible
 * perimeter walls sealing every open street/avenue exit around the playable Barclay St,
 * Public Plaza, Woolworth, Broadway, and City Hall Park block.
 */
export function createBlockBarricadesBlueprint(): Blueprint {
  const barrier = createPoliceBarrierBlueprint();
  const cone = createTrafficConeBlueprint();
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];

  // 1. Barclay Street West End at Church St (x = -46.2, z in [-10.0, +10.0])
  for (const bz of [-8.4, -5.8, -2.9, 0.0, 2.9, 5.8, 8.4]) {
    const by = Math.abs(bz) > 5.3 ? 0.15 : 0.0;
    children.push(child(barrier, [-45.8, by, bz], [0, Math.PI * 0.5, 0]));
  }
  children.push(child(cone, [-44.9, 0, -4.6]), child(cone, [-44.9, 0, 4.6]));
  colliders.push(collider([-46.3, 6.0, 0], [0.45, 6.0, 10.6]));

  // 2. Broadway South at Barclay St (z = +10.6, x in [+48.0, +72.0])
  for (const bx of [49.4, 52.0, 54.6, 57.2, 59.8, 62.4, 65.0, 67.6, 70.3]) {
    const by = bx > 68.0 ? 0.15 : 0.0;
    children.push(child(barrier, [bx, by, 10.6]));
  }
  children.push(child(cone, [50.2, 0, 9.9]), child(cone, [66.8, 0, 9.9]));
  colliders.push(collider([60.0, 6.0, 10.6], [12.5, 6.0, 0.45]));

  // 3. Broadway North at Park Place (z = -38.4, x in [+48.0, +72.0])
  for (const bx of [49.4, 52.0, 54.6, 57.2, 59.8, 62.4, 65.0, 67.6, 70.3]) {
    const by = bx > 68.0 ? 0.15 : 0.0;
    children.push(child(barrier, [bx, by, -38.4]));
  }
  children.push(child(cone, [50.2, 0, -37.7]), child(cone, [66.8, 0, -37.7]));
  colliders.push(
    collider([60.0, 6.0, -38.4], [12.5, 6.0, 0.45]),
    // Corner seal between Woolworth NE corner (x=48, z=-37.2) and Broadway North line (z=-38.4)
    collider([48.0, 6.0, -37.8], [0.5, 6.0, 0.8]),
  );

  // 4. City Hall Park SW Broadway Gate (x = 72.0, z in [+20.0, +26.0])
  children.push(
    child(barrier, [72.0, 0.15, 21.6], [0, Math.PI * 0.5, 0]),
    child(barrier, [72.0, 0.15, 24.4], [0, Math.PI * 0.5, 0]),
    child(cone, [71.2, 0.15, 23.0]),
  );
  colliders.push(collider([72.0, 6.0, 23.0], [0.45, 6.0, 3.3]));

  // 5. Park Row South, Beekman St & North exits (aligned in ParkRowFacades Seg 1 local frame)
  const parkRowChildren: BlueprintChild[] = [];
  const parkRowColliders: ColliderSpec[] = [];

  for (const bz of [-16.6, -13.9, -11.2, -8.5, -5.8, -3.1, -0.8]) {
    const by = bz > -3.2 || bz < -15.2 ? 0.15 : 0.0;
    parkRowChildren.push(
      child(barrier, [24.0, by, bz], [0, Math.PI * 0.5, 0]),
      child(barrier, [140.0, by, bz], [0, Math.PI * 0.5, 0]),
    );
  }
  parkRowChildren.push(child(cone, [24.9, 0, -9.0]), child(cone, [139.1, 0, -9.0]));
  parkRowColliders.push(
    collider([24.0, 6.0, -9.0], [0.45, 6.0, 9.2]),
    collider([140.0, 6.0, -9.0], [0.45, 6.0, 9.2]),
  );

  // Beekman St side gap between 33 Park Row (xL=89) and 38 Park Row (xL=102)
  for (const bx of [90.2, 92.8, 95.4, 98.0, 100.6]) {
    parkRowChildren.push(child(barrier, [bx, 0.15, -0.4]));
  }
  parkRowColliders.push(collider([95.5, 6.0, -0.4], [6.5, 6.0, 0.45]));

  children.push(
    child(
      {
        name: 'Block_Barricades_ParkRow',
        colliders: parkRowColliders,
        children: parkRowChildren,
      },
      [63.9, 0, 58.8],
      [0, 0.72, 0],
    ),
  );

  return {
    name: 'Block_Perimeter_Barricades',
    colliders,
    children,
  };
}
