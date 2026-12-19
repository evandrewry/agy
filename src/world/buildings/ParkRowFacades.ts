import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cone,
  cylinder,
  type MeshPartSpec,
  pointedArch,
  propCollider,
  trianglePrism,
} from '@/world/core/Blueprint';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * Historic Park Row & Newspaper Row building row east of City Hall Park at uniform 0.70x scale:
 * Placed at [63.9, 0, 58.8], rotY = 0.72 rad:
 * - Local +X runs NE along Park Row Seg 1 (centerline zL = -9.0 starting at Bway & Vesey [58, 52])
 * - Local zL = 0 faces NW building line; zL = -18.0 borders City Hall Park fence
 * - Segment 2 child branches at (142.0, 0, -9.0), relRotY = +0.267 (world rotY = 0.987, len = 74.8m)
 *   straight into Park Row & Centre St / Brooklyn Bridge Ramp at [206.0, 0, -104.0].
 */
export function createParkRowFacadesBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();

  // =========================================================================
  // 1. PARK ROW SEGMENT 1: 18m BOULEVARD, SIDEWALKS, CURBS & CROSSWALKS
  // =========================================================================
  parts.push(
    // SE building-side sidewalk (zL in [-3.2, 0]) & curb
    box([148.0, 0.15, 3.2], 'sidewalkConcrete', { pos: [72.0, 0.075, -1.6], receiveShadow: true }),
    box([148.0, 0.16, 0.22], 'graniteCurb', { pos: [72.0, 0.08, -3.2] }),
    // Double yellow centerline (zL = -9.0)
    box([148.0, 0.014, 0.16], 'roadPaintYellow', { pos: [72.0, 0.008, -8.82] }),
    box([148.0, 0.014, 0.16], 'roadPaintYellow', { pos: [72.0, 0.008, -9.18] }),
    // NW park-side curb & sidewalk (zL in [-18.0, -15.2])
    box([120.0, 0.16, 0.22], 'graniteCurb', { pos: [84.0, 0.08, -15.2] }),
    box([120.0, 0.15, 2.8], 'sidewalkConcrete', {
      pos: [84.0, 0.075, -16.6],
      receiveShadow: true,
    }),
  );
  colliders.push(
    collider([82.0, 0.075, -1.6], [66.0, 0.075, 1.6]),
    collider([84.0, 0.075, -16.6], [60.0, 0.075, 1.4]),
  );

  // Crosswalks at Broadway/Ann (xL=14), Beekman St (xL=95.5) & Spruce St (xL=142.0)
  for (const cx of [14.0, 95.5, 142.0]) {
    for (let z = -14.4; z <= -4.0; z += 1.3) {
      parts.push(box([2.8, 0.015, 0.55], 'roadPaintWhite', { pos: [cx, 0.008, z] }));
    }
  }

  // Open Beekman St cross-street corridor extending SE between 33 & 38 Park Row (xL = 89..102)
  parts.push(
    box([1.6, 0.15, 36.0], 'sidewalkConcrete', { pos: [89.8, 0.075, 18.0] }),
    box([1.6, 0.15, 36.0], 'sidewalkConcrete', { pos: [101.2, 0.075, 18.0] }),
    box([0.22, 0.16, 36.0], 'graniteCurb', { pos: [90.6, 0.08, 18.0] }),
    box([0.22, 0.16, 36.0], 'graniteCurb', { pos: [100.4, 0.08, 18.0] }),
  );
  for (let z = 6.0; z <= 34.0; z += 6.5) {
    parts.push(box([0.16, 0.014, 2.6], 'roadPaintWhite', { pos: [95.5, 0.007, z] }));
  }

  for (const lx of [16, 38, 60, 82, 106, 128]) {
    children.push(child(streetLamp, [lx, 0, -2.9], [0, Math.PI, 0]));
  }
  children.push(
    child(createCornerStreetSignBlueprint('PARK ROW', 'BEEKMAN ST'), [90.2, 0, -2.9]),
    child(createCornerStreetSignBlueprint('PARK ROW', 'SPRUCE ST'), [139.2, 0, -2.9]),
  );

  // =========================================================================
  // 2. 1–11 PARK ROW (xL = 24..38, center 31.0, width 14.0)
  // =========================================================================
  const p1x = 31.0;
  parts.push(
    box([14.0, 8.0, 14.0], 'transportationLimestone', {
      pos: [p1x, 4.0, 7.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([13.8, 18.0, 13.6], 'parkRowBeauxArts', {
      pos: [p1x, 17.0, 7.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([14.4, 1.2, 14.2], 'darkMetal', { pos: [p1x, 26.2, 7.0] }),
  );
  for (const sx of [p1x - 4.0, p1x, p1x + 4.0]) {
    parts.push(box([2.8, 4.6, 0.28], 'transportationStorefront', { pos: [sx, 2.7, -0.05] }));
  }
  colliders.push(collider([p1x, 13.0, 7.0], [7.55, 13.0, 7.0]));

  // =========================================================================
  // 3. 15 PARK ROW (xL = 39..59, center 49.0, width 20.0)
  // =========================================================================
  const p15x = 49.0;
  parts.push(
    box([20.0, 8.5, 16.5], 'transportationLimestone', {
      pos: [p15x, 4.25, 8.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([4.4, 7.6, 0.45], 'barclayPlinth', { pos: [p15x, 3.8, -0.08] }),
    box([2.8, 5.4, 0.5], 'fourSeasonsLobbyGlow', { pos: [p15x, 3.0, -0.14] }),
    box([20.2, 0.85, 0.55], 'parkRowLimestone', { pos: [p15x, 8.35, -0.12] }),
    box(
      [4.0, 0.85, 0.22],
      { sign: { label: '15 PARK ROW', bg: '#1e1b18', fg: '#e3c07b' } },
      { pos: [p15x, 6.6, -0.32] },
    ),
    box([20.0, 11.5, 16.5], 'parkRowLimestone', {
      pos: [p15x, 14.25, 8.25],
      castShadow: true,
      receiveShadow: true,
    }),
    box([20.4, 1.1, 16.9], 'parkRowLimestone', { pos: [p15x, 19.9, 8.25] }),
    box([9.8, 90.0, 15.0], 'parkRowBeauxArts', {
      pos: [p15x, 65.0, 8.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([5.1, 90.0, 16.2], 'parkRowBeauxArts', {
      pos: [p15x - 7.45, 65.0, 8.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([5.1, 90.0, 16.2], 'parkRowBeauxArts', {
      pos: [p15x + 7.45, 65.0, 8.1],
      castShadow: true,
      receiveShadow: true,
    }),
    box([20.8, 2.5, 17.0], 'parkRowLimestone', { pos: [p15x, 111.25, 8.1] }),
    box([9.2, 4.4, 11.4], 'parkRowLimestone', { pos: [p15x, 114.7, 8.6] }),
  );
  for (const sx of [p15x - 7.4, p15x - 4.1, p15x + 4.1, p15x + 7.4]) {
    parts.push(
      box([2.4, 5.6, 0.35], 'barclayBronze', { pos: [sx, 3.3, -0.05] }),
      box([1.9, 5.2, 0.38], 'fourSeasonsLobbyGlow', { pos: [sx, 3.3, -0.1] }),
    );
  }
  for (const cx of [p15x - 4.1, p15x - 1.6, p15x + 1.6, p15x + 4.1]) {
    parts.push(box([0.58, 3.1, 0.55], 'woolworthCarvedStone', { pos: [cx, 13.6, -0.22] }));
  }
  for (const by of [40.0, 74.0, 108.0]) {
    parts.push(
      box([5.4, 0.9, 1.0], 'parkRowLimestone', { pos: [p15x - 7.45, by, -0.35] }),
      box([5.4, 0.9, 1.0], 'parkRowLimestone', { pos: [p15x + 7.45, by, -0.35] }),
    );
    if (by < 100) {
      parts.push(box([4.5, 0.85, 0.9], 'parkRowLimestone', { pos: [p15x, by + 4.0, 0.7] }));
    }
  }
  for (const tx of [p15x - 7.2, p15x + 7.2]) {
    parts.push(
      cylinder(2.2, 2.35, 8.5, 8, 'parkRowLimestone', { pos: [tx, 116.7, 2.9], castShadow: true }),
      cylinder(2.5, 2.5, 0.75, 8, 'parkRowLimestone', { pos: [tx, 121.2, 2.9] }),
      cylinder(1.0, 2.25, 3.8, 8, 'woolworthVerdigris', { pos: [tx, 123.5, 2.9] }),
      cylinder(0.85, 0.85, 1.3, 8, 'lampBulb', { pos: [tx, 126.0, 2.9] }),
      cone(1.05, 2.6, 8, 'woolworthVerdigris', { pos: [tx, 127.9, 2.9] }),
      cylinder(0.14, 0.22, 1.2, 6, 'goldAccent', { pos: [tx, 129.8, 2.9] }),
    );
  }
  colliders.push(collider([p15x, 24.0, 8.25], [10.55, 24.0, 8.25]));

  // =========================================================================
  // 4. 25 PARK ROW (xL = 60..76, center 68.0, width 16.0)
  // =========================================================================
  const p25x = 68.0;
  parts.push(
    box([16.0, 15.0, 15.5], 'fourSeasonsLimestone', {
      pos: [p25x, 7.5, 7.75],
      castShadow: true,
      receiveShadow: true,
    }),
    box([16.0, 109.0, 15.5], 'parkRowArtDeco', {
      pos: [p25x, 69.5, 7.75],
      castShadow: true,
      receiveShadow: true,
    }),
    box([13.0, 24.0, 13.0], 'parkRowArtDeco', { pos: [p25x, 136.0, 8.6], castShadow: true }),
    box([9.8, 20.0, 10.6], 'parkRowArtDeco', { pos: [p25x, 158.0, 9.6], castShadow: true }),
    box([7.2, 4.5, 8.4], 'woolworthLanternGlow', { pos: [p25x, 170.25, 9.8] }),
  );
  for (const fx of [p25x - 6.0, p25x - 2.0, p25x + 2.0, p25x + 6.0]) {
    parts.push(box([0.9, 109.0, 0.7], 'parkRowLimestone', { pos: [fx, 69.5, -0.22] }));
  }
  for (const sx of [p25x - 4.8, p25x, p25x + 4.8]) {
    parts.push(
      box([3.4, 7.2, 0.36], 'barclayBronze', { pos: [sx, 4.4, -0.08] }),
      box([2.8, 6.4, 0.42], 'fourSeasonsLobbyGlow', { pos: [sx, 4.4, -0.14] }),
    );
  }
  colliders.push(collider([p25x, 24.0, 7.75], [8.55, 24.0, 7.75]));

  // =========================================================================
  // 5. 33 PARK ROW / 1 BEEKMAN (xL = 77..89, center 83.0, width 12.0)
  // =========================================================================
  const p33x = 83.0;
  parts.push(
    box([12.0, 10.0, 14.0], 'darkMetal', {
      pos: [p33x, 5.0, 7.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([12.2, 0.55, 14.2], 'parkRowCopperScreen', { pos: [p33x, 10.0, 7.0] }),
    box([11.2, 86.0, 13.2], 'fourSeasonsGlass', { pos: [p33x, 53.0, 7.5], castShadow: true }),
    box([1.2, 86.0, 13.6], 'parkRowRedBrick', { pos: [p33x + 5.2, 53.0, 7.3] }),
    box([7.2, 6.0, 8.8], 'darkMetal', { pos: [p33x, 99.0, 8.2] }),
  );
  for (const sx of [p33x - 3.6, p33x, p33x + 3.6]) {
    parts.push(
      box([2.5, 6.4, 0.3], 'fourSeasonsLobbyGlow', { pos: [sx, 3.8, 0.04] }),
      box([2.5, 6.4, 0.16], 'fourSeasonsGlass', { pos: [sx, 3.8, -0.1] }),
    );
  }
  for (const cx of [p33x - 4.2, p33x - 1.4, p33x + 1.4, p33x + 3.8]) {
    parts.push(box([0.38, 86.0, 0.95], 'parkRowCopperScreen', { pos: [cx, 53.0, 0.55] }));
  }
  for (let ly = 16; ly <= 92; ly += 9.5) {
    parts.push(box([11.6, 0.48, 0.8], 'parkRowCopperScreen', { pos: [p33x, ly, 0.65] }));
  }
  colliders.push(collider([p33x, 24.0, 7.0], [6.55, 24.0, 7.0]));

  // =========================================================================
  // 6. 38 PARK ROW (POTTER BUILDING: xL = 102..120, center 111.0, width 18.0)
  // =========================================================================
  const p38x = 111.0;
  parts.push(
    box([18.0, 8.8, 16.0], 'castIron', {
      pos: [p38x, 4.4, 8.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([18.4, 0.7, 16.4], 'parkRowTerracotta', { pos: [p38x, 8.8, 8.0] }),
    box([18.0, 39.2, 16.0], 'parkRowRedBrick', {
      pos: [p38x, 28.4, 8.0],
      castShadow: true,
      receiveShadow: true,
    }),
    cylinder(1.2, 1.25, 48.5, 8, 'parkRowTerracotta', { pos: [102.2, 24.25, 0.2] }),
    box([18.5, 0.85, 16.5], 'parkRowTerracotta', { pos: [p38x, 17.2, 8.0] }),
    box([18.5, 0.85, 16.5], 'parkRowTerracotta', { pos: [p38x, 34.0, 8.0] }),
    box([18.8, 1.4, 16.8], 'parkRowTerracotta', { pos: [p38x, 48.2, 8.0] }),
  );
  for (let i = 0; i < 4; i += 1) {
    const bayX = p38x - 6.0 + i * 4.0;
    parts.push(
      box([2.8, 6.2, 0.35], 'fourSeasonsLobbyGlow', { pos: [bayX, 3.8, -0.06] }),
      box([0.14, 6.2, 0.44], 'darkMetal', { pos: [bayX, 3.8, -0.08] }),
      box([2.8, 0.18, 0.44], 'darkMetal', { pos: [bayX, 4.9, -0.08] }),
      pointedArch(3.4, 3.4, 0.45, 'parkRowTerracotta', {
        pos: [bayX, 44.2, -0.1],
        archWidthRatio: 0.65,
        springRatio: 0.45,
        apexRatio: 0.86,
        segments: 4,
      }),
    );
  }
  for (let i = 0; i < 6; i += 1) {
    const px = p38x - 8.4 + i * 3.36;
    parts.push(
      box([0.68, 39.4, 0.45], 'parkRowTerracotta', { pos: [px, 28.5, -0.15] }),
      cone(0.58, 6.2, 6, 'parkRowTerracotta', { pos: [px, 51.8, 0.15] }),
    );
  }
  for (const gx of [p38x - 4.0, p38x + 4.0]) {
    parts.push(trianglePrism(4.6, 3.6, 1.2, 'parkRowTerracotta', { pos: [gx, 48.8, -0.35] }));
  }
  colliders.push(collider([p38x, 24.0, 8.0], [9.55, 24.0, 8.0]));

  // =========================================================================
  // 7. 41 PARK ROW (OLD NY TIMES BLDG: xL = 121..139, center 130.0, width 18.0)
  // =========================================================================
  const p41x = 130.0;
  parts.push(
    box([18.0, 8.6, 16.0], 'stPetersGranite', {
      pos: [p41x, 4.3, 8.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box(
      [4.0, 0.82, 0.22],
      { sign: { label: '41 PARK ROW', bg: '#262320', fg: '#e8dcc2' } },
      { pos: [p41x, 7.2, -0.24] },
    ),
    box([18.0, 53.4, 16.0], 'parkRowRomanesque', {
      pos: [p41x, 35.3, 8.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([18.4, 0.9, 16.4], 'parkRowLimestone', { pos: [p41x, 51.8, 8.0] }),
    box([18.6, 2.1, 16.6], 'parkRowTerracotta', { pos: [p41x, 62.9, 8.0] }),
  );
  for (let i = 0; i < 4; i += 1) {
    const bx = p41x - 6.1 + i * 4.06;
    parts.push(
      box([2.9, 6.1, 0.35], 'fourSeasonsLobbyGlow', { pos: [bx, 3.6, -0.06] }),
      box([0.14, 6.1, 0.44], 'darkMetal', { pos: [bx, 3.6, -0.08] }),
      box([2.9, 0.18, 0.44], 'darkMetal', { pos: [bx, 4.7, -0.08] }),
    );
    for (const ay of [10.0, 26.5, 41.5, 53.5]) {
      parts.push(
        pointedArch(3.4, 7.2, 0.48, 'parkRowLimestone', {
          pos: [bx, ay, -0.14],
          archWidthRatio: 0.7,
          springRatio: 0.62,
          apexRatio: 0.88,
          segments: 5,
        }),
      );
    }
  }
  for (let i = 0; i < 5; i += 1) {
    const px = p41x - 8.4 + i * 4.2;
    parts.push(box([0.78, 53.5, 0.5], 'parkRowLimestone', { pos: [px, 35.3, -0.18] }));
  }
  colliders.push(collider([p41x, 24.0, 8.0], [9.55, 24.0, 8.0]));

  // Benjamin Franklin Statue in Printing House Square triangle (xL = 145.5, zL = -2.2)
  parts.push(
    box([1.8, 0.45, 1.8], 'stPetersSmoothGranite', { pos: [145.5, 0.225, -2.2] }),
    box([1.2, 2.2, 1.2], 'stPetersSmoothGranite', { pos: [145.5, 1.55, -2.2] }),
    cylinder(0.32, 0.42, 1.85, 8, 'cityHallBronze', { pos: [145.5, 3.55, -2.2] }),
    cylinder(0.22, 0.26, 0.48, 8, 'cityHallBronze', { pos: [145.5, 4.7, -2.2] }),
  );
  colliders.push(propCollider([145.5, 1.8, -2.2], [0.9, 1.8, 0.9]));

  // =========================================================================
  // 8. PARK ROW SEGMENT 2: PRINTING HOUSE SQ -> CENTRE ST / BROOKLYN BRIDGE
  //    Origin local (142.0, 0, -9.0), relRotY = +0.267 (world rotY = 0.987, len = 74.8m)
  //    End point: world [206.0, 0, -104.0] — exact Brooklyn Bridge & Centre St junction!
  // =========================================================================
  const seg2Parts: MeshPartSpec[] = [
    // Double yellow centerline (zL2 = 0)
    box([75.0, 0.014, 0.16], 'roadPaintYellow', { pos: [37.5, 0.008, -0.18] }),
    box([75.0, 0.014, 0.16], 'roadPaintYellow', { pos: [37.5, 0.008, 0.18] }),
    // East & West curbs and sidewalks (18m ROW: curbs at ±6.2, outer sidewalks ±9.0)
    box([75.0, 0.15, 2.8], 'sidewalkConcrete', { pos: [37.5, 0.075, 7.6], receiveShadow: true }),
    box([75.0, 0.16, 0.22], 'graniteCurb', { pos: [37.5, 0.08, 6.2] }),
    box([75.0, 0.15, 2.8], 'sidewalkConcrete', { pos: [37.5, 0.075, -7.6], receiveShadow: true }),
    box([75.0, 0.16, 0.22], 'graniteCurb', { pos: [37.5, 0.08, -6.2] }),
    // 1 Pace Plaza / Pace University (kept low in front so BB ramp & towers stay clear)
    box([34.0, 24.0, 14.0], 'paceConcrete', {
      pos: [27.0, 12.0, 17.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([28.0, 34.0, 12.0], 'paceConcrete', { pos: [30.0, 17.0, 29.0] }),
    // Printing House Square security fence closing north side of Park Row Seg 2
    box([72.0, 1.35, 0.14], 'castIron', { pos: [36.0, 0.85, -9.0] }),
  ];
  for (let z = -5.4; z <= 5.4; z += 1.3) {
    seg2Parts.push(box([2.8, 0.015, 0.55], 'roadPaintWhite', { pos: [66.0, 0.008, z] }));
  }
  const seg2Children: BlueprintChild[] = [
    child(streetLamp, [16.0, 0, 6.6], [0, Math.PI, 0]),
    child(streetLamp, [42.0, 0, 6.6], [0, Math.PI, 0]),
    child(streetLamp, [64.0, 0, 6.6], [0, Math.PI, 0]),
    child(createCornerStreetSignBlueprint('PARK ROW', 'CENTRE ST'), [68.0, 0, -6.8]),
  ];
  children.push(
    child(
      {
        name: 'Park_Row_Segment_2_And_Pace',
        parts: seg2Parts,
        colliders: [
          collider([37.5, 0.075, 7.6], [37.5, 0.075, 1.4]),
          collider([37.5, 0.075, -7.6], [37.5, 0.075, 1.4]),
          collider([36.0, 6.0, -9.0], [37.5, 6.0, 0.45]),
          collider([27.0, 12.0, 17.0], [17.4, 12.0, 7.2]),
        ],
        children: seg2Children,
      },
      [142.0, 0, -9.0],
      [0, 0.267, 0],
    ),
  );

  return {
    name: 'Park_Row_Historic_Facades',
    parts,
    colliders,
    children,
  };
}
