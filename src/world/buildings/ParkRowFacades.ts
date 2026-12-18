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
  trianglePrism,
} from '@/world/core/Blueprint';
import { createStreetLampBlueprint } from '@/world/prefabs/StreetLamp';
import { createCornerStreetSignBlueprint } from '@/world/prefabs/StreetSignPost';

/**
 * Historic Park Row & Newspaper Row building row east of City Hall Park:
 * Local +X runs NE along Park Row, local -Z faces NW toward City Hall Park:
 * - Park Row sidewalk, granite curb, double yellow line, crosswalks & Bishop Crook streetlamps
 * - 1–11 Park Row corner anchor, 15 Park Row (1899 twin copper-domed cupolas),
 *   25 Park Row (50-story Art Deco setback tower), 33 Park Row (copper loggia fins),
 *   38 Park Row (Potter Building red brick & terracotta spires),
 *   41 Park Row (Old NY Times Romanesque limestone arches),
 *   Printing House Square Ben Franklin statue & 1 Pace Plaza low north anchor.
 */
export function createParkRowFacadesBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];
  const streetLamp = createStreetLampBlueprint();

  // =========================================================================
  // 1. PARK ROW STREET, EAST SIDEWALK, CURB, CROSSWALKS & STREETLAMPS
  // =========================================================================
  parts.push(
    box([140.0, 0.15, 3.2], 'sidewalkConcrete', { pos: [55.0, 0.075, -1.6], receiveShadow: true }),
    box([140.0, 0.16, 0.22], 'graniteCurb', { pos: [55.0, 0.08, -3.2] }),
    box([140.0, 0.014, 0.16], 'roadPaintYellow', { pos: [55.0, 0.008, -9.22] }),
    box([140.0, 0.014, 0.16], 'roadPaintYellow', { pos: [55.0, 0.008, -9.58] }),
  );
  colliders.push(collider([48.0, 0.075, -1.6], [63.0, 0.075, 1.6]));

  // Beekman St (x=48.5) & Spruce St (x=86.0) crosswalks
  for (const cx of [48.5, 86.0]) {
    for (let z = -14.4; z <= -4.2; z += 1.3) {
      parts.push(box([2.8, 0.015, 0.55], 'roadPaintWhite', { pos: [cx, 0.008, z] }));
    }
  }

  for (const lx of [4, 24, 44, 66, 86, 108]) {
    children.push(child(streetLamp, [lx, 0, -3.0], [0, Math.PI, 0]));
  }
  children.push(
    child(createCornerStreetSignBlueprint('PARK ROW', 'BEEKMAN ST'), [46.5, 0, -2.9]),
    child(createCornerStreetSignBlueprint('PARK ROW', 'SPRUCE ST'), [84.0, 0, -2.9]),
  );

  // =========================================================================
  // 2. 1–11 PARK ROW (SW CORNER COMMERCIAL ANCHOR)
  // =========================================================================
  parts.push(
    box([11.5, 8.0, 13.0], 'transportationLimestone', {
      pos: [-4.25, 4.0, 6.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box([11.3, 18.0, 12.6], 'parkRowBeauxArts', {
      pos: [-4.25, 17.0, 6.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([11.8, 1.2, 13.2], 'darkMetal', { pos: [-4.25, 26.2, 6.5] }),
  );
  for (const sx of [-7.5, -4.25, -1.0]) {
    parts.push(box([2.6, 4.6, 0.28], 'transportationStorefront', { pos: [sx, 2.7, -0.05] }));
  }
  colliders.push(collider([-4.25, 13.0, 6.5], [5.75, 13.0, 6.5]));

  // =========================================================================
  // 3. 15 PARK ROW (1899 BEAUX-ARTS TWIN-CUPOLA LANDMARK)
  // =========================================================================
  const p15x = 11.0;
  parts.push(
    // Floors 1–2 dark granite & bronze commercial base
    box([18.0, 8.5, 16.0], 'transportationLimestone', {
      pos: [p15x, 4.25, 8.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([4.2, 7.6, 0.45], 'barclayPlinth', { pos: [p15x, 3.8, -0.08] }),
    box([2.6, 5.4, 0.5], 'fourSeasonsLobbyGlow', { pos: [p15x, 3.0, -0.14] }),
    box([18.2, 0.85, 0.55], 'parkRowLimestone', { pos: [p15x, 8.35, -0.12] }),
    box(
      [3.8, 0.85, 0.22],
      { sign: { label: '15 PARK ROW', bg: '#1e1b18', fg: '#e3c07b' } },
      { pos: [p15x, 6.6, -0.32] },
    ),
    // Floors 3–5 rusticated limestone podium + J. Massey Rhind caryatid brackets
    box([18.0, 11.5, 16.0], 'parkRowLimestone', {
      pos: [p15x, 14.25, 8.0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([18.4, 1.1, 16.4], 'parkRowLimestone', { pos: [p15x, 19.9, 8.0] }),
    // Floors 6–26 recessed center shaft & twin projecting outer pavilions
    box([8.8, 90.0, 14.6], 'parkRowBeauxArts', {
      pos: [p15x, 65.0, 8.4],
      castShadow: true,
      receiveShadow: true,
    }),
    box([4.6, 90.0, 15.8], 'parkRowBeauxArts', {
      pos: [p15x - 6.7, 65.0, 7.9],
      castShadow: true,
      receiveShadow: true,
    }),
    box([4.6, 90.0, 15.8], 'parkRowBeauxArts', {
      pos: [p15x + 6.7, 65.0, 7.9],
      castShadow: true,
      receiveShadow: true,
    }),
    // Crowning cornice & 27th-floor center attic
    box([18.8, 2.5, 16.6], 'parkRowLimestone', { pos: [p15x, 111.25, 7.9] }),
    box([8.4, 4.4, 11.0], 'parkRowLimestone', { pos: [p15x, 114.7, 8.5] }),
  );

  for (const sx of [p15x - 6.8, p15x - 3.8, p15x + 3.8, p15x + 6.8]) {
    parts.push(box([2.2, 5.6, 0.35], 'barclayBronze', { pos: [sx, 3.3, -0.05] }));
    parts.push(box([1.8, 5.2, 0.38], 'fourSeasonsLobbyGlow', { pos: [sx, 3.3, -0.1] }));
  }

  // 4 sculpted female caryatid console brackets along floor 3–4
  for (const cx of [p15x - 3.8, p15x - 1.5, p15x + 1.5, p15x + 3.8]) {
    parts.push(box([0.58, 3.1, 0.55], 'woolworthCarvedStone', { pos: [cx, 13.6, -0.22] }));
  }

  // Ornate projecting balconies at floors 10, 18, and 26
  for (const by of [40.0, 74.0, 108.0]) {
    parts.push(box([5.0, 0.9, 1.0], 'parkRowLimestone', { pos: [p15x - 6.7, by, -0.35] }));
    parts.push(box([5.0, 0.9, 1.0], 'parkRowLimestone', { pos: [p15x + 6.7, by, -0.35] }));
    if (by < 100) {
      parts.push(box([4.2, 0.85, 0.9], 'parkRowLimestone', { pos: [p15x, by + 4.0, 0.7] }));
    }
  }

  // Twin 4-story octagonal Baroque cupolas crowned by verdigris copper domes
  for (const tx of [p15x - 6.5, p15x + 6.5]) {
    parts.push(
      cylinder(2.2, 2.35, 8.5, 8, 'parkRowLimestone', { pos: [tx, 116.7, 2.8], castShadow: true }),
      cylinder(2.5, 2.5, 0.75, 8, 'parkRowLimestone', { pos: [tx, 121.2, 2.8] }),
      cylinder(1.0, 2.25, 3.8, 8, 'woolworthVerdigris', { pos: [tx, 123.5, 2.8] }),
      cylinder(0.85, 0.85, 1.3, 8, 'lampBulb', { pos: [tx, 126.0, 2.8] }),
      cone(1.05, 2.6, 8, 'woolworthVerdigris', { pos: [tx, 127.9, 2.8] }),
      cylinder(0.14, 0.22, 1.2, 6, 'goldAccent', { pos: [tx, 129.8, 2.8] }),
    );
  }
  colliders.push(collider([p15x, 24.0, 8.0], [9.0, 24.0, 8.0]));

  // =========================================================================
  // 4. 25 PARK ROW (COOKFOX 50-STORY ART DECO SETBACK TOWER)
  // =========================================================================
  const p25x = 27.5;
  parts.push(
    box([14.0, 15.0, 15.0], 'fourSeasonsLimestone', {
      pos: [p25x, 7.5, 7.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box([14.0, 109.0, 15.0], 'parkRowArtDeco', {
      pos: [p25x, 69.5, 7.5],
      castShadow: true,
      receiveShadow: true,
    }),
    // Art Deco cascading garden setbacks & glowing crown penthouse
    box([11.4, 24.0, 12.6], 'parkRowArtDeco', {
      pos: [p25x, 136.0, 8.4],
      castShadow: true,
    }),
    box([8.6, 20.0, 10.2], 'parkRowArtDeco', {
      pos: [p25x, 158.0, 9.4],
      castShadow: true,
    }),
    box([6.6, 4.5, 8.0], 'woolworthLanternGlow', { pos: [p25x, 170.25, 9.6] }),
  );
  // Fluted vertical Art Deco limestone pilasters & bronze ground bays
  for (const fx of [p25x - 5.4, p25x - 1.8, p25x + 1.8, p25x + 5.4]) {
    parts.push(box([0.9, 109.0, 0.7], 'parkRowLimestone', { pos: [fx, 69.5, -0.22] }));
  }
  for (const sx of [p25x - 4.2, p25x, p25x + 4.2]) {
    parts.push(box([3.1, 7.2, 0.36], 'barclayBronze', { pos: [sx, 4.4, -0.08] }));
    parts.push(box([2.5, 6.4, 0.42], 'fourSeasonsLobbyGlow', { pos: [sx, 4.4, -0.14] }));
  }
  colliders.push(collider([p25x, 24.0, 7.5], [7.0, 24.0, 7.5]));

  // =========================================================================
  // 5. 33 PARK ROW / 1 BEEKMAN (PATINATED COPPER FIN LOGGIA TOWER)
  // =========================================================================
  const p33x = 40.0;
  parts.push(
    box([10.0, 10.0, 13.0], 'darkMetal', {
      pos: [p33x, 5.0, 6.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box([10.2, 0.55, 13.2], 'parkRowCopperScreen', { pos: [p33x, 10.0, 6.5] }),
    box([9.2, 86.0, 12.2], 'fourSeasonsGlass', {
      pos: [p33x, 53.0, 7.0],
      castShadow: true,
    }),
    box([1.2, 86.0, 12.6], 'parkRowRedBrick', { pos: [p33x + 4.4, 53.0, 6.8] }),
    box([6.4, 6.0, 8.2], 'darkMetal', { pos: [p33x, 99.0, 8.0] }),
  );
  for (const sx of [p33x - 3.1, p33x, p33x + 3.1]) {
    parts.push(
      box([2.2, 6.4, 0.3], 'fourSeasonsLobbyGlow', { pos: [sx, 3.8, 0.04] }),
      box([2.2, 6.4, 0.16], 'fourSeasonsGlass', { pos: [sx, 3.8, -0.1] }),
    );
  }
  // Perforated vertical patinated-copper brise-soleil screens facing City Hall Park
  for (const cx of [p33x - 3.6, p33x - 1.2, p33x + 1.2, p33x + 3.2]) {
    parts.push(box([0.36, 86.0, 0.95], 'parkRowCopperScreen', { pos: [cx, 53.0, 0.55] }));
  }
  for (let ly = 16; ly <= 92; ly += 9.5) {
    parts.push(box([9.6, 0.48, 0.8], 'parkRowCopperScreen', { pos: [p33x, ly, 0.65] }));
  }
  colliders.push(collider([p33x, 24.0, 6.5], [5.0, 24.0, 6.5]));

  // =========================================================================
  // 6. 38 PARK ROW (POTTER BUILDING — 1886 RED BRICK & TERRACOTTA)
  //    Beekman St open cross-street vista lies between x = 45.0 and x = 52.0
  // =========================================================================
  const p38x = 59.5;
  parts.push(
    // 2-story dark cast-iron commercial base (y = 0..8.8m)
    box([15.0, 8.8, 15.0], 'castIron', {
      pos: [p38x, 4.4, 7.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box([15.4, 0.7, 15.4], 'parkRowTerracotta', { pos: [p38x, 8.8, 7.5] }),
    // Floors 3–11 Queen Anne red brick shaft (y = 8.8..48.0m)
    box([15.0, 39.2, 15.0], 'parkRowRedBrick', {
      pos: [p38x, 28.4, 7.5],
      castShadow: true,
      receiveShadow: true,
    }),
    // 270-degree rounded terracotta corner turret on Park Row & Beekman corner
    cylinder(1.15, 1.2, 48.5, 8, 'parkRowTerracotta', { pos: [52.2, 24.25, 0.2] }),
    // Terracotta belt courses at floors 4, 8, and overhanging roofline cornice
    box([15.5, 0.85, 15.5], 'parkRowTerracotta', { pos: [p38x, 17.2, 7.5] }),
    box([15.5, 0.85, 15.5], 'parkRowTerracotta', { pos: [p38x, 34.0, 7.5] }),
    box([15.8, 1.4, 15.8], 'parkRowTerracotta', { pos: [p38x, 48.2, 7.5] }),
  );
  // Cast-iron ground arcade glazing with mullions + upper terracotta gable arches
  for (let i = 0; i < 4; i += 1) {
    const bayX = p38x - 5.1 + i * 3.4;
    parts.push(
      box([2.5, 6.2, 0.35], 'fourSeasonsLobbyGlow', { pos: [bayX, 3.8, -0.06] }),
      box([0.14, 6.2, 0.44], 'darkMetal', { pos: [bayX, 3.8, -0.08] }),
      box([2.5, 0.18, 0.44], 'darkMetal', { pos: [bayX, 4.9, -0.08] }),
      pointedArch(3.1, 3.4, 0.45, 'parkRowTerracotta', {
        pos: [bayX, 44.2, -0.1],
        archWidthRatio: 0.65,
        springRatio: 0.45,
        apexRatio: 0.86,
        segments: 4,
      }),
    );
  }
  for (let i = 0; i < 6; i += 1) {
    const px = p38x - 7.1 + i * 2.84;
    parts.push(
      box([0.65, 39.4, 0.45], 'parkRowTerracotta', { pos: [px, 28.5, -0.15] }),
      cone(0.55, 6.2, 6, 'parkRowTerracotta', { pos: [px, 51.8, 0.15] }),
    );
  }
  // Ornate Queen Anne triangular gables
  for (const gx of [p38x - 3.4, p38x + 3.4]) {
    parts.push(trianglePrism(4.2, 3.6, 1.2, 'parkRowTerracotta', { pos: [gx, 48.8, -0.35] }));
  }
  colliders.push(collider([p38x, 24.0, 7.5], [7.5, 24.0, 7.5]));

  // =========================================================================
  // 7. 41 PARK ROW (OLD NY TIMES BUILDING — 1889 ROMANESQUE REVIVAL)
  // =========================================================================
  const p41x = 74.7;
  parts.push(
    // Heavy 2-story Maine granite base
    box([15.0, 8.6, 15.0], 'stPetersGranite', {
      pos: [p41x, 4.3, 7.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box(
      [3.8, 0.82, 0.22],
      { sign: { label: '41 PARK ROW', bg: '#262320', fg: '#e8dcc2' } },
      { pos: [p41x, 7.2, -0.24] },
    ),
    // Floors 3–16 rusticated Indiana limestone shaft & top arcade parapet
    box([15.0, 53.4, 15.0], 'parkRowRomanesque', {
      pos: [p41x, 35.3, 7.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box([15.4, 0.9, 15.4], 'parkRowLimestone', { pos: [p41x, 51.8, 7.5] }),
    box([15.6, 2.1, 15.6], 'parkRowTerracotta', { pos: [p41x, 62.9, 7.5] }),
  );
  // 4 monumental Romanesque arched bays with projecting limestone piers & stacked tier arches
  for (let i = 0; i < 4; i += 1) {
    const bx = p41x - 5.2 + i * 3.46;
    parts.push(
      box([2.6, 6.1, 0.35], 'fourSeasonsLobbyGlow', { pos: [bx, 3.6, -0.06] }),
      box([0.14, 6.1, 0.44], 'darkMetal', { pos: [bx, 3.6, -0.08] }),
      box([2.6, 0.18, 0.44], 'darkMetal', { pos: [bx, 4.7, -0.08] }),
    );
    for (const ay of [10.0, 26.5, 41.5, 53.5]) {
      parts.push(
        pointedArch(3.1, 7.2, 0.48, 'parkRowLimestone', {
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
    const px = p41x - 7.1 + i * 3.55;
    parts.push(box([0.75, 53.5, 0.5], 'parkRowLimestone', { pos: [px, 35.3, -0.18] }));
  }
  colliders.push(collider([p41x, 24.0, 7.5], [7.5, 24.0, 7.5]));

  // =========================================================================
  // 8. PRINTING HOUSE SQUARE BEN FRANKLIN STATUE & 1 PACE PLAZA (LOW NORTH ANCHOR)
  // =========================================================================
  parts.push(
    // Benjamin Franklin Statue in Printing House Square triangle (keeps Brooklyn Bridge skyline clear)
    box([1.8, 0.45, 1.8], 'stPetersSmoothGranite', { pos: [86.0, 0.225, -4.5] }),
    box([1.2, 2.2, 1.2], 'stPetersSmoothGranite', { pos: [86.0, 1.55, -4.5] }),
    cylinder(0.32, 0.42, 1.85, 8, 'cityHallBronze', { pos: [86.0, 3.55, -4.5] }),
    cylinder(0.22, 0.26, 0.48, 8, 'cityHallBronze', { pos: [86.0, 4.7, -4.5] }),
    // Low front podium for 1 Pace Plaza so both Brooklyn Bridge towers stay in full view
    box([18.0, 24.0, 15.0], 'paceConcrete', {
      pos: [99.0, 12.0, 7.5],
      castShadow: true,
      receiveShadow: true,
    }),
    box([16.0, 36.0, 12.0], 'paceConcrete', { pos: [101.0, 18.0, 21.0] }),
  );
  colliders.push(collider([99.0, 12.0, 7.5], [9.0, 12.0, 7.5]));

  return {
    name: 'Park_Row_Historic_Facades',
    parts,
    colliders,
    children,
  };
}
