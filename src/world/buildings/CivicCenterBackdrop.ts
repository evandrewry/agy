import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cone,
  cylinder,
  halo,
  type HaloSpec,
  type MeshPartSpec,
  octahedron,
  plane,
  pointLight,
  type PointLightSpec,
  pointedArch,
  propCollider,
  trianglePrism,
} from '@/world/core/Blueprint';
import {
  addCurvedWalkway,
  addGatePiers,
  addLawnHoopBorder,
  addSlicedParkLawns,
  buildFenceSpan,
  eastFenceX,
} from '@/world/buildings/CityHallPark';
import { createClassicParkBenchBlueprint } from '@/world/prefabs/ClassicParkBench';
import { createHistoricParkLampBlueprint } from '@/world/prefabs/HistoricParkLamp';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';
import { createSubwayEntranceBlueprint } from '@/world/prefabs/SubwayEntrance';

/**
 * Tweed Courthouse (52 Chambers Street, c. 1881) — scaled to ~42m x 20m at 0.70x map scale.
 */
function createTweedCourthouseBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([42.0, 1.8, 20.0], 'cityHallMarble', {
      pos: [0, 0.9, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([39.6, 15.6, 17.8], 'tweedMarbleFacade', {
      pos: [0, 9.6, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([10.6, 16.2, 20.4], 'tweedMarbleFacade', {
      pos: [-14.2, 9.9, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([10.6, 16.2, 20.4], 'tweedMarbleFacade', {
      pos: [14.2, 9.9, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([42.6, 0.5, 20.8], 'cityHallMarble', { pos: [0, 7.2, 0] }),
    box([42.6, 0.5, 20.8], 'cityHallMarble', { pos: [0, 12.6, 0] }),
    box([43.2, 1.0, 21.4], 'cityHallMarble', { pos: [0, 17.9, 0], castShadow: true }),
    trianglePrism(10.6, 2.2, 1.5, 'cityHallMarble', { pos: [-14.2, 18.3, 8.9] }),
    trianglePrism(10.6, 2.2, 1.5, 'cityHallMarble', { pos: [14.2, 18.3, 8.9] }),
    trianglePrism(10.6, 2.2, 1.5, 'cityHallMarble', { pos: [-14.2, 18.3, -10.4] }),
    trianglePrism(10.6, 2.2, 1.5, 'cityHallMarble', { pos: [14.2, 18.3, -10.4] }),
  ];

  const columnXs = [-5.4, -3.24, -1.08, 1.08, 3.24, 5.4];
  for (const zSign of [1, -1] as const) {
    for (let step = 0; step < 4; step += 1) {
      parts.push(
        box([13.6, 0.42, 0.72], 'stPetersSmoothGranite', {
          pos: [0, 0.21 + step * 0.42, zSign * (12.6 - step * 0.65)],
          receiveShadow: true,
        }),
      );
    }
    parts.push(
      box([13.6, 1.7, 2.8], 'cityHallMarble', {
        pos: [0, 0.85, zSign * 10.6],
        receiveShadow: true,
      }),
      box([9.0, 5.4, 0.3], 'fourSeasonsLobbyGlow', { pos: [0, 4.8, zSign * 8.95] }),
    );
    const colZ = zSign * 11.4;
    for (const cx of columnXs) {
      parts.push(
        box([0.96, 0.4, 0.96], 'cityHallMarble', { pos: [cx, 1.9, colZ] }),
        cylinder(0.36, 0.42, 10.6, 8, 'cityHallMarble', {
          pos: [cx, 7.4, colZ],
          castShadow: true,
        }),
        box([1.0, 0.55, 1.0], 'cityHallMarble', { pos: [cx, 12.9, colZ] }),
      );
    }
    parts.push(
      box([13.8, 1.35, 3.0], 'cityHallMarble', {
        pos: [0, 13.5, zSign * 10.6],
        castShadow: true,
      }),
      trianglePrism(14.2, 2.9, 3.0, 'cityHallMarble', {
        pos: [0, 14.15, zSign > 0 ? 9.1 : -12.1],
      }),
    );
  }

  parts.push(
    plane(
      6.4,
      1.05,
      {
        sign: {
          label: 'TWEED COURTHOUSE',
          subtitle: '52 CHAMBERS ST · c. 1881',
          bg: '#2c2721',
          fg: '#f2ead9',
        },
      },
      { pos: [0, 13.5, 12.16] },
    ),
    box([31.0, 1.6, 14.4], 'darkMetal', { pos: [0, 19.2, 0], castShadow: true }),
    cylinder(5.4, 5.8, 2.2, 8, 'cityHallMarble', { pos: [0, 21.1, 0], castShadow: true }),
    cylinder(4.5, 4.5, 2.0, 8, 'fourSeasonsLobbyGlow', { pos: [0, 23.2, 0] }),
    cylinder(5.2, 5.2, 0.6, 8, 'cityHallMarble', { pos: [0, 24.5, 0] }),
    cylinder(2.0, 4.9, 2.8, 8, 'darkMetal', { pos: [0, 26.2, 0], castShadow: true }),
    cylinder(0.9, 1.1, 1.6, 8, 'cityHallMarble', { pos: [0, 28.4, 0] }),
    cone(0.95, 1.8, 8, 'goldAccent', { pos: [0, 30.1, 0] }),
  );
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    parts.push(
      box([0.48, 2.1, 0.48], 'cityHallMarble', {
        pos: [Math.cos(angle) * 4.85, 23.2, Math.sin(angle) * 4.85],
        rot: [0, -angle, 0],
      }),
    );
  }

  return {
    name: 'Tweed_Courthouse',
    parts,
    colliders: [collider([0, 9.0, 0], [21.2, 9.0, 10.4])],
    halos: [halo([0, 23.4, 0], [3.2, 3.2], 0xffe099, 0.45)],
  };
}

/**
 * 280 Broadway — NYC Dept. of Buildings ("The Sun Building", 1846), 36m x 28m.
 */
function createDobSunBuildingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([36.0, 7.2, 28.0], 'cityHallMarble', {
      pos: [0, 3.6, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([36.2, 24.8, 28.4], 'dobSunFacade', {
      pos: [0, 19.6, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([36.8, 0.55, 29.0], 'cityHallMarble', { pos: [0, 7.3, 0] }),
    box([36.8, 0.55, 29.0], 'cityHallMarble', { pos: [0, 15.6, 0] }),
    box([36.8, 0.55, 29.0], 'cityHallMarble', { pos: [0, 23.9, 0] }),
    box([38.0, 1.8, 30.2], 'cityHallMarble', { pos: [0, 32.9, 0], castShadow: true }),
    box([36.2, 1.1, 28.4], 'cityHallMarble', { pos: [0, 34.35, 0] }),
  ];

  for (const bx of [-12.8, -6.4, 0, 6.4, 12.8]) {
    parts.push(
      box([4.2, 4.6, 0.28], 'fourSeasonsLobbyGlow', { pos: [bx, 2.7, 14.02] }),
      box([4.6, 0.45, 0.42], 'cityHallMarble', { pos: [bx, 5.2, 14.1] }),
    );
  }
  for (const bz of [-9.0, -3.0, 3.0, 9.0]) {
    parts.push(
      box([0.28, 4.6, 4.2], 'fourSeasonsLobbyGlow', { pos: [-18.02, 2.7, bz] }),
      box([0.42, 0.45, 4.6], 'cityHallMarble', { pos: [-18.1, 5.2, bz] }),
    );
  }
  for (const px of [-17.8, -8.9, 0, 8.9, 17.8]) {
    parts.push(box([0.85, 25.0, 0.45], 'cityHallMarble', { pos: [px, 19.7, 14.25] }));
  }
  for (const pz of [-13.8, -4.6, 4.6, 13.8]) {
    parts.push(box([0.45, 25.0, 0.85], 'cityHallMarble', { pos: [-18.15, 19.7, pz] }));
  }

  parts.push(
    plane(
      7.0,
      1.05,
      {
        sign: {
          label: '280 BROADWAY',
          subtitle: 'NYC DEPT. OF BUILDINGS',
          bg: '#1c2b3a',
          fg: '#f2ead9',
        },
      },
      { pos: [0, 6.2, 14.15] },
    ),
    plane(
      6.0,
      1.05,
      {
        sign: {
          label: 'THE SUN BUILDING',
          subtitle: '280 BROADWAY · DOB',
          bg: '#1c2b3a',
          fg: '#f2ead9',
        },
      },
      { pos: [-18.15, 6.2, 0], rot: [0, -Math.PI * 0.5, 0] },
    ),
    // Iconic SW corner bronze "The Sun" bracket street clock
    box([0.36, 0.36, 2.2], 'woolworthDarkBronze', {
      pos: [-18.5, 10.6, 14.5],
      rot: [0, -0.42, 0],
    }),
    box([0.28, 1.3, 0.28], 'woolworthDarkBronze', {
      pos: [-18.5, 9.6, 14.5],
      rot: [0.65, -0.42, 0],
    }),
    box([1.2, 2.1, 1.2], 'woolworthDarkBronze', { pos: [-18.9, 10.6, 15.2] }),
    cylinder(0.45, 0.45, 1.34, 8, 'lampBulb', {
      pos: [-18.9, 10.6, 15.2],
      rot: [Math.PI * 0.5, 0, 0],
    }),
    cylinder(0.45, 0.45, 1.34, 8, 'lampBulb', {
      pos: [-18.9, 10.6, 15.2],
      rot: [0, 0, Math.PI * 0.5],
    }),
    cone(0.66, 1.1, 4, 'goldAccent', {
      pos: [-18.9, 12.2, 15.2],
      rot: [0, Math.PI * 0.25, 0],
    }),
  );

  return {
    name: 'DOB_Sun_Building_280_Broadway',
    parts,
    colliders: [collider([0, 16.0, 0], [18.1, 16.0, 14.1])],
    halos: [halo([-18.9, 10.6, 15.2], [2.4, 2.4], 0xffe099, 0.55)],
  };
}

/**
 * 51 / 49 Chambers Street — Former Emigrant Industrial Savings Bank (1912), 34m x 28m H-shaped tower.
 */
function createEmigrantBankBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([34.0, 14.5, 28.0], 'parkRowLimestone', {
      pos: [0, 7.25, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([34.6, 1.1, 28.6], 'parkRowLimestone', { pos: [0, 14.5, 0] }),
    // H-shaped upper twin wings (xL = ±12.0) & recessed central bridge
    box([9.6, 54.0, 26.8], 'emigrantBankFacade', {
      pos: [-12.0, 41.5, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([9.6, 54.0, 26.8], 'emigrantBankFacade', {
      pos: [12.0, 41.5, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([14.4, 54.0, 10.4], 'emigrantBankFacade', {
      pos: [0, 41.5, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([10.2, 1.1, 27.4], 'parkRowLimestone', { pos: [-12.0, 68.7, 0] }),
    box([10.2, 1.1, 27.4], 'parkRowLimestone', { pos: [12.0, 68.7, 0] }),
    box([14.8, 1.0, 10.8], 'parkRowLimestone', { pos: [0, 68.6, 0] }),
    box([9.0, 4.6, 26.0], 'emigrantMansardRoof', { pos: [-12.0, 71.5, 0], castShadow: true }),
    box([6.8, 3.0, 23.0], 'emigrantMansardRoof', { pos: [-12.0, 75.3, 0], castShadow: true }),
    box([9.0, 4.6, 26.0], 'emigrantMansardRoof', { pos: [12.0, 71.5, 0], castShadow: true }),
    box([6.8, 3.0, 23.0], 'emigrantMansardRoof', { pos: [12.0, 75.3, 0], castShadow: true }),
    box([14.0, 3.8, 9.6], 'emigrantMansardRoof', { pos: [0, 70.9, 0] }),
    box([5.6, 0.7, 21.6], 'goldAccent', { pos: [-12.0, 77.0, 0] }),
    box([5.6, 0.7, 21.6], 'goldAccent', { pos: [12.0, 77.0, 0] }),
    cone(0.95, 3.0, 4, 'goldAccent', { pos: [-12.0, 78.8, 9.0], rot: [0, Math.PI * 0.25, 0] }),
    cone(0.95, 3.0, 4, 'goldAccent', { pos: [-12.0, 78.8, -9.0], rot: [0, Math.PI * 0.25, 0] }),
    cone(0.95, 3.0, 4, 'goldAccent', { pos: [12.0, 78.8, 9.0], rot: [0, Math.PI * 0.25, 0] }),
    cone(0.95, 3.0, 4, 'goldAccent', { pos: [12.0, 78.8, -9.0], rot: [0, Math.PI * 0.25, 0] }),
  ];

  for (const bx of [-9.4, 0, 9.4]) {
    parts.push(
      box([5.0, 9.8, 0.3], 'fourSeasonsLobbyGlow', { pos: [bx, 5.1, 13.95] }),
      pointedArch(6.8, 11.2, 1.1, 'parkRowLimestone', {
        pos: [bx, 0, 14.2],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.88,
        segments: 5,
      }),
    );
  }
  parts.push(
    plane(
      7.0,
      1.05,
      {
        sign: {
          label: '51 CHAMBERS ST',
          subtitle: 'EMIGRANT SAVINGS BANK',
          bg: '#262420',
          fg: '#f0e6d2',
        },
      },
      { pos: [0, 12.6, 14.8] },
    ),
  );

  return {
    name: 'Emigrant_Industrial_Bank_51_Chambers',
    parts,
    colliders: [collider([0, 16.0, 0], [17.1, 16.0, 14.1])],
    halos: [halo([0, 6.2, 14.6], [3.2, 2.2], 0xffe099, 0.4)],
  };
}

/**
 * 31 Chambers Street — Surrogate's Courthouse / Hall of Records (1907), 40m x 28m.
 */
function createSurrogatesCourthouseBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([40.0, 12.0, 28.0], 'municipalGraniteTrim', {
      pos: [0, 6.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([39.4, 18.0, 27.4], 'surrogatesCourtFacade', {
      pos: [0, 21.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([40.6, 1.4, 28.6], 'municipalGraniteTrim', { pos: [0, 12.3, 0] }),
    box([41.0, 1.8, 29.0], 'municipalGraniteTrim', { pos: [0, 30.8, 0], castShadow: true }),
    box([39.6, 3.6, 27.6], 'municipalGraniteTrim', { pos: [0, 33.4, 0] }),
    box([36.8, 4.4, 25.4], 'emigrantMansardRoof', { pos: [0, 37.4, 0], castShadow: true }),
    box([30.2, 2.4, 20.8], 'emigrantMansardRoof', { pos: [0, 40.8, 0] }),
    trianglePrism(9.6, 2.8, 1.8, 'municipalGraniteTrim', { pos: [0, 35.8, 13.0] }),
  ];

  for (const bx of [-6.4, 0, 6.4]) {
    parts.push(
      box([3.8, 8.6, 0.28], 'fourSeasonsLobbyGlow', { pos: [bx, 4.6, 14.05] }),
      pointedArch(5.0, 9.6, 1.0, 'municipalGraniteTrim', {
        pos: [bx, 0, 14.2],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.88,
        segments: 5,
      }),
    );
  }
  for (const cx of [-15.2, -10.9, -6.5, -2.2, 2.2, 6.5, 10.9, 15.2]) {
    parts.push(
      cylinder(0.48, 0.54, 16.5, 8, 'municipalGraniteTrim', {
        pos: [cx, 21.2, 14.3],
        castShadow: true,
      }),
      box([1.1, 0.65, 1.1], 'municipalGraniteTrim', { pos: [cx, 29.8, 14.3] }),
    );
  }
  parts.push(
    plane(
      7.4,
      1.05,
      {
        sign: {
          label: '31 CHAMBERS ST',
          subtitle: "SURROGATE'S COURTHOUSE",
          bg: '#262420',
          fg: '#f2ead9',
        },
      },
      { pos: [0, 10.6, 14.75] },
    ),
  );

  return {
    name: 'Surrogates_Courthouse_31_Chambers',
    parts,
    colliders: [collider([0, 16.0, 0], [20.1, 16.0, 14.1])],
    halos: [halo([0, 6.0, 14.8], [3.2, 2.2], 0xffe099, 0.4)],
  };
}

/**
 * Manhattan Municipal Building — 1 Centre Street (McKim, Mead & White, 1914):
 * Scaled to true 0.70x length (~82m N-S along Centre St), straddling Chambers St (zL = 0)
 * via its 19m open triumphal arch, with 16-column west colonnade, 4 turrets & Civic Fame.
 * South wing ends at z ≈ -140.8, immediately north of the Brooklyn Bridge cloverleaf loop!
 */
function createMunicipalBuildingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Flanking north & south 4-story granite base piers (each 30m along Z, outer edge ±39.5m -> ~79m base / 82m cornice)
    box([32.0, 24.0, 30.0], 'municipalGraniteTrim', {
      pos: [0, 12.0, -24.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box([32.0, 24.0, 30.0], 'municipalGraniteTrim', {
      pos: [0, 12.0, 24.5],
      castShadow: true,
      receiveShadow: true,
    }),
    // Open central triumphal arch straddling Chambers St along local X (width 19.0m open)
    pointedArch(19.0, 24.0, 30.0, 'municipalGraniteTrim', {
      pos: [0, 0, 0],
      rot: [0, Math.PI * 0.5, 0],
      archWidthRatio: 0.68,
      springRatio: 0.48,
      apexRatio: 0.85,
      segments: 10,
      castShadow: true,
      receiveShadow: true,
    }),
    // Coffered barrel-vault ceiling panel lining the top soffit of the triumphal arch
    box([29.4, 0.4, 11.4], 'municipalArchCoffer', { pos: [0, 20.1, 0] }),
    // Sculpted bas-relief frieze bands across both arch faces & attic entablature
    box([0.55, 2.5, 19.2], 'municipalArchRelief', { pos: [-15.25, 21.85, 0] }),
    box([0.55, 2.5, 19.2], 'municipalArchRelief', { pos: [15.25, 21.85, 0] }),
    // Carved spandrel relief medallions flanking the arch crown on west & east faces
    box([0.48, 3.2, 4.4], 'municipalArchRelief', { pos: [-15.22, 18.2, -7.2] }),
    box([0.48, 3.2, 4.4], 'municipalArchRelief', { pos: [-15.22, 18.2, 7.2] }),
    box([0.48, 3.2, 4.4], 'municipalArchRelief', { pos: [15.22, 18.2, -7.2] }),
    box([0.48, 3.2, 4.4], 'municipalArchRelief', { pos: [15.22, 18.2, 7.2] }),
    // Carved granite keystone & gilded civic crest crowning the arch
    box([1.1, 2.2, 2.0], 'cityHallMarble', { pos: [-15.5, 20.2, 0] }),
    box([0.55, 1.35, 1.2], 'goldAccent', { pos: [-16.05, 20.3, 0] }),
    box([1.1, 2.2, 2.0], 'cityHallMarble', { pos: [15.5, 20.2, 0] }),
    box([0.55, 1.35, 1.2], 'goldAccent', { pos: [16.05, 20.3, 0] }),
    // Flanking podium sculpted relief friezes above north & south wings
    box([0.5, 2.1, 29.2], 'municipalArchRelief', { pos: [-16.18, 20.2, -24.5] }),
    box([0.5, 2.1, 29.2], 'municipalArchRelief', { pos: [-16.18, 20.2, 24.5] }),
    box([31.8, 2.1, 0.5], 'municipalArchRelief', { pos: [0, 20.2, 39.65] }),
    box([3.2, 2.4, 29.0], 'municipalGraniteTrim', { pos: [-16.6, 21.8, -24.5] }),
    box([3.2, 2.4, 29.0], 'municipalGraniteTrim', { pos: [-16.6, 21.8, 24.5] }),
    box([34.4, 1.8, 82.0], 'municipalGraniteTrim', { pos: [0, 23.9, 0], castShadow: true }),
    // Classical stone balustrade crowning the west podium cornice
    box([0.65, 1.15, 81.2], 'cityHallMarble', { pos: [-16.9, 25.35, 0] }),
    box([0.65, 1.15, 81.2], 'cityHallMarble', { pos: [16.9, 25.35, 0] }),
    // 26-story granite U-shaped upper shaft opening west onto Centre Street
    box([30.0, 84.0, 27.6], 'municipalGraniteFacade', {
      pos: [0, 66.8, -24.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box([30.0, 84.0, 27.6], 'municipalGraniteFacade', {
      pos: [0, 66.8, 24.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box([16.0, 84.0, 22.0], 'municipalGraniteFacade', {
      pos: [7.0, 66.8, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([31.2, 2.6, 28.8], 'municipalGraniteTrim', { pos: [0, 110.1, -24.5] }),
    box([31.2, 2.6, 28.8], 'municipalGraniteTrim', { pos: [0, 110.1, 24.5] }),
    box([17.0, 2.6, 23.0], 'municipalGraniteTrim', { pos: [7.0, 110.1, 0] }),
  ];

  // Recessed classical colonnade windows along both podium wings + carved lintel caps
  for (const wz of [-31.0, -24.5, -18.0, 18.0, 24.5, 31.0]) {
    parts.push(
      box([0.28, 5.2, 2.2], 'cityHallFacade', { pos: [-16.02, 10.2, wz] }),
      box([0.34, 0.35, 2.6], 'cityHallMarble', { pos: [-16.08, 7.5, wz] }),
      box([0.45, 0.65, 2.8], 'cityHallMarble', { pos: [-16.12, 13.0, wz] }),
    );
  }
  // Carved south-face arcade windows facing Park Row & Brooklyn Bridge ramp
  for (const wx of [-9.0, 0.0, 9.0]) {
    parts.push(
      box([3.4, 7.6, 0.28], 'cityHallFacade', { pos: [wx, 6.0, 39.56] }),
      pointedArch(5.4, 11.4, 0.85, 'cityHallMarble', {
        pos: [wx, 0.6, 39.65],
        archWidthRatio: 0.74,
        springRatio: 0.56,
        apexRatio: 0.88,
        segments: 6,
      }),
    );
  }

  // 16-column sweeping Centre Street Corinthian colonnade flanking the central triumphal arch
  for (const cz of [
    -37.5, -33.2, -28.9, -24.6, -20.3, -16.0, -11.7, -9.8, 9.8, 11.7, 16.0, 20.3, 24.6, 28.9, 33.2,
    37.5,
  ]) {
    parts.push(
      box([1.3, 1.0, 1.3], 'municipalGraniteTrim', { pos: [-16.6, 0.5, cz] }),
      cylinder(0.55, 0.64, 19.6, 8, 'municipalGraniteTrim', {
        pos: [-16.6, 10.8, cz],
        castShadow: true,
      }),
      // Carved Corinthian capital collar
      box([1.35, 0.95, 1.35], 'cityHallMarble', { pos: [-16.6, 20.6, cz] }),
    );
  }

  // Iconic Chambers St (J / Z) Subway Entrances integrated into the Municipal Building south arcade
  const halos: HaloSpec[] = [];
  const addSubwayEntrance = (sx: number, sz: number, rotY: number, signHeight = 3.45): void => {
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const toLocal = (lx: number, ly: number, lz: number): [number, number, number] => [
      sx + lx * cos + lz * sin,
      ly,
      sz - lx * sin + lz * cos,
    ];
    parts.push(
      // Recessed dark stairwell deck + concrete step treads descending inside the arcade
      box([4.2, 0.14, 5.2], 'darkMetal', { pos: toLocal(0, 0.08, 0), rot: [0, rotY, 0] }),
      box([3.4, 0.18, 0.6], 'sidewalkConcrete', { pos: toLocal(0, 0.12, -1.7), rot: [0, rotY, 0] }),
      box([3.4, 0.18, 0.6], 'sidewalkConcrete', { pos: toLocal(0, 0.06, -0.9), rot: [0, rotY, 0] }),
      // NYC Subway Hunter Green cast-iron railings & rear balustrade
      box([0.16, 1.18, 5.2], 'nycSubwayGreen', { pos: toLocal(-2.05, 0.62, 0), rot: [0, rotY, 0] }),
      box([0.16, 1.18, 5.2], 'nycSubwayGreen', { pos: toLocal(2.05, 0.62, 0), rot: [0, rotY, 0] }),
      box([4.26, 1.18, 0.16], 'nycSubwayGreen', {
        pos: toLocal(0, 0.62, -2.52),
        rot: [0, rotY, 0],
      }),
      // Entrance iron portal stanchions & overhead crossbeam
      box([0.2, signHeight + 0.5, 0.2], 'nycSubwayGreen', {
        pos: toLocal(-2.05, (signHeight + 0.5) * 0.5, 2.52),
        rot: [0, rotY, 0],
      }),
      box([0.2, signHeight + 0.5, 0.2], 'nycSubwayGreen', {
        pos: toLocal(2.05, (signHeight + 0.5) * 0.5, 2.52),
        rot: [0, rotY, 0],
      }),
      box([4.3, 0.18, 0.24], 'nycSubwayGreen', {
        pos: toLocal(0, signHeight + 0.55, 2.52),
        rot: [0, rotY, 0],
      }),
      // Twin classic MTA milky-white globe lamps flanking the portal
      cylinder(0.1, 0.13, 0.85, 6, 'nycSubwayGreen', {
        pos: toLocal(-2.05, signHeight + 0.95, 2.52),
      }),
      cylinder(0.1, 0.13, 0.85, 6, 'nycSubwayGreen', {
        pos: toLocal(2.05, signHeight + 0.95, 2.52),
      }),
      octahedron(0.32, 'lampBulb', { pos: toLocal(-2.05, signHeight + 1.5, 2.52) }),
      octahedron(0.32, 'lampBulb', { pos: toLocal(2.05, signHeight + 1.5, 2.52) }),
      // Double-sided MTA black-and-white (J)(Z) Chambers St subway blade sign
      plane(4.1, 1.05, 'municipalSubwaySign', {
        pos: toLocal(0, signHeight, 2.66),
        rot: [0, rotY, 0],
      }),
      plane(4.1, 1.05, 'municipalSubwaySign', {
        pos: toLocal(0, signHeight, 2.38),
        rot: [0, rotY + Math.PI, 0],
      }),
    );
    halos.push(
      halo(toLocal(-2.05, signHeight + 1.5, 2.52), [2.1, 2.1], 0xfff0d0, 0.48),
      halo(toLocal(2.05, signHeight + 1.5, 2.52), [2.1, 2.1], 0xfff0d0, 0.48),
    );
  };
  // 1) Centre Street colonnade entrance (facing west toward City Hall Park)
  addSubwayEntrance(-19.8, 18.2, -Math.PI * 0.5, 3.25);
  // 2) South arcade entrance (facing south toward Park Row & Brooklyn Bridge ramp)
  addSubwayEntrance(-6.5, 42.4, 0.0, 3.25);

  for (const [tx, tz] of [
    [-11.2, -29.0],
    [-11.2, 29.0],
    [11.2, -29.0],
    [11.2, 29.0],
  ] as const) {
    parts.push(
      cylinder(2.9, 3.3, 11.5, 8, 'municipalGraniteTrim', { pos: [tx, 117.0, tz] }),
      cone(2.9, 3.8, 8, 'municipalGraniteTrim', { pos: [tx, 124.6, tz] }),
      cone(0.55, 2.2, 6, 'goldAccent', { pos: [tx, 127.4, tz] }),
    );
  }

  const cx = 3.6;
  parts.push(
    cylinder(8.2, 8.8, 12.6, 8, 'municipalGraniteFacade', {
      pos: [cx, 117.5, 0],
      castShadow: true,
    }),
    cylinder(8.8, 8.8, 1.4, 8, 'municipalGraniteTrim', { pos: [cx, 124.2, 0] }),
    cylinder(5.0, 5.4, 13.6, 8, 'fourSeasonsLobbyGlow', { pos: [cx, 131.6, 0] }),
    cylinder(6.4, 6.4, 1.4, 8, 'municipalGraniteTrim', { pos: [cx, 138.9, 0] }),
    cylinder(3.5, 3.9, 10.0, 8, 'municipalGraniteFacade', {
      pos: [cx, 144.6, 0],
      castShadow: true,
    }),
    cylinder(3.6, 3.6, 2.4, 8, 'lampBulb', { pos: [cx, 147.2, 0] }),
    cylinder(4.3, 4.3, 1.1, 8, 'municipalGraniteTrim', { pos: [cx, 149.9, 0] }),
    cone(3.9, 6.6, 8, 'municipalGraniteTrim', { pos: [cx, 153.5, 0], castShadow: true }),
    cylinder(0.9, 1.15, 1.9, 8, 'goldAccent', { pos: [cx, 157.7, 0] }),
    cylinder(0.58, 0.76, 3.8, 6, 'goldAccent', { pos: [cx, 160.5, 0] }),
    cone(0.52, 2.1, 6, 'goldAccent', { pos: [cx, 163.3, 0] }),
  );
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    parts.push(
      cylinder(0.44, 0.5, 13.2, 6, 'municipalGraniteTrim', {
        pos: [cx + Math.cos(angle) * 5.9, 131.6, Math.sin(angle) * 5.9],
      }),
      cylinder(0.32, 0.36, 9.8, 6, 'municipalGraniteTrim', {
        pos: [cx + Math.cos(angle) * 4.0, 144.5, Math.sin(angle) * 4.0],
      }),
    );
  }
  parts.push(
    plane(
      10.4,
      1.7,
      {
        sign: {
          label: 'MUNICIPAL BUILDING',
          subtitle: '1 CENTRE ST · MANHATTAN',
          bg: '#262420',
          fg: '#f0e6d2',
        },
      },
      { pos: [-15.5, 23.6, 0], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );

  const colliders: ColliderSpec[] = [
    collider([0, 12.0, -24.5], [16.2, 12.0, 15.1]),
    collider([0, 12.0, 24.5], [16.2, 12.0, 15.1]),
  ];
  for (const cz of [
    -37.5, -33.2, -28.9, -24.6, -20.3, -16.0, -11.7, -9.8, 9.8, 11.7, 16.0, 20.3, 24.6, 28.9, 33.2,
    37.5,
  ]) {
    colliders.push(propCollider([-16.6, 10.0, cz], [0.65, 10.0, 0.65]));
  }

  return {
    name: 'Manhattan_Municipal_Building',
    parts,
    colliders,
    halos: [
      ...halos,
      halo([0, 16.5, 0], [5.4, 5.4], 0xffe099, 0.55),
      halo([cx, 147.2, 0], [5.8, 5.8], 0xffe49e, 0.55),
      halo([cx, 162.0, 0], [6.6, 6.6], 0xffe8a6, 0.65),
    ],
  };
}

/**
 * 290 Broadway — Ted Weiss Federal Building (1994, 42m x 33m).
 */
function createTedWeissFederalBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([42.0, 14.0, 33.0], 'municipalGraniteTrim', {
      pos: [0, 7.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.28, 7.2, 25.0], 'fourSeasonsLobbyGlow', { pos: [-21.02, 4.4, 0] }),
    box([32.0, 7.2, 0.28], 'fourSeasonsLobbyGlow', { pos: [0, 4.4, 16.52] }),
    box([41.6, 94.0, 32.6], 'tedWeissGraniteFacade', {
      pos: [0, 61.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([37.2, 6.0, 29.0], 'municipalGraniteTrim', { pos: [0, 111.0, 0], castShadow: true }),
    box([32.0, 5.0, 24.8], 'municipalGraniteTrim', { pos: [0, 116.5, 0], castShadow: true }),
    box([28.6, 0.6, 21.8], 'darkMetal', { pos: [0, 124.4, 0] }),
  ];

  for (const ax of [-12.0, -6.0, 0, 6.0, 12.0]) {
    parts.push(
      box([0.6, 5.6, 0.7], 'darkMetal', { pos: [ax, 121.8, 10.4] }),
      box([0.6, 5.6, 0.7], 'darkMetal', { pos: [ax, 121.8, -10.4] }),
      box([0.6, 0.55, 21.4], 'darkMetal', { pos: [ax, 124.5, 0] }),
    );
  }
  for (const az of [-8.0, 0, 8.0]) {
    parts.push(box([28.6, 0.45, 0.55], 'darkMetal', { pos: [0, 122.0, az] }));
  }
  parts.push(
    plane(
      7.4,
      1.1,
      {
        sign: {
          label: '290 BROADWAY',
          subtitle: 'TED WEISS FEDERAL BLDG',
          bg: '#1c2633',
          fg: '#f2ead9',
        },
      },
      { pos: [-21.1, 9.8, 0], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );

  return {
    name: 'Ted_Weiss_Federal_Building_290_Broadway',
    parts,
    halos: [halo([0, 124.8, 0], [4.5, 4.5], 0xffd28c, 0.4)],
  };
}

/**
 * 26 Federal Plaza — Jacob K. Javits Federal Building (1969, spanning Duane -277 to Worth -352)
 * plus the linked James L. Watson U.S. Court of International Trade wing.
 */
function createJavitsFederalBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([66.0, 12.0, 56.0], 'javitsDarkGranite', {
      pos: [0, 6.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([54.0, 6.8, 0.3], 'fourSeasonsLobbyGlow', { pos: [0, 4.2, 28.02] }),
    box([0.3, 6.8, 42.0], 'fourSeasonsLobbyGlow', { pos: [-33.02, 4.2, 0] }),
    box([42.0, 146.0, 38.0], 'javitsFederalFacade', {
      pos: [10.0, 85.0, -4.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([24.0, 138.0, 32.0], 'javitsFederalFacade', {
      pos: [-22.0, 81.0, -4.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([42.8, 4.2, 38.6], 'javitsDarkGranite', { pos: [10.0, 76.0, -4.0] }),
    box([24.6, 4.2, 32.6], 'javitsDarkGranite', { pos: [-22.0, 76.0, -4.0] }),
    box([42.8, 5.4, 38.6], 'javitsDarkGranite', { pos: [10.0, 155.3, -4.0], castShadow: true }),
    box([24.6, 4.6, 32.6], 'javitsDarkGranite', { pos: [-22.0, 147.8, -4.0] }),
    box([26.0, 4.8, 22.0], 'javitsDarkGranite', { pos: [10.0, 160.4, -4.0] }),
    octahedron(0.75, 'brooklynBridgeBeacon', { pos: [-4.0, 162.8, 8.0] }),
    octahedron(0.75, 'brooklynBridgeBeacon', { pos: [24.0, 162.8, -14.0] }),
    box([26.0, 34.0, 38.0], 'javitsDarkGranite', {
      pos: [48.0, 17.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([23.6, 22.0, 35.0], 'broadway250Glass', { pos: [48.0, 18.0, 0] }),
    box([10.0, 9.0, 10.0], 'javitsDarkGranite', { pos: [33.0, 17.5, 0] }),
    plane(
      9.6,
      1.5,
      {
        sign: {
          label: '26 FEDERAL PLAZA',
          subtitle: 'JACOB K. JAVITS FEDERAL BLDG',
          bg: '#1c2430',
          fg: '#f2ead9',
        },
      },
      { pos: [6.0, 10.2, 28.12] },
    ),
  ];

  return {
    name: 'Javits_Federal_Building_26_Federal_Plaza',
    parts,
    halos: [
      halo([-4.0, 162.8, 8.0], [3.6, 3.6], 0xff5533, 0.5),
      halo([24.0, 162.8, -14.0], [3.6, 3.6], 0xff5533, 0.5),
    ],
  };
}

/**
 * Civic Center North architectural backdrop at uniform 0.70x real map scale:
 * - Tweed Courthouse (134, -158), 280 Bway DOB (91, -203.7), 51 Chambers Emigrant (129, -203.7),
 *   31 Chambers Surrogate's Court (186, -203.7), Municipal Building 1 Centre St (246, -181.1, rotY=-0.183),
 *   290 Bway Ted Weiss (95, -247.9) + African Burial Ground plaza, 26 Federal Plaza (126, -314).
 * - Chambers St (-181.1, 15m), Reade St (-224.3, 11m), Duane St (-271.5, 11m), Elk St (153.5, 11m),
 *   and rotated Centre St ([206, 0, -104], rotY=-0.183, 18m ROW) meeting Park Row at [206, -104]!
 */
export function createCivicCenterBackdropBlueprint(): Blueprint {
  const halos: HaloSpec[] = [];
  const lights: PointLightSpec[] = [];
  const parkBench = createClassicParkBenchBlueprint();
  const parkLamp = createHistoricParkLampBlueprint();
  const cityHallSubway = createSubwayEntranceBlueprint('CITY HALL', 'R · W  SUBWAY');
  const brooklynBridgeSubway = createSubwayEntranceBlueprint(
    'BROOKLYN BRIDGE',
    '4 · 5 · 6 · J · Z',
  );
  const centreStSubway = createSubwayEntranceBlueprint('CITY HALL · CTR ST', '4 · 5 · 6 · J · Z');

  const parts: MeshPartSpec[] = [
    // African Burial Ground green lawn plaza immediately east of 290 Broadway
    box([26.0, 0.08, 32.0], 'cityHallLawn', { pos: [133.0, 0.04, -248.0], receiveShadow: true }),
    box([26.4, 0.25, 0.45], 'stPetersSmoothGranite', { pos: [133.0, 0.16, -264.0] }),
    box([26.4, 0.25, 0.45], 'stPetersSmoothGranite', { pos: [133.0, 0.16, -232.0] }),

    // Broadway East sidewalks & granite curbs (flush with BarclayRoadway curb x = 68.0)
    box([4.0, 0.15, 117.6], 'sidewalkConcrete', {
      pos: [70.0, 0.075, -114.8],
      receiveShadow: true,
    }),
    box([0.22, 0.16, 117.6], 'graniteCurb', { pos: [68.0, 0.08, -114.8] }),
    box([4.0, 0.15, 30.2], 'sidewalkConcrete', { pos: [70.0, 0.075, -203.7], receiveShadow: true }),
    box([0.22, 0.16, 30.2], 'graniteCurb', { pos: [68.0, 0.08, -203.7] }),
    box([4.0, 0.15, 36.2], 'sidewalkConcrete', { pos: [70.0, 0.075, -247.9], receiveShadow: true }),
    box([0.22, 0.16, 36.2], 'graniteCurb', { pos: [68.0, 0.08, -247.9] }),
    box([4.0, 0.15, 31.6], 'sidewalkConcrete', { pos: [70.0, 0.075, -292.8], receiveShadow: true }),
    box([0.22, 0.16, 31.6], 'graniteCurb', { pos: [68.0, 0.08, -292.8] }),
    box([4.0, 0.15, 32.4], 'sidewalkConcrete', { pos: [70.0, 0.075, -335.8], receiveShadow: true }),
    box([0.22, 0.16, 32.4], 'graniteCurb', { pos: [68.0, 0.08, -335.8] }),

    // Chambers St East (z = -181.1, 15m ROW: -188.6..-173.6, straight through Municipal Bldg arch)
    box([138.0, 0.15, 1.8], 'sidewalkConcrete', {
      pos: [141.0, 0.075, -172.7],
      receiveShadow: true,
    }),
    box([138.0, 0.15, 2.0], 'sidewalkConcrete', {
      pos: [141.0, 0.075, -189.6],
      receiveShadow: true,
    }),
    box([138.0, 0.16, 0.22], 'graniteCurb', { pos: [141.0, 0.08, -173.6] }),
    box([138.0, 0.16, 0.22], 'graniteCurb', { pos: [141.0, 0.08, -188.6] }),
    box([165.0, 0.014, 0.16], 'roadPaintYellow', { pos: [154.0, 0.008, -180.92] }),
    box([165.0, 0.014, 0.16], 'roadPaintYellow', { pos: [154.0, 0.008, -181.28] }),

    // Reade St East (z = -224.3, 11m ROW: -229.8..-218.8) & Duane St East (z = -271.5, 11m)
    box([152.0, 0.15, 1.5], 'sidewalkConcrete', { pos: [148.0, 0.075, -218.8] }),
    box([152.0, 0.15, 1.5], 'sidewalkConcrete', { pos: [148.0, 0.075, -229.8] }),
    box([152.0, 0.16, 0.22], 'graniteCurb', { pos: [148.0, 0.08, -219.5] }),
    box([152.0, 0.16, 0.22], 'graniteCurb', { pos: [148.0, 0.08, -229.1] }),
    box([160.0, 0.15, 1.5], 'sidewalkConcrete', { pos: [152.0, 0.075, -266.0] }),
    box([160.0, 0.15, 1.5], 'sidewalkConcrete', { pos: [152.0, 0.075, -277.0] }),
    box([160.0, 0.16, 0.22], 'graniteCurb', { pos: [152.0, 0.08, -266.7] }),
    box([160.0, 0.16, 0.22], 'graniteCurb', { pos: [152.0, 0.08, -276.3] }),

    // Elk St (x = 153.5, 11m ROW: 148.0..159.0, running Chambers -> Duane)
    box([1.6, 0.15, 88.4], 'sidewalkConcrete', { pos: [148.0, 0.075, -232.8] }),
    box([1.6, 0.15, 88.4], 'sidewalkConcrete', { pos: [159.0, 0.075, -232.8] }),
    box([0.22, 0.16, 88.4], 'graniteCurb', { pos: [148.8, 0.08, -232.8] }),
    box([0.22, 0.16, 88.4], 'graniteCurb', { pos: [158.2, 0.08, -232.8] }),
  ];

  const colliders: ColliderSpec[] = [
    collider([70.0, 0.075, -114.8], [2.0, 0.075, 58.8]),
    collider([70.0, 0.075, -203.7], [2.0, 0.075, 15.1]),
    collider([141.0, 0.075, -172.7], [69.0, 0.075, 0.9]),
    collider([141.0, 0.075, -189.6], [69.0, 0.075, 1.0]),
    // Seal narrow alley between 280 Broadway (x = 109) and 51 Chambers (x = 112)
    collider([110.5, 6.0, -190.2], [2.0, 6.0, 0.5]),
  ];

  // =========================================================================
  // NORTH CITY HALL PARK LAWNS, GREENWAY, TWEED LAWNS & EAST TRANSIT PLAZA
  // =========================================================================
  addSlicedParkLawns(-114.0, -171.6, 2.0, parts, colliders);

  // Sweeping curved City Hall Park Greenway connecting Broadway/Warren -> East Transit Plaza
  parts.push(
    box([6.0, 0.03, 5.4], 'cityHallHexPaver', {
      pos: [75.15, 0.172, -133.9],
      receiveShadow: true,
    }),
  );
  addCurvedWalkway(
    [
      [77.0, -133.3],
      [92.0, -131.5],
      [114.0, -129.0],
      [134.0, -128.5],
      [156.0, -129.5],
      [175.0, -126.0],
    ],
    5.4,
    0.172,
    'cityHallHexPaver',
    parts,
  );

  // Border hex walks inside Broadway north (z = -119..-171) & Chambers St south (z = -169.8)
  parts.push(
    box([3.8, 0.03, 52.0], 'cityHallHexPaver', { pos: [74.2, 0.172, -145.0], receiveShadow: true }),
    box([134.0, 0.03, 3.4], 'cityHallHexPaver', {
      pos: [140.0, 0.172, -169.8],
      receiveShadow: true,
    }),
    // Tweed Courthouse south & north pale-granite forecourt plazas
    box([24.0, 0.03, 16.0], 'cityHallForecourtStone', {
      pos: [134.0, 0.174, -138.0],
      receiveShadow: true,
    }),
    box([24.0, 0.03, 5.0], 'cityHallForecourtStone', {
      pos: [134.0, 0.174, -169.5],
      receiveShadow: true,
    }),
  );

  // Secondary curved walks framing West & East Tweed Lawns
  addCurvedWalkway(
    [
      [80.0, -133.0],
      [82.0, -148.0],
      [92.0, -162.0],
      [116.0, -168.5],
      [126.0, -169.5],
    ],
    3.2,
    0.172,
    'cityHallHexPaver',
    parts,
  );
  addCurvedWalkway(
    [
      [156.0, -129.5],
      [164.0, -146.0],
      [168.0, -160.0],
      [178.0, -168.5],
      [197.0, -169.5],
    ],
    3.2,
    0.172,
    'cityHallHexPaver',
    parts,
  );

  // Low wrought-iron lawn hoop borders framing West & East Tweed Lawns
  addLawnHoopBorder(
    [
      [78.0, -137.0],
      [112.0, -134.0],
      [112.0, -165.0],
      [94.0, -160.5],
      [84.0, -147.0],
    ],
    parts,
    true,
  );
  addLawnHoopBorder(
    [
      [158.0, -134.0],
      [172.0, -146.5],
      [196.0, -148.5],
      [201.0, -166.0],
      [179.0, -166.0],
      [170.0, -158.5],
      [166.0, -146.0],
    ],
    parts,
    true,
  );

  // Eastern Brooklyn Bridge–City Hall Civic Transit Plaza (clamped strictly west of Centre St fence)
  for (const [zs, zn] of [
    [-108.0, -118.0],
    [-118.0, -128.0],
    [-128.0, -138.0],
    [-138.0, -145.0],
  ] as const) {
    const xMin = 172.0;
    const xMax = Math.min(202.0, eastFenceX(zs) - 0.5);
    parts.push(
      box([xMax - xMin, 0.03, zs - zn + 0.05], 'cityHallForecourtStone', {
        pos: [(xMin + xMax) * 0.5, 0.175, (zs + zn) * 0.5],
        receiveShadow: true,
      }),
    );
  }
  // Subtle dark-bluestone paving bands accentuating East Transit Plaza cross-axis
  parts.push(
    box([24.0, 0.03, 2.2], 'cityHallBluestone', { pos: [184.5, 0.178, -126.0] }),
    box([2.2, 0.03, 30.0], 'cityHallBluestone', { pos: [180.5, 0.178, -126.0] }),
  );

  // ADA Subway Elevator Headhouse ([186.0, 0.19, -126.0])
  parts.push(
    box([4.2, 0.24, 4.2], 'stPetersSmoothGranite', { pos: [186.0, 0.3, -126.0] }),
    // Dark-steel frame corners, base sill & mid-height horizontal transom band
    box([3.92, 0.28, 3.92], 'darkMetal', { pos: [186.0, 0.56, -126.0] }),
    box([3.92, 0.14, 3.92], 'darkMetal', { pos: [186.0, 2.08, -126.0] }),
    box([3.92, 0.28, 3.92], 'darkMetal', { pos: [186.0, 3.58, -126.0] }),
    // Sleek dark-blue glazed enclosure surrounding a warm glowing interior elevator cab core
    box([3.55, 2.95, 3.55], 'broadway250Glass', {
      pos: [186.0, 2.08, -126.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([2.2, 2.5, 2.2], 'fourSeasonsLobbyGlow', { pos: [186.0, 1.98, -126.0] }),
    // Overhanging dark-metal roof canopy with outer MTA Hunter Green fascia band
    box([4.72, 0.42, 4.72], 'darkMetal', { pos: [186.0, 4.02, -126.0], castShadow: true }),
    box([4.76, 0.1, 4.76], 'nycSubwayGreen', { pos: [186.0, 4.24, -126.0] }),
    plane(
      3.8,
      0.38,
      {
        sign: {
          label: 'SUBWAY ELEVATOR',
          subtitle: '4 · 5 · 6 · J · Z',
          bg: '#1c4b36',
          fg: '#ffffff',
        },
      },
      { pos: [183.62, 4.02, -126.0], rot: [0, -Math.PI * 0.5, 0] },
    ),
    plane(
      3.8,
      0.38,
      {
        sign: {
          label: 'SUBWAY ELEVATOR',
          subtitle: '4 · 5 · 6 · J · Z',
          bg: '#1c4b36',
          fg: '#ffffff',
        },
      },
      { pos: [188.38, 4.02, -126.0], rot: [0, Math.PI * 0.5, 0] },
    ),
    plane(
      3.8,
      0.38,
      {
        sign: {
          label: 'SUBWAY ELEVATOR',
          subtitle: '4 · 5 · 6 · J · Z',
          bg: '#1c4b36',
          fg: '#ffffff',
        },
      },
      { pos: [186.0, 4.02, -123.62] },
    ),
  );
  // Vertical dark-metal structural mullions at 3 divisions along all 4 glass faces
  for (const offset of [-1.84, -0.62, 0.62, 1.84]) {
    for (const edge of [-1.84, 1.84]) {
      parts.push(
        box([0.14, 3.4, 0.14], 'darkMetal', { pos: [186.0 + offset, 2.1, -126.0 + edge] }),
        box([0.14, 3.4, 0.14], 'darkMetal', { pos: [186.0 + edge, 2.1, -126.0 + offset] }),
      );
    }
  }
  colliders.push(propCollider([186.0, 2.0, -126.0], [2.15, 2.0, 2.15]));
  halos.push(halo([186.0, 2.4, -126.0], [3.2, 3.2], 0xc9f2d8, 0.44));
  lights.push(pointLight([184.0, 4.2, -126.0], 0xffd28c, 3.0, 24, 1.4));

  // Horace Greeley Seated Bronze Statue ([180.5, 0.19, -115.0]) in circular curbed mulch planter
  parts.push(
    cylinder(2.4, 2.52, 0.16, 16, 'stPetersSmoothGranite', { pos: [180.5, 0.25, -115.0] }),
    cylinder(2.2, 2.2, 0.06, 16, 'cityHallMulchBed', { pos: [180.5, 0.31, -115.0] }),
    box([1.75, 0.32, 1.75], 'stPetersSmoothGranite', { pos: [180.5, 0.45, -115.0] }),
    box([1.22, 1.65, 1.22], 'stPetersSmoothGranite', { pos: [180.5, 1.42, -115.0] }),
    box([1.42, 0.22, 1.42], 'cityHallMarble', { pos: [180.5, 2.34, -115.0] }),
    // Seated bronze chair, torso & head
    box([0.78, 0.85, 0.72], 'cityHallBronze', { pos: [180.5, 2.86, -115.1] }),
    box([0.62, 0.78, 0.5], 'cityHallBronze', { pos: [180.5, 3.45, -115.0] }),
    cylinder(0.18, 0.2, 0.34, 8, 'cityHallBronze', { pos: [180.5, 4.02, -114.95] }),
  );
  colliders.push(propCollider([180.5, 1.8, -115.0], [1.1, 1.8, 1.1]));

  // Raised granite planters along East Transit Plaza edge
  for (const [px, pz] of [
    [176.5, -138.0],
    [186.5, -139.0],
  ] as const) {
    parts.push(
      box([4.2, 0.58, 1.8], 'stPetersSmoothGranite', { pos: [px, 0.46, pz], castShadow: true }),
      box([3.8, 0.14, 1.4], 'cityHallMulchBed', { pos: [px, 0.72, pz] }),
    );
    colliders.push(propCollider([px, 0.45, pz], [2.1, 0.45, 0.9]));
  }

  // Broadway north fence (owns z = -119.5..-171.8; leaves Warren St Greenway gate -128.5..-139.5 open)
  buildFenceSpan(72.0, -128.5, 72.0, -119.5, parts, colliders, { fullHeightCollider: true });
  buildFenceSpan(72.0, -171.8, 72.0, -139.5, parts, colliders, { fullHeightCollider: true });
  addGatePiers(
    [
      [72.0, -128.3],
      [72.0, -139.7],
    ],
    parts,
    colliders,
    halos,
  );

  // Chambers St south park fence (z = -171.8) with open gateways at Tweed & NE Transit Plaza
  buildFenceSpan(72.0, -171.8, 127.0, -171.8, parts, colliders, { fullHeightCollider: true });
  buildFenceSpan(141.0, -171.8, 191.0, -171.8, parts, colliders, { fullHeightCollider: true });
  buildFenceSpan(203.0, -171.8, 209.0, -171.8, parts, colliders, { fullHeightCollider: true });
  addGatePiers(
    [
      [126.8, -171.8],
      [141.2, -171.8],
      [190.8, -171.8],
      [203.2, -171.8],
    ],
    parts,
    colliders,
    halos,
  );

  // Reade, Duane & Elk lane dashes + Chambers St crosswalks
  for (let x = 76.0; x <= 216.0; x += 6.5) {
    parts.push(
      box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, -224.3] }),
      box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, -271.5] }),
    );
  }
  for (let z = -194.0; z >= -264.0; z -= 6.5) {
    parts.push(box([0.16, 0.014, 2.6], 'roadPaintWhite', { pos: [153.5, 0.007, z] }));
  }
  for (const cx of [70.0, 153.5, 208.0]) {
    for (let z = -187.2; z <= -175.0; z += 1.3) {
      parts.push(box([2.6, 0.015, 0.55], 'roadPaintWhite', { pos: [cx, 0.008, z] }));
    }
  }

  // Rotated Centre Street (18m ROW, origin [206.0, 0, -104.0], rotY = -0.183, north len 195m to Foley Sq)
  // West park fence splits open along zL = -10..-34 into Brooklyn Bridge–City Hall Transit Plaza
  const centreParts: MeshPartSpec[] = [
    box([0.16, 0.014, 195.0], 'roadPaintYellow', { pos: [-0.18, 0.008, -97.5] }),
    box([0.16, 0.014, 195.0], 'roadPaintYellow', { pos: [0.18, 0.008, -97.5] }),
    box([0.22, 0.16, 195.0], 'graniteCurb', { pos: [-6.8, 0.08, -97.5] }),
    box([0.22, 0.16, 195.0], 'graniteCurb', { pos: [6.8, 0.08, -97.5] }),
    box([2.4, 0.15, 195.0], 'sidewalkConcrete', { pos: [-8.0, 0.075, -97.5], receiveShadow: true }),
    box([4.2, 0.15, 100.0], 'sidewalkConcrete', { pos: [9.0, 0.075, -80.0], receiveShadow: true }),
  ];
  const centreColliders: ColliderSpec[] = [
    collider([-8.0, 0.075, -45.0], [1.2, 0.075, 48.0]),
    collider([9.0, 0.075, -50.0], [2.1, 0.075, 50.0]),
  ];
  const centreHalos: HaloSpec[] = [];
  buildFenceSpan(-9.2, -10.0, -9.2, 0.0, centreParts, centreColliders, {
    fullHeightCollider: true,
  });
  buildFenceSpan(-9.2, -68.8, -9.2, -34.0, centreParts, centreColliders, {
    fullHeightCollider: true,
  });
  addGatePiers(
    [
      [-9.2, -9.8],
      [-9.2, -34.2],
    ],
    centreParts,
    centreColliders,
    centreHalos,
  );
  for (const cz of [-71.0, -86.0, -122.4]) {
    for (let x = -5.8; x <= 5.8; x += 1.3) {
      centreParts.push(box([0.6, 0.015, 2.6], 'roadPaintWhite', { pos: [x, 0.008, cz] }));
    }
  }

  const children: BlueprintChild[] = [
    child(createTweedCourthouseBlueprint(), [134.0, 0, -158.0]),
    child(createDobSunBuildingBlueprint(), [91.0, 0, -203.7]),
    child(createEmigrantBankBlueprint(), [129.0, 0, -203.7]),
    child(createSurrogatesCourthouseBlueprint(), [186.0, 0, -203.7]),
    child(createMunicipalBuildingBlueprint(), [246.0, 0, -181.1], [0, -0.183, 0]),
    child(createTedWeissFederalBlueprint(), [95.0, 0, -247.9]),
    child(createJavitsFederalBlueprint(), [126.0, 0, -314.0]),
    child(
      {
        name: 'Centre_Street_Corridor',
        parts: centreParts,
        colliders: centreColliders,
        halos: centreHalos,
      },
      [206.0, 0, -104.0],
      [0, -0.183, 0],
    ),
    child(createCornerStreetSignBlueprint('CHAMBERS ST', 'BROADWAY'), [71.2, 0, -188.0]),
    child(createCornerStreetSignBlueprint('CHAMBERS ST', 'CENTRE ST'), [211.0, 0, -188.0]),
    // Broadway east sidewalk City Hall (R/W) green subway entrances
    child(cityHallSubway, [70.65, 0.15, -74.0], [0, 0, 0]),
    child(cityHallSubway, [70.65, 0.15, -123.5], [0, Math.PI, 0]),
    // Brooklyn Bridge–City Hall (4/5/6/J/Z) East Transit Plaza green subway entrances
    child(brooklynBridgeSubway, [191.5, 0.19, -118.0], [0, Math.PI * 0.5, 0]),
    child(centreStSubway, [195.0, 0.19, -138.0], [0, -0.183, 0]),
  ];

  // Classic NYC Parks benches & pedestrian post lamps along Greenway & East Transit Plaza
  const northBenchPlacements: readonly [number, number, number][] = [
    [95.0, -128.0, 0.1],
    [116.0, -125.6, 0.05],
    [152.0, -126.0, -0.05],
    [176.5, -120.5, Math.PI * 0.5],
    [175.0, -131.5, Math.PI * 0.5],
    [183.5, -134.5, 0],
    [126.0, -135.5, 0.5],
    [142.0, -135.5, -0.5],
  ];
  for (const [bx, bz, rotY] of northBenchPlacements) {
    children.push(child(parkBench, [bx, 0.185, bz], [0, rotY, 0]));
  }

  const northLampCoords: readonly [number, number][] = [
    [82.0, -130.0],
    [102.0, -127.0],
    [122.0, -126.0],
    [146.0, -126.5],
    [168.0, -126.0],
    [175.5, -112.5],
    [188.0, -112.5],
    [175.0, -135.0],
    [191.0, -132.0],
    [96.0, -167.5],
    [172.0, -167.5],
  ];
  for (const [lx, lz] of northLampCoords) {
    children.push(child(parkLamp, [lx, 0.185, lz]));
  }

  // Vintage globe streetlamps along Chambers Street south park walk
  for (const lx of [78.0, 104.0, 134.0, 164.0, 194.0]) {
    parts.push(
      box([0.32, 0.55, 0.32], 'cityHallBronze', { pos: [lx, 0.32, -172.6] }),
      cylinder(0.08, 0.12, 3.4, 6, 'cityHallBronze', { pos: [lx, 2.2, -172.6] }),
      cylinder(0.24, 0.24, 0.45, 6, 'lampBulb', { pos: [lx, 4.15, -172.6] }),
    );
    colliders.push(propCollider([lx, 2.2, -172.6], [0.22, 2.2, 0.22]));
    halos.push(halo([lx, 4.2, -172.6], [1.4, 1.4], 0xffe099, 0.42));
  }

  // Dense mature deciduous canopy (~40 trees, ~80% olive / ~20% autumn) flanking Tweed Courthouse & Greenway
  // Keeps x in [126, 142], z in [-124, -148] and East Transit Plaza wide open
  const oliveTree = createRetroTreeBlueprint('olive');
  const autumnTree = createRetroTreeBlueprint('autumn');
  const northParkTrees: readonly [number, number, number, number][] = [
    // NW City Hall buffer lawn (south of Warren St Greenway)
    [80.0, -123.5, 1.62, 0.4],
    [91.0, -124.2, 1.72, 1.5],
    [102.5, -123.8, 1.64, 2.6],
    [114.5, -123.0, 1.58, 0.9],
    [85.5, -122.8, 1.68, 2.2],
    [108.5, -122.6, 1.62, 1.3],
    [159.5, -123.5, 1.68, 2.1],
    [167.0, -122.8, 1.56, 1.1],
    // West Tweed Lawn (x = 76..111, z = -136..-167)
    [84.5, -138.0, 1.72, 0.6],
    [94.0, -138.5, 1.88, 1.9],
    [104.0, -137.5, 1.82, 2.8],
    [89.0, -145.5, 1.86, 0.3],
    [99.5, -145.0, 1.94, 1.4],
    [108.5, -145.5, 1.78, 2.5],
    [94.5, -141.5, 1.84, 1.1],
    [104.5, -149.5, 1.9, 2.4],
    [91.0, -153.5, 1.82, 1.0],
    [101.0, -153.0, 1.92, 2.2],
    [109.0, -154.0, 1.72, 0.7],
    [86.0, -150.5, 1.74, 2.7],
    [96.5, -160.5, 1.78, 1.7],
    [106.5, -161.5, 1.88, 2.9],
    [101.5, -163.0, 1.76, 0.4],
    [79.0, -155.0, 1.58, 0.5],
    [79.5, -163.5, 1.62, 1.8],
    // East Tweed Lawn (x = 158..199, z = -148..-167)
    [160.5, -138.0, 1.68, 1.2],
    [168.5, -142.0, 1.82, 2.4],
    [161.5, -148.5, 1.78, 0.8],
    [172.0, -151.0, 1.94, 1.9],
    [181.5, -151.5, 1.88, 2.7],
    [192.0, -152.5, 1.76, 0.4],
    [176.5, -154.5, 1.84, 1.6],
    [187.5, -154.5, 1.86, 2.9],
    [174.5, -159.5, 1.82, 1.5],
    [184.5, -159.0, 1.92, 2.6],
    [195.5, -159.5, 1.78, 1.0],
    [168.0, -155.0, 1.8, 0.3],
    [179.5, -163.5, 1.74, 1.9],
    [171.5, -164.5, 1.62, 2.3],
    [186.5, -165.0, 1.68, 0.2],
  ];
  northParkTrees.forEach(([tx, tz, sc, rotY], idx) => {
    children.push(child(idx % 5 === 0 ? autumnTree : oliveTree, [tx, 0.16, tz], [0, rotY, 0], sc));
  });

  return {
    name: 'Civic_Center_Backdrop',
    parts,
    colliders,
    lights,
    halos,
    children,
  };
}
