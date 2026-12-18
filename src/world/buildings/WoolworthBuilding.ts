import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  cone,
  cylinder,
  dodecahedron,
  halo,
  type MeshPartSpec,
  octahedron,
  plane,
  pointedArch,
  pointLight,
  trianglePrism,
} from '@/world/core/Blueprint';
import { createGothicArchBayBlueprint } from '@/world/prefabs/GothicArchBay';
import { createGothicFlyingButtressBlueprint } from '@/world/prefabs/GothicFlyingButtress';
import {
  createGothicGargoyleBlueprint,
  createGothicOwlBlueprint,
} from '@/world/prefabs/GothicGargoyle';
import { createGothicPinnacleBlueprint } from '@/world/prefabs/GothicPinnacle';

/**
 * The Woolworth Building (233 Broadway / 1–15 Barclay St — "The Cathedral of Commerce"):
 * - Monumental rusticated limestone lower base (floors 1–4) with triple pointed Gothic
 *   entrance arches, dark-bronze rose tracery, carved owl & eagle crests, 4th-story balustrade,
 *   and street-visible projecting sentinel gargoyles
 * - 5th–26th floor glazed ivory terracotta shaft with diagonal diamond-section piers, belt
 *   courses, bronze spandrels, and 27th-story projecting ogee canopies
 * - West wing standing-seam copper pavilion roof + 30th–53rd story Broadway cathedral tower
 *   braced by double flying buttresses, crocket corner tourelles, and oversized guardians
 * - 3-tier verdigris & gold-leaf spire with gabled dormers and glowing octagonal lantern
 */
