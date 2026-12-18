import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  cone,
  cylinder,
  halo,
  type HaloSpec,
  type MeshPartSpec,
  octahedron,
  plane,
  pointedArch,
  trianglePrism,
} from '@/world/core/Blueprint';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * Tweed Courthouse (52 Chambers Street, c. 1881).
 * Tuckahoe-marble Italianate courthouse immediately north of City Hall
 * with Corinthian south & north porticoes, projecting side pavilions,
 * and an illuminated octagonal rotunda cupola.
 */
function createTweedCourthouseBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([34.4, 1.8, 18.4], 'cityHallMarble', {
      pos: [0, 0.9, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([32.6, 15.6, 16.4], 'tweedMarbleFacade', {
      pos: [0, 9.6, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([8.8, 16.2, 18.8], 'tweedMarbleFacade', {
      pos: [-11.6, 9.9, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([8.8, 16.2, 18.8], 'tweedMarbleFacade', {
      pos: [11.6, 9.9, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([35.0, 0.5, 19.2], 'cityHallMarble', { pos: [0, 7.2, 0] }),
    box([35.0, 0.5, 19.2], 'cityHallMarble', { pos: [0, 12.6, 0] }),
    box([35.6, 1.0, 19.8], 'cityHallMarble', { pos: [0, 17.9, 0], castShadow: true }),
    trianglePrism(8.8, 2.1, 1.4, 'cityHallMarble', { pos: [-11.6, 18.3, 8.2] }),
    trianglePrism(8.8, 2.1, 1.4, 'cityHallMarble', { pos: [11.6, 18.3, 8.2] }),
    trianglePrism(8.8, 2.1, 1.4, 'cityHallMarble', { pos: [-11.6, 18.3, -9.6] }),
    trianglePrism(8.8, 2.1, 1.4, 'cityHallMarble', { pos: [11.6, 18.3, -9.6] }),
  ];

  const columnXs = [-4.6, -2.76, -0.92, 0.92, 2.76, 4.6];
  for (const zSign of [1, -1] as const) {
    for (let step = 0; step < 4; step += 1) {
      parts.push(
        box([11.6, 0.42, 0.72], 'stPetersSmoothGranite', {
          pos: [0, 0.21 + step * 0.42, zSign * (11.7 - step * 0.65)],
          receiveShadow: true,
        }),
      );
    }
    parts.push(
      box([11.6, 1.7, 2.8], 'cityHallMarble', {
        pos: [0, 0.85, zSign * 9.8],
        receiveShadow: true,
      }),
      box([7.8, 5.4, 0.3], 'fourSeasonsLobbyGlow', {
        pos: [0, 4.8, zSign * 8.26],
      }),
    );

    const colZ = zSign * 10.6;
    for (const cx of columnXs) {
      parts.push(
        box([0.92, 0.4, 0.92], 'cityHallMarble', { pos: [cx, 1.9, colZ] }),
        cylinder(0.34, 0.4, 10.6, 8, 'cityHallMarble', {
          pos: [cx, 7.4, colZ],
          castShadow: true,
        }),
        box([0.96, 0.55, 0.96], 'cityHallMarble', { pos: [cx, 12.9, colZ] }),
      );
    }

    parts.push(
      box([11.8, 1.35, 3.0], 'cityHallMarble', {
        pos: [0, 13.5, zSign * 9.8],
        castShadow: true,
      }),
      trianglePrism(12.2, 2.8, 3.0, 'cityHallMarble', {
        pos: [0, 14.15, zSign > 0 ? 8.3 : -11.3],
      }),
    );
  }

  parts.push(
    plane(
      5.8,
      1.0,
      {
        sign: {
          label: 'TWEED COURTHOUSE',
          subtitle: '52 CHAMBERS ST · c. 1881',
          bg: '#2c2721',
          fg: '#f2ead9',
        },
      },
      { pos: [0, 13.5, 11.36] },
    ),
  );

  parts.push(
    box([26.0, 1.6, 13.0], 'darkMetal', { pos: [0, 19.2, 0], castShadow: true }),
    cylinder(5.0, 5.4, 2.2, 8, 'cityHallMarble', { pos: [0, 21.1, 0], castShadow: true }),
    cylinder(4.2, 4.2, 2.0, 8, 'fourSeasonsLobbyGlow', { pos: [0, 23.2, 0] }),
    cylinder(4.8, 4.8, 0.6, 8, 'cityHallMarble', { pos: [0, 24.5, 0] }),
    cylinder(1.8, 4.5, 2.8, 8, 'darkMetal', { pos: [0, 26.2, 0], castShadow: true }),
    cylinder(0.85, 1.0, 1.6, 8, 'cityHallMarble', { pos: [0, 28.4, 0] }),
    cone(0.9, 1.8, 8, 'goldAccent', { pos: [0, 30.1, 0] }),
  );

  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    parts.push(
      box([0.45, 2.1, 0.45], 'cityHallMarble', {
        pos: [Math.cos(angle) * 4.5, 23.2, Math.sin(angle) * 4.5],
        rot: [0, -angle, 0],
      }),
    );
  }

  return {
    name: 'Tweed_Courthouse',
    parts,
    halos: [halo([0, 23.4, 0], [3.2, 3.2], 0xffe099, 0.45)],
  };
}

/**
 * 280 Broadway — NYC Department of Buildings ("The Sun Building", 1846).
 * Italianate Tuckahoe marble corner commercial palace occupying NE corner of Broadway & Chambers
 * with the iconic bronze "The Sun" street clock facing Broadway & Chambers St.
 */
function createDobSunBuildingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([27.4, 7.2, 22.8], 'cityHallMarble', {
      pos: [0, 3.6, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([27.6, 24.8, 23.2], 'dobSunFacade', {
      pos: [0, 19.6, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([28.2, 0.55, 23.8], 'cityHallMarble', { pos: [0, 7.3, 0] }),
    box([28.2, 0.55, 23.8], 'cityHallMarble', { pos: [0, 15.6, 0] }),
    box([28.2, 0.55, 23.8], 'cityHallMarble', { pos: [0, 23.9, 0] }),
    box([29.4, 1.8, 25.0], 'cityHallMarble', { pos: [0, 32.9, 0], castShadow: true }),
    box([27.6, 1.1, 23.2], 'cityHallMarble', { pos: [0, 34.35, 0] }),
  ];

  for (const bx of [-9.6, -4.8, 0, 4.8, 9.6]) {
    parts.push(
      box([3.4, 4.6, 0.28], 'fourSeasonsLobbyGlow', { pos: [bx, 2.7, 11.42] }),
      box([3.8, 0.45, 0.42], 'cityHallMarble', { pos: [bx, 5.2, 11.5] }),
    );
  }
  for (const bz of [-7.5, -2.5, 2.5, 7.5]) {
    parts.push(
      box([0.28, 4.6, 3.4], 'fourSeasonsLobbyGlow', { pos: [-13.72, 2.7, bz] }),
      box([0.42, 0.45, 3.8], 'cityHallMarble', { pos: [-13.8, 5.2, bz] }),
    );
  }

  for (const px of [-13.7, -6.8, 0, 6.8, 13.7]) {
    parts.push(box([0.8, 25.0, 0.45], 'cityHallMarble', { pos: [px, 19.7, 11.65] }));
  }
  for (const pz of [-11.5, -4.0, 4.0, 11.5]) {
    parts.push(box([0.45, 25.0, 0.8], 'cityHallMarble', { pos: [-13.85, 19.7, pz] }));
  }

  parts.push(
    plane(
      6.4,
      1.0,
      {
        sign: {
          label: '280 BROADWAY',
          subtitle: 'NYC DEPT. OF BUILDINGS',
          bg: '#1c2b3a',
          fg: '#f2ead9',
        },
      },
      { pos: [0, 6.2, 11.55] },
    ),
    plane(
      5.6,
      1.0,
      {
        sign: {
          label: 'THE SUN BUILDING',
          subtitle: '280 BROADWAY · DOB',
          bg: '#1c2b3a',
          fg: '#f2ead9',
        },
      },
      { pos: [-13.85, 6.2, 0], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );

  // Iconic SW corner bronze "The Sun" bracket street clock overlooking Broadway & Chambers St
  parts.push(
    box([0.36, 0.36, 2.2], 'woolworthDarkBronze', {
      pos: [-14.2, 10.6, 11.9],
      rot: [0, -0.42, 0],
    }),
    box([0.28, 1.3, 0.28], 'woolworthDarkBronze', {
      pos: [-14.2, 9.6, 11.9],
      rot: [0.65, -0.42, 0],
    }),
    box([1.2, 2.1, 1.2], 'woolworthDarkBronze', { pos: [-14.6, 10.6, 12.6] }),
    cylinder(0.45, 0.45, 1.34, 8, 'lampBulb', {
      pos: [-14.6, 10.6, 12.6],
      rot: [Math.PI * 0.5, 0, 0],
    }),
    cylinder(0.45, 0.45, 1.34, 8, 'lampBulb', {
      pos: [-14.6, 10.6, 12.6],
      rot: [0, 0, Math.PI * 0.5],
    }),
    cone(0.66, 1.1, 4, 'goldAccent', {
      pos: [-14.6, 12.2, 12.6],
      rot: [0, Math.PI * 0.25, 0],
    }),
  );

  return {
    name: 'DOB_Sun_Building_280_Broadway',
    parts,
    halos: [halo([-14.6, 10.6, 12.6], [2.4, 2.4], 0xffe099, 0.55)],
  };
}

/**
 * 51 / 49 Chambers Street — Former Emigrant Industrial Savings Bank (1912).
 * Beaux-Arts skyscraper immediately east of 280 Broadway featuring a
 * triple-arched monumental banking hall base, a distinct H-shaped twin-wing
 * limestone upper shaft framing a recessed central light court, and steep mansard roofs.
 */
function createEmigrantBankBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([23.8, 14.5, 23.0], 'parkRowLimestone', {
      pos: [0, 7.25, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([24.4, 1.1, 23.6], 'parkRowLimestone', { pos: [0, 14.5, 0] }),
    // Distinct H-shaped upper twin wings (xL = ±8.5) & recessed central bridge (zL = 0)
    box([6.8, 54.0, 22.0], 'emigrantBankFacade', {
      pos: [-8.5, 41.5, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([6.8, 54.0, 22.0], 'emigrantBankFacade', {
      pos: [8.5, 41.5, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([10.2, 54.0, 8.6], 'emigrantBankFacade', {
      pos: [0, 41.5, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([7.4, 1.1, 22.6], 'parkRowLimestone', { pos: [-8.5, 68.7, 0] }),
    box([7.4, 1.1, 22.6], 'parkRowLimestone', { pos: [8.5, 68.7, 0] }),
    box([10.6, 1.0, 9.0], 'parkRowLimestone', { pos: [0, 68.6, 0] }),
    box([6.4, 4.6, 21.4], 'emigrantMansardRoof', { pos: [-8.5, 71.5, 0], castShadow: true }),
    box([4.8, 3.0, 18.8], 'emigrantMansardRoof', { pos: [-8.5, 75.3, 0], castShadow: true }),
    box([6.4, 4.6, 21.4], 'emigrantMansardRoof', { pos: [8.5, 71.5, 0], castShadow: true }),
    box([4.8, 3.0, 18.8], 'emigrantMansardRoof', { pos: [8.5, 75.3, 0], castShadow: true }),
    box([10.0, 3.8, 8.0], 'emigrantMansardRoof', { pos: [0, 70.9, 0] }),
    box([4.0, 0.7, 17.6], 'goldAccent', { pos: [-8.5, 77.0, 0] }),
    box([4.0, 0.7, 17.6], 'goldAccent', { pos: [8.5, 77.0, 0] }),
    cone(0.9, 3.0, 4, 'goldAccent', { pos: [-8.5, 78.8, 7.2], rot: [0, Math.PI * 0.25, 0] }),
    cone(0.9, 3.0, 4, 'goldAccent', { pos: [-8.5, 78.8, -7.2], rot: [0, Math.PI * 0.25, 0] }),
    cone(0.9, 3.0, 4, 'goldAccent', { pos: [8.5, 78.8, 7.2], rot: [0, Math.PI * 0.25, 0] }),
    cone(0.9, 3.0, 4, 'goldAccent', { pos: [8.5, 78.8, -7.2], rot: [0, Math.PI * 0.25, 0] }),
  ];

  for (const bx of [-6.8, 0, 6.8]) {
    parts.push(
      box([4.0, 9.8, 0.3], 'fourSeasonsLobbyGlow', { pos: [bx, 5.1, 11.45] }),
      pointedArch(5.6, 11.2, 1.1, 'parkRowLimestone', {
        pos: [bx, 0, 11.7],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.88,
        segments: 5,
      }),
    );
  }

  parts.push(
    plane(
      6.4,
      1.0,
      {
        sign: {
          label: '51 CHAMBERS ST',
          subtitle: 'EMIGRANT SAVINGS BANK',
          bg: '#262420',
          fg: '#f0e6d2',
        },
      },
      { pos: [0, 12.6, 12.3] },
    ),
  );

  return {
    name: 'Emigrant_Industrial_Bank_51_Chambers',
    parts,
    halos: [halo([0, 6.2, 12.0], [3.2, 2.2], 0xffe099, 0.4)],
  };
}

/**
 * 31 Chambers Street — Surrogate's Courthouse / Hall of Records (1907).
 * Beaux-Arts Hallowell Maine granite courthouse at the NW corner of Chambers & Centre Sts
 * featuring a triple-arched entrance loggia, Corinthian portico colonnade, sculpture parapet,
 * and French slate mansard roof crowned by dormer gables.
 */
function createSurrogatesCourthouseBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // 2-story rusticated Hallowell granite podium
    box([23.6, 12.0, 22.8], 'municipalGraniteTrim', {
      pos: [0, 6.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // 3-story recessed Beaux-Arts midsection + 6th-story cornice attic
    box([23.2, 18.0, 22.2], 'surrogatesCourtFacade', {
      pos: [0, 21.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([24.2, 1.4, 23.4], 'municipalGraniteTrim', { pos: [0, 12.3, 0] }),
    box([24.6, 1.8, 23.8], 'municipalGraniteTrim', { pos: [0, 30.8, 0], castShadow: true }),
    box([23.4, 3.6, 22.4], 'municipalGraniteTrim', { pos: [0, 33.4, 0] }),
    // Steep Beaux-Arts French slate mansard crown & central Chambers St dormer gable
    box([21.6, 4.4, 20.6], 'emigrantMansardRoof', { pos: [0, 37.4, 0], castShadow: true }),
    box([17.8, 2.4, 17.0], 'emigrantMansardRoof', { pos: [0, 40.8, 0] }),
    trianglePrism(6.8, 2.6, 1.6, 'municipalGraniteTrim', { pos: [0, 35.8, 10.6] }),
  ];

  // Triple double-height arched Chambers Street entrance bays
  for (const bx of [-4.2, 0, 4.2]) {
    parts.push(
      box([2.8, 8.6, 0.28], 'fourSeasonsLobbyGlow', { pos: [bx, 4.6, 11.45] }),
      pointedArch(3.8, 9.6, 1.0, 'municipalGraniteTrim', {
        pos: [bx, 0, 11.6],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.88,
        segments: 5,
      }),
    );
  }

  // 8-column projecting Corinthian granite colonnade along Chambers Street (floors 3-5)
  for (const cx of [-8.8, -6.2, -3.7, -1.25, 1.25, 3.7, 6.2, 8.8]) {
    parts.push(
      cylinder(0.42, 0.48, 16.5, 8, 'municipalGraniteTrim', {
        pos: [cx, 21.2, 11.7],
        castShadow: true,
      }),
      box([0.96, 0.65, 0.96], 'municipalGraniteTrim', { pos: [cx, 29.8, 11.7] }),
    );
  }

  parts.push(
    plane(
      6.6,
      1.0,
      {
        sign: {
          label: '31 CHAMBERS ST',
          subtitle: "SURROGATE'S COURTHOUSE",
          bg: '#262420',
          fg: '#f2ead9',
        },
      },
      { pos: [0, 10.6, 12.15] },
    ),
  );

  return {
    name: 'Surrogates_Courthouse_31_Chambers',
    parts,
    halos: [halo([0, 6.0, 12.2], [3.2, 2.2], 0xffe099, 0.4)],
  };
}

/**
 * Manhattan Municipal Building — 1 Centre Street (McKim, Mead & White, 1914).
 * Anchors the east side of Centre Street straddling the eastern terminus of Chambers Street,
 * featuring an open Chambers St triumphal arch, sweeping west Corinthian colonnade wings,
 * a 26-story granite C/U-shaft, 4 corner turrets, multi-tiered temple cupola, and gilded Civic Fame.
 */
function createMunicipalBuildingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Flanking north & south 4-story granite base piers leaving central Chambers St arch open
    box([30.0, 24.0, 17.4], 'municipalGraniteTrim', {
      pos: [0, 12.0, -16.8],
      castShadow: true,
      receiveShadow: true,
    }),
    box([30.0, 24.0, 17.4], 'municipalGraniteTrim', {
      pos: [0, 12.0, 16.8],
      castShadow: true,
      receiveShadow: true,
    }),
    // Open central triumphal arch straddling Chambers St along local X
    pointedArch(16.2, 24.0, 28.0, 'municipalGraniteTrim', {
      pos: [0, 0, 0],
      rot: [0, Math.PI * 0.5, 0],
      archWidthRatio: 0.62,
      springRatio: 0.5,
      apexRatio: 0.86,
      segments: 6,
      castShadow: true,
      receiveShadow: true,
    }),
    box([3.2, 2.4, 16.8], 'municipalGraniteTrim', { pos: [-15.6, 21.8, -16.8] }),
    box([3.2, 2.4, 16.8], 'municipalGraniteTrim', { pos: [-15.6, 21.8, 16.8] }),
    box([32.4, 1.8, 51.0], 'municipalGraniteTrim', { pos: [0, 23.9, 0], castShadow: true }),
    // 26-story granite U-shaped upper shaft opening west onto Centre Street
    box([28.0, 84.0, 16.4], 'municipalGraniteFacade', {
      pos: [0, 66.8, -16.8],
      castShadow: true,
      receiveShadow: true,
    }),
    box([28.0, 84.0, 16.4], 'municipalGraniteFacade', {
      pos: [0, 66.8, 16.8],
      castShadow: true,
      receiveShadow: true,
    }),
    box([15.2, 84.0, 17.2], 'municipalGraniteFacade', {
      pos: [6.4, 66.8, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([29.2, 2.6, 17.4], 'municipalGraniteTrim', { pos: [0, 110.1, -16.8] }),
    box([29.2, 2.6, 17.4], 'municipalGraniteTrim', { pos: [0, 110.1, 16.8] }),
    box([16.2, 2.6, 18.0], 'municipalGraniteTrim', { pos: [6.4, 110.1, 0] }),
  ];

  // Sweeping Centre Street Corinthian colonnade flanking the central triumphal arch
  for (const cz of [-22.4, -19.2, -16.0, -12.8, -9.6, 9.6, 12.8, 16.0, 19.2, 22.4]) {
    parts.push(
      box([1.3, 1.0, 1.3], 'municipalGraniteTrim', { pos: [-15.6, 0.5, cz] }),
      cylinder(0.55, 0.64, 19.6, 8, 'municipalGraniteTrim', {
        pos: [-15.6, 10.8, cz],
        castShadow: true,
      }),
    );
  }

  for (const [tx, tz] of [
    [-10.5, -18.6],
    [-10.5, 18.6],
    [10.5, -18.6],
    [10.5, 18.6],
  ] as const) {
    parts.push(
      cylinder(2.6, 3.0, 11.0, 8, 'municipalGraniteTrim', { pos: [tx, 116.8, tz] }),
      cone(2.6, 3.6, 8, 'municipalGraniteTrim', { pos: [tx, 124.0, tz] }),
      cone(0.5, 2.0, 6, 'goldAccent', { pos: [tx, 126.6, tz] }),
    );
  }

  const cx = 3.2;
  parts.push(
    cylinder(7.8, 8.4, 12.4, 8, 'municipalGraniteFacade', {
      pos: [cx, 117.4, 0],
      castShadow: true,
    }),
    cylinder(8.4, 8.4, 1.4, 8, 'municipalGraniteTrim', { pos: [cx, 124.0, 0] }),
    cylinder(4.8, 5.1, 13.4, 8, 'fourSeasonsLobbyGlow', { pos: [cx, 131.4, 0] }),
    cylinder(6.0, 6.0, 1.4, 8, 'municipalGraniteTrim', { pos: [cx, 138.6, 0] }),
    cylinder(3.3, 3.7, 9.8, 8, 'municipalGraniteFacade', { pos: [cx, 144.2, 0], castShadow: true }),
    cylinder(3.4, 3.4, 2.4, 8, 'lampBulb', { pos: [cx, 146.8, 0] }),
    cylinder(4.1, 4.1, 1.1, 8, 'municipalGraniteTrim', { pos: [cx, 149.4, 0] }),
    cone(3.7, 6.4, 8, 'municipalGraniteTrim', { pos: [cx, 152.9, 0], castShadow: true }),
    cylinder(0.85, 1.1, 1.8, 8, 'goldAccent', { pos: [cx, 157.0, 0] }),
    cylinder(0.55, 0.72, 3.6, 6, 'goldAccent', { pos: [cx, 159.7, 0] }),
    cone(0.5, 2.0, 6, 'goldAccent', { pos: [cx, 162.4, 0] }),
  );

  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    parts.push(
      cylinder(0.42, 0.48, 13.0, 6, 'municipalGraniteTrim', {
        pos: [cx + Math.cos(angle) * 5.6, 131.4, Math.sin(angle) * 5.6],
      }),
      cylinder(0.3, 0.34, 9.6, 6, 'municipalGraniteTrim', {
        pos: [cx + Math.cos(angle) * 3.8, 144.1, Math.sin(angle) * 3.8],
      }),
    );
  }

  parts.push(
    plane(
      9.4,
      1.6,
      {
        sign: {
          label: 'MUNICIPAL BUILDING',
          subtitle: '1 CENTRE ST · MANHATTAN',
          bg: '#262420',
          fg: '#f0e6d2',
        },
      },
      { pos: [-14.08, 22.8, 0], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );

  return {
    name: 'Manhattan_Municipal_Building',
    parts,
    halos: [
      halo([0, 16.5, 0], [5.0, 5.0], 0xffe099, 0.55),
      halo([cx, 146.8, 0], [5.4, 5.4], 0xffe49e, 0.55),
      halo([cx, 161.2, 0], [6.2, 6.2], 0xffe8a6, 0.65),
    ],
  };
}

/**
 * 290 Broadway — Ted Weiss Federal Building (1994, 34 stories, HOK).
 * Modernized Federal granite skyscraper immediately north of 280 Broadway across Reade St,
 * topped by a recessed upper colonnade, granite mechanical penthouse, and open rooftop cage.
 */
function createTedWeissFederalBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // 4-story Deer Isle granite colonnade lobby podium
    box([27.4, 14.0, 23.2], 'municipalGraniteTrim', {
      pos: [0, 7.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.28, 7.2, 18.0], 'fourSeasonsLobbyGlow', { pos: [-13.72, 4.4, 0] }),
    box([21.0, 7.2, 0.28], 'fourSeasonsLobbyGlow', { pos: [0, 4.4, 11.62] }),
    // 30-story Deer Isle granite tower shaft (y = 14..108m)
    box([27.2, 94.0, 23.0], 'tedWeissGraniteFacade', {
      pos: [0, 61.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Upper recessed curved colonnade gallery & granite mechanical box (y = 108..119m)
    box([24.4, 6.0, 20.4], 'municipalGraniteTrim', { pos: [0, 111.0, 0], castShadow: true }),
    box([21.2, 5.0, 17.6], 'municipalGraniteTrim', { pos: [0, 116.5, 0], castShadow: true }),
    // Signature open barrel-vaulted steel rooftop cage (y = 119..125m)
    box([19.0, 0.6, 15.6], 'darkMetal', { pos: [0, 124.4, 0] }),
  ];

  for (const ax of [-8.0, -4.0, 0, 4.0, 8.0]) {
    parts.push(
      box([0.55, 5.6, 0.65], 'darkMetal', { pos: [ax, 121.8, 7.4] }),
      box([0.55, 5.6, 0.65], 'darkMetal', { pos: [ax, 121.8, -7.4] }),
      box([0.55, 0.55, 15.4], 'darkMetal', { pos: [ax, 124.5, 0] }),
    );
  }
  for (const az of [-6.0, 0, 6.0]) {
    parts.push(box([19.0, 0.45, 0.55], 'darkMetal', { pos: [0, 122.0, az] }));
  }

  parts.push(
    plane(
      6.4,
      1.0,
      {
        sign: {
          label: '290 BROADWAY',
          subtitle: 'TED WEISS FEDERAL BLDG',
          bg: '#1c2633',
          fg: '#f2ead9',
        },
      },
      { pos: [-13.78, 9.8, 0], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );

  return {
    name: 'Ted_Weiss_Federal_Building_290_Broadway',
    parts,
    halos: [halo([0, 124.8, 0], [4.5, 4.5], 0xffd28c, 0.4)],
  };
}

/**
 * 26 Federal Plaza — Jacob K. Javits Federal Building (1969, 41 stories, 179m)
 * plus the linked James L. Watson U.S. Court of International Trade wing on Foley Square.
 */
function createJavitsFederalBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Colonnaded dark granite Federal Plaza base
    box([47.6, 12.0, 29.2], 'javitsDarkGranite', {
      pos: [0, 6.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([40.0, 6.8, 0.3], 'fourSeasonsLobbyGlow', { pos: [0, 4.2, 14.62] }),
    box([0.3, 6.8, 22.0], 'fourSeasonsLobbyGlow', { pos: [-23.82, 4.2, 0] }),
    // Tall 41-story main Alabama-limestone/Minnesota-granite checkerboard slab (y = 12..158m)
    box([31.8, 146.0, 26.0], 'javitsFederalFacade', {
      pos: [7.8, 85.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // 1977 Western annex tower (y = 12..150m)
    box([16.0, 138.0, 22.0], 'javitsFederalFacade', {
      pos: [-15.8, 81.0, -1.0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Recessed dark mechanical louver bands & heavy modernist roof crown
    box([32.4, 4.2, 26.4], 'javitsDarkGranite', { pos: [7.8, 76.0, 0] }),
    box([16.4, 4.2, 22.4], 'javitsDarkGranite', { pos: [-15.8, 76.0, -1.0] }),
    box([32.4, 5.4, 26.4], 'javitsDarkGranite', { pos: [7.8, 155.3, 0], castShadow: true }),
    box([16.4, 4.6, 22.4], 'javitsDarkGranite', { pos: [-15.8, 147.8, -1.0] }),
    box([20.0, 4.8, 16.0], 'javitsDarkGranite', { pos: [7.8, 160.4, 0] }),
    // Aviation warning beacons
    octahedron(0.65, 'brooklynBridgeBeacon', { pos: [-3.0, 162.8, 7.0] }),
    octahedron(0.65, 'brooklynBridgeBeacon', { pos: [18.5, 162.8, -7.0] }),
    // James L. Watson U.S. Court of International Trade wing (east across plaza) + 4-story skybridge
    box([19.6, 34.0, 22.0], 'javitsDarkGranite', {
      pos: [35.0, 17.0, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([17.6, 22.0, 20.0], 'broadway250Glass', { pos: [35.0, 18.0, 0] }),
    box([7.0, 9.0, 8.0], 'javitsDarkGranite', { pos: [24.6, 17.5, 0] }),
    plane(
      8.8,
      1.4,
      {
        sign: {
          label: '26 FEDERAL PLAZA',
          subtitle: 'JACOB K. JAVITS FEDERAL BLDG',
          bg: '#1c2430',
          fg: '#f2ead9',
        },
      },
      { pos: [6.0, 10.2, 14.72] },
    ),
  ];

  return {
    name: 'Javits_Federal_Building_26_Federal_Plaza',
    parts,
    halos: [
      halo([-3.0, 162.8, 7.0], [3.6, 3.6], 0xff5533, 0.5),
      halo([18.5, 162.8, -7.0], [3.6, 3.6], 0xff5533, 0.5),
    ],
  };
}

/**
 * Civic Center North architectural backdrop beyond the fenced northern end
 * of City Hall Park & Broadway, faithfully positioning Tweed Courthouse,
 * 280 Broadway (DOB), 51 Chambers (Emigrant Bank), 31 Chambers (Surrogate's Court),
 * 1 Centre St (Municipal Building straddling Chambers St at Centre St),
 * 290 Broadway (Ted Weiss Federal Bldg), and 26 Federal Plaza (Javits Federal Bldg)
 * along Broadway, Chambers St, Reade St, Duane St, and Park Row -> Centre St
 * while preserving ENE sightlines to the Brooklyn Bridge.
 */
export function createCivicCenterBackdropBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // North City Hall Park lawn strips kept strictly west of Park Row diagonal (no grass bleed)
    box([64.0, 0.08, 70.0], 'cityHallLawn', {
      pos: [104.0, 0.02, -91.0],
      receiveShadow: true,
    }),
    box([19.0, 0.08, 52.0], 'cityHallLawn', {
      pos: [145.5, 0.02, -100.0],
      receiveShadow: true,
    }),
    // Park bluestone promenades flanking Tweed Courthouse & Chambers/Centre borders
    box([83.0, 0.08, 3.8], 'cityHallBluestone', {
      pos: [113.5, 0.04, -124.3],
      receiveShadow: true,
    }),
    box([4.2, 0.08, 82.0], 'cityHallBluestone', {
      pos: [74.1, 0.04, -85.0],
      receiveShadow: true,
    }),
    box([4.0, 0.08, 52.0], 'cityHallBluestone', {
      pos: [154.0, 0.04, -100.0],
      receiveShadow: true,
    }),
    box([18.0, 0.08, 12.0], 'cityHallBluestone', {
      pos: [104.0, 0.05, -88.0],
      receiveShadow: true,
    }),
    // Broadway East sidewalks & granite curbs (aligned flush with BarclayRoadway curb x = 68.0)
    box([4.0, 0.15, 61.2], 'sidewalkConcrete', { pos: [70.0, 0.075, -96.6], receiveShadow: true }),
    box([0.22, 0.16, 61.2], 'graniteCurb', { pos: [68.0, 0.08, -96.6] }),
    box([4.0, 0.15, 24.3], 'sidewalkConcrete', {
      pos: [70.0, 0.075, -149.35],
      receiveShadow: true,
    }),
    box([0.22, 0.16, 24.3], 'graniteCurb', { pos: [68.0, 0.08, -149.35] }),
    box([4.0, 0.15, 25.0], 'sidewalkConcrete', { pos: [70.0, 0.075, -181.0], receiveShadow: true }),
    box([0.22, 0.16, 25.0], 'graniteCurb', { pos: [68.0, 0.08, -181.0] }),
    box([4.0, 0.15, 32.0], 'sidewalkConcrete', { pos: [70.0, 0.075, -215.5], receiveShadow: true }),
    box([0.22, 0.16, 32.0], 'graniteCurb', { pos: [68.0, 0.08, -215.5] }),
    // Chambers St East (z = -127.2..-137.2, center -132.2, straight through Municipal Bldg arch)
    box([90.0, 0.15, 1.8], 'sidewalkConcrete', {
      pos: [113.0, 0.075, -126.3],
      receiveShadow: true,
    }),
    box([90.0, 0.15, 2.2], 'sidewalkConcrete', {
      pos: [113.0, 0.075, -137.1],
      receiveShadow: true,
    }),
    box([90.0, 0.16, 0.22], 'graniteCurb', { pos: [113.0, 0.08, -127.2] }),
    box([90.0, 0.16, 0.22], 'graniteCurb', { pos: [113.0, 0.08, -136.0] }),
    box([118.0, 0.014, 0.16], 'roadPaintYellow', { pos: [128.0, 0.008, -132.02] }),
    box([118.0, 0.014, 0.16], 'roadPaintYellow', { pos: [128.0, 0.008, -132.38] }),
    // Reade St East (z = -161.5..-168.5) & Duane St East (z = -193.5..-199.5)
    box([92.0, 0.15, 1.5], 'sidewalkConcrete', {
      pos: [114.0, 0.075, -161.5],
      receiveShadow: true,
    }),
    box([92.0, 0.15, 1.5], 'sidewalkConcrete', {
      pos: [114.0, 0.075, -168.5],
      receiveShadow: true,
    }),
    box([92.0, 0.16, 0.22], 'graniteCurb', { pos: [114.0, 0.08, -162.2] }),
    box([92.0, 0.16, 0.22], 'graniteCurb', { pos: [114.0, 0.08, -167.8] }),
    box([92.0, 0.15, 1.5], 'sidewalkConcrete', {
      pos: [114.0, 0.075, -193.5],
      receiveShadow: true,
    }),
    box([92.0, 0.15, 1.5], 'sidewalkConcrete', {
      pos: [114.0, 0.075, -199.5],
      receiveShadow: true,
    }),
    box([92.0, 0.16, 0.22], 'graniteCurb', { pos: [114.0, 0.08, -194.2] }),
    box([92.0, 0.16, 0.22], 'graniteCurb', { pos: [114.0, 0.08, -198.8] }),
    // Centre Street (x = 156..170, z = -70..-230) meeting Park Row at (160, -70.6)
    box([0.22, 0.16, 155.0], 'graniteCurb', { pos: [156.0, 0.08, -149.5] }),
    box([0.22, 0.16, 155.0], 'graniteCurb', { pos: [170.0, 0.08, -149.5] }),
    box([8.0, 0.15, 58.0], 'sidewalkConcrete', {
      pos: [174.0, 0.075, -132.2],
      receiveShadow: true,
    }),
    box([0.16, 0.014, 156.0], 'roadPaintYellow', { pos: [162.82, 0.008, -148.5] }),
    box([0.16, 0.014, 156.0], 'roadPaintYellow', { pos: [163.18, 0.008, -148.5] }),
    // Broadway Park Perimeter iron fence extension north to Chambers St (x = 72.0, z = -44..-126)
    box([0.14, 1.35, 82.0], 'castIron', { pos: [72.0, 0.85, -85.0] }),
    box([82.0, 1.35, 0.14], 'castIron', { pos: [113.0, 0.85, -126.2] }),
  ];

  // Chambers St & Reade St lane dashes + crosswalks at Broadway, Elk St & Centre St
  for (let x = 76.0; x <= 152.0; x += 6.5) {
    parts.push(
      box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, -165.0] }),
      box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, -196.5] }),
    );
  }
  for (const cx of [70.0, 128.5, 155.0]) {
    for (let z = -135.4; z <= -127.8; z += 1.2) {
      parts.push(box([2.4, 0.015, 0.52], 'roadPaintWhite', { pos: [cx, 0.008, z] }));
    }
  }
  for (const cz of [-126.4, -138.0]) {
    for (let x = 157.0; x <= 169.0; x += 1.3) {
      parts.push(box([0.6, 0.015, 2.6], 'roadPaintWhite', { pos: [x, 0.008, cz] }));
    }
  }

  const halos: HaloSpec[] = [];
  const children: BlueprintChild[] = [
    child(createTweedCourthouseBlueprint(), [104.0, 0, -104.0]),
    child(createDobSunBuildingBlueprint(), [86.0, 0, -149.0]),
    child(createEmigrantBankBlueprint(), [114.0, 0, -149.0]),
    child(createSurrogatesCourthouseBlueprint(), [143.0, 0, -149.0]),
    child(createMunicipalBuildingBlueprint(), [189.0, 0, -132.2], [0, -0.08, 0]),
    child(createTedWeissFederalBlueprint(), [86.0, 0, -181.0]),
    child(createJavitsFederalBlueprint(), [128.0, 0, -217.0]),
    child(createCornerStreetSignBlueprint('CHAMBERS ST', 'BROADWAY'), [71.2, 0, -136.4]),
    child(createCornerStreetSignBlueprint('CHAMBERS ST', 'CENTRE ST'), [155.0, 0, -136.4]),
  ];

  // Vintage globe streetlamps along Chambers Street south park walk
  for (const lx of [76.0, 96.0, 114.0, 134.0, 152.0]) {
    parts.push(
      box([0.32, 0.55, 0.32], 'cityHallBronze', { pos: [lx, 0.32, -125.6] }),
      cylinder(0.08, 0.12, 3.4, 6, 'cityHallBronze', { pos: [lx, 2.2, -125.6] }),
      cylinder(0.24, 0.24, 0.45, 6, 'lampBulb', { pos: [lx, 4.15, -125.6] }),
    );
    halos.push(halo([lx, 4.2, -125.6], [1.4, 1.4], 0xffe099, 0.42));
  }

  // Park Row north security fence extension (xL = 83..125 -> (130, -40.5) to (154.7, -74.4))
  parts.push(
    box([42.0, 1.35, 0.14], 'castIron', {
      pos: [142.3, 0.85, -57.45],
      rot: [0, 0.941, 0],
    }),
  );

  // Mature park trees flanking Tweed Courthouse & northern City Hall Park lawn strips
  const oliveTree = createRetroTreeBlueprint('olive');
  const autumnTree = createRetroTreeBlueprint('autumn');
  const northParkTrees: readonly [number, number, number][] = [
    [77.0, -86.0, 1.25],
    [77.0, -112.0, 1.28],
    [130.0, -86.0, 1.24],
    [138.0, -108.0, 1.26],
  ];
  northParkTrees.forEach(([tx, tz, sc], idx) => {
    children.push(child(idx % 2 === 0 ? oliveTree : autumnTree, [tx, 0.12, tz], undefined, sc));
  });

  return {
    name: 'Civic_Center_Backdrop',
    parts,
    halos,
    children,
  };
}
