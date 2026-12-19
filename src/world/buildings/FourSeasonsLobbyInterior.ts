import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cylinder,
  dodecahedron,
  halo,
  type MeshPartSpec,
  plane,
  pointLight,
  propCollider,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import {
  createConciergeDeskBlueprint,
  createLobbyArmchairBlueprint,
} from '@/world/prefabs/InteriorFurniture';

/**
 * Four Seasons Hotel New York Downtown (27 Barclay St) + CUT by Wolfgang Puck (99 Church St):
 * Photo-grounded Yabu Pushelberg hotel atrium seamlessly connected via an open west portal
 * to Jacques Garcia's theatrical crimson-and-gold CUT Steakhouse & Bar facing Church Street:
 * - Atrium (x in [-12, +12]): honed travertine walls, charcoal/cream bookmatched onyx piers,
 *   zig-zag recessed LED ceiling, east dark walnut reception under 3 staggered halo rings,
 *   asymmetric arched walnut elevator portal + wing relief art, Gilded Books fin gallery,
 *   oatmeal linen lounge over dark rug, stacked brass block sculpture, sculptural floating
 *   curved staircase with cascading metallic-rod waterfall chandelier & boulder sculpture
 * - CUT West Wing (x in [-28, -12]): chevron walnut parquet, charcoal millwork, Church St
 *   grid windows draped in crimson velvet (Bar/Lounge) & mustard silk (Dining), 99 Church St
 *   entrance, pleated gold backbar framed by wavy crimson neon tubes, burgundy velvet stools,
 *   tufted burgundy banquettes under fiery backlit art, glass wine room & open kitchen window
 */
export function createFourSeasonsLobbyInteriorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];

  // =========================================================================
  // 1. FOUR SEASONS HOTEL ATRIUM (x in [-9.2, +12], z in [-13, +13.75])
  // =========================================================================
  parts.push(
    box([21.4, 0.5, 26.75], 'fourSeasonsTravertineFloor', {
      pos: [1.3, -0.25, 0.375],
      receiveShadow: true,
    }),
    // Perimeter honed grey-taupe travertine walls (south entrance split for x in [-2.25, +2.25], y in [0, 4.1])
    box([24.6, 9.6, 0.6], 'fourSeasonsTravertineWall', {
      pos: [0, 4.8, -13.1],
      receiveShadow: true,
    }),
    box([10.05, 9.6, 0.6], 'fourSeasonsTravertineWall', {
      pos: [-7.275, 4.8, 13.1],
      receiveShadow: true,
    }),
    box([10.05, 9.6, 0.6], 'fourSeasonsTravertineWall', {
      pos: [7.275, 4.8, 13.1],
      receiveShadow: true,
    }),
    box([4.5, 5.5, 0.6], 'fourSeasonsTravertineWall', {
      pos: [0, 6.85, 13.1],
      receiveShadow: true,
    }),
    box([0.6, 9.6, 26.6], 'fourSeasonsTravertineWall', {
      pos: [12.1, 4.8, 0],
      receiveShadow: true,
    }),
    // West dividing wall split for wide 7.2m x 4.6m walkable archway into CUT (z in [-3.6, +3.6])
    box([0.6, 9.6, 9.4], 'fourSeasonsTravertineWall', {
      pos: [-9.2, 4.8, -8.3],
      receiveShadow: true,
    }),
    box([0.6, 9.6, 9.4], 'fourSeasonsTravertineWall', {
      pos: [-9.2, 4.8, 8.3],
      receiveShadow: true,
    }),
    box([0.65, 5.0, 7.6], 'fourSeasonsTravertineWall', { pos: [-9.2, 7.1, 0] }),
    // Book-matched charcoal/cream striped onyx feature piers framing stairwell & portals
    box([2.2, 9.4, 0.4], 'fourSeasonsTidalMarble', { pos: [-5.6, 4.7, -12.65] }),
    box([2.2, 9.4, 0.4], 'fourSeasonsTidalMarble', { pos: [5.6, 4.7, -12.65] }),
    box([0.4, 9.4, 3.0], 'fourSeasonsTidalMarble', { pos: [-8.75, 4.7, -5.2] }),
    box([0.4, 9.4, 3.0], 'fourSeasonsTidalMarble', { pos: [-8.75, 4.7, 5.2] }),
  );
  colliders.push(
    collider([1.3, -0.25, 0.375], [10.7, 0.25, 13.375]),
    collider([0, 4.8, -13.1], [12.3, 4.8, 0.35]),
    collider([-7.275, 4.8, 13.1], [5.025, 4.8, 0.35]),
    collider([7.275, 4.8, 13.1], [5.025, 4.8, 0.35]),
    collider([0, 6.85, 13.1], [2.25, 2.75, 0.35]),
    collider([12.1, 4.8, 0], [0.35, 4.8, 13.3]),
    collider([-9.2, 4.8, -8.3], [0.35, 4.8, 4.7]),
    collider([-9.2, 4.8, 8.3], [0.35, 4.8, 4.7]),
  );

  // Smooth matte off-white plaster ceiling with zig-zagging recessed linear LED channels
  parts.push(
    box([21.4, 0.45, 26.2], 'fourSeasonsPlasterSoffit', { pos: [1.3, 9.45, 0], castShadow: false }),
    box([11.0, 0.08, 0.2], 'lampBulb', { pos: [-3.5, 9.18, 5.6], castShadow: false }),
    box([0.2, 0.08, 8.0], 'lampBulb', { pos: [2.0, 9.18, 1.6], castShadow: false }),
    box([8.4, 0.08, 0.2], 'lampBulb', { pos: [6.2, 9.18, -2.4], castShadow: false }),
    box([0.2, 0.08, 7.6], 'lampBulb', { pos: [-6.2, 9.18, 1.8], castShadow: false }),
  );

  // EAST SIDE: Dark walnut block reception desk + 3 staggered horizontal halo ring pendants
  const receptionDesk = createConciergeDeskBlueprint(
    'fourSeasonsWalnutPanel',
    'fourSeasonsTravertineWall',
    'fourSeasonsBronzeScreen',
  );
  children.push(child(receptionDesk, [7.6, 0, -1.5], [0, -Math.PI * 0.5, 0]));
  parts.push(
    // Dark walnut + woven bronze mesh screen wall behind reception
    box([0.28, 7.8, 7.6], 'fourSeasonsWalnutPanel', { pos: [11.62, 3.9, -1.5] }),
    box([0.14, 7.4, 1.8], 'fourSeasonsBronzeMesh', { pos: [11.42, 3.7, -5.0] }),
  );
  for (const [hx, hy, hz, hr] of [
    [7.2, 5.8, -2.8, 0.65],
    [7.8, 5.1, -1.4, 0.85],
    [7.3, 6.2, -0.1, 0.58],
  ] as const) {
    parts.push(
      cylinder(0.02, 0.02, 9.2 - hy, 5, 'fourSeasonsBronzeScreen', {
        pos: [hx, (9.2 + hy) * 0.5, hz],
      }),
      cylinder(hr, hr, 0.08, 12, 'fourSeasonsBronzeScreen', { pos: [hx, hy, hz] }),
      cylinder(hr * 0.88, hr * 0.88, 0.09, 12, 'lampBulb', { pos: [hx, hy, hz] }),
    );
  }

  // East wall asymmetric arched dark-walnut elevator portal + wing relief art (z = +5.2)
  parts.push(
    box([0.45, 5.0, 3.6], 'fourSeasonsWalnutPanel', { pos: [11.55, 2.5, 5.2] }),
    box([0.2, 4.1, 2.3], 'fourSeasonsPlasterSoffit', { pos: [11.42, 2.15, 5.2] }),
    box([0.18, 0.14, 2.2], 'lampBulb', { pos: [11.34, 0.16, 5.2] }),
    box([0.22, 0.14, 2.4], 'fourSeasonsBronzeScreen', { pos: [11.36, 4.25, 5.2] }),
    // Framed black-and-white monochrome wing/feather relief artwork beside portal
    box([0.14, 2.45, 1.85], 'fourSeasonsWingArt', { pos: [11.68, 3.0, 8.6] }),
  );

  // Northeast wall: Illuminated Gilded Books & vertical-fin sculptural display vitrine (z = -7.2)
  parts.push(
    box([0.55, 4.4, 5.2], 'fourSeasonsWalnutPanel', { pos: [11.45, 2.45, -7.2] }),
    box([0.18, 3.9, 4.6], 'fourSeasonsGildedBooks', { pos: [11.18, 2.45, -7.2] }),
    box([0.62, 0.16, 5.3], 'fourSeasonsBronzeScreen', { pos: [11.42, 4.65, -7.2] }),
  );

  // Lounge Seating (east-center south, clear of x = 0 center aisle): oatmeal linen sofa/chairs over dark rug
  parts.push(
    box([5.2, 0.03, 5.2], 'fourSeasonsDarkRug', { pos: [4.8, 0.015, 5.2], receiveShadow: true }),
    // Low plush oatmeal linen sofa
    box([1.05, 0.42, 3.2], 'fourSeasonsOatmealLinen', { pos: [6.8, 0.25, 5.2] }),
    box([0.26, 0.56, 3.2], 'fourSeasonsOatmealLinen', { pos: [7.22, 0.62, 5.2] }),
    // Round dark-metal & stone coffee table
    cylinder(0.9, 0.9, 0.1, 10, 'fourSeasonsTravertineWall', { pos: [5.0, 0.44, 5.2] }),
    cylinder(0.68, 0.72, 0.36, 10, 'castIron', { pos: [5.0, 0.18, 5.2] }),
    // Tall stacked brushed-brass rectangular block floor sculpture beside lounge
    box([0.58, 0.9, 0.58], 'barclayBrass', { pos: [7.0, 0.45, 2.8] }),
    box([0.46, 0.85, 0.46], 'goldAccent', { pos: [7.0, 1.32, 2.8], rot: [0, 0.35, 0] }),
    box([0.36, 0.7, 0.36], 'barclayBrass', { pos: [7.0, 2.08, 2.8], rot: [0, 0.78, 0] }),
  );
  colliders.push(
    collider([6.8, 0.42, 5.2], [0.56, 0.42, 1.62]),
    collider([5.0, 0.28, 5.2], [0.92, 0.28, 0.92]),
    collider([7.0, 1.2, 2.8], [0.35, 1.2, 0.35]),
  );
  const linenChair = createLobbyArmchairBlueprint('fourSeasonsOatmealLinen', 'fourSeasonsDarkOak');
  children.push(
    child(linenChair, [4.6, 0, 2.9], [0, 0.1, 0]),
    child(linenChair, [4.6, 0, 7.5], [0, Math.PI - 0.1, 0]),
  );

  // Walkable sculptural floating grand staircase (14 risers of 0.228m -> y = 3.2m mezzanine)
  const stairSteps = 14;
  const stepRise = 3.2 / stairSteps;
  const stepDepth = 0.4;
  const stairWidth = 6.2;
  for (let i = 0; i < stairSteps; i += 1) {
    const topY = (i + 1) * stepRise;
    const zCenter = -5.0 - i * stepDepth;
    parts.push(
      box([stairWidth, 0.12, stepDepth + 0.05], 'fourSeasonsTravertineWall', {
        pos: [0, topY - 0.06, zCenter],
        receiveShadow: true,
      }),
      // Smooth sculpted pale cream plaster underside soffit fascia
      box([stairWidth * 0.96, 0.1, stepDepth * 0.96], 'fourSeasonsPlasterSoffit', {
        pos: [0, topY - 0.17, zCenter + 0.06],
      }),
    );
    colliders.push(
      collider([0, topY * 0.5, zCenter], [stairWidth * 0.5, topY * 0.5, stepDepth * 0.5]),
    );
  }
  // Dark-bronze geometric lattice balustrades & monumental cascading metallic-rod waterfall chandelier
  for (const side of [-1, 1] as const) {
    parts.push(
      box([0.14, 0.98, 6.4], 'fourSeasonsBronzeScreen', {
        pos: [side * 3.18, 2.15, -7.6],
        rot: [0.51, 0, 0],
      }),
    );
    for (const rz of [-5.8, -7.2, -8.6, -10.0]) {
      parts.push(
        cylinder(0.032, 0.032, 6.4, 6, 'fourSeasonsBronzeScreen', {
          pos: [side * 3.18, 5.8, rz],
        }),
      );
    }
    colliders.push(collider([side * 3.18, 2.0, -7.6], [0.16, 2.0, 2.85]));
  }
  // Cascading metallic-rod waterfall chandelier suspended down double-height stairwell void
  for (let i = 0; i < 20; i += 1) {
    const angle = (i / 20) * Math.PI * 2;
    const rad = i % 2 === 0 ? 1.55 : 0.9;
    const rodLen = 2.4 + (i % 5) * 0.85;
    parts.push(
      cylinder(0.025, 0.025, rodLen, 5, i % 3 === 0 ? 'goldAccent' : 'fourSeasonsBronzeScreen', {
        pos: [Math.cos(angle) * rad, 9.2 - rodLen * 0.5, -7.6 + Math.sin(angle) * rad * 0.7],
      }),
    );
  }
  // Organic dark metallic boulder sculpture on pale stone plinth beside stair foot
  parts.push(
    box([1.35, 0.42, 1.35], 'fourSeasonsTravertineWall', { pos: [-4.8, 0.21, -5.2] }),
    dodecahedron(0.62, 'castIron', { pos: [-4.8, 0.92, -5.2], scale: [1.15, 0.85, 0.95] }),
  );
  colliders.push(collider([-4.8, 0.75, -5.2], [0.7, 0.75, 0.7]));

  // Mezzanine overlook balcony (y = 3.2m, z = -10.4..-12.8, trimmed to xL >= -8.9)
  parts.push(
    box([20.7, 0.34, 2.5], 'fourSeasonsDarkOak', { pos: [1.45, 3.03, -11.6], receiveShadow: true }),
    box([5.4, 1.0, 0.08], 'barclayGlass', { pos: [-6.0, 3.7, -10.4] }),
    box([5.4, 0.08, 0.14], 'fourSeasonsBronzeScreen', { pos: [-6.0, 4.22, -10.4] }),
    box([8.4, 1.0, 0.08], 'barclayGlass', { pos: [7.4, 3.7, -10.4] }),
    box([8.4, 0.08, 0.14], 'fourSeasonsBronzeScreen', { pos: [7.4, 4.22, -10.4] }),
  );
  colliders.push(
    collider([1.45, 3.03, -11.6], [10.35, 0.17, 1.25]),
    collider([-6.0, 3.75, -10.4], [2.7, 0.55, 0.12]),
    collider([7.4, 3.75, -10.4], [4.2, 0.55, 0.12]),
  );

  // West Portal Header into CUT by Wolfgang Puck (x = -9.2, z in [-3.6, +3.6] wide open!)
  parts.push(
    box([0.75, 4.65, 0.42], 'fourSeasonsBronzeScreen', { pos: [-9.05, 2.325, -3.72] }),
    box([0.75, 4.65, 0.42], 'fourSeasonsBronzeScreen', { pos: [-9.05, 2.325, 3.72] }),
    box([0.78, 0.34, 7.86], 'fourSeasonsBronzeScreen', { pos: [-9.05, 4.68, 0] }),
    box([0.14, 4.45, 0.65], 'cutCrimsonVelvet', { pos: [-9.42, 2.225, -3.3] }),
    box([0.14, 4.45, 0.65], 'cutCrimsonVelvet', { pos: [-9.42, 2.225, 3.3] }),
    plane(
      3.6,
      0.86,
      {
        sign: {
          label: 'CUT',
          bg: '#5e141e',
          fg: '#f2dec0',
          subtitle: 'BY WOLFGANG PUCK · 99 CHURCH ST',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-8.88, 5.42, 0], rot: [0, Math.PI * 0.5, 0] },
    ),
  );

  // 27 Barclay St exit framing (open center x in [-2.25, +2.25] meets hinged exterior doors)
  parts.push(
    box([1.55, 4.1, 0.22], 'barclayGlass', { pos: [-3.025, 2.05, 12.68] }),
    box([1.55, 4.1, 0.22], 'barclayGlass', { pos: [3.025, 2.05, 12.68] }),
    box([0.22, 4.15, 0.28], 'fourSeasonsBronzeScreen', { pos: [-3.8, 2.075, 12.6] }),
    box([0.22, 4.15, 0.28], 'fourSeasonsBronzeScreen', { pos: [-2.25, 2.075, 12.6] }),
    box([0.22, 4.15, 0.28], 'fourSeasonsBronzeScreen', { pos: [2.25, 2.075, 12.6] }),
    box([0.22, 4.15, 0.28], 'fourSeasonsBronzeScreen', { pos: [3.8, 2.075, 12.6] }),
    box([8.0, 0.34, 0.48], 'fourSeasonsBronzeScreen', { pos: [0, 4.22, 12.56] }),
    plane(
      4.2,
      0.82,
      {
        sign: {
          label: 'FOUR SEASONS',
          bg: '#201c18',
          fg: '#e3cca0',
          subtitle: '27 BARCLAY STREET',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [0, 4.95, 12.58], rot: [0, Math.PI, 0] },
    ),
  );

  // =========================================================================
  // 2. WALKABLE WEST WING — CUT BY WOLFGANG PUCK (x in [-22.1, -9.2], z in [-12.5, +12.5])
  // =========================================================================
  parts.push(
    // Versailles / chevron walnut parquet floor
    box([12.9, 0.5, 25.0], 'cutParquetFloor', { pos: [-15.65, -0.25, 0], receiveShadow: true }),
    // Perimeter charcoal millwork walls (west = Church St facade at x = -22.1)
    box([0.6, 7.6, 25.6], 'cutCharcoalMillwork', { pos: [-22.1, 3.8, 0], receiveShadow: true }),
    box([13.2, 7.6, 0.6], 'cutCharcoalMillwork', { pos: [-15.6, 3.8, -12.6], receiveShadow: true }),
    box([13.2, 7.6, 0.6], 'cutCharcoalMillwork', { pos: [-15.6, 3.8, 12.6], receiveShadow: true }),
    // Dark matte charcoal ceiling (south bar & main dining) + faux gold-leaf coffered ceiling (north semi-private)
    box([13.2, 0.4, 17.5], 'cutCharcoalMillwork', { pos: [-15.6, 7.4, 3.8], castShadow: false }),
    box([13.2, 0.4, 7.8], 'cutGoldLeafCeiling', { pos: [-15.6, 7.4, -8.8], castShadow: false }),
  );
  colliders.push(
    collider([-15.65, -0.25, 0], [6.45, 0.25, 12.5]),
    collider([-22.1, 3.8, 0], [0.35, 3.8, 12.8]),
    collider([-15.6, 3.8, -12.6], [6.6, 3.8, 0.35]),
    collider([-15.6, 3.8, 12.6], [6.6, 3.8, 0.35]),
  );

  // Church Street West Wall (x = -21.75): 99 Church St doors + crimson velvet (Bar) & mustard silk (Dining) drapes
  parts.push(
    // 99 Church Street double bronze doors on axis with Four Seasons archway (z = 0)
    box([0.22, 4.1, 2.8], 'fourSeasonsLobbyGlow', { pos: [-21.72, 2.05, 0.0] }),
    box([0.16, 3.9, 2.6], 'fourSeasonsGlass', { pos: [-21.64, 2.05, 0.0] }),
    box([0.2, 4.1, 0.14], 'castIron', { pos: [-21.62, 2.05, 0.0] }),
    box([0.1, 0.9, 0.08], 'goldAccent', { pos: [-21.54, 1.4, -0.2] }),
    box([0.1, 0.9, 0.08], 'goldAccent', { pos: [-21.54, 1.4, 0.2] }),
    plane(
      2.6,
      0.66,
      {
        sign: {
          label: '99 CHURCH ST',
          bg: '#1c1614',
          fg: '#ebd09a',
          subtitle: 'CUT BY WOLFGANG PUCK',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-21.56, 4.75, 0.0], rot: [0, Math.PI * 0.5, 0] },
    ),
  );
  // Tall dusk-lit Church St windows framed by floor-to-ceiling crimson velvet (south) & mustard silk (north)
  for (const wz of [4.8, 9.2]) {
    parts.push(
      box([0.18, 5.2, 2.8], 'fourSeasonsLobbyGlow', { pos: [-21.72, 3.2, wz] }),
      box([0.12, 5.0, 2.6], 'fourSeasonsGlass', { pos: [-21.66, 3.2, wz] }),
      box([0.16, 5.0, 0.1], 'castIron', { pos: [-21.62, 3.2, wz] }),
      box([0.16, 0.1, 2.66], 'castIron', { pos: [-21.62, 2.4, wz] }),
      box([0.16, 0.1, 2.66], 'castIron', { pos: [-21.62, 4.1, wz] }),
      box([0.18, 0.14, 2.74], 'castIron', { pos: [-21.62, 5.7, wz] }),
      box([0.18, 0.14, 2.74], 'castIron', { pos: [-21.62, 0.7, wz] }),
      box([0.24, 6.2, 0.72], 'cutCrimsonVelvet', { pos: [-21.56, 3.1, wz - 1.55] }),
      box([0.24, 6.2, 0.72], 'cutCrimsonVelvet', { pos: [-21.56, 3.1, wz + 1.55] }),
    );
  }
  for (const wz of [-4.8, -9.2]) {
    parts.push(
      box([0.18, 5.2, 2.8], 'fourSeasonsLobbyGlow', { pos: [-21.72, 3.2, wz] }),
      box([0.12, 5.0, 2.6], 'fourSeasonsGlass', { pos: [-21.66, 3.2, wz] }),
      box([0.16, 5.0, 0.1], 'castIron', { pos: [-21.62, 3.2, wz] }),
      box([0.16, 0.1, 2.66], 'castIron', { pos: [-21.62, 2.4, wz] }),
      box([0.16, 0.1, 2.66], 'castIron', { pos: [-21.62, 4.1, wz] }),
      box([0.18, 0.14, 2.74], 'castIron', { pos: [-21.62, 5.7, wz] }),
      box([0.18, 0.14, 2.74], 'castIron', { pos: [-21.62, 0.7, wz] }),
      box([0.24, 6.2, 0.72], 'cutMustardSilk', { pos: [-21.56, 3.1, wz - 1.55] }),
      box([0.24, 6.2, 0.72], 'cutMustardSilk', { pos: [-21.56, 3.1, wz + 1.55] }),
    );
  }

  // SOUTH-WEST BAR & LOUNGE (z in [+3.0, +11.5]): long bar, burgundy stools, pleated gold backbar & wavy crimson neon
  parts.push(
    box([6.6, 1.06, 1.2], 'fourSeasonsWalnutPanel', { pos: [-16.8, 0.53, 7.6] }),
    box([6.8, 0.12, 1.4], 'fourSeasonsTravertineWall', { pos: [-16.8, 1.12, 7.6] }),
    // Pleated champagne-gold glowing 3-tier backbar bottle display behind bar
    box([6.0, 3.4, 0.28], 'cutGoldBackbar', { pos: [-16.8, 2.95, 10.6] }),
    box([6.4, 0.24, 0.42], 'barclayBrass', { pos: [-16.8, 4.72, 10.6] }),
    // Iconic Claude Leveque-inspired wavy vertical crimson neon light tubes flanking backbar
    box([0.16, 4.4, 0.16], 'cutCrimsonNeon', { pos: [-20.15, 3.1, 10.5], rot: [0, 0, 0.14] }),
    box([0.16, 4.4, 0.16], 'cutCrimsonNeon', { pos: [-13.45, 3.1, 10.5], rot: [0, 0, -0.14] }),
    // South wall rare vellum-bound library bookshelves
    box([3.2, 3.8, 0.48], 'fourSeasonsGildedBooks', { pos: [-11.4, 2.1, 11.95] }),
  );
  colliders.push(collider([-16.8, 0.6, 7.6], [3.4, 0.6, 0.7]));
  // 5 burgundy velvet barstools + twin leather/brass bar lamps
  for (let i = 0; i < 5; i += 1) {
    const sx = -19.2 + i * 1.2;
    parts.push(
      cylinder(0.05, 0.08, 0.68, 6, 'barclayBrass', { pos: [sx, 0.34, 6.5] }),
      cylinder(0.24, 0.24, 0.14, 8, 'cutCrimsonVelvet', { pos: [sx, 0.72, 6.5] }),
      box([0.46, 0.28, 0.08], 'cutCrimsonVelvet', { pos: [sx, 0.9, 6.3] }),
    );
    colliders.push(propCollider([sx, 0.52, 6.45], [0.25, 0.52, 0.25]));
  }
  for (const lx of [-18.9, -14.7]) {
    parts.push(
      cylinder(0.07, 0.1, 0.34, 6, 'barclayBrass', { pos: [lx, 1.35, 7.6] }),
      cylinder(0.16, 0.2, 0.18, 6, 'lampBulb', { pos: [lx, 1.56, 7.6] }),
    );
  }

  // NORTH-WEST MAIN DINING ROOM: tufted burgundy banquette, fiery art lightboxes, tables, wine wall & open kitchen
  parts.push(
    // Long deep-burgundy tufted leather banquette along inner east wall (x = -10.2)
    box([1.1, 0.48, 6.6], 'cutBurgundyLeather', { pos: [-10.2, 0.24, -7.5] }),
    box([0.28, 0.96, 6.6], 'cutBurgundyLeather', { pos: [-9.7, 0.72, -7.5] }),
    // Two huge backlit fiery orange-red photographic art lightboxes above banquette
    box([0.14, 2.3, 2.8], 'cutFieryArt', { pos: [-9.6, 3.3, -5.8] }),
    box([0.14, 2.3, 2.8], 'cutFieryArt', { pos: [-9.6, 3.3, -9.2] }),
    // North wall west: Floor-to-ceiling illuminated glass wine room
    box([5.4, 4.6, 0.48], 'cutWineWall', { pos: [-18.6, 2.3, -11.98] }),
    box([5.6, 0.22, 0.56], 'barclayBrass', { pos: [-18.6, 4.68, -11.96] }),
    // North wall east: Gold-draped semi-private dining enclave with bright open kitchen pass-through window
    box([4.8, 2.2, 0.26], 'cutKitchenGlow', { pos: [-12.6, 2.6, -12.02] }),
    box([5.0, 0.2, 0.34], 'barclayBrass', { pos: [-12.6, 3.74, -11.98] }),
    box([5.0, 0.2, 0.34], 'barclayBrass', { pos: [-12.6, 1.46, -11.98] }),
    box([0.45, 5.2, 0.45], 'cutMustardSilk', { pos: [-15.2, 2.6, -11.88] }),
    box([0.45, 5.2, 0.45], 'cutMustardSilk', { pos: [-10.0, 2.6, -11.88] }),
  );
  colliders.push(collider([-10.2, 0.6, -7.5], [0.62, 0.6, 3.35]));

  // 4 square dark-wood steakhouse dining tables with warm amber table lamps & ruby velvet chairs
  for (const [tx, tz] of [
    [-14.4, -4.8],
    [-18.4, -4.8],
    [-14.4, -8.4],
    [-18.4, -8.4],
  ] as const) {
    parts.push(
      box([1.45, 0.1, 1.45], 'fourSeasonsWalnutPanel', { pos: [tx, 0.76, tz] }),
      cylinder(0.08, 0.12, 0.72, 6, 'castIron', { pos: [tx, 0.36, tz] }),
      cylinder(0.08, 0.11, 0.28, 6, 'lampBulb', { pos: [tx, 0.96, tz] }),
      box([0.52, 0.46, 0.52], 'cutCrimsonVelvet', { pos: [tx, 0.23, tz - 1.0] }),
      box([0.52, 0.46, 0.52], 'cutCrimsonVelvet', { pos: [tx, 0.23, tz + 1.0] }),
    );
    colliders.push(
      collider([tx, 0.44, tz], [0.75, 0.44, 0.75]),
      propCollider([tx, 0.28, tz - 1.0], [0.27, 0.28, 0.27]),
      propCollider([tx, 0.28, tz + 1.0], [0.27, 0.28, 0.27]),
    );
  }

  return {
    name: 'Four_Seasons_Lobby_Interior',
    parts,
    colliders,
    lights: [
      pointLight([7.6, 4.4, -1.5], 0xffe0ad, 11, 18, 1.8),
      pointLight([0, 6.4, -9.8], 0xffe4b8, 12, 22, 1.75),
      pointLight([4.8, 3.8, 5.2], 0xffd59c, 9, 16, 1.8),
      pointLight([-16.8, 4.0, 8.2], 0xff6258, 12, 18, 1.7),
      pointLight([-12.4, 4.2, -6.5], 0xff8c58, 11, 18, 1.75),
      pointLight([-16.4, 4.4, -1.0], 0xffcf94, 10, 18, 1.75),
    ],
    halos: [
      halo([10.5, 2.4, -7.2], [3.4, 2.2], 0xffd47a, 0.22),
      halo([-16.8, 3.1, 10.2], [4.2, 2.2], 0xff4c48, 0.28),
      halo([-9.8, 3.3, -7.5], [3.8, 2.0], 0xff7040, 0.24),
    ],
    children,
  };
}