export function createWoolworthBuildingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const children: BlueprintChild[] = [];

  const grandArch = createGothicArchBayBlueprint('grand');
  const narrowArch = createGothicArchBayBlueprint('narrow');
  const storefrontArch = createGothicArchBayBlueprint('storefront');
  const gargoyle = createGothicGargoyleBlueprint();
  const owl = createGothicOwlBlueprint();
  const tallPinnacle = createGothicPinnacleBlueprint('tall');
  const compactPinnacle = createGothicPinnacleBlueprint('compact');
  const flyingButtress = createGothicFlyingButtressBlueprint();

  // =========================================================================
  // 1. FLOORS 1–4 MONUMENTAL LIMESTONE BASE (y = 0..15.2m)
  // =========================================================================
  // Solid recessed podium backing so triple-arch bays have authentic deep reveals
  parts.push(
    box([33.2, 15.2, 19.2], 'woolworthBaseLimestone', {
      pos: [30.6, 7.6, -20.8],
      castShadow: true,
      receiveShadow: true,
    }),
    // Upper spandrel masonry walls above Barclay retail & grand portals
    box([14.4, 7.8, 1.0], 'woolworthBaseLimestone', { pos: [21.2, 11.3, -10.45] }),
    box([19.4, 4.0, 1.0], 'woolworthBaseLimestone', { pos: [38.1, 13.2, -10.45] }),
    // Broadway east header wall above triple Broadway arches
    box([1.0, 4.0, 19.8], 'woolworthBaseLimestone', { pos: [47.4, 13.2, -20.2] }),
    // Continuous 4th-story carved stone cornice collar
    box([34.8, 0.9, 21.2], 'woolworthCarvedStone', { pos: [31.0, 14.95, -20.2] }),
  );

  // Barclay Street West Retail Gothic Arcade (x = 16.8, 21.2, 25.6)
  for (const sx of [16.8, 21.2, 25.6]) {
    children.push(child(storefrontArch, [sx, 0, -10.25]));
  }

  // Barclay Street East Grand Triple-Arch Entrance (aligned beneath Broadway tower at x = 37.0)
  children.push(
    child(narrowArch, [30.8, 0, -10.25]),
    child(grandArch, [37.0, 0, -10.2]),
    child(narrowArch, [43.2, 0, -10.25]),
  );

  // Carved heraldic eagle-and-shield crest + Woolworth nameplate + flanking owls at Barclay Portal
  parts.push(
    plane(
      3.6,
      0.72,
      {
        sign: {
          label: 'WOOLWORTH',
          bg: '#241c14',
          fg: '#e8c77a',
          subtitle: '233 BROADWAY · EST. 1913',
        },
      },
      { pos: [37.0, 4.2, -9.9] },
    ),
    box([1.15, 1.38, 0.28], 'woolworthCobaltGold', { pos: [37.0, 12.6, -9.84] }),
    dodecahedron(0.42, 'goldAccent', { pos: [37.0, 12.65, -9.65], scale: [1.0, 1.3, 0.7] }),
    box([1.85, 0.42, 0.16], 'goldAccent', { pos: [36.2, 12.85, -9.68], rot: [0, 0, 0.35] }),
    box([1.85, 0.42, 0.16], 'goldAccent', { pos: [37.8, 12.85, -9.68], rot: [0, 0, -0.35] }),
  );
  for (const ox of [33.4, 40.6]) {
    children.push(child(owl, [ox, 10.6, -9.85]));
  }

  // East Broadway Elevation Grand Triple Arcade + crest facing City Hall Park
  children.push(
    child(narrowArch, [47.65, 0, -14.2], [0, Math.PI * 0.5, 0]),
    child(grandArch, [47.7, 0, -20.2], [0, Math.PI * 0.5, 0]),
    child(narrowArch, [47.65, 0, -26.2], [0, Math.PI * 0.5, 0]),
    child(owl, [47.95, 10.6, -16.8], [0, Math.PI * 0.5, 0]),
    child(owl, [47.95, 10.6, -23.6], [0, Math.PI * 0.5, 0]),
  );
  parts.push(
    box([0.28, 1.38, 1.15], 'woolworthCobaltGold', { pos: [47.98, 12.6, -20.2] }),
    dodecahedron(0.42, 'goldAccent', { pos: [48.16, 12.65, -20.2], scale: [0.7, 1.3, 1.0] }),
  );

  // 4th-Floor Balcony Balustrade, Entrance Pier Finials & Street-Visible Sentinel Gargoyles
  parts.push(
    box([34.8, 0.24, 0.28], 'woolworthCarvedStone', { pos: [31.0, 16.05, -9.68] }),
    box([0.28, 0.24, 21.0], 'woolworthCarvedStone', { pos: [48.32, 16.05, -20.2] }),
  );
  for (let bx = 14.5; bx <= 47.5; bx += 2.2) {
    parts.push(box([0.28, 0.72, 0.28], 'woolworthCarvedStone', { pos: [bx, 15.6, -9.68] }));
  }
  for (let bz = -29.8; bz <= -10.6; bz += 2.4) {
    parts.push(box([0.28, 0.72, 0.28], 'woolworthCarvedStone', { pos: [48.32, 15.6, bz] }));
  }

  for (const gx of [14.8, 27.6, 33.4, 40.6, 46.8]) {
    children.push(child(gargoyle, [gx, 15.1, -9.65]));
  }
  for (const gz of [-11.0, -17.0, -23.4, -29.4]) {
    children.push(child(gargoyle, [48.35, 15.1, gz], [0, Math.PI * 0.5, 0]));
  }
  for (const fx of [27.6, 33.4, 40.6, 46.8]) {
    children.push(child(compactPinnacle, [fx, 15.4, -9.75], undefined, 0.78));
  }

  // =========================================================================
  // 2. FLOORS 5–26 TERRACOTTA SHAFT, DIAGONAL PIERS & BELT COURSES (y = 15.2..112m)
  // =========================================================================
  parts.push(
    box([34.0, 96.8, 20.4], 'woolworthShaftLower', {
      pos: [31.0, 63.6, -20.2],
      castShadow: true,
      receiveShadow: true,
    }),
  );

  // Diagonal protruding diamond-section vertical piers along Barclay St & Broadway
  for (const pxPos of [14.8, 19.2, 23.6, 28.0, 32.5, 37.0, 41.5, 46.0]) {
    parts.push(
      box([1.15, 96.8, 1.15], 'woolworthIvory', {
        pos: [pxPos, 63.6, -9.9],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }
  for (const pzPos of [-11.4, -15.8, -20.2, -24.6, -29.0]) {
    parts.push(
      box([1.15, 96.8, 1.15], 'woolworthIvory', {
        pos: [48.1, 63.6, pzPos],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }

  // Horizontal belt courses (9th, 14th, 19th, 24th floors) & bronze spandrel bands (25th–26th)
  for (const by of [34.0, 52.0, 70.0, 88.0]) {
    parts.push(box([34.7, 0.9, 21.1], 'woolworthCarvedStone', { pos: [31.0, by, -20.2] }));
  }
  for (const sy of [92.5, 96.5]) {
    parts.push(box([34.3, 1.1, 20.7], 'woolworthDarkBronze', { pos: [31.0, sy, -20.2] }));
  }

  // =========================================================================
  // 3. FLOORS 27–30 OGEE CANOPIES, 27TH-STORY GARGOYLES & WEST COPPER PAVILION
  // =========================================================================
  for (const cx of [17.0, 21.4, 25.8, 30.2, 34.7, 39.2, 43.7]) {
    parts.push(
      box([3.2, 6.2, 0.2], 'woolworthCobaltGold', { pos: [cx, 103.6, -9.95] }),
      pointedArch(4.2, 8.2, 0.75, 'woolworthCarvedStone', {
        pos: [cx, 100.2, -9.75],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.92,
      }),
    );
  }
  for (const cz of [-13.6, -18.0, -22.4, -26.8]) {
    parts.push(
      box([0.2, 6.2, 3.2], 'woolworthCobaltGold', { pos: [48.05, 103.6, cz] }),
      pointedArch(4.2, 8.2, 0.75, 'woolworthCarvedStone', {
        pos: [48.25, 100.2, cz],
        rot: [0, Math.PI * 0.5, 0],
        archWidthRatio: 0.72,
        springRatio: 0.56,
        apexRatio: 0.92,
      }),
    );
  }

  // 30th-Floor Heavy Gothic Cornice Shoulder
  parts.push(box([35.0, 2.0, 21.4], 'woolworthCarvedStone', { pos: [31.0, 112.4, -20.2] }));

  // Overscaled 27th-Story Projecting Gargoyles & West Wing Cresting Pinnacles
  for (const gx of [14.8, 28.0, 37.0, 46.0]) {
    children.push(child(gargoyle, [gx, 111.5, -9.45], undefined, 1.75));
  }
  for (const gz of [-15.8, -24.6]) {
    children.push(child(gargoyle, [48.55, 111.5, gz], [0, Math.PI * 0.5, 0], 1.75));
  }
  for (const pxPos of [14.8, 21.4, 26.0]) {
    children.push(child(compactPinnacle, [pxPos, 113.4, -9.8]));
  }

  // West Wing Verdigris & Gold Copper Gable Pavilion (x in [14.2..26.4], y = 113.4..125m)
  parts.push(
    trianglePrism(20.4, 11.0, 12.2, 'woolworthVerdigrisGold', {
      pos: [14.2, 113.4, -20.2],
      rot: [0, Math.PI * 0.5, 0],
    }),
    box([12.4, 0.7, 0.7], 'goldAccent', { pos: [20.3, 124.5, -20.2] }),
    // South dormer gable facing Barclay Street
    trianglePrism(4.6, 5.2, 3.8, 'woolworthVerdigrisGold', { pos: [20.3, 114.4, -14.2] }),
    pointedArch(3.4, 4.8, 0.6, 'woolworthCarvedStone', { pos: [20.3, 113.4, -10.35] }),
  );
  children.push(
    child(tallPinnacle, [15.4, 113.4, -11.4], undefined, 0.72),
    child(tallPinnacle, [15.4, 113.4, -29.0], undefined, 0.72),
  );

  // =========================================================================
  // 4. FLOORS 30–53 EASTERN CATHEDRAL TOWER, BUTTRESSES & OCTAGONAL CROWN
  // =========================================================================
  // Floors 30–45 Tower Shaft (x = 37.0, z = -20.2, y = 112..154m)
  parts.push(
    box([21.0, 42.0, 19.6], 'woolworthShaftUpper', {
      pos: [37.0, 133.0, -20.2],
      castShadow: true,
    }),
  );
  for (const tx of [27.4, 32.2, 37.0, 41.8, 46.6]) {
    parts.push(
      box([1.05, 42.0, 1.05], 'woolworthIvory', {
        pos: [tx, 133.0, -10.35],
        rot: [0, Math.PI * 0.25, 0],
      }),
      box([1.05, 42.0, 1.05], 'woolworthIvory', {
        pos: [tx, 133.0, -30.05],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }
  for (const tz of [-11.0, -15.6, -20.2, -24.8, -29.4]) {
    parts.push(
      box([1.05, 42.0, 1.05], 'woolworthIvory', {
        pos: [47.55, 133.0, tz],
        rot: [0, Math.PI * 0.25, 0],
      }),
      box([1.05, 42.0, 1.05], 'woolworthIvory', {
        pos: [26.45, 133.0, tz],
        rot: [0, Math.PI * 0.25, 0],
      }),
    );
  }

  // 4 Double-Tier Flying Buttresses bracing the 30th-story Tower Base
  children.push(
    child(flyingButtress, [37.0, 113.4, -10.5], undefined, 1.35),
    child(flyingButtress, [37.0, 113.4, -29.9], [0, Math.PI, 0], 1.35),
    child(flyingButtress, [47.4, 113.4, -20.2], [0, Math.PI * 0.5, 0], 1.35),
    child(flyingButtress, [26.6, 113.4, -20.2], [0, -Math.PI * 0.5, 0], 1.35),
  );

  // 45th-Floor Setback Watchtower Pinnacles & Corner Gargoyles
  parts.push(box([21.8, 1.6, 20.4], 'woolworthCarvedStone', { pos: [37.0, 154.0, -20.2] }));
  const corners45: readonly [number, number, number][] = [
    [27.2, -11.0, -Math.PI * 0.25],
    [46.8, -11.0, Math.PI * 0.25],
    [27.2, -29.4, -Math.PI * 0.75],
    [46.8, -29.4, Math.PI * 0.75],
  ];
  for (const [cx, cz, cornerYaw] of corners45) {
    children.push(
      child(tallPinnacle, [cx, 154.2, cz], undefined, 1.15),
      child(gargoyle, [cx, 153.4, cz], [0, cornerYaw, 0], 2.2),
    );
  }

  // Floors 46–50 Setback (16.6 x 18.0 x 15.6) + Deep Lancet Arches & Upper Flying Buttresses
  parts.push(
    box([16.6, 18.0, 15.6], 'woolworthShaftUpper', { pos: [37.0, 163.0, -20.2] }),
    pointedArch(12.6, 15.5, 0.85, 'woolworthCarvedStone', { pos: [37.0, 155.0, -12.15] }),
    pointedArch(12.6, 15.5, 0.85, 'woolworthCarvedStone', {
      pos: [37.0, 155.0, -28.25],
      rot: [0, Math.PI, 0],
    }),
    pointedArch(12.0, 15.5, 0.85, 'woolworthCarvedStone', {
      pos: [45.55, 155.0, -20.2],
      rot: [0, Math.PI * 0.5, 0],
    }),
    pointedArch(12.0, 15.5, 0.85, 'woolworthCarvedStone', {
      pos: [28.45, 155.0, -20.2],
      rot: [0, -Math.PI * 0.5, 0],
    }),
  );
  children.push(
    child(flyingButtress, [37.0, 154.6, -12.4], undefined, 1.05),
    child(flyingButtress, [37.0, 154.6, -28.0], [0, Math.PI, 0], 1.05),
    child(flyingButtress, [45.2, 154.6, -20.2], [0, Math.PI * 0.5, 0], 1.05),
    child(flyingButtress, [28.8, 154.6, -20.2], [0, -Math.PI * 0.5, 0], 1.05),
  );

  // Floors 51–53 Octagonal Belvedere Crown + Four Tall Corner Tourelles & Guardians
  parts.push(
    cylinder(8.2, 8.6, 12.0, 8, 'woolworthIvory', {
      pos: [37.0, 178.0, -20.2],
      rot: [0, Math.PI * 0.125, 0],
    }),
    cylinder(8.9, 8.9, 1.4, 8, 'woolworthCarvedStone', {
      pos: [37.0, 184.2, -20.2],
      rot: [0, Math.PI * 0.125, 0],
    }),
  );
  for (let i = 0; i < 8; i += 1) {
    const theta = (i / 8) * Math.PI * 2;
    parts.push(
      box([1.8, 7.6, 0.5], 'woolworthCobaltGold', {
        pos: [37.0 + Math.sin(theta) * 7.85, 178.0, -20.2 + Math.cos(theta) * 7.85],
        rot: [0, theta, 0],
      }),
    );
  }
  const corners52: readonly [number, number, number][] = [
    [29.2, -12.4, -Math.PI * 0.25],
    [44.8, -12.4, Math.PI * 0.25],
    [29.2, -28.0, -Math.PI * 0.75],
    [44.8, -28.0, Math.PI * 0.75],
  ];
  for (const [cx, cz, cornerYaw] of corners52) {
    children.push(
      child(tallPinnacle, [cx, 172.0, cz], undefined, 1.45),
      child(gargoyle, [cx, 183.5, cz], [0, cornerYaw, 0], 2.3),
    );
  }

  // =========================================================================
  // 5. THREE-TIER VERDIGRIS & GOLD-LEAF SPIRE CROWN (y = 184..230m)
  // =========================================================================
  parts.push(
    // Tier 1 steep 4-sided pyramid with gilded cresting bands
    cone(10.8, 26.0, 4, 'woolworthVerdigrisGold', {
      pos: [37.0, 197.5, -20.2],
      rot: [0, Math.PI * 0.25, 0],
    }),
    // Tier 2 glowing octagonal observation lantern + mullions
    cylinder(3.4, 3.8, 6.2, 8, 'woolworthLanternGlow', {
      pos: [37.0, 211.8, -20.2],
      rot: [0, Math.PI * 0.125, 0],
    }),
    cone(4.1, 10.5, 8, 'woolworthVerdigrisGold', {
      pos: [37.0, 220.0, -20.2],
      rot: [0, Math.PI * 0.125, 0],
    }),
    // Tier 3 gold-leaf summit needle & orb finial
    cylinder(0.22, 0.75, 5.5, 6, 'goldAccent', { pos: [37.0, 227.5, -20.2] }),
    octahedron(0.75, 'goldAccent', { pos: [37.0, 230.4, -20.2] }),
  );

  // Projecting gabled spire dormers + Tier 2 lantern ribs around the 4 cardinal faces
  const dormerAngles = [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5];
  for (const angle of dormerAngles) {
    parts.push(
      pointedArch(3.4, 5.8, 2.2, 'woolworthCarvedStone', {
        pos: [37.0 + Math.sin(angle) * 5.8, 187.0, -20.2 + Math.cos(angle) * 5.8],
        rot: [0, angle, 0],
      }),
      trianglePrism(3.4, 3.6, 2.4, 'woolworthVerdigrisGold', {
        pos: [37.0 + Math.sin(angle) * 4.5, 192.4, -20.2 + Math.cos(angle) * 4.5],
        rot: [0, angle, 0],
      }),
    );
  }
  for (let i = 0; i < 8; i += 1) {
    const theta = (i / 8) * Math.PI * 2 + Math.PI * 0.125;
    parts.push(
      box([0.42, 6.4, 0.42], 'woolworthIvory', {
        pos: [37.0 + Math.sin(theta) * 3.65, 211.8, -20.2 + Math.cos(theta) * 3.65],
      }),
    );
  }

  return {
    name: 'Woolworth_Building',
    parts,
    colliders: [collider([31.0, 12.0, -20.2], [17.0, 12.0, 10.2])],
    lights: [pointLight([37.0, 6.2, -8.2], 0xffcc7a, 16, 22, 1.35)],
    halos: [halo([37.0, 230.4, -20.2], [5.8, 5.8], 0xffe09c, 0.68)],
    children,
  };
}
