import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  cone,
  cylinder,
  type MeshPartSpec,
  plane,
} from '@/world/core/Blueprint';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * Broadway South "Canyon of Heroes" Backdrop (Vesey/Ann -> Fulton -> Dey/John -> Cortlandt -> Liberty -> Wall St):
 * - South asphalt horizon apron (z up to +375) with zero void gaps
 * - Open Broadway roadway (x in [48, 68], centerline x = 58), sidewalks, curbs & black granite ticker-tape plaques
 * - West wall: 225 Broadway south wing, (St. Paul's Chapel gap z=54..92), 195 Broadway (AT&T campanile),
 *   175-189 Broadway, One Liberty Plaza (165 Bway), Zuccotti Park, 115/111 Broadway, Trinity Church (79 Bway)
 * - East wall: 222 Broadway, Fulton Center (glass oculus dome), Corbin Building (192 Bway),
 *   180/170 Broadway, 140 Broadway + Noguchi's Red Cube, 120 Broadway (Equitable), 100 Bway, 14/1 Wall St & 26 Bway
 */
export function createCanyonOfHeroesBackdropBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();
  const oliveTree = createRetroTreeBlueprint('olive');

  // =========================================================================
  // 1. SOUTH GROUND APRON, BROADWAY CORRIDOR & TICKER-TAPE PLAQUES
  // =========================================================================
  parts.push(
    // Extend BarclayRoadway ground cleanly past z = 165 to z = 375
    box([460.0, 0.5, 220.0], 'asphaltRoad', { pos: [0.0, -0.25, 265.0], receiveShadow: true }),
    // Continuous double-yellow Broadway centerline (x = 58)
    box([0.16, 0.014, 318.0], 'roadPaintYellow', { pos: [57.8, 0.008, 171.0] }),
    box([0.16, 0.014, 318.0], 'roadPaintYellow', { pos: [58.2, 0.008, 171.0] }),
    // West & East Broadway sidewalks and granite curbs
    box([4.0, 0.15, 278.0], 'sidewalkConcrete', { pos: [46.0, 0.075, 193.0], receiveShadow: true }),
    box([0.22, 0.16, 278.0], 'graniteCurb', { pos: [48.0, 0.08, 193.0] }),
    box([4.0, 0.15, 278.0], 'sidewalkConcrete', { pos: [70.0, 0.075, 193.0], receiveShadow: true }),
    box([0.22, 0.16, 278.0], 'graniteCurb', { pos: [68.0, 0.08, 193.0] }),
  );

  // Iconic black granite Canyon of Heroes ticker-tape parade strips along both sidewalks
  for (let pz = 54.0; pz <= 280.0; pz += 8.0) {
    parts.push(
      box([1.8, 0.02, 0.55], 'barclayPlinth', { pos: [46.6, 0.16, pz] }),
      box([1.8, 0.02, 0.55], 'barclayPlinth', { pos: [69.4, 0.16, pz] }),
    );
  }

  const crossStreets: readonly { label: string; z: number; sign?: boolean }[] = [
    { label: 'VESEY ST', z: 50.0, sign: true },
    { label: 'FULTON ST', z: 96.0, sign: true },
    { label: 'DEY ST', z: 136.0, sign: true },
    { label: 'CORTLANDT ST', z: 172.0 },
    { label: 'LIBERTY ST', z: 212.0, sign: true },
    { label: 'CEDAR ST', z: 246.0 },
    { label: 'WALL ST', z: 282.0 },
  ];
  for (const cross of crossStreets) {
    for (let x = 49.6; x <= 66.4; x += 1.4) {
      parts.push(box([0.65, 0.015, 2.8], 'roadPaintWhite', { pos: [x, 0.008, cross.z] }));
    }
    if (cross.sign) {
      children.push(
        child(createCornerStreetSignBlueprint(cross.label, 'BROADWAY'), [47.2, 0, cross.z - 4.0]),
      );
    }
  }
  for (const lz of [64.0, 86.0, 114.0, 150.0, 186.0, 226.0, 264.0]) {
    children.push(
      child(streetLamp, [47.2, 0, lz], [0, Math.PI * 0.5, 0]),
      child(streetLamp, [68.8, 0, lz], [0, -Math.PI * 0.5, 0]),
    );
  }

  // =========================================================================
  // 2. WEST SIDE OF BROADWAY (x <= 48.0; St. Paul's occupies z = 54..92)
  // =========================================================================
  parts.push(
    // 225 Broadway South Wing completing Transportation Building down to Vesey St
    box([29.0, 10.0, 15.4], 'transportationLimestone', {
      pos: [33.5, 5.0, 38.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([28.6, 86.0, 15.0], 'transportationShaft', {
      pos: [33.5, 53.0, 38.1],
      castShadow: true,
      receiveShadow: true,
    }),

    // 195 Broadway (AT&T / Western Union, 1916 — white Vermont granite & Doric/Ionic pilasters)
    box([60.0, 104.0, 32.0], 'equitableGranite', {
      pos: [18.0, 52.0, 116.0],
      receiveShadow: true,
    }),
    box([60.6, 2.2, 32.6], 'cityHallMarble', { pos: [18.0, 103.5, 116.0] }),
    // Iconic stepped pyramidal Mausoleum of Halicarnassus campanile on NW Fulton corner
    box([16.0, 112.0, 14.0], 'cityHallMarble', { pos: [-4.0, 56.0, 106.0] }),
    cone(9.5, 14.0, 4, 'cityHallMarble', {
      pos: [-4.0, 119.0, 106.0],
      rot: [0, Math.PI * 0.25, 0],
    }),

    // 175-189 Broadway & 22 Cortlandt St + glass Dey St subway headhouse
    box([54.0, 108.0, 28.0], 'federalLimestone', {
      pos: [21.0, 54.0, 154.0],
      receiveShadow: true,
    }),
    box([38.0, 96.0, 28.0], 'parkRowBeauxArts', { pos: [-26.0, 48.0, 154.0] }),
    box([12.0, 6.2, 10.0], 'fourSeasonsLobbyGlow', { pos: [41.5, 3.1, 139.2] }),
    box([12.4, 0.5, 10.4], 'javitsDarkGranite', { pos: [41.5, 6.3, 139.2] }),
    box([0.38, 6.2, 0.38], 'javitsDarkGranite', { pos: [47.62, 3.1, 135.2] }),
    box([0.38, 6.2, 0.38], 'javitsDarkGranite', { pos: [47.62, 3.1, 139.2] }),
    box([0.38, 6.2, 0.38], 'javitsDarkGranite', { pos: [47.62, 3.1, 143.2] }),

    // One Liberty Plaza (165 Broadway, 1973 — 53-story matte-black steel skyscraper)
    box([94.0, 188.0, 32.0], 'canyonBlackSteel', {
      pos: [1.0, 94.0, 192.0],
      receiveShadow: true,
    }),
    box([94.8, 3.0, 32.8], 'javitsDarkGranite', { pos: [1.0, 187.5, 192.0] }),

    // Zuccotti Park plaza (z = 216..236) framed behind by financial towers (x <= -12)
    box([60.0, 0.16, 20.0], 'cityHallBluestone', { pos: [18.0, 0.08, 226.0] }),
    box([34.0, 148.0, 24.0], 'canyonBlackSteel', { pos: [-29.0, 74.0, 226.0] }),

    // 115 & 111 Broadway (twin Neo-Gothic limestone slabs flanking Trinity approach)
    box([42.0, 114.0, 15.0], 'broadwayBeauxArtsMarble', { pos: [27.0, 57.0, 248.0] }),
    box([42.0, 114.0, 15.0], 'broadwayBeauxArtsMarble', { pos: [27.0, 57.0, 266.0] }),
    box([42.8, 3.2, 15.8], 'woolworthVerdigris', { pos: [27.0, 115.0, 248.0] }),
    box([42.8, 3.2, 15.8], 'woolworthVerdigris', { pos: [27.0, 115.0, 266.0] }),

    // Trinity Church Wall Street (79 Broadway, 1846) — brownstone Gothic nave & 88m spire
    box([38.0, 22.0, 28.0], 'stPaulsBrownstone', { pos: [29.0, 11.0, 299.0] }),
    box([11.0, 44.0, 11.0], 'stPaulsBrownstone', { pos: [41.5, 22.0, 299.0] }),
    cone(6.2, 44.0, 8, 'stPaulsBrownstone', { pos: [41.5, 66.0, 299.0] }),
    box([0.55, 4.2, 0.55], 'goldAccent', { pos: [41.5, 89.2, 299.0] }),
  );

  // Stacked classical columns along 195 Broadway east face
  for (let cz = 104.0; cz <= 128.0; cz += 4.8) {
    parts.push(cylinder(0.85, 0.95, 96.0, 6, 'cityHallMarble', { pos: [48.1, 50.0, cz] }));
  }
  // Protruding horizontal black steel spandrel flanges along One Liberty Plaza east face
  for (let fy = 22.0; fy <= 174.0; fy += 19.0) {
    parts.push(box([1.1, 2.0, 32.6], 'javitsDarkGranite', { pos: [48.15, fy, 192.0] }));
  }
  // Zuccotti Park trees
  for (const [tx, tz] of [
    [38, 221],
    [38, 231],
    [22, 221],
    [22, 231],
    [8, 226],
  ] as const) {
    children.push(child(oliveTree, [tx, 0.16, tz], undefined, 1.0));
  }

  // =========================================================================
  // 3. EAST SIDE OF BROADWAY (x >= 72.0, starting south of Park Row at z = 54.0)
  // =========================================================================
  parts.push(
    // 222 Broadway (Ann to Fulton, 1962 — 31-story glass & limestone grid tower)
    box([36.0, 122.0, 38.0], 'broadway250Glass', {
      pos: [90.0, 61.0, 73.0],
      receiveShadow: true,
    }),
    box([30.0, 10.0, 30.0], 'barclayLimestone', { pos: [90.0, 127.0, 73.0] }),

    // Fulton Center (200 Broadway, 2014 — glass pavilion + conical oculus dome)
    box([26.0, 17.0, 21.0], 'fourSeasonsLobbyGlow', { pos: [85.0, 8.5, 110.5] }),
    box([26.6, 1.2, 21.6], 'javitsDarkGranite', { pos: [85.0, 17.0, 110.5] }),
    box([0.5, 17.0, 21.6], 'javitsDarkGranite', { pos: [72.0, 8.5, 110.5] }),
    cylinder(5.8, 10.2, 17.5, 12, 'church100SpandrelMetal', { pos: [85.0, 26.2, 110.5] }),
    cylinder(5.4, 5.4, 0.8, 12, 'oculusGlassGlow', { pos: [85.0, 35.1, 110.5] }),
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
      { pos: [71.7, 13.8, 110.5], rot: [0, -Math.PI * 0.5, 0] },
    ),

    // Corbin Building (192 Broadway, 1889 — Romanesque Revival red brick & terracotta)
    box([26.0, 44.0, 10.5], 'parkRowRedBrick', { pos: [85.0, 22.0, 126.75] }),
    box([26.6, 2.2, 11.1], 'parkRowTerracotta', { pos: [85.0, 43.5, 126.75] }),
    cylinder(2.2, 2.2, 48.0, 8, 'parkRowTerracotta', { pos: [73.2, 24.0, 130.8] }),
    cone(2.6, 6.0, 8, 'woolworthVerdigris', { pos: [73.2, 51.0, 130.8] }),

    // 180 & 170 Broadway
    box([36.0, 86.0, 14.0], 'broadway250Glass', { pos: [90.0, 43.0, 147.0] }),
    box([36.0, 78.0, 14.0], 'parkRowBeauxArts', { pos: [90.0, 39.0, 161.0] }),

    // 140 Broadway (Marine Midland Building, 1967 — iconic black modernist slab + Red Cube!)
    box([40.0, 178.0, 32.0], 'canyonBlackSteel', {
      pos: [96.0, 89.0, 192.0],
      receiveShadow: true,
    }),
    box([10.0, 0.16, 32.0], 'cityHallBluestone', { pos: [76.0, 0.08, 192.0] }),
    // Isamu Noguchi's iconic tilted crimson Red Cube sculpture balanced beside Broadway
    box([4.2, 4.2, 4.2], 'noguchiRedCube', {
      pos: [74.8, 3.6, 196.0],
      rot: [0.68, 0.78, 0.62],
    }),

    // 120 Broadway (The Equitable Building, 1915 — sheer H-shaped Neoclassical colossus)
    box([42.0, 166.0, 32.0], 'equitableGranite', {
      pos: [93.0, 83.0, 232.0],
      receiveShadow: true,
    }),
    box([42.8, 4.2, 32.8], 'parkRowLimestone', { pos: [93.0, 165.0, 232.0] }),

    // 100 Broadway, 14 Wall Street (pyramid crown), One Wall Street (Art Deco setbacks)
    box([36.0, 98.0, 22.0], 'broadwayBeauxArtsMarble', { pos: [90.0, 49.0, 265.0] }),
    box([44.0, 140.0, 24.0], 'parkRowLimestone', { pos: [94.0, 70.0, 294.0] }),
    cone(15.5, 26.0, 4, 'parkRowLimestone', {
      pos: [94.0, 153.0, 294.0],
      rot: [0, Math.PI * 0.25, 0],
    }),
    box([48.0, 196.0, 26.0], 'federalLimestone', { pos: [96.0, 98.0, 322.0] }),

    // Distant canyon-closing silhouette near 26 Broadway / Standard Oil
    box([38.0, 160.0, 28.0], 'broadwayBeauxArtsMarble', { pos: [64.0, 80.0, 348.0] }),
  );

  // Vertical limestone fins on 222 Broadway west face facing St. Paul's Chapel
  for (let bz = 56.0; bz <= 90.0; bz += 6.8) {
    parts.push(box([0.9, 122.0, 1.1], 'barclayLimestone', { pos: [71.95, 61.0, bz] }));
  }

  return {
    name: 'Broadway_Canyon_Of_Heroes_Backdrop',
    parts,
    children,
  };
}
