import {
  type Blueprint,
  box,
  child,
  cone,
  cylinder,
  halo,
  type HaloSpec,
  type MeshPartSpec,
  plane,
  pointedArch,
  trianglePrism,
} from '@/world/core/Blueprint';

/**
 * Tweed Courthouse (52 Chambers Street, c. 1881).
 * Tuckahoe-marble Italianate courthouse immediately north of City Hall
 * with Corinthian south & north porticoes, projecting side pavilions,
 * and an illuminated octagonal rotunda cupola.
 */
function createTweedCourthouseBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Rusticated marble base plinth
    box([34.4, 1.8, 18.4], 'cityHallMarble', {
      pos: [0, 0.9, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Main 3-story Italianate facade massing
    box([32.6, 15.6, 16.4], 'tweedMarbleFacade', {
      pos: [0, 9.6, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Flanking projecting east & west pavilions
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
    // Classical stringcourses and overhanging main cornice
    box([35.0, 0.5, 19.2], 'cityHallMarble', { pos: [0, 7.2, 0] }),
    box([35.0, 0.5, 19.2], 'cityHallMarble', { pos: [0, 12.6, 0] }),
    box([35.6, 1.0, 19.8], 'cityHallMarble', { pos: [0, 17.9, 0], castShadow: true }),
    // Corner pavilion pediments (south and north elevations)
    trianglePrism(8.8, 2.1, 1.4, 'cityHallMarble', { pos: [-11.6, 18.3, 8.2] }),
    trianglePrism(8.8, 2.1, 1.4, 'cityHallMarble', { pos: [11.6, 18.3, 8.2] }),
    trianglePrism(8.8, 2.1, 1.4, 'cityHallMarble', { pos: [-11.6, 18.3, -9.6] }),
    trianglePrism(8.8, 2.1, 1.4, 'cityHallMarble', { pos: [11.6, 18.3, -9.6] }),
  ];

  // South (City Hall Park) & North (Chambers St) Corinthian hexastyle porticoes
  const columnXs = [-4.6, -2.76, -0.92, 0.92, 2.76, 4.6];
  for (const zSign of [1, -1] as const) {
    // Broad granite entrance steps
    for (let step = 0; step < 4; step += 1) {
      parts.push(
        box([11.6, 0.42, 0.72], 'stPetersSmoothGranite', {
          pos: [0, 0.21 + step * 0.42, zSign * (11.7 - step * 0.65)],
          receiveShadow: true,
        }),
      );
    }
    // Portico deck & recessed illuminated court portals
    parts.push(
      box([11.6, 1.7, 2.8], 'cityHallMarble', {
        pos: [0, 0.85, zSign * 9.8],
        receiveShadow: true,
      }),
      box([7.8, 5.4, 0.3], 'fourSeasonsLobbyGlow', {
        pos: [0, 4.8, zSign * 8.26],
      }),
    );

    // 6 fluted marble columns with bases & capitals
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

    // Entablature & classical triangular pediment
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

  // Park-facing carved historical signage on south portico entablature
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

  // Hipped slate rooftop block & octagonal glazed rotunda cupola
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
 * Italianate Tuckahoe marble corner commercial palace with arcade storefronts,
 * six upper stories, heavy bracketed modillion cornice, and the iconic
 * SW corner bronze "The Sun" street clock facing Broadway & Chambers St.
 */
function createDobSunBuildingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Ground-floor Tuckahoe marble pier arcade
    box([34.8, 7.2, 22.8], 'cityHallMarble', {
      pos: [0, 3.6, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Upper 6-floor Italianate window elevation
    box([35.4, 24.8, 23.4], 'dobSunFacade', {
      pos: [0, 19.6, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Prominent horizontal Italianate belt courses & heavy modillion cornice
    box([36.0, 0.55, 24.0], 'cityHallMarble', { pos: [0, 7.3, 0] }),
    box([36.0, 0.55, 24.0], 'cityHallMarble', { pos: [0, 15.6, 0] }),
    box([36.0, 0.55, 24.0], 'cityHallMarble', { pos: [0, 23.9, 0] }),
    box([37.2, 1.8, 25.2], 'cityHallMarble', { pos: [0, 32.9, 0], castShadow: true }),
    box([35.4, 1.1, 23.4], 'cityHallMarble', { pos: [0, 34.35, 0] }),
  ];

  // Chambers St (south) glowing ground-floor storefront bays
  for (const bx of [-12.0, -6.0, 0, 6.0, 12.0]) {
    parts.push(
      box([4.0, 4.6, 0.28], 'fourSeasonsLobbyGlow', { pos: [bx, 2.7, 11.42] }),
      box([4.5, 0.45, 0.42], 'cityHallMarble', { pos: [bx, 5.2, 11.5] }),
    );
  }

  // Broadway (west) glowing storefront bays
  for (const bz of [-7.5, -2.5, 2.5, 7.5]) {
    parts.push(
      box([0.28, 4.6, 3.4], 'fourSeasonsLobbyGlow', { pos: [-17.42, 2.7, bz] }),
      box([0.42, 0.45, 3.8], 'cityHallMarble', { pos: [-17.5, 5.2, bz] }),
    );
  }

  // Engaged corner and bay marble pilasters
  for (const px of [-17.6, -9.0, 0, 9.0, 17.6]) {
    parts.push(box([0.85, 25.0, 0.45], 'cityHallMarble', { pos: [px, 19.7, 11.75] }));
  }
  for (const pz of [-11.6, -4.0, 4.0, 11.6]) {
    parts.push(box([0.45, 25.0, 0.85], 'cityHallMarble', { pos: [-17.75, 19.7, pz] }));
  }

  // NYC Department of Buildings exterior plaques on Chambers St & Broadway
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
      { pos: [-17.55, 6.2, 0], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );

  // Iconic SW corner bronze "The Sun" bracket street clock at world [71.4, 10.6, -105.4]
  parts.push(
    box([0.36, 0.36, 3.4], 'woolworthDarkBronze', {
      pos: [-18.0, 10.6, 13.1],
      rot: [0, -0.38, 0],
    }),
    box([0.28, 1.4, 0.28], 'woolworthDarkBronze', {
      pos: [-18.0, 9.6, 13.1],
      rot: [0.65, -0.38, 0],
    }),
    box([1.25, 2.2, 1.25], 'woolworthDarkBronze', { pos: [-18.6, 10.6, 14.6] }),
    cylinder(0.46, 0.46, 1.38, 8, 'lampBulb', {
      pos: [-18.6, 10.6, 14.6],
      rot: [Math.PI * 0.5, 0, 0],
    }),
    cylinder(0.46, 0.46, 1.38, 8, 'lampBulb', {
      pos: [-18.6, 10.6, 14.6],
      rot: [0, 0, Math.PI * 0.5],
    }),
    cone(0.68, 1.15, 4, 'goldAccent', {
      pos: [-18.6, 12.25, 14.6],
      rot: [0, Math.PI * 0.25, 0],
    }),
  );

  return {
    name: 'DOB_Sun_Building_280_Broadway',
    parts,
    halos: [halo([-18.6, 10.6, 14.6], [2.4, 2.4], 0xffe099, 0.55)],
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
    // 3-story Beaux-Arts rusticated limestone base
    box([25.6, 14.5, 23.0], 'parkRowLimestone', {
      pos: [0, 7.25, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([26.4, 1.1, 23.8], 'parkRowLimestone', { pos: [0, 14.5, 0] }),
    // H-shaped upper skyscraper wings (West wing xL=-9.2 / East wing xL=+9.2) + recessed central core
    box([7.2, 51.5, 22.0], 'emigrantBankFacade', {
      pos: [-9.2, 40.25, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([7.2, 51.5, 22.0], 'emigrantBankFacade', {
      pos: [9.2, 40.25, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([11.2, 51.5, 8.8], 'emigrantBankFacade', {
      pos: [0, 40.25, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Upper tower cornice bands
    box([7.8, 1.1, 22.6], 'parkRowLimestone', { pos: [-9.2, 66.2, 0] }),
    box([7.8, 1.1, 22.6], 'parkRowLimestone', { pos: [9.2, 66.2, 0] }),
    box([11.4, 1.0, 9.2], 'parkRowLimestone', { pos: [0, 66.1, 0] }),
    // Twin steep Beaux-Arts slate mansard crowns & central bridge roof
    box([6.8, 4.6, 21.4], 'emigrantMansardRoof', { pos: [-9.2, 69.0, 0], castShadow: true }),
    box([5.0, 3.0, 18.8], 'emigrantMansardRoof', { pos: [-9.2, 72.8, 0], castShadow: true }),
    box([6.8, 4.6, 21.4], 'emigrantMansardRoof', { pos: [9.2, 69.0, 0], castShadow: true }),
    box([5.0, 3.0, 18.8], 'emigrantMansardRoof', { pos: [9.2, 72.8, 0], castShadow: true }),
    box([11.0, 3.8, 8.2], 'emigrantMansardRoof', { pos: [0, 68.4, 0] }),
    // Gilded Beaux-Arts ridge cresting & wing finials
    box([4.2, 0.7, 17.6], 'goldAccent', { pos: [-9.2, 74.5, 0] }),
    box([4.2, 0.7, 17.6], 'goldAccent', { pos: [9.2, 74.5, 0] }),
    cone(0.95, 3.2, 4, 'goldAccent', { pos: [-9.2, 76.4, 7.2], rot: [0, Math.PI * 0.25, 0] }),
    cone(0.95, 3.2, 4, 'goldAccent', { pos: [-9.2, 76.4, -7.2], rot: [0, Math.PI * 0.25, 0] }),
    cone(0.95, 3.2, 4, 'goldAccent', { pos: [9.2, 76.4, 7.2], rot: [0, Math.PI * 0.25, 0] }),
    cone(0.95, 3.2, 4, 'goldAccent', { pos: [9.2, 76.4, -7.2], rot: [0, Math.PI * 0.25, 0] }),
  ];

  // Three monumental Chambers-facing arched banking hall entrances
  for (const bx of [-7.2, 0, 7.2]) {
    parts.push(
      box([4.2, 9.8, 0.3], 'fourSeasonsLobbyGlow', { pos: [bx, 5.1, 11.45] }),
      pointedArch(6.0, 11.2, 1.1, 'parkRowLimestone', {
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
 * Manhattan Municipal Building — 1 Centre Street (McKim, Mead & White, 1914).
 * Beaux-Arts skyscraper featuring an open central triumphal arch straddling
 * Chambers Street, sweeping west Corinthian colonnade wings, a 25-story U-shaft
 * with corner pinnacle turrets, a multi-tiered wedding-cake temple cupola, and
 * gilded "Civic Fame" statue topping y ≈ 159m.
 */
function createMunicipalBuildingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Flanking north & south 4-story granite base piers
    box([30.0, 24.0, 12.6], 'municipalGraniteTrim', {
      pos: [0, 12.0, -13.8],
      castShadow: true,
      receiveShadow: true,
    }),
    box([30.0, 24.0, 12.6], 'municipalGraniteTrim', {
      pos: [0, 12.0, 13.8],
      castShadow: true,
      receiveShadow: true,
    }),
    // Open central triumphal arch spanning Chambers St along local X
    pointedArch(15.2, 24.0, 28.0, 'municipalGraniteTrim', {
      pos: [0, 0, 0],
      rot: [0, Math.PI * 0.5, 0],
      archWidthRatio: 0.62,
      springRatio: 0.5,
      apexRatio: 0.86,
      segments: 6,
      castShadow: true,
      receiveShadow: true,
    }),
    // Sweeping west Corinthian colonnade entablature wings flanking the open arch
    box([3.2, 2.4, 12.6], 'municipalGraniteTrim', { pos: [-15.6, 21.8, -13.2] }),
    box([3.2, 2.4, 12.6], 'municipalGraniteTrim', { pos: [-15.6, 21.8, 13.2] }),
    box([32.4, 1.8, 41.6], 'municipalGraniteTrim', { pos: [0, 23.9, 0], castShadow: true }),
    // 25-story granite U-shaped upper shaft (west-open court above the arch)
    box([28.0, 83.2, 12.2], 'municipalGraniteFacade', {
      pos: [0, 66.4, -13.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([28.0, 83.2, 12.2], 'municipalGraniteFacade', {
      pos: [0, 66.4, 13.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([15.2, 83.2, 14.4], 'municipalGraniteFacade', {
      pos: [6.4, 66.4, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    // Crown entablature wings around the top of the 25-story U-shaft
    box([29.2, 2.6, 13.2], 'municipalGraniteTrim', { pos: [0, 109.2, -13.2] }),
    box([29.2, 2.6, 13.2], 'municipalGraniteTrim', { pos: [0, 109.2, 13.2] }),
    box([16.2, 2.6, 15.0], 'municipalGraniteTrim', { pos: [6.4, 109.2, 0] }),
  ];

  // West Corinthian colonnade columns flanking the triumphal arch opening
  for (const cz of [-16.2, -13.2, -10.2, -7.8, 7.8, 10.2, 13.2, 16.2]) {
    parts.push(
      box([1.3, 1.0, 1.3], 'municipalGraniteTrim', { pos: [-15.6, 0.5, cz] }),
      cylinder(0.55, 0.64, 19.6, 8, 'municipalGraniteTrim', {
        pos: [-15.6, 10.8, cz],
        castShadow: true,
      }),
    );
  }

  // Four ornate corner pinnacle turrets crowning the main U-shaft (y = 110..124m)
  for (const [tx, tz] of [
    [-10.5, -15.2],
    [-10.5, 15.2],
    [10.5, -15.2],
    [10.5, 15.2],
  ] as const) {
    parts.push(
      cylinder(2.6, 3.0, 10.5, 8, 'municipalGraniteTrim', { pos: [tx, 115.6, tz] }),
      cone(2.6, 3.6, 8, 'municipalGraniteTrim', { pos: [tx, 122.6, tz] }),
      cone(0.5, 2.0, 6, 'goldAccent', { pos: [tx, 125.2, tz] }),
    );
  }

  // Multi-tiered Beaux-Arts wedding-cake cupola rising above y = 140m
  const cx = 3.2;
  parts.push(
    // Tier 1: Octagonal Pergola Drum (y = 110..123m)
    cylinder(7.6, 8.2, 12.0, 8, 'municipalGraniteFacade', {
      pos: [cx, 116.0, 0],
      castShadow: true,
    }),
    cylinder(8.2, 8.2, 1.4, 8, 'municipalGraniteTrim', { pos: [cx, 122.4, 0] }),
    // Tier 2: Corinthian Temple Drum (y = 123..136m)
    cylinder(4.6, 4.9, 13.0, 8, 'fourSeasonsLobbyGlow', { pos: [cx, 129.6, 0] }),
    cylinder(5.8, 5.8, 1.4, 8, 'municipalGraniteTrim', { pos: [cx, 136.7, 0] }),
    // Tier 3: Upper Lantern Temple (y = 137..153m)
    cylinder(3.2, 3.6, 9.6, 8, 'municipalGraniteFacade', { pos: [cx, 142.2, 0], castShadow: true }),
    cylinder(3.3, 3.3, 2.2, 8, 'lampBulb', { pos: [cx, 144.8, 0] }),
    cylinder(4.0, 4.0, 1.1, 8, 'municipalGraniteTrim', { pos: [cx, 147.2, 0] }),
    cone(3.6, 6.2, 8, 'municipalGraniteTrim', { pos: [cx, 150.6, 0], castShadow: true }),
    // Crown: Pedestal + gilded Civic Fame statue
    cylinder(0.85, 1.1, 1.8, 8, 'goldAccent', { pos: [cx, 154.6, 0] }),
    cylinder(0.55, 0.72, 3.6, 6, 'goldAccent', { pos: [cx, 157.3, 0] }),
    cone(0.5, 2.0, 6, 'goldAccent', { pos: [cx, 160.0, 0] }),
  );

  // Peripteral Corinthian temple columns around Tiers 2 & 3
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    parts.push(
      cylinder(0.42, 0.48, 12.6, 6, 'municipalGraniteTrim', {
        pos: [cx + Math.cos(angle) * 5.4, 129.6, Math.sin(angle) * 5.4],
      }),
      cylinder(0.3, 0.34, 9.4, 6, 'municipalGraniteTrim', {
        pos: [cx + Math.cos(angle) * 3.7, 142.1, Math.sin(angle) * 3.7],
      }),
    );
  }

  // West-facing Civic Center title banner above the triumphal archway
  parts.push(
    plane(
      9.0,
      1.5,
      {
        sign: {
          label: 'MUNICIPAL BUILDING',
          subtitle: '1 CENTRE ST · CIVIC CENTER',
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
      halo([cx, 144.8, 0], [5.2, 5.2], 0xffe49e, 0.55),
      halo([cx, 158.8, 0], [6.0, 6.0], 0xffe8a6, 0.65),
    ],
  };
}

/**
 * Civic Center North architectural backdrop beyond the fenced northern end
 * of City Hall Park & Broadway, framing the skyline with Tweed Courthouse,
 * 280 Broadway (NYC Dept. of Buildings), 51 Chambers (Emigrant Savings Bank),
 * and 1 Centre St (Manhattan Municipal Building) while keeping ENE sightlines
 * toward the Brooklyn Bridge clear.
 */
export function createCivicCenterBackdropBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // North City Hall Park extension behind security fence (x = 72..131, z = -40..-98)
    box([59.0, 0.08, 58.0], 'cityHallLawn', {
      pos: [101.5, 0.02, -69.0],
      receiveShadow: true,
    }),
    // Bluestone park promenades flanking Tweed Courthouse & Chambers St edge
    box([59.0, 0.08, 4.4], 'cityHallBluestone', {
      pos: [101.5, 0.04, -96.2],
      receiveShadow: true,
    }),
    box([4.2, 0.08, 56.0], 'cityHallBluestone', {
      pos: [74.1, 0.04, -68.5],
      receiveShadow: true,
    }),
    box([16.0, 0.08, 10.0], 'cityHallBluestone', {
      pos: [98.0, 0.05, -66.0],
      receiveShadow: true,
    }),
    // Broadway North extension curbs & west sidewalk (z = -38 to -148)
    box([0.35, 0.2, 110.0], 'graniteCurb', { pos: [72.0, 0.08, -93.0], receiveShadow: true }),
    box([0.35, 0.2, 110.0], 'graniteCurb', { pos: [48.0, 0.08, -93.0], receiveShadow: true }),
    box([14.0, 0.16, 110.0], 'sidewalkConcrete', { pos: [40.8, 0.08, -93.0], receiveShadow: true }),
    box([76.0, 0.16, 6.8], 'sidewalkConcrete', { pos: [109.8, 0.08, -108.9], receiveShadow: true }),
    // Chambers St curbs, south park sidewalk, and double yellow center lines (z = -98.5..-105.5)
    box([84.0, 0.2, 0.35], 'graniteCurb', { pos: [114.0, 0.08, -98.4], receiveShadow: true }),
    box([84.0, 0.2, 0.35], 'graniteCurb', { pos: [114.0, 0.08, -105.6], receiveShadow: true }),
    box([78.0, 0.16, 2.8], 'sidewalkConcrete', { pos: [111.0, 0.08, -97.0], receiveShadow: true }),
    box([78.0, 0.03, 0.14], 'roadPaintYellow', { pos: [112.0, 0.015, -101.85] }),
    box([78.0, 0.03, 0.14], 'roadPaintYellow', { pos: [112.0, 0.015, -102.15] }),
  ];

  const halos: HaloSpec[] = [];

  // Vintage globe streetlamps along Chambers Street north park promenade
  for (const lx of [75.0, 92.0, 104.0, 120.0]) {
    parts.push(
      box([0.32, 0.55, 0.32], 'cityHallBronze', { pos: [lx, 0.32, -96.5] }),
      cylinder(0.08, 0.12, 3.4, 6, 'cityHallBronze', { pos: [lx, 2.2, -96.5] }),
      cylinder(0.24, 0.24, 0.45, 6, 'lampBulb', { pos: [lx, 4.15, -96.5] }),
    );
    halos.push(halo([lx, 4.2, -96.5], [1.4, 1.4], 0xffe099, 0.42));
  }

  return {
    name: 'Civic_Center_Backdrop',
    parts,
    halos,
    children: [
      child(createTweedCourthouseBlueprint(), [98.0, 0, -80.0]),
      child(createDobSunBuildingBlueprint(), [90.0, 0, -120.0]),
      child(createEmigrantBankBlueprint(), [122.5, 0, -121.0]),
      child(createMunicipalBuildingBlueprint(), [158.0, 0, -156.0], [0, -0.32, 0]),
    ],
  };
}
