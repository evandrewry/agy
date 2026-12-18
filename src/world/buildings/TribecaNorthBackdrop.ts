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
 * Strictly 4–5 story (16.5m–20.5m) historic Tribeca store-and-loft facades west of 250 Broadway
 * so ONLY 250 Broadway sits tall on Broadway and the sky through Public Plaza Park remains wide open
 * for 33 Thomas Street (AT&T Long Lines) & 56 Leonard Street (The Jenga Building).
 */
function createParkPlaceNorthRowBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];

  // 1. 11–15 PARK PLACE (Low-Rise Commercial Loft: x in [-4.0..+15.8], H = 18.6m, z in [-67.0..-45.4])
  parts.push(
    box([19.8, 5.2, 21.4], 'parkRowLimestone', {
      pos: [5.9, 2.6, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([20.0, 1.0, 21.6], 'fourSeasonsGranite', { pos: [5.9, 0.5, -56.2] }),
    box([20.2, 0.45, 21.8], 'cityHallLimestone', { pos: [5.9, 5.3, -56.2] }),
    // Centered limestone entrance frame + glowing lobby + bronze marquee sign
    box([4.0, 5.2, 0.45], 'cityHallMarble', { pos: [5.9, 2.6, -45.28] }),
    box([2.8, 4.2, 0.25], 'fourSeasonsLobbyGlow', { pos: [5.9, 2.2, -45.18] }),
    box([3.8, 0.65, 0.85], 'darkMetal', { pos: [5.9, 4.9, -44.85] }),
    plane(
      3.5,
      0.58,
      {
        sign: {
          label: '11–15 PARK PLACE',
          subtitle: 'TRIBECA LOFTS',
          bg: '#1c1a17',
          fg: '#f2dfb8',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [5.9, 4.9, -44.41] },
    ),
    // Upper 4-story buff-masonry commercial loft shaft + corner piers + classical cornice
    box([19.8, 12.6, 21.2], 'parkMurrayFacade', {
      pos: [5.9, 11.7, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([1.1, 12.8, 21.5], 'parkRowLimestone', { pos: [-3.6, 11.8, -56.2] }),
    box([1.1, 12.8, 21.5], 'parkRowLimestone', { pos: [15.4, 11.8, -56.2] }),
    box([20.4, 0.9, 22.0], 'parkRowLimestone', { pos: [5.9, 18.2, -56.2] }),
  );
  // 6 glowing Park Place ground-floor retail storefronts & canopies at 11–15 Park Place
  for (const sx of [-2.4, 0.2, 2.8, 9.0, 11.6, 14.2]) {
    parts.push(
      box([2.1, 3.6, 0.25], 'fourSeasonsLobbyGlow', { pos: [sx, 2.25, -45.36] }),
      box([0.14, 3.8, 0.28], 'darkMetal', { pos: [sx - 1.08, 2.25, -45.32] }),
      box([0.14, 3.8, 0.28], 'darkMetal', { pos: [sx + 1.08, 2.25, -45.32] }),
    );
  }
  for (const ax of [-1.1, 12.9]) {
    parts.push(
      box([5.0, 0.55, 1.35], 'fourSeasonsAwning', {
        pos: [ax, 4.0, -44.68],
        rot: [0.34, 0, 0],
      }),
    );
  }

  // 2. 17–19 PARK PLACE (4–5 Story Historic Limestone & Cast-Iron Loft: x in [-14.2..-4.2], H = 16.6m)
  parts.push(
    box([10.0, 4.6, 21.4], 'javitsDarkGranite', {
      pos: [-9.2, 2.3, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([8.4, 3.5, 0.26], 'fourSeasonsLobbyGlow', { pos: [-9.2, 2.1, -45.4] }),
    box([10.0, 11.2, 21.4], 'parkRowLimestone', {
      pos: [-9.2, 10.2, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.65, 11.4, 21.7], 'cityHallLimestone', { pos: [-13.9, 10.3, -56.2] }),
    box([0.65, 11.4, 21.7], 'cityHallLimestone', { pos: [-4.5, 10.3, -56.2] }),
    box([10.3, 0.35, 21.8], 'cityHallMarble', { pos: [-9.2, 4.65, -56.2] }),
    box([10.4, 0.85, 21.8], 'darkMetal', { pos: [-9.2, 16.2, -56.2] }),
    plane(
      2.6,
      0.52,
      { sign: { label: '19 PARK PLACE', bg: '#16181c', fg: '#e8e2d5' } },
      { pos: [-9.2, 4.9, -45.28] },
    ),
  );
  for (const mx of [-12.0, -9.2, -6.4]) {
    parts.push(box([0.16, 3.7, 0.3], 'darkMetal', { pos: [mx, 2.1, -45.34] }));
  }
  for (const wx of [-11.8, -9.2, -6.6]) {
    for (const wy of [7.1, 10.2, 13.3]) {
      parts.push(
        box([1.75, 2.1, 0.2], 'fourSeasonsLobbyGlow', { pos: [wx, wy, -45.42] }),
        box([1.68, 2.02, 0.1], 'fourSeasonsGlass', { pos: [wx, wy, -45.34] }),
        box([1.85, 0.18, 0.26], 'cityHallMarble', { pos: [wx, wy - 1.08, -45.32] }),
      );
    }
  }

  // 3. 21–23 PARK PLACE (Historic Red-Brick & Cast-Iron Loft, 17.5m: x in [-22.4..-14.4])
  parts.push(
    box([8.0, 4.6, 21.4], 'castIron', {
      pos: [-18.4, 2.3, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([6.8, 3.3, 0.25], 'fourSeasonsLobbyGlow', { pos: [-18.4, 2.0, -45.4] }),
    box([7.4, 0.5, 1.2], 'darkMetal', { pos: [-18.4, 3.9, -44.8], rot: [0.3, 0, 0] }),
    box([8.0, 12.2, 21.4], 'parkRowRedBrick', {
      pos: [-18.4, 10.7, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([8.4, 0.85, 21.8], 'darkMetal', { pos: [-18.4, 17.15, -56.2] }),
  );
  for (const cx of [-22.1, -19.6, -17.2, -14.7]) {
    parts.push(cylinder(0.16, 0.19, 4.3, 6, 'castIron', { pos: [cx, 2.15, -45.3] }));
  }

  // 4. 25 PARK PLACE (1857 Tuckahoe White Marble Landmark, 19.2m: x in [-32.4..-22.6])
  parts.push(
    box([9.8, 4.5, 21.4], 'cityHallMarble', {
      pos: [-27.5, 2.25, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([9.8, 13.9, 21.4], 'tweedMarbleFacade', {
      pos: [-27.5, 11.45, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([10.1, 0.55, 21.8], 'cityHallMarble', { pos: [-27.5, 4.6, -56.2] }),
    box([10.3, 0.95, 22.0], 'cityHallMarble', { pos: [-27.5, 18.85, -56.2] }),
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
    parts.push(box([0.38, 14.0, 0.3], 'cityHallMarble', { pos: [px, 11.6, -45.38] }));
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

  // 6. 35–41 PARK PLACE (NW Corner of Church & Park Place: 5-story brick loft, H = 19.5m)
  parts.push(
    box([15.5, 4.6, 20.5], 'javitsDarkGranite', {
      pos: [-77.75, 2.3, -56.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.26, 3.4, 16.5], 'fourSeasonsLobbyGlow', { pos: [-69.92, 2.1, -56.25] }),
    box([12.0, 3.4, 0.26], 'fourSeasonsLobbyGlow', { pos: [-77.75, 2.1, -45.92] }),
    box([15.5, 14.0, 20.5], 'parkRowRedBrick', {
      pos: [-77.75, 11.6, -56.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([15.9, 0.9, 20.9], 'parkRowLimestone', { pos: [-77.75, 19.05, -56.25] }),
  );

  // 7. 45–49 PARK PLACE (Mid-block W of Church St: 5-story historic marble/limestone loft, H = 18.2m)
  parts.push(
    box([15.5, 4.6, 20.5], 'cityHallMarble', {
      pos: [-93.75, 2.3, -56.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([12.4, 3.4, 0.26], 'fourSeasonsLobbyGlow', { pos: [-93.75, 2.0, -45.92] }),
    box([15.5, 12.8, 20.5], 'tweedMarbleFacade', {
      pos: [-93.75, 11.0, -56.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([15.9, 0.85, 20.9], 'darkMetal', { pos: [-93.75, 17.8, -56.25] }),
  );
  for (const mx of [-98.4, -95.3, -92.2, -89.1]) {
    parts.push(box([0.2, 3.6, 0.3], 'darkMetal', { pos: [mx, 2.0, -45.88] }));
  }

  // 8. 51–55 PARK PLACE (W of 49 Park Pl: 5-story buff-masonry loft keeping 101 Warren clean, H = 20.5m)
  parts.push(
    box([26.0, 4.8, 20.5], 'parkRowLimestone', {
      pos: [-115.0, 2.4, -56.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([22.0, 3.5, 0.26], 'fourSeasonsLobbyGlow', { pos: [-115.0, 2.1, -45.92] }),
    box([26.0, 14.8, 20.5], 'parkMurrayFacade', {
      pos: [-115.0, 12.2, -56.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([26.4, 0.95, 20.9], 'parkRowLimestone', { pos: [-115.0, 20.05, -56.25] }),
  );
  for (const mx of [-123.5, -119.2, -115.0, -110.8, -106.5]) {
    parts.push(box([0.22, 3.7, 0.3], 'darkMetal', { pos: [mx, 2.1, -45.88] }));
  }

  return {
    name: 'Park_Place_North_Facades',
    parts,
  };
}

/**
 * North Church Street & West Tribeca Cross-Street Corridor (z = -45 to -365):
 * Continuous Church St sidewalks, granite curbs, lane dashes, extended west cross streets,
 * 125 Church St / 25 Murray, trimmed 30 Warren St, and low-rise historic Tribeca lofts
 * extending all the way past 56 Leonard Street.
 */
function createChurchWarrenCorridorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();
  const oliveTree = createRetroTreeBlueprint('olive');

  // Church St north curb/sidewalk block spans between Park Pl (-45.2) and Leonard St (-357.0)
  const churchBlockSpans: readonly [number, number][] = [
    [-67.2, -45.2],
    [-97.2, -75.2],
    [-127.2, -105.2],
    [-162.0, -137.2],
    [-193.5, -169.0],
    [-219.5, -199.5],
    [-252.0, -225.5],
    [-291.0, -259.0],
    [-324.0, -297.0],
    [-357.0, -330.0],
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

  // White lane dashes up Church St centerline (x = -58.0) from Barclay (-8) to Leonard (-362)
  for (let z = -8.0; z >= -362.0; z -= 6.5) {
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

  // Northern Tribeca east-west streets: Duane, Thomas, Worth, Catharine Ln, Franklin/White & Leonard St
  const northernCrossStreets: readonly [number, number][] = [
    [-199.5, -193.5],
    [-225.5, -219.5],
    [-259.0, -252.0],
    [-297.0, -291.0],
    [-330.0, -324.0],
    [-364.0, -357.0],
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
      { street: 'LEONARD ST', ave: 'CHURCH ST', pos: [-69.2, 0, -356.5] },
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

  // 30 WARREN STREET (Church between Warren & Chambers: x in [-46..-22], z in [-126.8..-105.4], 34m)
  parts.push(
    box([24.0, 5.6, 21.4], 'javitsDarkGranite', {
      pos: [-34.0, 2.8, -116.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.28, 4.2, 17.6], 'fourSeasonsLobbyGlow', { pos: [-46.06, 2.5, -116.1] }),
    box([19.6, 4.2, 0.28], 'fourSeasonsLobbyGlow', { pos: [-34.0, 2.5, -105.36] }),
    box([23.6, 22.4, 21.0], 'cityHallLimestone', {
      pos: [-34.0, 16.8, -116.1],
      castShadow: true,
      receiveShadow: true,
    }),
    // Signature extruded modern glass box cantilevered at upper Church/Chambers corner
    box([12.8, 5.6, 13.8], 'irisBronzeGlass', { pos: [-41.0, 30.8, -119.6], castShadow: true }),
    box([13.2, 0.7, 14.2], 'darkMetal', { pos: [-41.0, 33.95, -119.6] }),
    box([22.0, 2.8, 19.6], 'parkRowLimestone', { pos: [-33.6, 29.4, -115.6] }),
  );
  // Extruded vertical limestone fins + setback roof terrace tree on 30 Warren
  for (const fz of [-124.0, -119.0, -114.0, -109.0]) {
    parts.push(box([0.75, 22.8, 0.75], 'cityHallMarble', { pos: [-46.0, 17.0, fz] }));
  }
  children.push(child(oliveTree, [-26.0, 30.8, -110.0], undefined, 0.78));

  // 50–55 WARREN ST / 120–122 CHAMBERS (Mid-block Italianate Marble & Red Brick Loft: x in [-21.5..-8.5])
  parts.push(
    box([13.0, 21.5, 21.2], 'cityHallMarble', {
      pos: [-15.0, 10.75, -116.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([13.4, 0.9, 21.6], 'darkMetal', { pos: [-15.0, 21.95, -116.1] }),
  );

  // West & East Church St low-rise historic Tribeca lofts (keeps 33 Thomas & 56 Leonard completely visible!)
  const lowLofts: readonly {
    pos: readonly [number, number, number];
    size: readonly [number, number, number];
    mat: 'parkRowRedBrick' | 'parkRowLimestone' | 'tweedMarbleFacade' | 'broadwayBeauxArtsMarble';
  }[] = [
    // Murray -> Warren (W of Church St)
    { pos: [-84.0, 12.0, -86.2], size: [26.0, 24.0, 21.0], mat: 'parkRowRedBrick' },
    // 108 Chambers (SW corner of Chambers & Church, trimmed to 26m)
    { pos: [-84.0, 13.0, -116.1], size: [26.0, 26.0, 21.2], mat: 'broadwayBeauxArtsMarble' },
    { pos: [-114.0, 13.0, -116.1], size: [28.0, 26.0, 21.0], mat: 'parkRowRedBrick' },
    // Chambers -> Reade (W of Church St)
    { pos: [-84.0, 12.5, -149.6], size: [26.0, 25.0, 23.2], mat: 'parkRowLimestone' },
    // Reade -> Thomas low historic Tribeca roofs
    { pos: [-26.0, 11.5, -181.2], size: [38.0, 23.0, 22.8], mat: 'tweedMarbleFacade' },
    { pos: [-26.0, 12.5, -209.5], size: [38.0, 25.0, 18.8], mat: 'parkRowRedBrick' },
    { pos: [-84.0, 12.0, -181.2], size: [26.0, 24.0, 22.8], mat: 'parkRowRedBrick' },
    { pos: [-84.0, 13.0, -210.0], size: [26.0, 26.0, 18.8], mat: 'parkRowLimestone' },
    // Worth -> Leonard low historic Tribeca blocks framing Church St north to 56 Leonard
    { pos: [-84.0, 11.0, -275.0], size: [26.0, 22.0, 26.0], mat: 'parkRowRedBrick' },
    { pos: [-26.0, 10.5, -275.0], size: [38.0, 21.0, 26.0], mat: 'parkRowLimestone' },
    { pos: [-84.0, 11.0, -310.5], size: [26.0, 22.0, 24.0], mat: 'tweedMarbleFacade' },
    { pos: [-26.0, 11.0, -310.5], size: [38.0, 22.0, 24.0], mat: 'parkRowRedBrick' },
    { pos: [-26.0, 11.0, -343.5], size: [38.0, 22.0, 24.0], mat: 'parkRowLimestone' },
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
 * 33 Thomas Street (AT&T Long Lines Building, John Carl Warnecke, 1974, 178m):
 * Iconic windowless Brutalist monolithic fortress mid-block east of Church St (`[-17, 0, -239]`):
 * - Flame-treated pinkish-grey Swedish granite precast concrete cladding (zero emissive windows)
 * - 8 monumental full-height projecting ventilation & stairwell shafts
 * - Matte-black horizontal air-intake louver galleries at the 10th (y = 58..68m) & 29th (y = 148..164m) floors
 */
function createAttLongLinesBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Windowless main fortress shaft (38 x 22 x 172m)
    box([38.0, 172.0, 22.0], 'attLongLinesGranite', {
      pos: [0, 86.0, 0],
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
    // Recessed 10th-floor (y = 58..68m) & 29th-floor (y = 148..164m) matte-black ventilation louver belts
    box([38.6, 10.0, 22.6], 'attLouverDark', { pos: [0, 63.0, 0] }),
    box([38.6, 16.0, 22.6], 'attLouverDark', { pos: [0, 156.0, 0] }),
    // Slanted concrete drip hoods capping the louver galleries & top parapet
    box([39.4, 1.8, 23.4], 'attLongLinesGranite', { pos: [0, 68.8, 0] }),
    box([39.4, 2.0, 23.4], 'attLongLinesGranite', { pos: [0, 165.0, 0] }),
    box([40.0, 3.2, 23.6], 'attLongLinesGranite', { pos: [0, 173.6, 0] }),
  ];

  // 4 Massive Full-Height Projecting Corner Bastions (y = 0..178m) + 2 Central Mid-Wall Towers + West/East Spine Shafts
  const shafts: readonly {
    pos: readonly [number, number, number];
    size: readonly [number, number, number];
  }[] = [
    { pos: [-17.4, 89.0, 9.6], size: [7.2, 178.0, 6.8] },
    { pos: [17.4, 89.0, 9.6], size: [7.2, 178.0, 6.8] },
    { pos: [-17.4, 89.0, -9.6], size: [7.2, 178.0, 6.8] },
    { pos: [17.4, 89.0, -9.6], size: [7.2, 178.0, 6.8] },
    // Central south & north projecting shafts (creating triple-bay louver pockets on broad elevations)
    { pos: [0.0, 89.0, 11.4], size: [8.0, 178.0, 4.4] },
    { pos: [0.0, 89.0, -11.4], size: [8.0, 178.0, 4.4] },
    // Central west (Church St) & east projecting spine shafts
    { pos: [-19.6, 89.0, 0.0], size: [4.2, 178.0, 7.6] },
    { pos: [19.6, 89.0, 0.0], size: [4.2, 178.0, 7.6] },
  ];

  for (const s of shafts) {
    parts.push(
      box(s.size, 'attLongLinesGranite', {
        pos: s.pos,
        castShadow: true,
        receiveShadow: true,
      }),
      box([s.size[0] + 0.5, 1.4, s.size[2] + 0.5], 'cityHallLimestone', {
        pos: [s.pos[0], 178.2, s.pos[2]],
      }),
    );
  }

  // Rooftop air-handling bulkhead + red aviation obstruction warning lights
  parts.push(
    box([26.0, 4.6, 12.0], 'attLouverDark', { pos: [0, 176.3, 0] }),
    box([0.55, 0.7, 0.55], 'brooklynBridgeBeacon', { pos: [-17.4, 179.2, 9.6] }),
    box([0.55, 0.7, 0.55], 'brooklynBridgeBeacon', { pos: [17.4, 179.2, -9.6] }),
  );

  return {
    name: 'ATT_Long_Lines_33_Thomas',
    parts,
  };
}

/**
 * 56 Leonard Street ("The Jenga Building", Herzog & de Meuron, 2017, ~270m):
 * SW corner of Church St & Leonard St (`[-79.5, 0, -345.0]`):
 * Double-height sculpted base with Anish Kapoor chrome Bean sculpture,
 * alternating cantilevered lower & mid glass bays with crisp white exposed concrete floor plates,
 * and 11 dramatically shifting cantilevered penthouse "Jenga" blocks clearly visible through Public Plaza Park.
 */
function create56LeonardJengaBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Double-height sleek black granite & illuminated glass lobby podium (y = 0..11m)
    box([23.0, 11.0, 23.0], 'javitsDarkGranite', {
      pos: [0, 5.5, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([21.0, 7.6, 21.6], 'fourSeasonsLobbyGlow', { pos: [1.2, 4.6, 0.8] }),
    box([24.6, 1.3, 24.6], 'jengaConcreteSlab', { pos: [0.6, 11.6, 0.4] }),
    // Anish Kapoor mirror-stainless "Bean" sculpture squeezed under the NE corner overhang
    dodecahedron(2.0, 'plazaSteelRod', {
      pos: [11.0, 2.0, -10.4],
      scale: [1.2, 0.9, 1.35],
    }),
    dodecahedron(1.75, 'plazaSteelRod', {
      pos: [9.6, 1.75, -11.4],
      scale: [1.15, 0.85, 1.25],
    }),
  ];

  // Lower shifting 7 stories (5 offset blocks: y = 12.2..46.2m)
  const lowerTiers: readonly {
    dx: number;
    dz: number;
    w: number;
    h: number;
    d: number;
  }[] = [
    { dx: 1.4, dz: 1.0, w: 21.2, h: 5.9, d: 20.6 },
    { dx: -1.6, dz: -0.8, w: 20.6, h: 6.1, d: 20.0 },
    { dx: 1.8, dz: -1.2, w: 20.0, h: 6.1, d: 19.8 },
    { dx: -1.2, dz: 1.4, w: 19.6, h: 6.1, d: 19.4 },
    { dx: 1.2, dz: -1.0, w: 19.2, h: 6.3, d: 19.0 },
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

  // Alternating A/B cantilevered mid-shaft (y = 46.2..182.2m)
  const midFloors = 17;
  const midFloorH = 8.0;
  for (let i = 0; i < midFloors; i += 1) {
    const shiftSign = i % 2 === 0 ? 1 : -1;
    const dx = shiftSign * 2.2;
    const dz = (i % 3 === 0 ? 1 : -1) * 1.5;
    parts.push(
      box([18.6, midFloorH - 0.75, 18.0], 'jengaGlassFacade', {
        pos: [dx, curY + (midFloorH - 0.75) * 0.5, dz],
        castShadow: true,
      }),
      box([19.6, 0.75, 19.0], 'jengaConcreteSlab', {
        pos: [dx, curY + midFloorH - 0.375, dz],
      }),
    );
    curY += midFloorH;
  }

  // Top 11 iconic dramatic "Jenga" cantilevered penthouse sky-houses (y = 182..266.8m)
  const penthouseCantilevers: readonly {
    dx: number;
    dz: number;
    w: number;
    h: number;
    d: number;
  }[] = [
    { dx: -4.4, dz: 3.4, w: 22.0, h: 7.4, d: 19.4 },
    { dx: 5.0, dz: -3.2, w: 22.8, h: 7.5, d: 19.0 },
    { dx: -3.2, dz: -4.8, w: 20.0, h: 7.6, d: 21.4 },
    { dx: 5.6, dz: 2.6, w: 23.0, h: 7.5, d: 18.2 },
    { dx: -5.8, dz: 1.8, w: 22.0, h: 7.6, d: 18.8 },
    { dx: 2.8, dz: -4.4, w: 19.2, h: 7.6, d: 20.8 },
    { dx: -5.0, dz: 3.8, w: 21.2, h: 7.8, d: 18.4 },
    { dx: 4.6, dz: -2.2, w: 20.0, h: 7.8, d: 18.0 },
    { dx: -3.6, dz: -3.8, w: 18.6, h: 7.8, d: 18.8 },
    { dx: 4.0, dz: 2.4, w: 18.8, h: 7.9, d: 17.6 },
    { dx: -1.4, dz: -0.8, w: 17.5, h: 8.1, d: 16.8 },
  ];

  for (const p of penthouseCantilevers) {
    const bodyH = p.h - 1.0;
    parts.push(
      box([p.w, bodyH, p.d], 'jengaGlassFacade', {
        pos: [p.dx, curY + bodyH * 0.5, p.dz],
        castShadow: true,
        receiveShadow: true,
      }),
      box([p.w + 1.4, 1.0, p.d + 1.4], 'jengaConcreteSlab', {
        pos: [p.dx, curY + bodyH + 0.5, p.dz],
      }),
    );
    curY += p.h;
  }

  // Sculptural stepped glass parapet crown & aviation obstruction beacon at ~270m
  parts.push(
    box([11.6, 3.6, 11.6], 'jengaConcreteSlab', { pos: [-1.4, curY + 1.8, -0.8] }),
    box([0.65, 0.85, 0.65], 'brooklynBridgeBeacon', { pos: [-1.4, curY + 4.0, -0.8] }),
  );

  return {
    name: 'Leonard_56_Jenga_Tower',
    parts,
  };
}

/**
 * Northern Tribeca & Church Street Backdrop Ensemble:
 * - Park Place North Row: low-rise 4–5 story historic lofts (11–15, 17–19, 21–23, 25, 27, 35–55 Park Place)
 * - Church St North Extension, 125 Church St, trimmed 30 Warren St & low Tribeca Lofts
 * - 101 Warren Street (35-story SOM limestone grid + Whole Foods podium + pine terrace)
 * - 33 Thomas Street (AT&T Long Lines windowless Brutalist fortress at [-17, 0, -239])
 * - 56 Leonard Street (The Jenga Building with Anish Kapoor Bean sculpture at [-79.5, 0, -345])
 */
export function createTribecaNorthBackdropBlueprint(): Blueprint {
  return {
    name: 'Tribeca_North_Skyline_And_ParkPlace',
    children: [
      child(createParkPlaceNorthRowBlueprint(), [0, 0, 0]),
      child(createChurchWarrenCorridorBlueprint(), [0, 0, 0]),
      child(create101WarrenTowerBlueprint(), [-126.0, 0, -86.2]),
      child(createAttLongLinesBlueprint(), [-17.0, 0, -239.0]),
      child(create56LeonardJengaBlueprint(), [-79.5, 0, -345.0]),
    ],
  };
}
