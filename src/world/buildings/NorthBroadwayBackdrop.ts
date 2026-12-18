import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  cone,
  type MeshPartSpec,
  plane,
  pointedArch,
  trianglePrism,
} from '@/world/core/Blueprint';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * North Broadway West Streetwall & Lower Manhattan Cross-Street Grid
 * (Park Place -> Murray St -> Warren St -> Chambers St -> Reade St):
 * - West Broadway sidewalks, granite curbs, intersection crosswalks, streetlamps, and green DOT street signs
 * - Park Place, Murray St, Warren St, and Chambers St West cross-street corridors with curbs & mid-block Tribeca lofts
 * - 250 Broadway, 11 Park Place, 253–258 Broadway (Postal Telegraph, Home Life Bldg, Rogers Peet),
 *   261 & 270 Broadway (Tower 270), 277 Broadway (Broadway–Chambers), and 287 Broadway.
 */
export function createNorthBroadwayBackdropBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();

  // =========================================================================
  // 1. WEST BROADWAY SIDEWALK, CROSS-STREET CORRIDORS & SIGNAGE
  // =========================================================================
  const crossStreets: readonly {
    label: string;
    zMin: number;
    zMax: number;
    doubleYellow?: boolean;
  }[] = [
    { label: 'PARK PL', zMin: -45.2, zMax: -37.2 },
    { label: 'MURRAY ST', zMin: -75.2, zMax: -67.2 },
    { label: 'WARREN ST', zMin: -105.2, zMax: -97.2 },
    { label: 'CHAMBERS ST', zMin: -137.2, zMax: -127.2, doubleYellow: true },
    { label: 'READE ST', zMin: -169.0, zMax: -162.0 },
  ];

  // Continuous west Broadway curb + sidewalk segments broken at cross streets
  const blockSpans: readonly [number, number][] = [
    [-67.2, -45.2],
    [-97.2, -75.2],
    [-127.2, -105.2],
    [-162.0, -137.2],
    [-225.0, -169.0],
  ];

  for (const [bz0, bz1] of blockSpans) {
    const cz = (bz0 + bz1) * 0.5;
    const d = bz1 - bz0;
    parts.push(
      box([4.2, 0.15, d], 'sidewalkConcrete', { pos: [45.9, 0.075, cz], receiveShadow: true }),
      box([0.22, 0.16, d], 'graniteCurb', { pos: [48.0, 0.08, cz] }),
    );
    children.push(child(streetLamp, [47.2, 0, bz1 - 2.4]));
  }

  for (const street of crossStreets) {
    const cz = (street.zMin + street.zMax) * 0.5;
    const sw = street.zMax - street.zMin;
    const roadNorth = street.zMin + 1.6;
    const roadSouth = street.zMax - 1.6;

    // Cross-street sidewalks & granite curbs extending west to Church St / West Broadway (-68..+48)
    parts.push(
      box([116.0, 0.15, 1.6], 'sidewalkConcrete', {
        pos: [-10.0, 0.075, street.zMax - 0.8],
        receiveShadow: true,
      }),
      box([116.0, 0.15, 1.6], 'sidewalkConcrete', {
        pos: [-10.0, 0.075, street.zMin + 0.8],
        receiveShadow: true,
      }),
      box([116.0, 0.16, 0.22], 'graniteCurb', { pos: [-10.0, 0.08, roadSouth] }),
      box([116.0, 0.16, 0.22], 'graniteCurb', { pos: [-10.0, 0.08, roadNorth] }),
    );

    if (street.doubleYellow) {
      for (const dz of [-0.18, 0.18]) {
        parts.push(box([116.0, 0.014, 0.16], 'roadPaintYellow', { pos: [-10.0, 0.008, cz + dz] }));
      }
    } else {
      for (let x = -64.0; x <= 42.0; x += 6.5) {
        parts.push(box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, cz] }));
      }
    }

    // Zebra crosswalks across cross-street along Broadway west curb line
    for (let z = roadNorth + 0.6; z <= roadSouth - 0.6; z += 1.2) {
      parts.push(box([2.6, 0.015, 0.52], 'roadPaintWhite', { pos: [45.6, 0.008, z] }));
    }

    // Avenue crosswalk across Broadway on south edge of each cross-street
    for (let x = 49.6; x <= 66.4; x += 1.4) {
      parts.push(box([0.65, 0.015, 2.8], 'roadPaintWhite', { pos: [x, 0.008, cz + sw * 0.36] }));
    }

    // NYC DOT Green Corner Street Signs
    children.push(
      child(createCornerStreetSignBlueprint(street.label, 'BROADWAY'), [47.2, 0, roadNorth - 0.7]),
    );
  }

  // =========================================================================
  // 2. PARK PLACE TO MURRAY ST: 250 BROADWAY & 11 PARK PLACE
  // =========================================================================
  // 250 Broadway (Emery Roth 1962 International Style: x in [16..48], z in [-67.2..-45.2])
  parts.push(
    // Black granite commercial arcade podium + glowing storefronts + white stone belt
    box([31.6, 8.6, 21.6], 'javitsDarkGranite', {
      pos: [32.0, 4.3, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.3, 5.4, 17.6], 'fourSeasonsLobbyGlow', { pos: [47.82, 3.2, -56.2] }),
    box([26.0, 5.4, 0.3], 'fourSeasonsLobbyGlow', { pos: [32.0, 3.2, -45.38] }),
    box([32.2, 1.3, 22.2], 'cityHallMarble', { pos: [32.0, 9.2, -56.2] }),
    // Cascading Emery Roth setback glass/silver-mullion tower shafts (y = 9.8..108m)
    box([31.0, 48.0, 21.0], 'broadway250Glass', {
      pos: [32.2, 33.8, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([26.8, 16.0, 18.8], 'broadway250Glass', { pos: [31.5, 65.8, -56.2], castShadow: true }),
    box([22.0, 16.0, 16.0], 'broadway250Glass', { pos: [31.0, 81.8, -56.2], castShadow: true }),
    box([16.8, 18.2, 13.0], 'broadway250Glass', { pos: [30.5, 98.9, -56.2], castShadow: true }),
    box([12.0, 3.2, 9.6], 'javitsDarkGranite', { pos: [30.5, 109.6, -56.2] }),
    plane(
      4.4,
      0.85,
      { sign: { label: '250 BROADWAY', bg: '#181c22', fg: '#e8edf2' } },
      { pos: [47.88, 7.6, -56.2], rot: [0, Math.PI * 0.5, 0] },
    ),
    plane(
      4.4,
      0.85,
      { sign: { label: '250 BROADWAY', bg: '#181c22', fg: '#e8edf2' } },
      { pos: [32.0, 7.6, -45.32] },
    ),
  );

  // 11 Park Place (Park-Murray Building: x in [-12..15], z in [-67.2..-45.2])
  parts.push(
    box([27.0, 12.0, 21.6], 'parkRowLimestone', {
      pos: [1.5, 6.0, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([26.4, 44.0, 20.8], 'parkRowArtDeco', {
      pos: [1.5, 34.0, -56.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([21.0, 12.0, 16.5], 'parkRowLimestone', { pos: [1.5, 62.0, -56.2] }),
  );

  // =========================================================================
  // 3. MURRAY ST TO WARREN ST: 253, 256 (HOME LIFE) & 258 BROADWAY
  // =========================================================================
  // 253 Broadway (Postal Telegraph Building: z in [-83.2..-75.2], 52m)
  parts.push(
    box([27.6, 10.0, 7.6], 'cityHallMarble', {
      pos: [34.0, 5.0, -79.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.2, 40.0, 7.4], 'broadwayBeauxArtsMarble', {
      pos: [34.0, 30.0, -79.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([28.0, 2.0, 7.8], 'cityHallMarble', { pos: [34.0, 51.0, -79.2] }),
    box([0.28, 5.0, 5.4], 'fourSeasonsLobbyGlow', { pos: [47.82, 3.0, -79.2] }),
  );

  // 256 Broadway (Home Life Building: 16-story white marble tower & steep hipped roof, 76m)
  parts.push(
    box([27.6, 9.6, 6.8], 'cityHallMarble', {
      pos: [34.0, 4.8, -86.7],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.2, 54.4, 6.6], 'broadwayBeauxArtsMarble', {
      pos: [34.0, 36.8, -86.7],
      castShadow: true,
      receiveShadow: true,
    }),
    // Upper arcade crown & steeped terracotta pyramidal roof
    box([27.8, 3.6, 7.0], 'cityHallMarble', { pos: [34.0, 65.8, -86.7] }),
    cone(4.6, 9.4, 4, 'parkRowTerracotta', {
      pos: [43.2, 72.3, -86.7],
      rot: [0, Math.PI * 0.25, 0],
      castShadow: true,
    }),
    trianglePrism(6.8, 6.5, 22.0, 'parkRowTerracotta', {
      pos: [32.0, 67.6, -86.7],
      rot: [0, Math.PI * 0.5, 0],
    }),
    box([0.28, 5.0, 4.8], 'fourSeasonsLobbyGlow', { pos: [47.82, 3.0, -86.7] }),
    plane(
      3.8,
      0.75,
      { sign: { label: '256 BROADWAY', subtitle: 'HOME LIFE BLDG', bg: '#2c2721', fg: '#f2ead9' } },
      { pos: [47.88, 7.8, -86.7], rot: [0, Math.PI * 0.5, 0] },
    ),
  );

  // 258 Broadway (Rogers Peet / City Hall Tower corner: z in [-97.2..-90.2], 38m)
  parts.push(
    box([27.6, 8.2, 6.8], 'parkRowLimestone', {
      pos: [34.0, 4.1, -93.7],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.2, 28.0, 6.6], 'parkRowRedBrick', {
      pos: [34.0, 22.2, -93.7],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.8, 1.8, 7.0], 'parkRowTerracotta', { pos: [34.0, 37.1, -93.7] }),
  );

  // =========================================================================
  // 4. WARREN ST TO CHAMBERS ST: 261 BROADWAY & TOWER 270
  // =========================================================================
  // 261 Broadway (z in [-114.2..-105.2], 48m)
  parts.push(
    box([27.6, 9.0, 8.8], 'parkRowLimestone', {
      pos: [34.0, 4.5, -109.7],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.2, 37.0, 8.6], 'parkRowBeauxArts', {
      pos: [34.0, 27.5, -109.7],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.8, 2.0, 9.0], 'parkRowLimestone', { pos: [34.0, 47.0, -109.7] }),
    box([0.28, 4.8, 6.2], 'fourSeasonsLobbyGlow', { pos: [47.82, 2.9, -109.7] }),
  );

  // 270 Broadway (Tower 270 / 86 Chambers St Art Deco Setback Tower: x in [18..48], z in [-127.2..-114.2], 102m)
  parts.push(
    box([29.6, 16.0, 12.6], 'parkRowLimestone', {
      pos: [33.0, 8.0, -120.7],
      castShadow: true,
      receiveShadow: true,
    }),
    box([29.2, 46.0, 12.2], 'parkRowArtDeco', {
      pos: [33.0, 39.0, -120.7],
      castShadow: true,
      receiveShadow: true,
    }),
    box([24.4, 20.0, 10.6], 'parkRowArtDeco', { pos: [34.2, 72.0, -120.7], castShadow: true }),
    box([19.2, 16.0, 9.0], 'parkRowArtDeco', { pos: [35.4, 90.0, -120.7], castShadow: true }),
    box([14.2, 4.2, 7.2], 'parkRowLimestone', { pos: [35.4, 100.1, -120.7] }),
    box([0.28, 5.4, 9.0], 'fourSeasonsLobbyGlow', { pos: [47.82, 3.3, -120.7] }),
    box([20.0, 5.4, 0.28], 'fourSeasonsLobbyGlow', { pos: [33.0, 3.3, -127.02] }),
    plane(
      4.4,
      0.85,
      {
        sign: {
          label: '270 BROADWAY',
          subtitle: 'TOWER 270 · CHAMBERS',
          bg: '#212529',
          fg: '#f0e6d2',
        },
      },
      { pos: [47.88, 7.8, -120.7], rot: [0, Math.PI * 0.5, 0] },
    ),
  );

  // =========================================================================
  // 5. CHAMBERS ST TO READE ST (WEST SIDE): 277 & 287 BROADWAY + NORTHERN CORRIDOR
  // =========================================================================
  // 277 Broadway (Cass Gilbert 1900 Broadway-Chambers Building: x in [18..48], z in [-152.0..-137.2], 72m)
  parts.push(
    box([29.6, 12.0, 14.4], 'stPetersGranite', {
      pos: [33.0, 6.0, -144.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([29.2, 42.0, 14.0], 'parkRowRedBrick', {
      pos: [33.0, 33.0, -144.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([29.8, 16.0, 14.6], 'parkRowTerracotta', {
      pos: [33.0, 62.0, -144.6],
      castShadow: true,
    }),
    box([30.4, 2.2, 15.2], 'cityHallMarble', { pos: [33.0, 71.1, -144.6] }),
    box([0.28, 5.2, 10.6], 'fourSeasonsLobbyGlow', { pos: [47.82, 3.2, -144.6] }),
    box([21.0, 5.2, 0.28], 'fourSeasonsLobbyGlow', { pos: [33.0, 3.2, -137.38] }),
    plane(
      4.8,
      0.85,
      {
        sign: {
          label: '277 BROADWAY',
          subtitle: 'CHAMBERS BLDG · 1900',
          bg: '#30231b',
          fg: '#f4e8d2',
        },
      },
      { pos: [33.0, 8.2, -137.32] },
    ),
  );
  // 277 Broadway top-story colonnaded terracotta arches on east & south elevations
  for (let i = 0; i < 4; i += 1) {
    const az = -149.8 + i * 3.45;
    parts.push(
      pointedArch(3.0, 7.6, 0.45, 'parkRowTerracotta', {
        pos: [47.92, 58.0, az],
        rot: [0, Math.PI * 0.5, 0],
        archWidthRatio: 0.68,
        springRatio: 0.55,
        apexRatio: 0.88,
        segments: 4,
      }),
    );
  }

  // 287 Broadway (Historic cast-iron/marble corner loft at Reade St: z in [-161.8..-152.0], 28m)
  parts.push(
    box([23.6, 28.0, 9.6], 'cityHallMarble', {
      pos: [36.0, 14.0, -156.9],
      castShadow: true,
      receiveShadow: true,
    }),
    box([24.2, 1.4, 10.0], 'darkMetal', { pos: [36.0, 28.4, -156.9] }),
    // Lower Manhattan Broadway background blocks north of Reade St (z in [-225..-169])
    box([28.0, 64.0, 24.0], 'parkRowBeauxArts', { pos: [33.6, 32.0, -181.2] }),
    box([28.0, 52.0, 24.0], 'parkRowLimestone', { pos: [33.6, 26.0, -211.0] }),
  );

  // =========================================================================
  // 6. MID-BLOCK TRIBECA LOFTS WEST ALONG MURRAY, WARREN & CHAMBERS STREETS
  // =========================================================================
  const sideStreetLofts: readonly {
    pos: readonly [number, number, number];
    size: readonly [number, number, number];
    mat: 'parkRowRedBrick' | 'parkRowLimestone' | 'tweedMarbleFacade' | 'broadwayBeauxArtsMarble';
  }[] = [
    // Park Place / Murray St mid-block lofts west of 11 Park Pl
    { pos: [-28.0, 18.0, -56.2], size: [26.0, 36.0, 21.0], mat: 'parkRowRedBrick' },
    // Murray St / Warren St mid-block Tribeca lofts
    { pos: [6.0, 17.0, -86.2], size: [24.0, 34.0, 21.0], mat: 'tweedMarbleFacade' },
    { pos: [-24.0, 15.0, -86.2], size: [30.0, 30.0, 21.0], mat: 'parkRowRedBrick' },
    // Warren St / Chambers St mid-block cast-iron & limestone lofts
    { pos: [4.0, 20.0, -116.2], size: [24.0, 40.0, 21.0], mat: 'broadwayBeauxArtsMarble' },
    { pos: [-24.0, 16.0, -116.2], size: [28.0, 32.0, 21.0], mat: 'parkRowLimestone' },
    // Chambers St / Reade St north Tribeca streetwall
    { pos: [4.0, 18.0, -149.5], size: [24.0, 36.0, 23.0], mat: 'parkRowLimestone' },
    { pos: [-24.0, 15.0, -149.5], size: [28.0, 30.0, 23.0], mat: 'parkRowRedBrick' },
  ];

  for (const loft of sideStreetLofts) {
    parts.push(
      box(loft.size, loft.mat, {
        pos: loft.pos,
        castShadow: true,
        receiveShadow: true,
      }),
    );
  }

  return {
    name: 'North_Broadway_And_West_Side_Streets',
    parts,
    children,
  };
}
