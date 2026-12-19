import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cone,
  cylinder,
  type MeshPartSpec,
  plane,
} from '@/world/core/Blueprint';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * Broadway South "Canyon of Heroes" Backdrop at uniform 0.70x real map scale
 * (Vesey 52 -> Fulton 97 -> Dey 145 -> Cortlandt 186 -> Liberty 240 -> Cedar 278 -> Wall 355).
 * South asphalt extension starts strictly at z = 410 to avoid z-fighting with BarclayRoadway (ends z = 410).
 */
export function createCanyonOfHeroesBackdropBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();
  const oliveTree = createRetroTreeBlueprint('olive');

  parts.push(
    box([460.0, 0.5, 110.0], 'asphaltRoad', { pos: [0.0, -0.25, 465.0], receiveShadow: true }),
    box([0.16, 0.014, 388.0], 'roadPaintYellow', { pos: [57.8, 0.008, 244.0] }),
    box([0.16, 0.014, 388.0], 'roadPaintYellow', { pos: [58.2, 0.008, 244.0] }),
    box([4.0, 0.15, 360.0], 'sidewalkConcrete', { pos: [46.0, 0.075, 232.0], receiveShadow: true }),
    box([0.22, 0.16, 360.0], 'graniteCurb', { pos: [48.0, 0.08, 232.0] }),
    box([4.0, 0.15, 360.0], 'sidewalkConcrete', { pos: [70.0, 0.075, 232.0], receiveShadow: true }),
    box([0.22, 0.16, 360.0], 'graniteCurb', { pos: [68.0, 0.08, 232.0] }),
  );

  for (let pz = 58.0; pz <= 350.0; pz += 9.0) {
    parts.push(
      box([1.8, 0.02, 0.55], 'barclayPlinth', { pos: [46.6, 0.16, pz] }),
      box([1.8, 0.02, 0.55], 'barclayPlinth', { pos: [69.4, 0.16, pz] }),
    );
  }

  const crossStreets: readonly { label: string; z: number; sign?: boolean }[] = [
    { label: 'VESEY ST', z: 52.0, sign: true },
    { label: 'FULTON ST', z: 97.0, sign: true },
    { label: 'DEY ST', z: 145.0, sign: true },
    { label: 'CORTLANDT ST', z: 186.0 },
    { label: 'LIBERTY ST', z: 240.0, sign: true },
    { label: 'CEDAR ST', z: 278.0 },
    { label: 'WALL ST', z: 355.0 },
  ];
  for (const cross of crossStreets) {
    for (let x = 49.6; x <= 66.4; x += 1.4) {
      parts.push(box([0.65, 0.015, 2.8], 'roadPaintWhite', { pos: [x, 0.008, cross.z] }));
    }
    if (cross.sign) {
      children.push(
        child(createCornerStreetSignBlueprint(cross.label, 'BROADWAY'), [47.2, 0, cross.z - 4.5]),
      );
    }
  }
  for (const lz of [68.0, 90.0, 122.0, 166.0, 214.0, 260.0, 312.0]) {
    children.push(
      child(streetLamp, [47.2, 0, lz], [0, Math.PI * 0.5, 0]),
      child(streetLamp, [68.8, 0, lz], [0, -Math.PI * 0.5, 0]),
    );
  }

  // West side of Broadway (St. Paul's occupies z = 58.5..90.5)
  // South half of 225 Broadway ground floor (y = 0..5.2) is hollowed for 10 Barclay's east service wing & Vesey St garage
  parts.push(
    // Outer north wall against 225 Broadway (x = 19.0..48.0, z = 30.4..31.0)
    box([29.0, 5.2, 0.6], 'transportationLimestone', {
      pos: [33.5, 2.6, 30.7],
      castShadow: true,
      receiveShadow: true,
    }),
    // Outer Broadway east wall (x = 47.0..48.0, z = 30.4..45.8)
    box([1.0, 5.2, 15.4], 'transportationLimestone', {
      pos: [47.5, 2.6, 38.1],
      castShadow: true,
      receiveShadow: true,
    }),
    // Outer Vesey St south facade split around recessed Barclay Tower Garage bay (x = 39.0..44.6)
    box([20.0, 5.2, 0.5], 'transportationLimestone', {
      pos: [29.0, 2.6, 45.55],
      castShadow: true,
      receiveShadow: true,
    }),
    box([3.4, 5.2, 0.5], 'transportationLimestone', {
      pos: [46.3, 2.6, 45.55],
      castShadow: true,
      receiveShadow: true,
    }),
    box([5.6, 1.5, 0.5], 'transportationLimestone', {
      pos: [41.8, 4.45, 45.55],
      castShadow: true,
      receiveShadow: true,
    }),
    // Exterior Vesey St Barclay Tower Garage portal, recessed steel roll-up door & overhead sign
    box([5.6, 3.6, 0.24], 'darkMetal', { pos: [41.8, 1.8, 45.48] }),
    box([5.56, 0.08, 0.26], 'church100SpandrelMetal', { pos: [41.8, 0.6, 45.5] }),
    box([5.56, 0.08, 0.26], 'church100SpandrelMetal', { pos: [41.8, 1.2, 45.5] }),
    box([5.56, 0.08, 0.26], 'church100SpandrelMetal', { pos: [41.8, 1.8, 45.5] }),
    box([5.56, 0.08, 0.26], 'church100SpandrelMetal', { pos: [41.8, 2.4, 45.5] }),
    box([5.56, 0.08, 0.26], 'church100SpandrelMetal', { pos: [41.8, 3.0, 45.5] }),
    box([5.8, 0.28, 0.58], 'barclayBrass', { pos: [41.8, 3.62, 45.64] }),
    plane(
      5.2,
      0.82,
      {
        sign: {
          label: 'BARCLAY GARAGE',
          bg: '#1c1f24',
          fg: '#f5c74c',
          subtitle: 'VESEY ST PARKING',
        },
      },
      { pos: [41.8, 4.38, 45.84] },
    ),
    // Upper podium (y = 5.2..10.0) and tower shaft (y = 10.0..96.0) intact
    box([29.0, 4.8, 15.4], 'transportationLimestone', {
      pos: [33.5, 7.6, 38.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([28.6, 86.0, 15.0], 'transportationShaft', {
      pos: [33.5, 53.0, 38.1],
      castShadow: true,
      receiveShadow: true,
    }),

    // 195 Broadway (Fulton -> Dey: z = 121.0)
    box([60.0, 104.0, 34.0], 'equitableGranite', { pos: [18.0, 52.0, 121.0], receiveShadow: true }),
    box([60.6, 2.2, 34.6], 'cityHallMarble', { pos: [18.0, 103.5, 121.0] }),
    box([16.0, 112.0, 14.0], 'cityHallMarble', { pos: [-4.0, 56.0, 110.0] }),
    cone(9.5, 14.0, 4, 'cityHallMarble', {
      pos: [-4.0, 119.0, 110.0],
      rot: [0, Math.PI * 0.25, 0],
    }),

    // 175-189 Broadway (Dey -> Cortlandt: z = 165.5) & Dey St headhouse
    box([54.0, 108.0, 28.0], 'federalLimestone', { pos: [21.0, 54.0, 165.5], receiveShadow: true }),
    box([38.0, 96.0, 28.0], 'parkRowBeauxArts', { pos: [-26.0, 48.0, 165.5] }),
    box([12.0, 6.2, 10.0], 'fourSeasonsLobbyGlow', { pos: [41.5, 3.1, 150.0] }),
    box([12.4, 0.5, 10.4], 'javitsDarkGranite', { pos: [41.5, 6.3, 150.0] }),
    box([0.38, 6.2, 0.38], 'javitsDarkGranite', { pos: [47.62, 3.1, 146.0] }),
    box([0.38, 6.2, 0.38], 'javitsDarkGranite', { pos: [47.62, 3.1, 150.0] }),
    box([0.38, 6.2, 0.38], 'javitsDarkGranite', { pos: [47.62, 3.1, 154.0] }),

    // One Liberty Plaza (Cortlandt -> Liberty: z = 213.0)
    box([94.0, 188.0, 38.0], 'canyonBlackSteel', { pos: [1.0, 94.0, 213.0], receiveShadow: true }),
    box([94.8, 3.0, 38.8], 'javitsDarkGranite', { pos: [1.0, 187.5, 213.0] }),

    // Zuccotti Park (Liberty -> Cedar: z = 259.5)
    box([60.0, 0.16, 24.0], 'cityHallBluestone', { pos: [18.0, 0.08, 259.5] }),
    box([34.0, 148.0, 26.0], 'canyonBlackSteel', { pos: [-29.0, 74.0, 259.5] }),

    // 115 & 111 Broadway (Cedar -> Wall: z = 304, 324)
    box([42.0, 114.0, 16.0], 'broadwayBeauxArtsMarble', { pos: [27.0, 57.0, 304.0] }),
    box([42.0, 114.0, 16.0], 'broadwayBeauxArtsMarble', { pos: [27.0, 57.0, 324.0] }),
    box([42.8, 3.2, 16.8], 'woolworthVerdigris', { pos: [27.0, 115.0, 304.0] }),
    box([42.8, 3.2, 16.8], 'woolworthVerdigris', { pos: [27.0, 115.0, 324.0] }),

    // Trinity Church Wall Street (79 Broadway, z = 358.0)
    box([38.0, 22.0, 28.0], 'stPaulsBrownstone', { pos: [29.0, 11.0, 358.0] }),
    box([11.0, 44.0, 11.0], 'stPaulsBrownstone', { pos: [41.5, 22.0, 358.0] }),
    cone(6.2, 44.0, 8, 'stPaulsBrownstone', { pos: [41.5, 66.0, 358.0] }),
    box([0.55, 4.2, 0.55], 'goldAccent', { pos: [41.5, 89.2, 358.0] }),
  );

  for (let cz = 108.0; cz <= 134.0; cz += 5.2) {
    parts.push(cylinder(0.85, 0.95, 96.0, 6, 'cityHallMarble', { pos: [48.1, 50.0, cz] }));
  }
  for (let fy = 22.0; fy <= 174.0; fy += 19.0) {
    parts.push(box([1.1, 2.0, 38.6], 'javitsDarkGranite', { pos: [48.15, fy, 213.0] }));
  }
  for (const [tx, tz] of [
    [38, 253],
    [38, 265],
    [22, 253],
    [22, 265],
    [8, 259],
  ] as const) {
    children.push(child(oliveTree, [tx, 0.16, tz], undefined, 1.0));
  }

  // East side of Broadway (starts south of Park Row at z = 58.0)
  parts.push(
    // 222 Broadway (Vesey -> Fulton: z = 74.5)
    box([36.0, 122.0, 32.0], 'broadway250Glass', { pos: [90.0, 61.0, 74.5], receiveShadow: true }),
    box([30.0, 10.0, 26.0], 'barclayLimestone', { pos: [90.0, 127.0, 74.5] }),

    // Fulton Center (200 Broadway, z = 114.0)
    box([26.0, 17.0, 21.0], 'fourSeasonsLobbyGlow', { pos: [85.0, 8.5, 114.0] }),
    box([26.6, 1.2, 21.6], 'javitsDarkGranite', { pos: [85.0, 17.0, 114.0] }),
    box([0.5, 17.0, 21.6], 'javitsDarkGranite', { pos: [72.0, 8.5, 114.0] }),
    cylinder(5.8, 10.2, 17.5, 12, 'church100SpandrelMetal', { pos: [85.0, 26.2, 114.0] }),
    cylinder(5.4, 5.4, 0.8, 12, 'oculusGlassGlow', { pos: [85.0, 35.1, 114.0] }),
    plane(
      5.2,
      1.05,
      {
        sign: {
          label: 'FULTON CENTER',
          bg: '#1c1f24',
          fg: '#f2f4f7',
          subtitle: '200 BROADWAY',
        },
      },
      { pos: [71.7, 13.8, 114.0], rot: [0, -Math.PI * 0.5, 0] },
    ),

    // Corbin Building (z = 132.0)
    box([26.0, 44.0, 11.5], 'parkRowRedBrick', { pos: [85.0, 22.0, 132.0] }),
    box([26.6, 2.2, 12.1], 'parkRowTerracotta', { pos: [85.0, 43.5, 132.0] }),
    cylinder(2.2, 2.2, 48.0, 8, 'parkRowTerracotta', { pos: [73.2, 24.0, 136.5] }),
    cone(2.6, 6.0, 8, 'woolworthVerdigris', { pos: [73.2, 51.0, 136.5] }),

    // 180 & 170 Broadway (z = 158, 173)
    box([36.0, 86.0, 14.0], 'broadway250Glass', { pos: [90.0, 43.0, 158.0] }),
    box([36.0, 78.0, 14.0], 'parkRowBeauxArts', { pos: [90.0, 39.0, 173.0] }),

    // 140 Broadway + Noguchi Red Cube (z = 213.0)
    box([40.0, 178.0, 36.0], 'canyonBlackSteel', { pos: [96.0, 89.0, 213.0], receiveShadow: true }),
    box([10.0, 0.16, 36.0], 'cityHallBluestone', { pos: [76.0, 0.08, 213.0] }),
    box([4.2, 4.2, 4.2], 'noguchiRedCube', {
      pos: [74.8, 3.6, 218.0],
      rot: [0.68, 0.78, 0.62],
    }),

    // 120 Broadway Equitable Building (z = 262.0)
    box([42.0, 166.0, 32.0], 'equitableGranite', { pos: [93.0, 83.0, 262.0], receiveShadow: true }),
    box([42.8, 4.2, 32.8], 'parkRowLimestone', { pos: [93.0, 165.0, 262.0] }),

    // 100 Broadway, 14 Wall St, One Wall St & 26 Broadway closer
    box([36.0, 98.0, 24.0], 'broadwayBeauxArtsMarble', { pos: [90.0, 49.0, 304.0] }),
    box([44.0, 140.0, 26.0], 'parkRowLimestone', { pos: [94.0, 70.0, 340.0] }),
    cone(15.5, 26.0, 4, 'parkRowLimestone', {
      pos: [94.0, 153.0, 340.0],
      rot: [0, Math.PI * 0.25, 0],
    }),
    box([48.0, 196.0, 28.0], 'federalLimestone', { pos: [96.0, 98.0, 376.0] }),
    box([38.0, 160.0, 28.0], 'broadwayBeauxArtsMarble', { pos: [64.0, 80.0, 412.0] }),
  );
  for (let bz = 60.0; bz <= 88.0; bz += 7.0) {
    parts.push(box([0.9, 122.0, 1.1], 'barclayLimestone', { pos: [71.95, 61.0, bz] }));
  }

  colliders.push(
    collider([33.5, 2.6, 30.7], [14.5, 2.6, 0.32]),
    collider([47.5, 2.6, 38.1], [0.55, 2.6, 7.75]),
    collider([29.0, 2.6, 45.55], [10.0, 2.6, 0.28]),
    collider([46.3, 2.6, 45.55], [1.7, 2.6, 0.28]),
    collider([41.8, 2.6, 45.55], [2.8, 2.6, 0.28]),
    collider([33.5, 14.6, 38.1], [14.55, 9.4, 7.75]),
    collider([90.0, 12.0, 74.5], [18.05, 12.0, 16.05]),
    collider([18.0, 12.0, 121.0], [30.05, 12.0, 17.05]),
    collider([85.0, 9.0, 114.0], [13.05, 9.0, 10.55]),
    collider([46.0, 0.075, 81.0], [2.0, 0.075, 29.0]),
    collider([70.0, 0.075, 81.0], [2.0, 0.075, 29.0]),
  );

  return { name: 'Broadway_Canyon_Of_Heroes_Backdrop', parts, colliders, children };
}
