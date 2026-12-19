import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cone,
  type MeshPartSpec,
  plane,
  pointedArch,
  trianglePrism,
} from '@/world/core/Blueprint';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * North Broadway West Streetwall & Lower Manhattan Cross-Street Grid at uniform 0.70x real scale
 * (Park Place -> Murray St -> Warren St -> Chambers St -> Reade St -> Duane St -> Thomas St -> Worth St).
 */
export function createNorthBroadwayBackdropBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();

  const crossStreets: readonly {
    label: string;
    zMin: number;
    zMax: number;
    doubleYellow?: boolean;
  }[] = [
    { label: 'PARK PL', zMin: -50.2, zMax: -37.2 },
    { label: 'MURRAY ST', zMin: -94.5, zMax: -81.5 },
    { label: 'WARREN ST', zMin: -140.4, zMax: -127.4 },
    { label: 'CHAMBERS ST', zMin: -188.6, zMax: -173.6, doubleYellow: true },
    { label: 'READE ST', zMin: -229.8, zMax: -218.8 },
    { label: 'DUANE ST', zMin: -277.0, zMax: -266.0 },
    { label: 'THOMAS ST', zMin: -319.6, zMax: -308.6 },
    { label: 'WORTH ST', zMin: -365.0, zMax: -352.0 },
  ];

  const blockSpans: readonly [number, number][] = [
    [-81.5, -50.2],
    [-127.4, -94.5],
    [-173.6, -140.4],
    [-218.8, -188.6],
    [-266.0, -229.8],
    [-308.6, -277.0],
    [-352.0, -319.6],
    [-433.0, -365.0],
  ];

  for (const [bz0, bz1] of blockSpans) {
    const cz = (bz0 + bz1) * 0.5;
    const d = bz1 - bz0;
    parts.push(
      box([6.0, 0.15, d], 'sidewalkConcrete', { pos: [46.8, 0.075, cz], receiveShadow: true }),
      box([0.22, 0.16, d], 'graniteCurb', { pos: [49.8, 0.08, cz] }),
    );
    if (bz0 >= -219) {
      colliders.push(collider([46.8, 0.075, cz], [3.0, 0.075, d * 0.5]));
    }
    children.push(child(streetLamp, [49.0, 0, bz1 - 2.4]));
  }

  for (const street of crossStreets) {
    const cz = (street.zMin + street.zMax) * 0.5;
    const sw = street.zMax - street.zMin;
    const roadNorth = street.zMin + 1.6;
    const roadSouth = street.zMax - 1.6;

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
    if (street.label === 'PARK PL' || street.label === 'CHAMBERS ST') {
      colliders.push(
        collider([-10.0, 0.075, street.zMax - 0.8], [58.0, 0.075, 0.8]),
        collider([-10.0, 0.075, street.zMin + 0.8], [58.0, 0.075, 0.8]),
      );
    }

    if (street.doubleYellow) {
      for (const dz of [-0.18, 0.18]) {
        parts.push(box([116.0, 0.014, 0.16], 'roadPaintYellow', { pos: [-10.0, 0.008, cz + dz] }));
      }
    } else {
      for (let x = -64.0; x <= 42.0; x += 6.5) {
        parts.push(box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, cz] }));
      }
    }
    for (let z = roadNorth + 0.6; z <= roadSouth - 0.6; z += 1.3) {
      parts.push(box([2.6, 0.015, 0.52], 'roadPaintWhite', { pos: [45.6, 0.008, z] }));
    }
    for (let x = 50.6; x <= 66.4; x += 1.4) {
      parts.push(box([0.65, 0.015, 2.8], 'roadPaintWhite', { pos: [x, 0.008, cz + sw * 0.36] }));
    }
    if (street.zMin > -240) {
      children.push(
        child(createCornerStreetSignBlueprint(street.label, 'BROADWAY'), [
          49.0,
          0,
          roadNorth - 0.7,
        ]),
      );
    }
  }

  // 2. PARK PLACE -> MURRAY ST: 250 BROADWAY (z in [-81.5, -50.2], center -65.85, depth 31.3)
  parts.push(
    box([31.6, 8.6, 30.8], 'javitsDarkGranite', {
      pos: [32.0, 4.3, -65.85],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.3, 5.4, 24.0], 'fourSeasonsLobbyGlow', { pos: [47.82, 3.2, -65.85] }),
    box([26.0, 5.4, 0.3], 'fourSeasonsLobbyGlow', { pos: [32.0, 3.2, -50.38] }),
    box([32.2, 1.3, 31.4], 'cityHallMarble', { pos: [32.0, 9.2, -65.85] }),
    box([31.0, 48.0, 30.0], 'broadway250Glass', {
      pos: [32.2, 33.8, -65.85],
      castShadow: true,
      receiveShadow: true,
    }),
    box([26.8, 16.0, 26.0], 'broadway250Glass', { pos: [31.5, 65.8, -65.85], castShadow: true }),
    box([22.0, 16.0, 22.0], 'broadway250Glass', { pos: [31.0, 81.8, -65.85], castShadow: true }),
    box([16.8, 18.2, 18.0], 'broadway250Glass', { pos: [30.5, 98.9, -65.85], castShadow: true }),
    box([12.0, 3.2, 13.0], 'javitsDarkGranite', { pos: [30.5, 109.6, -65.85] }),
    plane(
      4.8,
      0.9,
      { sign: { label: '250 BROADWAY', bg: '#181c22', fg: '#e8edf2' } },
      { pos: [47.88, 7.6, -65.85], rot: [0, Math.PI * 0.5, 0] },
    ),
    plane(
      4.8,
      0.9,
      { sign: { label: '250 BROADWAY', bg: '#181c22', fg: '#e8edf2' } },
      { pos: [32.0, 7.6, -50.32] },
    ),
  );

  // 3. MURRAY ST -> WARREN ST: 253, 256 (HOME LIFE) & 258 BROADWAY (z in [-127.4, -94.5])
  // 253 Broadway (z in [-105.5..-94.5], center -100.0)
  parts.push(
    box([27.6, 10.0, 10.8], 'cityHallMarble', {
      pos: [34.0, 5.0, -100.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.2, 40.0, 10.6], 'broadwayBeauxArtsMarble', {
      pos: [34.0, 30.0, -100.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([28.0, 2.0, 11.0], 'cityHallMarble', { pos: [34.0, 51.0, -100.0] }),
    box([0.28, 5.0, 7.4], 'fourSeasonsLobbyGlow', { pos: [47.82, 3.0, -100.0] }),
  );
  // 256 Broadway (Home Life Building: z in [-116.5..-105.5], center -111.0)
  parts.push(
    box([27.6, 9.6, 10.8], 'cityHallMarble', {
      pos: [34.0, 4.8, -111.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.2, 54.4, 10.6], 'broadwayBeauxArtsMarble', {
      pos: [34.0, 36.8, -111.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.8, 3.6, 11.0], 'cityHallMarble', { pos: [34.0, 65.8, -111.0] }),
    cone(5.2, 10.2, 4, 'parkRowTerracotta', {
      pos: [42.8, 72.7, -111.0],
      rot: [0, Math.PI * 0.25, 0],
      castShadow: true,
    }),
    trianglePrism(10.6, 6.8, 22.0, 'parkRowTerracotta', {
      pos: [32.0, 67.6, -111.0],
      rot: [0, Math.PI * 0.5, 0],
    }),
    box([0.28, 5.0, 6.8], 'fourSeasonsLobbyGlow', { pos: [47.82, 3.0, -111.0] }),
    plane(
      4.2,
      0.8,
      { sign: { label: '256 BROADWAY', subtitle: 'HOME LIFE BLDG', bg: '#2c2721', fg: '#f2ead9' } },
      { pos: [47.88, 7.8, -111.0], rot: [0, Math.PI * 0.5, 0] },
    ),
  );
  // 258 Broadway (Rogers Peet corner: z in [-127.4..-116.5], center -122.0)
  parts.push(
    box([27.6, 8.2, 10.6], 'parkRowLimestone', {
      pos: [34.0, 4.1, -122.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.2, 28.0, 10.4], 'parkRowRedBrick', {
      pos: [34.0, 22.2, -122.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.8, 1.8, 10.8], 'parkRowTerracotta', { pos: [34.0, 37.1, -122.0] }),
  );

  // 4. WARREN ST -> CHAMBERS ST: 261 & TOWER 270 (z in [-173.6, -140.4])
  // 261 Broadway (z in [-154.0..-140.4], center -147.2)
  parts.push(
    box([27.6, 9.0, 13.4], 'parkRowLimestone', {
      pos: [34.0, 4.5, -147.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.2, 37.0, 13.0], 'parkRowBeauxArts', {
      pos: [34.0, 27.5, -147.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.8, 2.0, 13.6], 'parkRowLimestone', { pos: [34.0, 47.0, -147.2] }),
    box([0.28, 4.8, 8.4], 'fourSeasonsLobbyGlow', { pos: [47.82, 2.9, -147.2] }),
  );
  // 270 Broadway (Tower 270: z in [-173.6..-154.0], center -163.8)
  parts.push(
    box([29.6, 16.0, 19.2], 'parkRowLimestone', {
      pos: [33.0, 8.0, -163.8],
      castShadow: true,
      receiveShadow: true,
    }),
    box([29.2, 46.0, 18.8], 'parkRowArtDeco', {
      pos: [33.0, 39.0, -163.8],
      castShadow: true,
      receiveShadow: true,
    }),
    box([24.4, 20.0, 16.0], 'parkRowArtDeco', { pos: [34.2, 72.0, -163.8], castShadow: true }),
    box([19.2, 16.0, 13.2], 'parkRowArtDeco', { pos: [35.4, 90.0, -163.8], castShadow: true }),
    box([14.2, 4.2, 10.2], 'parkRowLimestone', { pos: [35.4, 100.1, -163.8] }),
    box([0.28, 5.4, 12.6], 'fourSeasonsLobbyGlow', { pos: [47.82, 3.3, -163.8] }),
    box([20.0, 5.4, 0.28], 'fourSeasonsLobbyGlow', { pos: [33.0, 3.3, -173.42] }),
    plane(
      4.6,
      0.85,
      {
        sign: {
          label: '270 BROADWAY',
          subtitle: 'TOWER 270 · CHAMBERS',
          bg: '#212529',
          fg: '#f0e6d2',
        },
      },
      { pos: [47.88, 7.8, -163.8], rot: [0, Math.PI * 0.5, 0] },
    ),
  );

  // 5. CHAMBERS ST -> READE ST: 277 & 287 BROADWAY (z in [-218.8, -188.6])
  // 277 Broadway (z in [-206.6..-188.6], center -197.6)
  parts.push(
    box([29.6, 12.0, 17.6], 'stPetersGranite', {
      pos: [33.0, 6.0, -197.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([29.2, 42.0, 17.2], 'parkRowRedBrick', {
      pos: [33.0, 33.0, -197.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([29.8, 16.0, 17.8], 'parkRowTerracotta', {
      pos: [33.0, 62.0, -197.6],
      castShadow: true,
    }),
    box([30.4, 2.2, 18.4], 'cityHallMarble', { pos: [33.0, 71.1, -197.6] }),
    box([0.28, 5.2, 12.4], 'fourSeasonsLobbyGlow', { pos: [47.82, 3.2, -197.6] }),
    box([21.0, 5.2, 0.28], 'fourSeasonsLobbyGlow', { pos: [33.0, 3.2, -188.78] }),
    plane(
      5.0,
      0.85,
      {
        sign: {
          label: '277 BROADWAY',
          subtitle: 'CHAMBERS BLDG · 1900',
          bg: '#30231b',
          fg: '#f4e8d2',
        },
      },
      { pos: [33.0, 8.2, -188.72] },
    ),
  );
  for (let i = 0; i < 4; i += 1) {
    const az = -203.2 + i * 3.7;
    parts.push(
      pointedArch(3.2, 7.6, 0.45, 'parkRowTerracotta', {
        pos: [47.92, 58.0, az],
        rot: [0, Math.PI * 0.5, 0],
        archWidthRatio: 0.68,
        springRatio: 0.55,
        apexRatio: 0.88,
        segments: 4,
      }),
    );
  }
  // 287 Broadway (z in [-218.8..-206.6], center -212.7) + north blocks
  parts.push(
    box([23.6, 28.0, 11.8], 'cityHallMarble', {
      pos: [36.0, 14.0, -212.7],
      castShadow: true,
      receiveShadow: true,
    }),
    box([24.2, 1.4, 12.2], 'darkMetal', { pos: [36.0, 28.4, -212.7] }),
    box([28.0, 64.0, 34.0], 'parkRowBeauxArts', { pos: [33.6, 32.0, -247.9] }),
    box([28.0, 52.0, 29.0], 'parkRowLimestone', { pos: [33.6, 26.0, -292.8] }),
    box([28.0, 44.0, 30.0], 'parkRowRedBrick', { pos: [33.6, 22.0, -335.8] }),
  );

  // 6. MID-BLOCK TRIBECA LOFTS WEST ALONG MURRAY, WARREN & CHAMBERS STREETS
  const sideStreetLofts: readonly {
    pos: readonly [number, number, number];
    size: readonly [number, number, number];
    mat: 'parkRowRedBrick' | 'parkRowLimestone' | 'tweedMarbleFacade' | 'broadwayBeauxArtsMarble';
  }[] = [
    { pos: [6.0, 11.0, -110.95], size: [24.0, 22.0, 31.0], mat: 'tweedMarbleFacade' },
    { pos: [4.0, 12.0, -157.0], size: [24.0, 24.0, 31.0], mat: 'broadwayBeauxArtsMarble' },
    { pos: [4.0, 12.0, -203.7], size: [24.0, 24.0, 29.0], mat: 'parkRowLimestone' },
    { pos: [-24.0, 11.5, -203.7], size: [28.0, 23.0, 29.0], mat: 'parkRowRedBrick' },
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

  colliders.push(
    collider([32.0, 12.0, -65.85], [15.85, 12.0, 15.55]),
    collider([34.0, 12.0, -110.95], [13.85, 12.0, 16.5]),
    collider([33.0, 12.0, -157.0], [14.85, 12.0, 16.65]),
    collider([33.0, 12.0, -197.6], [14.85, 12.0, 9.05]),
  );

  return {
    name: 'North_Broadway_And_West_Side_Streets',
    parts,
    colliders,
    children,
  };
}
