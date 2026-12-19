import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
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
 * North Side of Park Place (`z in [-81.5, -50.2]`, center -65.85, depth 31.3m):
 * Strictly 4–5 story (16.5m–20.5m) historic Tribeca lofts west of 250 Broadway so the sky
 * through Public Plaza Park remains wide open for 33 Thomas St & 56 Leonard St.
 */
function createParkPlaceNorthRowBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const cz = -65.85;
  const depth = 30.8;
  const southFace = -50.45;

  // 1. 11–15 PARK PLACE (x in [-4.0..+15.8], H = 18.6m)
  parts.push(
    box([19.8, 5.2, depth], 'parkRowLimestone', {
      pos: [5.9, 2.6, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([20.0, 1.0, depth + 0.2], 'fourSeasonsGranite', { pos: [5.9, 0.5, cz] }),
    box([20.2, 0.45, depth + 0.4], 'cityHallLimestone', { pos: [5.9, 5.3, cz] }),
    box([4.0, 5.2, 0.45], 'cityHallMarble', { pos: [5.9, 2.6, southFace + 0.12] }),
    box([2.8, 4.2, 0.25], 'fourSeasonsLobbyGlow', { pos: [5.9, 2.2, southFace + 0.22] }),
    box([3.8, 0.65, 0.85], 'darkMetal', { pos: [5.9, 4.9, southFace + 0.55] }),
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
      { pos: [5.9, 4.9, southFace + 0.99] },
    ),
    box([19.8, 12.6, depth - 0.2], 'parkMurrayFacade', {
      pos: [5.9, 11.7, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([1.1, 12.8, depth + 0.1], 'parkRowLimestone', { pos: [-3.6, 11.8, cz] }),
    box([1.1, 12.8, depth + 0.1], 'parkRowLimestone', { pos: [15.4, 11.8, cz] }),
    box([20.4, 0.9, depth + 0.6], 'parkRowLimestone', { pos: [5.9, 18.2, cz] }),
  );
  for (const sx of [-2.4, 0.2, 2.8, 9.0, 11.6, 14.2]) {
    parts.push(
      box([2.1, 3.6, 0.25], 'fourSeasonsLobbyGlow', { pos: [sx, 2.25, southFace + 0.04] }),
      box([0.14, 3.8, 0.28], 'darkMetal', { pos: [sx - 1.08, 2.25, southFace + 0.08] }),
      box([0.14, 3.8, 0.28], 'darkMetal', { pos: [sx + 1.08, 2.25, southFace + 0.08] }),
    );
  }
  for (const ax of [-1.1, 12.9]) {
    parts.push(
      box([5.0, 0.55, 1.35], 'fourSeasonsAwning', {
        pos: [ax, 4.0, southFace + 0.72],
        rot: [0.34, 0, 0],
      }),
    );
  }

  // 2. 17–19 PARK PLACE (x in [-14.2..-4.2], H = 16.6m)
  parts.push(
    box([10.0, 4.6, depth], 'javitsDarkGranite', {
      pos: [-9.2, 2.3, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([8.4, 3.5, 0.26], 'fourSeasonsLobbyGlow', { pos: [-9.2, 2.1, southFace] }),
    box([10.0, 11.2, depth], 'parkRowLimestone', {
      pos: [-9.2, 10.2, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.65, 11.4, depth + 0.3], 'cityHallLimestone', { pos: [-13.9, 10.3, cz] }),
    box([0.65, 11.4, depth + 0.3], 'cityHallLimestone', { pos: [-4.5, 10.3, cz] }),
    box([10.3, 0.35, depth + 0.4], 'cityHallMarble', { pos: [-9.2, 4.65, cz] }),
    box([10.4, 0.85, depth + 0.4], 'darkMetal', { pos: [-9.2, 16.2, cz] }),
    plane(
      2.6,
      0.52,
      { sign: { label: '19 PARK PLACE', bg: '#16181c', fg: '#e8e2d5' } },
      { pos: [-9.2, 4.9, southFace + 0.12] },
    ),
  );
  for (const mx of [-12.0, -9.2, -6.4]) {
    parts.push(box([0.16, 3.7, 0.3], 'darkMetal', { pos: [mx, 2.1, southFace + 0.06] }));
  }
  for (const wx of [-11.8, -9.2, -6.6]) {
    for (const wy of [7.1, 10.2, 13.3]) {
      parts.push(
        box([1.75, 2.1, 0.2], 'fourSeasonsLobbyGlow', { pos: [wx, wy, southFace - 0.02] }),
        box([1.68, 2.02, 0.1], 'fourSeasonsGlass', { pos: [wx, wy, southFace + 0.06] }),
        box([1.85, 0.18, 0.26], 'cityHallMarble', { pos: [wx, wy - 1.08, southFace + 0.08] }),
      );
    }
  }

  // 3. 21–23 PARK PLACE (x in [-22.4..-14.4], H = 17.5m)
  parts.push(
    box([8.0, 4.6, depth], 'castIron', {
      pos: [-18.4, 2.3, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([6.8, 3.3, 0.25], 'fourSeasonsLobbyGlow', { pos: [-18.4, 2.0, southFace] }),
    box([7.4, 0.5, 1.2], 'darkMetal', { pos: [-18.4, 3.9, southFace + 0.6], rot: [0.3, 0, 0] }),
    box([8.0, 12.2, depth], 'parkRowRedBrick', {
      pos: [-18.4, 10.7, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([8.4, 0.85, depth + 0.4], 'darkMetal', { pos: [-18.4, 17.15, cz] }),
  );
  for (const cx of [-22.1, -19.6, -17.2, -14.7]) {
    parts.push(cylinder(0.16, 0.19, 4.3, 6, 'castIron', { pos: [cx, 2.15, southFace + 0.1] }));
  }

  // 4. 25 PARK PLACE (1857 White Marble Landmark: x in [-32.4..-22.6], H = 19.2m)
  parts.push(
    box([9.8, 4.5, depth], 'cityHallMarble', {
      pos: [-27.5, 2.25, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([9.8, 13.9, depth], 'tweedMarbleFacade', {
      pos: [-27.5, 11.45, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([10.1, 0.55, depth + 0.4], 'cityHallMarble', { pos: [-27.5, 4.6, cz] }),
    box([10.3, 0.95, depth + 0.6], 'cityHallMarble', { pos: [-27.5, 18.85, cz] }),
    plane(
      3.0,
      0.56,
      { sign: { label: '25 PARK PLACE', subtitle: 'LANDMARK 1857', bg: '#2c2620', fg: '#f3ebd8' } },
      { pos: [-27.5, 5.25, southFace + 0.12] },
    ),
  );
  for (const ax of [-31.0, -28.65, -26.35, -24.0]) {
    parts.push(
      pointedArch(2.15, 3.85, 0.3, 'castIron', { pos: [ax, 2.2, southFace + 0.14] }),
      box([1.7, 3.1, 0.22], 'fourSeasonsLobbyGlow', { pos: [ax, 1.85, southFace + 0.04] }),
    );
  }
  for (const px of [-32.15, -29.8, -25.2, -22.85]) {
    parts.push(box([0.38, 14.0, 0.3], 'cityHallMarble', { pos: [px, 11.6, southFace + 0.02] }));
  }

  // 5. 27 PARK PLACE / 111 CHURCH ST (x in [-46.0..-32.6], H = 19.2m)
  parts.push(
    box([13.4, 4.8, depth], 'javitsDarkGranite', {
      pos: [-39.3, 2.4, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([13.4, 13.4, depth], 'parkPlaceCharcoalBrick', {
      pos: [-39.3, 11.5, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([13.7, 1.15, depth + 0.3], 'cityHallLimestone', { pos: [-39.3, 18.6, cz] }),
    box([13.9, 0.35, depth + 0.5], 'darkMetal', { pos: [-39.3, 18.2, cz] }),
    box([13.9, 0.35, depth + 0.5], 'darkMetal', { pos: [-39.3, 19.05, cz] }),
    box([13.5, 0.08, 0.08], 'darkMetal', { pos: [-39.3, 19.8, southFace - 0.15] }),
    box([0.08, 0.08, depth], 'darkMetal', { pos: [-45.95, 19.8, cz] }),
    box([11.2, 3.6, 0.25], 'fourSeasonsLobbyGlow', { pos: [-39.8, 2.2, southFace] }),
    box([0.25, 3.6, 25.0], 'fourSeasonsLobbyGlow', { pos: [-46.06, 2.2, cz] }),
    plane(
      2.8,
      0.56,
      { sign: { label: '27 PARK PLACE', subtitle: '111 CHURCH ST', bg: '#181a1f', fg: '#e6e8ec' } },
      { pos: [-39.3, 4.95, southFace + 0.12] },
    ),
  );
  for (const cx of [-44.6, -42.0, -39.3, -36.6]) {
    parts.push(box([0.22, 4.4, 0.32], 'darkMetal', { pos: [cx, 2.3, southFace + 0.08] }));
  }
  for (const wz of [-77.0, -71.5, -65.85, -60.2, -54.7]) {
    parts.push(box([0.32, 4.4, 0.24], 'darkMetal', { pos: [-46.08, 2.3, wz] }));
  }
  for (const colX of [-34.0, -33.0]) {
    parts.push(cylinder(0.18, 0.2, 4.6, 6, 'castIron', { pos: [colX, 2.3, southFace + 0.18] }));
  }

  // 6–8. West of Church St: 35–55 PARK PLACE (low-rise <= 20.5m)
  parts.push(
    box([15.5, 4.6, 30.0], 'javitsDarkGranite', {
      pos: [-77.75, 2.3, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.26, 3.4, 24.0], 'fourSeasonsLobbyGlow', { pos: [-69.92, 2.1, cz] }),
    box([12.0, 3.4, 0.26], 'fourSeasonsLobbyGlow', { pos: [-77.75, 2.1, -50.8] }),
    box([15.5, 14.0, 30.0], 'parkRowRedBrick', {
      pos: [-77.75, 11.6, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([15.9, 0.9, 30.4], 'parkRowLimestone', { pos: [-77.75, 19.05, cz] }),

    box([15.5, 4.6, 30.0], 'cityHallMarble', {
      pos: [-93.75, 2.3, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([12.4, 3.4, 0.26], 'fourSeasonsLobbyGlow', { pos: [-93.75, 2.0, -50.8] }),
    box([15.5, 12.8, 30.0], 'tweedMarbleFacade', {
      pos: [-93.75, 11.0, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([15.9, 0.85, 30.4], 'darkMetal', { pos: [-93.75, 17.8, cz] }),

    box([26.0, 4.8, 30.0], 'parkRowLimestone', {
      pos: [-115.0, 2.4, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([22.0, 3.5, 0.26], 'fourSeasonsLobbyGlow', { pos: [-115.0, 2.1, -50.8] }),
    box([26.0, 14.8, 30.0], 'parkMurrayFacade', {
      pos: [-115.0, 12.2, cz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([26.4, 0.95, 30.4], 'parkRowLimestone', { pos: [-115.0, 20.05, cz] }),
  );

  return {
    name: 'Park_Place_North_Facades',
    parts,
    colliders: [
      collider([-14.9, 10.0, -65.85], [31.15, 10.0, 15.45]),
      collider([-77.75, 10.0, -65.85], [7.8, 10.0, 15.1]),
    ],
  };
}

/**
 * North Church Street & West Tribeca Cross-Street Corridor at uniform 0.70x scale (z = -50.2 to -444.0).
 */
function createChurchWarrenCorridorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();
  const oliveTree = createRetroTreeBlueprint('olive');

  const churchBlockSpans: readonly [number, number][] = [
    [-81.5, -50.2],
    [-127.4, -94.5],
    [-173.6, -140.4],
    [-218.8, -188.6],
    [-266.0, -229.8],
    [-308.6, -277.0],
    [-352.0, -319.6],
    [-433.0, -365.0],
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
    if (z0 === -81.5) {
      colliders.push(
        collider([-46.8, 0.075, cz], [1.2, 0.075, d * 0.5]),
        collider([-69.6, 0.075, cz], [1.6, 0.075, d * 0.5]),
      );
    }
    children.push(child(streetLamp, [-47.2, 0, z1 - 2.6], [0, Math.PI * 0.5, 0]));
  }

  for (let z = -8.0; z >= -442.0; z -= 6.5) {
    parts.push(box([0.16, 0.014, 2.6], 'roadPaintWhite', { pos: [-58.0, 0.007, z] }));
  }

  const westExtensionStreets: readonly [number, number][] = [
    [-50.2, -37.2],
    [-94.5, -81.5],
    [-140.4, -127.4],
    [-188.6, -173.6],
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

  const northernCrossStreets: readonly [number, number][] = [
    [-229.8, -218.8],
    [-277.0, -266.0],
    [-319.6, -308.6],
    [-365.0, -352.0],
    [-444.0, -433.0],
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

  const signs: readonly { street: string; ave: string; pos: readonly [number, number, number] }[] =
    [
      { street: 'PARK PL', ave: 'CHURCH ST', pos: [-47.2, 0, -49.4] },
      { street: 'MURRAY ST', ave: 'CHURCH ST', pos: [-47.2, 0, -93.7] },
      { street: 'WARREN ST', ave: 'CHURCH ST', pos: [-47.2, 0, -139.6] },
      { street: 'CHAMBERS ST', ave: 'CHURCH ST', pos: [-47.2, 0, -187.8] },
      { street: 'THOMAS ST', ave: 'CHURCH ST', pos: [-47.2, 0, -318.8] },
      { street: 'LEONARD ST', ave: 'CHURCH ST', pos: [-69.2, 0, -432.5] },
      { street: 'WARREN ST', ave: 'W BROADWAY', pos: [-99.2, 0, -139.6] },
    ];
  for (const s of signs) {
    children.push(child(createCornerStreetSignBlueprint(s.street, s.ave), s.pos));
  }

  // 125 CHURCH ST / 25 MURRAY ST (Murray -> Warren: z in [-127.4, -94.5], center -110.95)
  parts.push(
    box([37.5, 4.6, 32.2], 'parkRowLimestone', {
      pos: [-27.25, 2.3, -110.95],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.26, 3.3, 25.0], 'fourSeasonsLobbyGlow', { pos: [-46.06, 2.1, -110.95] }),
    box([32.0, 3.3, 0.26], 'fourSeasonsLobbyGlow', { pos: [-27.25, 2.1, -94.82] }),
    box([37.5, 18.0, 32.2], 'parkRowRedBrick', {
      pos: [-27.25, 13.6, -110.95],
      castShadow: true,
      receiveShadow: true,
    }),
    box([38.0, 1.0, 32.7], 'parkRowLimestone', { pos: [-27.25, 23.0, -110.95] }),
  );

  // 30 WARREN STREET (Warren -> Chambers: z in [-173.6, -140.4], center -157.0)
  parts.push(
    box([24.0, 5.6, 32.4], 'javitsDarkGranite', {
      pos: [-34.0, 2.8, -157.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.28, 4.2, 25.0], 'fourSeasonsLobbyGlow', { pos: [-46.06, 2.5, -157.0] }),
    box([19.6, 4.2, 0.28], 'fourSeasonsLobbyGlow', { pos: [-34.0, 2.5, -140.76] }),
    box([23.6, 22.4, 32.0], 'cityHallLimestone', {
      pos: [-34.0, 16.8, -157.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([12.8, 5.6, 17.8], 'irisBronzeGlass', { pos: [-41.0, 30.8, -162.0], castShadow: true }),
    box([13.2, 0.7, 18.2], 'darkMetal', { pos: [-41.0, 33.95, -162.0] }),
    box([22.0, 2.8, 29.0], 'parkRowLimestone', { pos: [-33.6, 29.4, -156.5] }),
  );
  for (const fz of [-168.0, -160.5, -153.5, -146.0]) {
    parts.push(box([0.75, 22.8, 0.75], 'cityHallMarble', { pos: [-46.0, 17.0, fz] }));
  }
  children.push(child(oliveTree, [-26.0, 30.8, -148.0], undefined, 0.78));

  // 50–55 WARREN ST / 120–122 CHAMBERS
  parts.push(
    box([13.0, 21.5, 32.0], 'cityHallMarble', {
      pos: [-15.0, 10.75, -157.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([13.4, 0.9, 32.4], 'darkMetal', { pos: [-15.0, 21.95, -157.0] }),
  );

  // Low-rise historic Tribeca lofts preserving clear sightlines to 33 Thomas & 56 Leonard
  const lowLofts: readonly {
    pos: readonly [number, number, number];
    size: readonly [number, number, number];
    mat: 'parkRowRedBrick' | 'parkRowLimestone' | 'tweedMarbleFacade' | 'broadwayBeauxArtsMarble';
  }[] = [
    { pos: [-84.0, 12.0, -110.95], size: [26.0, 24.0, 31.8], mat: 'parkRowRedBrick' },
    { pos: [-84.0, 13.0, -157.0], size: [26.0, 26.0, 32.0], mat: 'broadwayBeauxArtsMarble' },
    { pos: [-114.0, 13.0, -157.0], size: [28.0, 26.0, 32.0], mat: 'parkRowRedBrick' },
    { pos: [-84.0, 12.5, -203.7], size: [26.0, 25.0, 29.2], mat: 'parkRowLimestone' },
    { pos: [-26.0, 11.5, -247.9], size: [38.0, 23.0, 35.0], mat: 'tweedMarbleFacade' },
    { pos: [-26.0, 12.5, -292.8], size: [38.0, 25.0, 30.2], mat: 'parkRowRedBrick' },
    { pos: [-84.0, 12.0, -247.9], size: [26.0, 24.0, 35.0], mat: 'parkRowRedBrick' },
    { pos: [-84.0, 13.0, -292.8], size: [26.0, 26.0, 30.2], mat: 'parkRowLimestone' },
    { pos: [-84.0, 11.0, -390.0], size: [26.0, 22.0, 36.0], mat: 'parkRowRedBrick' },
    { pos: [-26.0, 10.5, -390.0], size: [38.0, 21.0, 36.0], mat: 'parkRowLimestone' },
    { pos: [-26.0, 11.0, -420.0], size: [38.0, 22.0, 24.0], mat: 'parkRowRedBrick' },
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

  return { name: 'Church_And_Warren_Corridor', parts, colliders, children };
}

/**
 * 101 Warren Street (SOM, 35 stories / 132m) — Murray -> Warren (z = -111.0).
 */
function create101WarrenTowerBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([50.0, 16.0, 28.0], 'parkRowLimestone', {
      pos: [0, 8.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([46.0, 7.6, 0.28], 'fourSeasonsLobbyGlow', { pos: [0, 4.4, 14.02] }),
    box([46.0, 7.6, 0.28], 'fourSeasonsLobbyGlow', { pos: [0, 4.4, -14.02] }),
    box([0.28, 7.6, 22.0], 'fourSeasonsLobbyGlow', { pos: [25.02, 4.4, 0] }),
    box([50.4, 0.85, 28.4], 'cityHallLimestone', { pos: [0, 16.2, 0] }),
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
      { pos: [15.5, 9.2, 14.12] },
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
    box([44.0, 102.0, 18.6], 'warren101GridFacade', {
      pos: [0, 67.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([34.0, 14.0, 15.4], 'warren101GridFacade', { pos: [0, 125.0, 0], castShadow: true }),
    box([34.6, 1.4, 16.0], 'parkRowLimestone', { pos: [0, 132.5, 0] }),
    box([20.0, 3.6, 10.6], 'javitsDarkGranite', { pos: [0, 134.8, 0] }),
  ];

  for (let mx = -21.0; mx <= 21.0; mx += 7.0) {
    parts.push(
      box([0.28, 7.8, 0.34], 'darkMetal', { pos: [mx, 4.4, 14.02] }),
      box([0.28, 7.8, 0.34], 'darkMetal', { pos: [mx, 4.4, -14.02] }),
    );
  }
  for (const px of [-20.5, -13.7, -6.9, 0.0, 6.9, 13.7, 20.5]) {
    parts.push(
      box([1.15, 102.2, 0.72], 'cityHallLimestone', { pos: [px, 67.0, 9.5] }),
      box([1.15, 102.2, 0.72], 'cityHallLimestone', { pos: [px, 67.0, -9.5] }),
    );
  }
  for (let by = 24.0; by <= 116.0; by += 13.0) {
    parts.push(box([44.6, 1.0, 19.2], 'cityHallLimestone', { pos: [0, by, 0] }));
  }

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
      box([5.6, 11.4, 0.55], 'javitsDarkGranite', { pos: [lx, ly, side * 9.22] }),
      box([5.1, 10.6, 0.2], 'irisBronzeGlass', { pos: [lx, ly, side * 9.06] }),
    );
  }

  const tree = createRetroTreeBlueprint('olive');
  const children: BlueprintChild[] = [];
  for (const tx of [-18.0, -6.5, 5.5, 17.5]) {
    parts.push(
      box([4.2, 0.65, 2.2], 'cityHallMarble', { pos: [tx, 16.65, 12.6] }),
      box([4.2, 0.65, 2.2], 'cityHallMarble', { pos: [tx, 16.65, -12.6] }),
    );
    children.push(
      child(tree, [tx, 16.9, 12.6], undefined, 0.72),
      child(tree, [tx, 16.9, -12.6], undefined, 0.72),
    );
  }

  return { name: 'Warren_101_Tower', parts, children };
}

/**
 * 33 Thomas Street (AT&T Long Lines Building, 1974, 178m) — Thomas -> Worth ([-22, 0, -335.8]).
 */
function createAttLongLinesBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([38.0, 172.0, 22.0], 'attLongLinesGranite', {
      pos: [0, 86.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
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
    box([38.6, 10.0, 22.6], 'attLouverDark', { pos: [0, 63.0, 0] }),
    box([38.6, 16.0, 22.6], 'attLouverDark', { pos: [0, 156.0, 0] }),
    box([39.4, 1.8, 23.4], 'attLongLinesGranite', { pos: [0, 68.8, 0] }),
    box([39.4, 2.0, 23.4], 'attLongLinesGranite', { pos: [0, 165.0, 0] }),
    box([40.0, 3.2, 23.6], 'attLongLinesGranite', { pos: [0, 173.6, 0] }),
  ];

  const shafts: readonly {
    pos: readonly [number, number, number];
    size: readonly [number, number, number];
  }[] = [
    { pos: [-17.4, 89.0, 9.6], size: [7.2, 178.0, 6.8] },
    { pos: [17.4, 89.0, 9.6], size: [7.2, 178.0, 6.8] },
    { pos: [-17.4, 89.0, -9.6], size: [7.2, 178.0, 6.8] },
    { pos: [17.4, 89.0, -9.6], size: [7.2, 178.0, 6.8] },
    { pos: [0.0, 89.0, 11.4], size: [8.0, 178.0, 4.4] },
    { pos: [0.0, 89.0, -11.4], size: [8.0, 178.0, 4.4] },
    { pos: [-19.6, 89.0, 0.0], size: [4.2, 178.0, 7.6] },
    { pos: [19.6, 89.0, 0.0], size: [4.2, 178.0, 7.6] },
  ];
  for (const s of shafts) {
    parts.push(
      box(s.size, 'attLongLinesGranite', { pos: s.pos, castShadow: true, receiveShadow: true }),
      box([s.size[0] + 0.5, 1.4, s.size[2] + 0.5], 'cityHallLimestone', {
        pos: [s.pos[0], 178.2, s.pos[2]],
      }),
    );
  }
  parts.push(
    box([26.0, 4.6, 12.0], 'attLouverDark', { pos: [0, 176.3, 0] }),
    box([0.55, 0.7, 0.55], 'brooklynBridgeBeacon', { pos: [-17.4, 179.2, 9.6] }),
    box([0.55, 0.7, 0.55], 'brooklynBridgeBeacon', { pos: [17.4, 179.2, -9.6] }),
  );
  return { name: 'ATT_Long_Lines_33_Thomas', parts };
}

/**
 * 56 Leonard Street ("The Jenga Building", ~270m) — SW corner Church & Leonard ([-81, 0, -420]).
 */
function create56LeonardJengaBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([23.0, 11.0, 23.0], 'javitsDarkGranite', {
      pos: [0, 5.5, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([21.0, 7.6, 21.6], 'fourSeasonsLobbyGlow', { pos: [1.2, 4.6, 0.8] }),
    box([24.6, 1.3, 24.6], 'jengaConcreteSlab', { pos: [0.6, 11.6, 0.4] }),
    dodecahedron(2.0, 'plazaSteelRod', { pos: [11.0, 2.0, -10.4], scale: [1.2, 0.9, 1.35] }),
    dodecahedron(1.75, 'plazaSteelRod', { pos: [9.6, 1.75, -11.4], scale: [1.15, 0.85, 1.25] }),
  ];

  const lowerTiers = [
    { dx: 1.4, dz: 1.0, w: 21.2, h: 5.9, d: 20.6 },
    { dx: -1.6, dz: -0.8, w: 20.6, h: 6.1, d: 20.0 },
    { dx: 1.8, dz: -1.2, w: 20.0, h: 6.1, d: 19.8 },
    { dx: -1.2, dz: 1.4, w: 19.6, h: 6.1, d: 19.4 },
    { dx: 1.2, dz: -1.0, w: 19.2, h: 6.3, d: 19.0 },
  ] as const;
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

  for (let i = 0; i < 17; i += 1) {
    const dx = (i % 2 === 0 ? 1 : -1) * 2.2;
    const dz = (i % 3 === 0 ? 1 : -1) * 1.5;
    parts.push(
      box([18.6, 7.25, 18.0], 'jengaGlassFacade', {
        pos: [dx, curY + 3.625, dz],
        castShadow: true,
      }),
      box([19.6, 0.75, 19.0], 'jengaConcreteSlab', { pos: [dx, curY + 7.625, dz] }),
    );
    curY += 8.0;
  }

  const penthouseCantilevers = [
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
  ] as const;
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

  parts.push(
    box([11.6, 3.6, 11.6], 'jengaConcreteSlab', { pos: [-1.4, curY + 1.8, -0.8] }),
    box([0.65, 0.85, 0.65], 'brooklynBridgeBeacon', { pos: [-1.4, curY + 4.0, -0.8] }),
  );
  return { name: 'Leonard_56_Jenga_Tower', parts };
}

/**
 * Northern Tribeca & Church Street Backdrop Ensemble at uniform 0.70x real map scale:
 * - Park Place North Row (`z in [-81.5, -50.2]`, strictly low-rise <= 20.5m)
 * - 101 Warren (`[-126, 0, -111.0]`), 33 Thomas (`[-22, 0, -335.8]`), 56 Leonard (`[-81, 0, -420.0]`)
 */
export function createTribecaNorthBackdropBlueprint(): Blueprint {
  return {
    name: 'Tribeca_North_Skyline_And_ParkPlace',
    children: [
      child(createParkPlaceNorthRowBlueprint(), [0, 0, 0]),
      child(createChurchWarrenCorridorBlueprint(), [0, 0, 0]),
      child(create101WarrenTowerBlueprint(), [-126.0, 0, -111.0]),
      child(createAttLongLinesBlueprint(), [-22.0, 0, -335.8]),
      child(create56LeonardJengaBlueprint(), [-81.0, 0, -420.0]),
    ],
  };
}
