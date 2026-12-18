import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cylinder,
  halo,
  type MeshPartSpec,
  plane,
  pointLight,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import {
  createChurchPewBlueprint,
  createInteriorChandelierBlueprint,
  createVotiveCandleStandBlueprint,
} from '@/world/prefabs/InteriorFurniture';

/**
 * St. Peter's Roman Catholic Church (22 Barclay St) Interior:
 * Historic Greek Revival nave with cream plaster & checkered marble floor,
 * crimson center runner, fluted Ionic colonnades, dark oak pews, stained-glass lancets,
 * rear choir/pipe organ loft, walkable 3-step Beaux-Arts sanctuary with 1789 Crucifixion
 * altarpiece, flanking side altars, and votive candle stands.
 */
export function createStPetersChurchInteriorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];

  // Checkered marble nave floor (y = 0) + crimson center aisle runner
  parts.push(
    box([22.0, 0.5, 34.0], 'churchMarbleCheckered', {
      pos: [0, -0.25, 0],
      receiveShadow: true,
    }),
    box([3.4, 0.03, 25.0], 'churchSanctuaryCarpet', {
      pos: [0, 0.015, 2.2],
      receiveShadow: true,
    }),
  );
  colliders.push(collider([0, -0.25, 0], [11.0, 0.25, 17.0]));

  // Cream neoclassical plaster perimeter walls
  parts.push(
    box([22.6, 12.2, 0.6], 'churchCreamPlaster', { pos: [0, 6.1, -17.1], receiveShadow: true }),
    box([22.6, 12.2, 0.6], 'churchCreamPlaster', { pos: [0, 6.1, 17.1], receiveShadow: true }),
    box([0.6, 12.2, 34.6], 'churchCreamPlaster', { pos: [-11.1, 6.1, 0], receiveShadow: true }),
    box([0.6, 12.2, 34.6], 'churchCreamPlaster', { pos: [11.1, 6.1, 0], receiveShadow: true }),
  );
  colliders.push(
    collider([0, 6.0, -17.1], [11.3, 6.0, 0.35]),
    collider([0, 6.0, 17.1], [11.3, 6.0, 0.35]),
    collider([-11.1, 6.0, 0], [0.35, 6.0, 17.3]),
    collider([11.1, 6.0, 0], [0.35, 6.0, 17.3]),
  );

  // Coffered classical ceiling (castShadow: false so nave stays luminous)
  parts.push(
    box([22.2, 0.45, 34.2], 'churchCreamPlaster', { pos: [0, 12.1, 0], castShadow: false }),
  );
  for (let bz = -12.0; bz <= 12.0; bz += 6.0) {
    parts.push(
      box([13.2, 0.48, 0.55], 'churchBeauxArtsMarble', {
        pos: [0, 11.65, bz],
        castShadow: false,
      }),
    );
  }
  // Entablatures above Ionic colonnades
  for (const side of [-1, 1] as const) {
    parts.push(
      box([1.15, 0.9, 33.4], 'churchBeauxArtsMarble', {
        pos: [side * 6.4, 9.85, 0],
        castShadow: false,
      }),
      box([1.3, 0.2, 33.4], 'goldAccent', {
        pos: [side * 6.4, 10.35, 0],
        castShadow: false,
      }),
    );
  }

  // Two colonnades of 6 fluted cream Ionic columns
  for (const cz of [10.0, 5.8, 1.6, -2.6, -6.8, -11.0]) {
    for (const side of [-1, 1] as const) {
      const cx = side * 6.4;
      parts.push(
        box([1.08, 0.42, 1.08], 'churchBeauxArtsMarble', { pos: [cx, 0.21, cz] }),
        cylinder(0.38, 0.44, 8.5, 10, 'churchBeauxArtsMarble', {
          pos: [cx, 4.67, cz],
          castShadow: true,
          receiveShadow: true,
        }),
        box([1.12, 0.46, 1.04], 'churchBeauxArtsMarble', { pos: [cx, 9.15, cz] }),
        box([1.18, 0.12, 1.1], 'goldAccent', { pos: [cx, 9.42, cz] }),
      );
      colliders.push(collider([cx, 4.8, cz], [0.48, 4.8, 0.48]));
    }
  }

  // 10 dark oak pews (5 left, 5 right) scaled slightly narrower for generous center & column aisles
  const pew = createChurchPewBlueprint();
  for (const pz of [8.4, 5.4, 2.4, -0.6, -3.6]) {
    children.push(
      child(pew, [-3.85, 0, pz], undefined, [0.86, 1, 1]),
      child(pew, [3.85, 0, pz], undefined, [0.86, 1, 1]),
    );
  }

  // Glowing stained-glass lancet windows along both nave walls
  for (const wz of [7.9, 3.7, -0.5, -4.7, -8.9]) {
    for (const side of [-1, 1] as const) {
      parts.push(
        box([0.18, 5.2, 1.85], 'churchStainedGlass', { pos: [side * 10.74, 5.2, wz] }),
        box([0.24, 5.5, 0.18], 'churchBeauxArtsMarble', { pos: [side * 10.72, 5.2, wz - 0.96] }),
        box([0.24, 5.5, 0.18], 'churchBeauxArtsMarble', { pos: [side * 10.72, 5.2, wz + 0.96] }),
      );
    }
  }

  // Walkable 3-step Beaux-Arts Sanctuary (z = -10.6..-16.8, top y = 0.54m)
  for (let i = 0; i < 3; i += 1) {
    const topY = (i + 1) * 0.18;
    const stepZ = -10.4 - i * 0.48;
    parts.push(
      box([12.2, topY, 0.52], 'churchBeauxArtsMarble', {
        pos: [0, topY * 0.5, stepZ],
        receiveShadow: true,
      }),
    );
    colliders.push(collider([0, topY * 0.5, stepZ], [6.1, topY * 0.5, 0.26]));
  }
  parts.push(
    box([21.6, 0.54, 5.4], 'churchBeauxArtsMarble', {
      pos: [0, 0.27, -14.1],
      receiveShadow: true,
    }),
    // Sanctuary crimson carpet runner
    box([4.2, 0.03, 4.4], 'churchSanctuaryCarpet', { pos: [0, 0.555, -13.4] }),
  );
  colliders.push(collider([0, 0.27, -14.1], [10.8, 0.27, 2.7]));

  // 1905 Beaux-Arts Carrara marble High Altar, golden Tabernacle & 1789 Crucifixion altarpiece
  parts.push(
    // Altar base & mensa table
    box([4.4, 1.05, 1.25], 'churchBeauxArtsMarble', { pos: [0, 1.065, -14.8] }),
    box([4.7, 0.14, 1.48], 'churchBeauxArtsMarble', { pos: [0, 1.66, -14.8] }),
    // Golden Tabernacle & stepped reredos
    box([5.2, 0.85, 0.65], 'churchBeauxArtsMarble', { pos: [0, 2.15, -15.3] }),
    box([0.78, 1.05, 0.62], 'goldAccent', { pos: [0, 2.65, -15.1] }),
    box([0.16, 0.62, 0.16], 'goldAccent', { pos: [0, 3.45, -15.1] }),
    box([0.4, 0.14, 0.16], 'goldAccent', { pos: [0, 3.55, -15.1] }),
    // Reredos columns framing the 1789 Crucifixion painting
    cylinder(0.24, 0.28, 6.2, 8, 'churchBeauxArtsMarble', { pos: [-2.85, 4.6, -16.2] }),
    cylinder(0.24, 0.28, 6.2, 8, 'churchBeauxArtsMarble', { pos: [2.85, 4.6, -16.2] }),
    box([6.6, 0.55, 0.8], 'churchBeauxArtsMarble', { pos: [0, 7.95, -16.2] }),
    box([6.8, 0.18, 0.9], 'goldAccent', { pos: [0, 8.3, -16.2] }),
    // Framed 1789 Crucifixion altarpiece
    box([4.2, 5.4, 0.22], 'churchCrucifixionArt', { pos: [0, 5.1, -16.56] }),
  );
  colliders.push(collider([0, 1.3, -14.8], [2.4, 0.8, 0.8]));

  // Six altar candles flanking the Tabernacle
  for (const ax of [-2.05, -1.55, -1.05, 1.05, 1.55, 2.05]) {
    parts.push(
      cylinder(0.06, 0.09, 0.35, 6, 'goldAccent', { pos: [ax, 1.9, -14.95] }),
      cylinder(0.04, 0.04, 0.42, 6, 'churchCandleWax', { pos: [ax, 2.28, -14.95] }),
      box([0.045, 0.08, 0.045], 'churchCandleFlame', { pos: [ax, 2.54, -14.95] }),
    );
  }

  // Flanking Beaux-Arts side altars + votive candle stands (clear of columns at ±6.4, -11.0)
  for (const side of [-1, 1] as const) {
    parts.push(
      box([3.2, 1.05, 1.05], 'churchBeauxArtsMarble', { pos: [side * 7.4, 1.065, -15.4] }),
      box([3.5, 0.12, 1.24], 'goldAccent', { pos: [side * 7.4, 1.65, -15.4] }),
      box([2.2, 3.2, 0.32], 'churchBeauxArtsMarble', { pos: [side * 7.4, 3.3, -16.2] }),
      box([1.8, 2.4, 0.12], 'churchStainedGlass', { pos: [side * 7.4, 3.35, -15.98] }),
    );
    colliders.push(collider([side * 7.4, 1.2, -15.4], [1.75, 0.7, 0.65]));
  }
  const votiveStand = createVotiveCandleStandBlueprint();
  children.push(
    child(votiveStand, [-8.3, 0.54, -12.0], [0, 0.25, 0]),
    child(votiveStand, [8.3, 0.54, -12.0], [0, -0.25, 0]),
  );

  // Rear Choir & Pipe Organ Loft Balcony (y = 4.9m, z = +13.0..+16.8) above 3 entrance doors
  parts.push(
    box([21.4, 0.42, 3.8], 'churchCreamPlaster', { pos: [0, 4.9, 14.9], castShadow: false }),
    box([21.4, 1.05, 0.28], 'churchBeauxArtsMarble', { pos: [0, 5.62, 13.05] }),
    box([21.4, 0.12, 0.36], 'goldAccent', { pos: [0, 6.2, 13.05] }),
    // Pipe organ casework + gilded organ pipes
    box([6.8, 1.9, 1.4], 'churchOakPew', { pos: [0, 6.05, 15.8] }),
  );
  for (let i = -7; i <= 7; i += 1) {
    const height = 3.6 - Math.abs(i) * 0.2;
    parts.push(
      cylinder(0.11, 0.11, height, 6, 'goldAccent', {
        pos: [i * 0.4, 6.9 + height * 0.5, 15.55],
      }),
    );
  }
  // Three historic dark oak entrance/exit doors at z = +16.65
  for (const dx of [-3.9, 0, 3.9]) {
    parts.push(
      box([2.2, 3.85, 0.22], 'churchOakPew', { pos: [dx, 1.925, 16.68] }),
      box([2.6, 0.35, 0.36], 'churchBeauxArtsMarble', { pos: [dx, 3.95, 16.6] }),
    );
  }
  parts.push(
    plane(
      3.8,
      0.72,
      {
        sign: {
          label: "ST. PETER'S CHURCH",
          bg: '#211c17',
          fg: '#ebd09a',
          subtitle: 'PRESS E · BARCLAY ST',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [0, 5.62, 12.86], rot: [0, Math.PI, 0] },
    ),
  );

  // Suspended sanctuary chandeliers along the nave
  const chandelier = createInteriorChandelierBlueprint('goldAccent', 'churchCandleFlame', 10);
  for (const cz of [6.5, -0.5, -7.5]) {
    children.push(child(chandelier, [0, 8.6, cz]));
  }

  return {
    name: 'St_Peters_Church_Interior',
    parts,
    colliders,
    lights: [
      pointLight([0, 6.8, -14.2], 0xffe2a8, 14, 24, 1.75),
      pointLight([-8.5, 6.2, 2.0], 0xd9a86c, 9, 18, 1.8),
      pointLight([8.5, 6.2, 2.0], 0xd9a86c, 9, 18, 1.8),
      pointLight([0, 6.4, 13.0], 0xffd596, 10, 18, 1.8),
    ],
    halos: [
      halo([0, 5.2, -15.6], [5.2, 3.8], 0xffd47a, 0.18),
      halo([0, 2.45, -14.9], [4.0, 1.4], 0xffcc70, 0.22),
    ],
    children,
  };
}
