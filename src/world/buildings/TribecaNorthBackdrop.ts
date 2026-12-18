import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  cylinder,
  dodecahedron,
  type MeshPartSpec,
  plane,
  pointedArch,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * North Side of Park Place (`z in [-67.0, -45.4]`):
 * - East of Church St (facing Public Plaza Park & Woolworth):
 *   11–15 Park Place (Park-Murray Bldg), 19 Park Place (Iris Tribeca w/ curved balconies),
 *   21–23 Park Place (Cast-Iron Brick Loft), 25 Park Place (1857 White Marble Landmark),
 *   27 Park Place / 111 Church St (Charcoal Brick Loft w/ 7-band cornice & black retail bays)
 * - West of Church St:
 *   45 Park Place (43-story SOMA glass tower) & 53 Park Place / 50 Murray St (Tribeca House)
 */
function createParkPlaceNorthRowBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];

  // 1. 11–15 PARK PLACE (Park-Murray Building, 1927, 64m: x in [-5.4..15.8], z in [-67.0..-45.4])
  parts.push(
    box([21.2, 11.2, 21.6], 'parkRowLimestone', {
      pos: [5.2, 5.6, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([21.4, 1.3, 21.8], 'fourSeasonsGranite', { pos: [5.2, 0.65, -56.2] }),
    box([21.6, 0.55, 22.0], 'cityHallLimestone', { pos: [5.2, 11.35, -56.2] }),
    // Grand centered limestone entrance frame + bronze marquee sign
    box([4.2, 6.2, 0.45], 'cityHallMarble', { pos: [5.2, 3.1, -45.28] }),
    box([3.0, 4.6, 0.25], 'fourSeasonsLobbyGlow', { pos: [5.2, 2.5, -45.18] }),
    box([3.8, 0.65, 0.85], 'darkMetal', { pos: [5.2, 5.2, -44.85] }),
    plane(
      3.5,
      0.58,
      {
        sign: {
          label: '11 PARK PLACE',
          subtitle: 'PARK-MURRAY BLDG',
          bg: '#1c1a17',
          fg: '#f2dfb8',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [5.2, 5.2, -44.41] },
    ),
    // Main warm buff-brick & limestone shaft + Art Deco setbacks (y = 11.4..64m)
    box([21.0, 36.6, 21.0], 'parkMurrayFacade', {
      pos: [5.2, 29.7, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([1.1, 37.0, 21.3], 'parkRowLimestone', { pos: [-4.8, 29.9, -56.2] }),
    box([1.1, 37.0, 21.3], 'parkRowLimestone', { pos: [15.2, 29.9, -56.2] }),
    box([21.4, 0.85, 21.4], 'parkRowLimestone', { pos: [5.2, 48.2, -56.2] }),
    box([17.6, 9.0, 17.6], 'parkMurrayFacade', { pos: [5.2, 52.8, -56.2], castShadow: true }),
    box([14.0, 6.8, 14.2], 'parkRowLimestone', { pos: [5.2, 60.6, -56.2] }),
  );
  // Glowing Park Place ground-floor retail storefronts, crisp glazed upper bays & awnings at 11–15 Park Place
  for (const sx of [-3.4, -0.4, 2.0, 8.4, 11.0, 13.8]) {
    parts.push(
      box([2.2, 3.8, 0.25], 'fourSeasonsLobbyGlow', { pos: [sx, 2.4, -45.32] }),
      box([0.14, 4.0, 0.28], 'darkMetal', { pos: [sx - 1.12, 2.4, -45.28] }),
      box([0.14, 4.0, 0.28], 'darkMetal', { pos: [sx + 1.12, 2.4, -45.28] }),
      box([2.1, 2.4, 0.22], 'fourSeasonsLobbyGlow', { pos: [sx, 6.6, -45.34] }),
      box([2.05, 2.35, 0.12], 'fourSeasonsGlass', { pos: [sx, 6.6, -45.26] }),
      box([2.2, 0.26, 0.34], 'cityHallMarble', { pos: [sx, 5.3, -45.24] }),
      box([2.1, 2.2, 0.22], 'fourSeasonsLobbyGlow', { pos: [sx, 9.5, -45.34] }),
      box([2.05, 2.15, 0.12], 'fourSeasonsGlass', { pos: [sx, 9.5, -45.26] }),
      box([0.18, 5.2, 0.28], 'parkRowLimestone', { pos: [sx, 8.0, -45.2] }),
    );
  }
  for (const ax of [-2.0, 12.2]) {
    parts.push(
      box([5.0, 0.55, 1.35], 'fourSeasonsAwning', {
        pos: [ax, 4.1, -44.68],
        rot: [0.34, 0, 0],
      }),
    );
  }

  // 2. 19 PARK PLACE (Iris Tribeca, 2022, 84m: x in [-13.8..-5.6], z in [-67.0..-45.4])
  parts.push(
    box([8.2, 7.6, 21.4], 'javitsDarkGranite', {
      pos: [-9.7, 3.8, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([6.6, 6.2, 0.28], 'fourSeasonsLobbyGlow', { pos: [-9.7, 3.4, -45.4] }),
    box([0.18, 6.4, 0.32], 'darkMetal', { pos: [-11.8, 3.4, -45.35] }),
    box([0.18, 6.4, 0.32], 'darkMetal', { pos: [-7.6, 3.4, -45.35] }),
    plane(
      2.6,
      0.52,
      { sign: { label: '19 PARK PLACE', bg: '#16181c', fg: '#e8e2d5' } },
      { pos: [-9.7, 7.0, -45.26] },
    ),
    box([8.0, 66.4, 21.0], 'irisBronzeGlass', {
      pos: [-9.7, 40.8, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([6.4, 10.0, 15.8], 'irisBronzeGlass', { pos: [-9.7, 79.0, -56.2], castShadow: true }),
    box([6.6, 0.8, 16.0], 'cityHallMarble', { pos: [-9.7, 84.2, -56.2] }),
  );
  // Signature cantilevered curved balconies along the south Park Place facade of 19 Park Place
  for (let by = 11.6; by <= 71.0; by += 4.6) {
    parts.push(
      cylinder(2.55, 2.55, 0.32, 10, 'cityHallMarble', {
        pos: [-9.7, by, -45.45],
        scale: [1.0, 1.0, 0.56],
        castShadow: true,
      }),
      cylinder(2.6, 2.6, 0.95, 10, 'darkMetal', {
        pos: [-9.7, by + 0.58, -45.45],
        scale: [1.0, 1.0, 0.56],
        openEnded: true,
      }),
    );
  }

  // 3. 21–23 PARK PLACE (Historic Brick & Cast-Iron Loft, 20.5m: x in [-22.4..-14.0])
  parts.push(
    box([8.4, 4.6, 21.4], 'castIron', {
      pos: [-18.2, 2.3, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([7.0, 3.3, 0.25], 'fourSeasonsLobbyGlow', { pos: [-18.2, 2.0, -45.4] }),
    box([7.6, 0.5, 1.2], 'darkMetal', { pos: [-18.2, 3.9, -44.8], rot: [0.3, 0, 0] }),
    box([8.4, 15.2, 21.4], 'parkRowRedBrick', {
      pos: [-18.2, 12.2, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([8.7, 0.9, 21.8], 'darkMetal', { pos: [-18.2, 20.1, -56.2] }),
  );
  for (const cx of [-22.1, -19.5, -16.9, -14.3]) {
    parts.push(cylinder(0.16, 0.19, 4.3, 6, 'castIron', { pos: [cx, 2.15, -45.3] }));
  }

  // 4. 25 PARK PLACE (1857 Tuckahoe White Marble Landmark, 20.2m: x in [-32.4..-22.6])
  parts.push(
    box([9.8, 4.5, 21.4], 'cityHallMarble', {
      pos: [-27.5, 2.25, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([9.8, 14.9, 21.4], 'tweedMarbleFacade', {
      pos: [-27.5, 11.95, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([10.1, 0.55, 21.8], 'cityHallMarble', { pos: [-27.5, 4.6, -56.2] }),
    box([10.3, 1.05, 22.0], 'cityHallMarble', { pos: [-27.5, 19.75, -56.2] }),
    plane(
      3.0,
      0.56,
      { sign: { label: '25 PARK PLACE', subtitle: 'LANDMARK 1857', bg: '#2c2620', fg: '#f3ebd8' } },
      { pos: [-27.5, 5.25, -45.28] },
    ),
  );
  for (const ax of [-31.0, -28.65, -26.35, -24.0]) {
    parts.push(
      pointedArch(2.15, 3.85, 0.3, 'castIron', { pos: [ax, 2.2, -45.26] }),
      box([1.7, 3.1, 0.22], 'fourSeasonsLobbyGlow', { pos: [ax, 1.85, -45.36] }),
    );
  }
  for (const px of [-32.15, -29.8, -25.2, -22.85]) {
    parts.push(box([0.38, 15.0, 0.3], 'cityHallMarble', { pos: [px, 12.1, -45.38] }));
  }

  // 5. 27 PARK PLACE / 111 CHURCH ST (NE Corner Charcoal Brick Loft, 19.2m: x in [-46.0..-32.6])
  parts.push(
    box([13.4, 4.8, 21.4], 'javitsDarkGranite', {
      pos: [-39.3, 2.4, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([13.4, 13.4, 21.4], 'parkPlaceCharcoalBrick', {
      pos: [-39.3, 11.5, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    // Signature stepped horizontal 7-band cornice + black rooftop terrace rail
    box([13.7, 1.15, 21.7], 'cityHallLimestone', { pos: [-39.3, 18.6, -56.2] }),
    box([13.9, 0.35, 21.9], 'darkMetal', { pos: [-39.3, 18.2, -56.2] }),
    box([13.9, 0.35, 21.9], 'darkMetal', { pos: [-39.3, 19.05, -56.2] }),
    box([13.5, 0.08, 0.08], 'darkMetal', { pos: [-39.3, 19.8, -45.55] }),
    box([0.08, 0.08, 21.4], 'darkMetal', { pos: [-45.95, 19.8, -56.2] }),
    // South Park Place industrial retail glazing & exposed SE Corinthian cast-iron corner columns
    box([11.2, 3.6, 0.25], 'fourSeasonsLobbyGlow', { pos: [-39.8, 2.2, -45.4] }),
    // West Church St industrial retail glazing & ventilation transom
    box([0.25, 3.6, 17.8], 'fourSeasonsLobbyGlow', { pos: [-46.06, 2.2, -56.2] }),
    plane(
      2.8,
      0.56,
      { sign: { label: '27 PARK PLACE', subtitle: '111 CHURCH ST', bg: '#181a1f', fg: '#e6e8ec' } },
      { pos: [-39.3, 4.95, -45.28] },
    ),
  );
  for (const cx of [-44.6, -42.0, -39.3, -36.6]) {
    parts.push(box([0.22, 4.4, 0.32], 'darkMetal', { pos: [cx, 2.3, -45.32] }));
  }
  for (const cz of [-64.0, -60.0, -56.2, -52.4, -48.6]) {
    parts.push(box([0.32, 4.4, 0.24], 'darkMetal', { pos: [-46.08, 2.3, cz] }));
  }
  for (const colX of [-34.0, -33.0]) {
    parts.push(cylinder(0.18, 0.2, 4.6, 6, 'castIron', { pos: [colX, 2.3, -45.22] }));
  }

  // 6. NW CORNER OF CHURCH & PARK PLACE: Low Historic Corner Loft (26m, keeping 101 Warren St clear)
  parts.push(
    box([15.5, 4.8, 20.5], 'javitsDarkGranite', {
      pos: [-77.75, 2.4, -56.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.26, 3.6, 16.5], 'fourSeasonsLobbyGlow', { pos: [-69.92, 2.1, -56.25] }),
    box([12.0, 3.6, 0.26], 'fourSeasonsLobbyGlow', { pos: [-77.75, 2.1, -45.92] }),
    box([15.5, 20.4, 20.5], 'parkRowRedBrick', {
      pos: [-77.75, 15.0, -56.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([15.9, 1.0, 20.9], 'parkRowLimestone', { pos: [-77.75, 25.6, -56.25] }),
  );

  // 7. 45 PARK PLACE (43-story slender glass tower mid-block W of Church St, 168m: x in [-101..-87])
  parts.push(
    box([14.0, 14.0, 18.0], 'cityHallLimestone', {
      pos: [-94.0, 7.0, -55.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([12.0, 7.6, 0.28], 'fourSeasonsLobbyGlow', { pos: [-94.0, 5.0, -45.9] }),
    // Staggered glass shaft tiers + pale slab bands up to 168m
    box([13.4, 68.0, 16.4], 'irisBronzeGlass', { pos: [-94.0, 48.0, -55.0], castShadow: true }),
    box([12.2, 46.0, 14.8], 'jengaGlassFacade', { pos: [-93.6, 105.0, -54.8], castShadow: true }),
    box([10.8, 36.0, 13.0], 'irisBronzeGlass', { pos: [-93.2, 146.0, -54.6], castShadow: true }),
    box([11.2, 4.4, 13.4], 'jengaConcreteSlab', { pos: [-93.2, 166.2, -54.6] }),
    box([7.6, 3.8, 9.2], 'javitsDarkGranite', { pos: [-93.2, 170.3, -54.6] }),
  );
  for (const slabY of [14.4, 38.0, 62.0, 82.2, 106.0, 128.2, 150.0]) {
    parts.push(box([13.8, 0.7, 16.8], 'jengaConcreteSlab', { pos: [-93.8, slabY, -55.0] }));
  }

  // 8. 53 PARK PLACE / 50 MURRAY ST (Tribeca House: x in [-128..-102], z in [-66.8..-45.8])
  parts.push(
    box([26.0, 40.0, 10.6], 'parkMurrayFacade', {
      pos: [-115.0, 20.0, -51.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([26.4, 1.4, 11.0], 'parkRowLimestone', { pos: [-115.0, 40.7, -51.1] }),
    box([26.0, 64.0, 11.2], 'parkRowArtDeco', {
      pos: [-115.0, 32.0, -61.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([26.4, 1.6, 11.6], 'parkRowLimestone', { pos: [-115.0, 64.8, -61.2] }),
  );

  return {
    name: 'Park_Place_North_Facades',
    parts,
  };
}

/**
 * North Church Street & West Tribeca Cross-Street Corridor (z = -45 to -290):
 * Continuous Church St sidewalks, granite curbs, lane dashes, extended west cross streets,
 * 125 Church St / 25 Murray, 30 Warren St, and low-rise historic Tribeca lofts.
 */
function createChurchWarrenCorridorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();
  const oliveTree = createRetroTreeBlueprint('olive');

  // Church St north curb/sidewalk block spans between Park Pl (-45.2) and Leonard St (-287.5)
  const churchBlockSpans: readonly [number, number][] = [
    [-67.2, -45.2],
    [-97.2, -75.2],
    [-127.2, -105.2],
    [-162.0, -137.2],
    [-193.5, -169.0],
    [-219.5, -199.5],
    [-252.0, -225.5],
    [-284.0, -259.0],
  ];

  for (const [z0, z1] of churchBlockSpans) {
    const cz = (z0 + z1) * 0.5;
    const d = z1 - z0;
    parts.push(
      box([2.4, 0.15, d], 'sidewalkConcrete', { pos: [-46.8, 0.075, cz], receiveShadow: true }),
      box([0.22, 0.16, d], 'graniteCurb', { pos: [-48.0, 0.08, cz] }),
      box([3.2, 0.15, d], 'sidewalkConcrete', { pos: [-69.6, 0.075, cz], receiveShadow: true }),
      box([0.22, 0.16, d], 'graniteCurb', { pos: [-68.0, 0.08, cz] }),
    );
    children.push(child(streetLamp, [-47.2, 0, z1 - 2.6], [0, Math.PI * 0.5, 0]));
  }

  // White lane dashes up Church St centerline (x = -58.0) from Barclay (-8) to Leonard (-285)
  for (let z = -8.0; z >= -285.0; z -= 6.5) {
    parts.push(box([0.16, 0.014, 2.6], 'roadPaintWhite', { pos: [-58.0, 0.007, z] }));
  }

  // West Tribeca cross-street sidewalks & curbs extending across Church St (-68) past 101 Warren (-164)
  const westExtensionStreets: readonly [number, number][] = [
    [-45.2, -37.2],
    [-75.2, -67.2],
    [-105.2, -97.2],
    [-137.2, -127.2],
  ];
  for (const [z0, z1] of westExtensionStreets) {
    const roadNorth = z0 + 1.6;
    const roadSouth = z1 - 1.6;
    parts.push(
      box([96.0, 0.15, 1.6], 'sidewalkConcrete', { pos: [-116.0, 0.075, z1 - 0.8] }),
      box([96.0, 0.15, 1.6], 'sidewalkConcrete', { pos: [-116.0, 0.075, z0 + 0.8] }),
      box([96.0, 0.16, 0.22], 'graniteCurb', { pos: [-116.0, 0.08, roadSouth] }),
      box([96.0, 0.16, 0.22], 'graniteCurb', { pos: [-116.0, 0.08, roadNorth] }),
    );
  }

  // Northern Tribeca east-west streets: Duane (-196.5), Thomas (-222.5), Worth (-255.5), Leonard (-287.5)
  const northernCrossStreets: readonly [number, number][] = [
    [-199.5, -193.5],
    [-225.5, -219.5],
    [-259.0, -252.0],
    [-290.5, -284.0],
  ];
  for (const [z0, z1] of northernCrossStreets) {
    const cz = (z0 + z1) * 0.5;
    const roadNorth = z0 + 1.5;
    const roadSouth = z1 - 1.5;
    parts.push(
      box([158.0, 0.15, 1.5], 'sidewalkConcrete', { pos: [-61.0, 0.075, z1 - 0.75] }),
      box([158.0, 0.15, 1.5], 'sidewalkConcrete', { pos: [-61.0, 0.075, z0 + 0.75] }),
      box([158.0, 0.16, 0.22], 'graniteCurb', { pos: [-61.0, 0.08, roadSouth] }),
      box([158.0, 0.16, 0.22], 'graniteCurb', { pos: [-61.0, 0.08, roadNorth] }),
    );
    for (let x = -132.0; x <= 14.0; x += 6.5) {
      parts.push(box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, cz] }));
    }
  }

  // NYC DOT Corner Street Signs along Church St & Warren St
  const signs: readonly { street: string; ave: string; pos: readonly [number, number, number] }[] =
    [
      { street: 'PARK PL', ave: 'CHURCH ST', pos: [-47.2, 0, -44.4] },
      { street: 'MURRAY ST', ave: 'CHURCH ST', pos: [-47.2, 0, -74.4] },
      { street: 'WARREN ST', ave: 'CHURCH ST', pos: [-47.2, 0, -104.4] },
      { street: 'CHAMBERS ST', ave: 'CHURCH ST', pos: [-47.2, 0, -136.4] },
      { street: 'THOMAS ST', ave: 'CHURCH ST', pos: [-47.2, 0, -225.2] },
      { street: 'LEONARD ST', ave: 'CHURCH ST', pos: [-69.2, 0, -284.4] },
      { street: 'WARREN ST', ave: 'W BROADWAY', pos: [-99.2, 0, -104.4] },
    ];
  for (const s of signs) {
    children.push(child(createCornerStreetSignBlueprint(s.street, s.ave), s.pos));
  }

  // 125 CHURCH ST / 25 MURRAY ST (Murray -> Warren, x in [-46.0..-8.5], z in [-96.8..-75.6], 23.5m)
  parts.push(
    box([37.5, 4.6, 21.2], 'parkRowLimestone', {
      pos: [-27.25, 2.3, -86.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.26, 3.3, 17.5], 'fourSeasonsLobbyGlow', { pos: [-46.06, 2.1, -86.2] }),
    box([32.0, 3.3, 0.26], 'fourSeasonsLobbyGlow', { pos: [-27.25, 2.1, -75.56] }),
    box([37.5, 18.0, 21.2], 'parkRowRedBrick', {
      pos: [-27.25, 13.6, -86.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([38.0, 1.0, 21.7], 'parkRowLimestone', { pos: [-27.25, 23.0, -86.2] }),
  );

  // 30 WARREN STREET (Church between Warren & Chambers: x in [-46..-22], z in [-126.8..-105.4], 44m)
  parts.push(
    box([24.0, 6.4, 21.4], 'javitsDarkGranite', {
      pos: [-34.0, 3.2, -116.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.28, 4.8, 17.6], 'fourSeasonsLobbyGlow', { pos: [-46.06, 2.7, -116.1] }),
    box([19.6, 4.8, 0.28], 'fourSeasonsLobbyGlow', { pos: [-34.0, 2.7, -105.36] }),
    box([23.6, 29.0, 21.0], 'cityHallLimestone', {
      pos: [-34.0, 20.9, -116.1],
      castShadow: true,
      receiveShadow: true,
    }),
    // Signature extruded modern glass box cantilevered at upper Church/Chambers corner
    box([12.8, 9.2, 13.8], 'irisBronzeGlass', { pos: [-41.0, 39.8, -119.6], castShadow: true }),
    box([13.2, 0.85, 14.2], 'darkMetal', { pos: [-41.0, 44.6, -119.6] }),
    box([22.0, 6.0, 19.6], 'parkRowLimestone', { pos: [-33.6, 38.4, -115.6] }),
  );
  // Extruded vertical limestone fins + setback roof terrace tree on 30 Warren
  for (const fz of [-124.0, -119.0, -114.0, -109.0]) {
    parts.push(box([0.75, 29.4, 0.75], 'cityHallMarble', { pos: [-46.0, 21.0, fz] }));
  }
  children.push(child(oliveTree, [-26.0, 41.4, -110.0], undefined, 0.78));

  // 50–55 WARREN ST / 120–122 CHAMBERS (Mid-block Italianate Marble & Red Brick Loft: x in [-21.5..-8.5])
  parts.push(
    box([13.0, 21.5, 21.2], 'cityHallMarble', {
      pos: [-15.0, 10.75, -116.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([13.4, 0.9, 21.6], 'darkMetal', { pos: [-15.0, 21.95, -116.1] }),
  );

  // West Church St historic Tribeca framing blocks + East Church low lofts south of Thomas St
  const lowLofts: readonly {
    pos: readonly [number, number, number];
    size: readonly [number, number, number];
    mat: 'parkRowRedBrick' | 'parkRowLimestone' | 'tweedMarbleFacade' | 'broadwayBeauxArtsMarble';
  }[] = [
    // Murray -> Warren (W of Church St)
    { pos: [-84.0, 12.0, -86.2], size: [26.0, 24.0, 21.0], mat: 'parkRowRedBrick' },
    // 108 Chambers (SW corner of Chambers & Church)
    { pos: [-84.0, 18.0, -116.1], size: [26.0, 36.0, 21.2], mat: 'broadwayBeauxArtsMarble' },
    { pos: [-114.0, 13.0, -116.1], size: [28.0, 26.0, 21.0], mat: 'parkRowRedBrick' },
    // Chambers -> Reade (W of Church St)
    { pos: [-84.0, 12.5, -149.6], size: [26.0, 25.0, 23.2], mat: 'parkRowLimestone' },
    // Reade -> Thomas low historic Tribeca roofs (keeps 33 Thomas & 56 Leonard completely visible!)
    { pos: [-26.0, 11.5, -181.2], size: [38.0, 23.0, 22.8], mat: 'tweedMarbleFacade' },
    { pos: [-26.0, 12.5, -209.5], size: [38.0, 25.0, 18.8], mat: 'parkRowRedBrick' },
    { pos: [-84.0, 12.0, -181.2], size: [26.0, 24.0, 22.8], mat: 'parkRowRedBrick' },
    { pos: [-84.0, 13.0, -210.0], size: [26.0, 26.0, 18.8], mat: 'parkRowLimestone' },
  ];
  for (const loft of lowLofts) {
    parts.push(
      box(loft.size, loft.mat, {
        pos: loft.pos,
        castShadow: true,
        receiveShadow: true,
      }),
    );
  }

  return {
    name: 'Church_And_Warren_Corridor',
    parts,
    children,
  };
}

/**
 * 101 Warren Street (SOM, 35 stories / 132m):
 * Block-wide Tribeca condominium between Murray St & Warren St (`x in [-151..-101], z in [-97.2..-75.2]`):
 * Jura limestone 4-story retail podium, 5th-floor elevated Austrian pine forest terrace,
 * and bold elongated Jura-limestone checkerboard grid slab with recessed dark sky loggias.
 */
function create101WarrenTowerBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // 1. 4-Story Jura Limestone & Glass Podium (Whole Foods / Barnes & Noble base, y = 0..16m)
    box([50.0, 16.0, 22.0], 'parkRowLimestone', {
      pos: [0, 8.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([46.0, 7.6, 0.28], 'fourSeasonsLobbyGlow', { pos: [0, 4.4, 11.02] }),
    box([46.0, 7.6, 0.28], 'fourSeasonsLobbyGlow', { pos: [0, 4.4, -11.02] }),
    box([0.28, 7.6, 17.6], 'fourSeasonsLobbyGlow', { pos: [25.02, 4.4, 0] }),
    box([50.4, 0.85, 22.4], 'cityHallLimestone', { pos: [0, 16.2, 0] }),
    plane(
      5.2,
      0.9,
      {
        sign: {
          label: '101 WARREN',
          subtitle: 'WHOLE FOODS MARKET',
          bg: '#1c241d',
          fg: '#dfe8d8',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [15.5, 9.2, 11.12] },
    ),
    plane(
      4.4,
      0.85,
      {
        sign: {
          label: '101 WARREN',
          subtitle: 'TRIBECA',
          bg: '#1c241d',
          fg: '#dfe8d8',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [25.12, 9.2, 0], rot: [0, Math.PI * 0.5, 0] },
    ),

    // 2. Massive 35-story Jura-limestone Checkerboard Grid Main Tower (y = 16..118m)
    box([44.0, 102.0, 15.6], 'warren101GridFacade', {
      pos: [0, 67.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Stepped Upper Penthouse & Roof Crown (y = 118..132m)
    box([34.0, 14.0, 13.4], 'warren101GridFacade', { pos: [0, 125.0, 0], castShadow: true }),
    box([34.6, 1.4, 14.0], 'parkRowLimestone', { pos: [0, 132.5, 0] }),
    box([20.0, 3.6, 8.6], 'javitsDarkGranite', { pos: [0, 134.8, 0] }),
  ];

  // Vertical mullions on podium glazing
  for (let mx = -21.0; mx <= 21.0; mx += 7.0) {
    parts.push(
      box([0.28, 7.8, 0.34], 'darkMetal', { pos: [mx, 4.4, 11.02] }),
      box([0.28, 7.8, 0.34], 'darkMetal', { pos: [mx, 4.4, -11.02] }),
    );
  }

  // Real 3D projecting vertical Jura-limestone piers & horizontal checker ribs on 101 Warren shaft
  for (const px of [-20.5, -13.7, -6.9, 0.0, 6.9, 13.7, 20.5]) {
    parts.push(
      box([1.15, 102.2, 0.72], 'cityHallLimestone', { pos: [px, 67.0, 8.0] }),
      box([1.15, 102.2, 0.72], 'cityHallLimestone', { pos: [px, 67.0, -8.0] }),
    );
  }
  for (let by = 24.0; by <= 116.0; by += 13.0) {
    parts.push(box([44.6, 1.0, 16.2], 'cityHallLimestone', { pos: [0, by, 0] }));
  }

  // Staggered recessed dark double-height sky loggia pockets creating SOM's checkerboard silhouette
  const loggiaOffsets: readonly [number, number, number][] = [
    [-17.1, 30.5, 1],
    [-3.5, 43.5, 1],
    [10.3, 56.5, 1],
    [-10.3, 69.5, 1],
    [3.5, 82.5, 1],
    [17.1, 95.5, 1],
    [-17.1, 108.5, 1],
    [17.1, 30.5, -1],
    [-3.5, 56.5, -1],
    [-17.1, 82.5, -1],
    [10.3, 95.5, -1],
  ];
  for (const [lx, ly, side] of loggiaOffsets) {
    parts.push(
      box([5.6, 11.4, 0.55], 'javitsDarkGranite', { pos: [lx, ly, side * 7.72] }),
      box([5.1, 10.6, 0.2], 'irisBronzeGlass', { pos: [lx, ly, side * 7.56] }),
    );
  }

  // 5th-floor elevated Austrian pine forest along south & north podium terraces (y = 16.5m)
  const tree = createRetroTreeBlueprint('olive');
  const children: BlueprintChild[] = [];
  for (const tx of [-18.0, -6.5, 5.5, 17.5]) {
    parts.push(
      box([4.2, 0.65, 2.2], 'cityHallMarble', { pos: [tx, 16.65, 9.6] }),
      box([4.2, 0.65, 2.2], 'cityHallMarble', { pos: [tx, 16.65, -9.6] }),
    );
    children.push(
      child(tree, [tx, 16.9, 9.6], undefined, 0.72),
      child(tree, [tx, 16.9, -9.6], undefined, 0.72),
    );
  }

  return {
    name: 'Warren_101_Tower',
    parts,
    children,
  };
}

/**
 * 33 Thomas Street (AT&T Long Lines Building, John Carl Warnecke, 1974, 174m):
 * Iconic windowless Brutalist monolithic fortress on east side of Church St (`x in [-46..-4], z in [-252..-226]`):
 * - Flame-treated pinkish-grey Swedish granite precast concrete cladding (zero emissive windows)
 * - 6 monumental full-height projecting ventilation & stairwell shafts
 * - Matte-black horizontal air-intake louver galleries at the 10th (y = 58..68m) & 29th (y = 148..162m) floors
 */
function createAttLongLinesBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Windowless main fortress shaft (38 x 22 x 168m)
    box([38.0, 168.0, 22.0], 'attLongLinesGranite', {
      pos: [0, 84.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Heavy Brutalist base plinth & recessed windowless street portal
    box([41.0, 12.0, 24.4], 'attLongLinesGranite', {
      pos: [0, 6.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([4.8, 5.2, 1.0], 'darkMetal', { pos: [-19.4, 2.6, 0] }),
    plane(
      3.8,
      0.7,
      {
        sign: {
          label: '33 THOMAS ST',
          subtitle: 'LONG LINES BLDG',
          bg: '#1c1a19',
          fg: '#d8ccc4',
        },
      },
      { pos: [-20.55, 6.6, 0], rot: [0, -Math.PI * 0.5, 0] },
    ),
    // Recessed 10th-floor (y = 58..68m) & 29th-floor (y = 148..162m) matte-black ventilation louver belts
    box([38.6, 10.0, 22.6], 'attLouverDark', { pos: [0, 63.0, 0] }),
    box([38.6, 14.0, 22.6], 'attLouverDark', { pos: [0, 155.0, 0] }),
    // Slanted concrete drip hoods capping the louver galleries & top parapet
    box([39.4, 1.8, 23.4], 'attLongLinesGranite', { pos: [0, 68.8, 0] }),
    box([39.4, 2.0, 23.4], 'attLongLinesGranite', { pos: [0, 162.8, 0] }),
    box([40.0, 3.2, 23.6], 'attLongLinesGranite', { pos: [0, 169.6, 0] }),
  ];

  // 4 Massive Full-Height Projecting Corner Bastions (y = 0..174m) + 2 Central Mid-Wall Towers + West/East Spine Shafts
  const shafts: readonly {
    pos: readonly [number, number, number];
    size: readonly [number, number, number];
  }[] = [
    { pos: [-17.4, 87.0, 9.6], size: [7.2, 174.0, 6.8] },
    { pos: [17.4, 87.0, 9.6], size: [7.2, 174.0, 6.8] },
    { pos: [-17.4, 87.0, -9.6], size: [7.2, 174.0, 6.8] },
    { pos: [17.4, 87.0, -9.6], size: [7.2, 174.0, 6.8] },
    // Central south & north projecting shafts (creating triple-bay louver pockets on broad elevations)
    { pos: [0.0, 87.0, 11.4], size: [8.0, 174.0, 4.4] },
    { pos: [0.0, 87.0, -11.4], size: [8.0, 174.0, 4.4] },
    // Central west (Church St) & east projecting spine shafts
    { pos: [-19.6, 87.0, 0.0], size: [4.2, 174.0, 7.6] },
    { pos: [19.6, 87.0, 0.0], size: [4.2, 174.0, 7.6] },
  ];

  for (const s of shafts) {
    parts.push(
      box(s.size, 'attLongLinesGranite', {
        pos: s.pos,
        castShadow: true,
        receiveShadow: true,
      }),
      box([s.size[0] + 0.5, 1.4, s.size[2] + 0.5], 'cityHallLimestone', {
        pos: [s.pos[0], 174.2, s.pos[2]],
      }),
    );
  }

  // Rooftop air-handling bulkhead + red aviation obstruction warning lights
  parts.push(
    box([26.0, 4.6, 12.0], 'attLouverDark', { pos: [0, 172.3, 0] }),
    box([0.55, 0.7, 0.55], 'brooklynBridgeBeacon', { pos: [-17.4, 175.2, 9.6] }),
    box([0.55, 0.7, 0.55], 'brooklynBridgeBeacon', { pos: [17.4, 175.2, -9.6] }),
  );

  return {
    name: 'ATT_Long_Lines_33_Thomas',
    parts,
  };
}

/**
 * 56 Leonard Street ("The Jenga Building", Herzog & de Meuron, 2017, 242m):
 * SW corner of Church St & Leonard St (`x in [-94..-70], z in [-284..-260]`):
 * Double-height sculpted base with Anish Kapoor chrome Bean sculpture,
 * alternating cantilevered lower & mid glass bays with crisp white exposed concrete floor plates,
 * and 11 dramatically shifting cantilevered penthouse "Jenga" blocks.
 */
function create56LeonardJengaBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Double-height sleek black granite & illuminated glass lobby podium (y = 0..11m)
    box([22.0, 11.0, 22.0], 'javitsDarkGranite', {
      pos: [0, 5.5, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([20.0, 7.6, 20.6], 'fourSeasonsLobbyGlow', { pos: [1.2, 4.6, 0.8] }),
    box([23.6, 1.3, 23.6], 'jengaConcreteSlab', { pos: [0.6, 11.6, 0.4] }),
    // Anish Kapoor mirror-stainless "Bean" sculpture squeezed under the NE corner overhang
    dodecahedron(2.0, 'plazaSteelRod', {
      pos: [10.4, 2.0, -9.8],
      scale: [1.2, 0.9, 1.35],
    }),
    dodecahedron(1.75, 'plazaSteelRod', {
      pos: [9.0, 1.75, -10.8],
      scale: [1.15, 0.85, 1.25],
    }),
  ];

  // Lower shifting 7 stories (5 offset blocks: y = 12..42m)
  const lowerTiers: readonly {
    dx: number;
    dz: number;
    w: number;
    h: number;
    d: number;
  }[] = [
    { dx: 1.4, dz: 1.0, w: 20.0, h: 5.8, d: 19.6 },
    { dx: -1.6, dz: -0.8, w: 19.6, h: 6.0, d: 19.2 },
    { dx: 1.8, dz: -1.2, w: 19.0, h: 6.0, d: 19.0 },
    { dx: -1.2, dz: 1.4, w: 18.6, h: 6.0, d: 18.6 },
    { dx: 1.2, dz: -1.0, w: 18.2, h: 6.2, d: 18.2 },
  ];
  let curY = 12.2;
  for (const tier of lowerTiers) {
    parts.push(
      box([tier.w, tier.h, tier.d], 'jengaGlassFacade', {
        pos: [tier.dx, curY + tier.h * 0.5, tier.dz],
        castShadow: true,
        receiveShadow: true,
      }),
      box([tier.w + 1.0, 0.7, tier.d + 1.0], 'jengaConcreteSlab', {
        pos: [tier.dx, curY + tier.h + 0.35, tier.dz],
      }),
    );
    curY += tier.h + 0.7;
  }

  // Alternating A/B cantilevered mid-shaft (y = 45.7..166.7m)
  const midFloors = 16;
  const midFloorH = 7.5;
  for (let i = 0; i < midFloors; i += 1) {
    const shiftSign = i % 2 === 0 ? 1 : -1;
    const dx = shiftSign * 2.1;
    const dz = (i % 3 === 0 ? 1 : -1) * 1.4;
    parts.push(
      box([16.8, midFloorH - 0.65, 16.4], 'jengaGlassFacade', {
        pos: [dx, curY + (midFloorH - 0.65) * 0.5, dz],
        castShadow: true,
      }),
      box([17.8, 0.65, 17.4], 'jengaConcreteSlab', {
        pos: [dx, curY + midFloorH - 0.32, dz],
      }),
    );
    curY += midFloorH;
  }

  // Top 11 iconic dramatic "Jenga" cantilevered penthouse sky-houses (y = 166..242m)
  const penthouseCantilevers: readonly {
    dx: number;
    dz: number;
    w: number;
    h: number;
    d: number;
  }[] = [
    { dx: -4.2, dz: 3.4, w: 19.6, h: 6.4, d: 18.0 },
    { dx: 4.8, dz: -3.2, w: 20.4, h: 6.4, d: 17.6 },
    { dx: -2.8, dz: -4.8, w: 17.8, h: 6.5, d: 19.8 },
    { dx: 5.2, dz: 2.6, w: 21.0, h: 6.4, d: 16.4 },
    { dx: -5.4, dz: 1.8, w: 19.8, h: 6.4, d: 17.0 },
    { dx: 2.4, dz: -4.4, w: 16.8, h: 6.5, d: 19.2 },
    { dx: -4.6, dz: 3.8, w: 18.6, h: 6.6, d: 16.8 },
    { dx: 4.2, dz: -2.2, w: 17.6, h: 6.6, d: 16.4 },
    { dx: -3.2, dz: -3.8, w: 16.0, h: 6.6, d: 17.2 },
    { dx: 3.8, dz: 2.4, w: 16.4, h: 6.8, d: 15.6 },
    { dx: -1.2, dz: -0.8, w: 14.4, h: 7.2, d: 14.8 },
  ];

  for (const p of penthouseCantilevers) {
    const bodyH = p.h - 0.85;
    parts.push(
      box([p.w, bodyH, p.d], 'jengaGlassFacade', {
        pos: [p.dx, curY + bodyH * 0.5, p.dz],
        castShadow: true,
        receiveShadow: true,
      }),
      box([p.w + 1.2, 0.85, p.d + 1.2], 'jengaConcreteSlab', {
        pos: [p.dx, curY + bodyH + 0.425, p.dz],
      }),
    );
    curY += p.h;
  }

  // Sculptural stepped glass parapet crown & aviation obstruction beacon at ~243m
  parts.push(
    box([10.4, 3.2, 10.6], 'jengaConcreteSlab', { pos: [-1.2, curY + 1.6, -0.8] }),
    box([0.6, 0.75, 0.6], 'brooklynBridgeBeacon', { pos: [-1.2, curY + 3.6, -0.8] }),
  );

  return {
    name: 'Leonard_56_Jenga_Tower',
    parts,
  };
}

/**
 * Northern Tribeca & Church Street Backdrop Ensemble:
 * - Park Place North Row (11–15, 19, 21–23, 25, 27 Park Place & 45 Park Place / 53 Park Place)
 * - Church St North Extension, 125 Church St, 30 Warren St & Tribeca Lofts
 * - 101 Warren Street (35-story SOM limestone grid + Whole Foods podium + pine terrace)
 * - 33 Thomas Street (AT&T Long Lines windowless Brutalist fortress)
 * - 56 Leonard Street (The Jenga Building with Anish Kapoor Bean sculpture)
 */
export function createTribecaNorthBackdropBlueprint(): Blueprint {
  return {
    name: 'Tribeca_North_Skyline_And_ParkPlace',
    children: [
      child(createParkPlaceNorthRowBlueprint(), [0, 0, 0]),
      child(createChurchWarrenCorridorBlueprint(), [0, 0, 0]),
      child(create101WarrenTowerBlueprint(), [-126.0, 0, -86.2]),
      child(createAttLongLinesBlueprint(), [-25.0, 0, -239.0]),
      child(create56LeonardJengaBlueprint(), [-82.0, 0, -272.0]),
    ],
  };
}
