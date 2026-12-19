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
  trianglePrism,
} from '@/world/core/Blueprint';
import {
  createChurchPewBlueprint,
  createInteriorChandelierBlueprint,
  createVotiveCandleStandBlueprint,
} from '@/world/prefabs/InteriorFurniture';

/**
 * St. Peter's Roman Catholic Church (22 Barclay St) Interior:
 * Photo-grounded 1836 Greek Revival single-volume hall (no freestanding interior columns):
 * - Warm cream & pale taupe/grey-sage checkerboard marble aisle framed by cream side borders
 * - Fluted wall pilasters with gilded Ionic capitals & continuous slate-teal gold Latin frieze
 * - Flat plaster ceiling with two gilded starburst medallions & coved filigree lunette perimeter
 * - Three multi-tiered crystal chandeliers hung down the central axis
 * - 14 wide dark mahogany/walnut pews, flat-topped figural stained-glass windows & lantern sconces
 * - 1905 Beaux-Arts tripartite Carrara marble High Altar with green-veined frontal, pediment,
 *   paired columns, Sts. Peter & Paul niches, 1789 Crucifixion, communion rail, pulpit & ambo
 * - Chancel gilded Kilgen organ screens, pedimented side shrines (Mary & Joseph) & red votives
 * - Rear choir gallery with grand 5-bay cream-and-gold classical Kilgen pipe organ case
 */
export function createStPetersChurchInteriorBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];

  // Warm cream & pale taupe checkerboard marble floor + cream side borders + crimson runner
  parts.push(
    box([22.0, 0.5, 34.35], 'churchMarbleCheckered', {
      pos: [0, -0.25, 0.175],
      receiveShadow: true,
    }),
    box([3.0, 0.02, 27.0], 'churchBeauxArtsMarble', { pos: [-9.2, 0.01, 2.0] }),
    box([3.0, 0.02, 27.0], 'churchBeauxArtsMarble', { pos: [9.2, 0.01, 2.0] }),
    box([3.4, 0.03, 25.0], 'churchSanctuaryCarpet', { pos: [0, 0.015, 2.2], receiveShadow: true }),
  );
  colliders.push(collider([0, -0.25, 0.175], [11.0, 0.25, 17.175]));

  // Cream neoclassical plaster perimeter walls (entrance wall split for seamless doorway x in [-1.2, +1.2])
  parts.push(
    box([22.6, 12.2, 0.6], 'churchCreamPlaster', { pos: [0, 6.1, -17.1], receiveShadow: true }),
    box([10.1, 12.2, 0.6], 'churchCreamPlaster', { pos: [-6.25, 6.1, 17.1], receiveShadow: true }),
    box([10.1, 12.2, 0.6], 'churchCreamPlaster', { pos: [6.25, 6.1, 17.1], receiveShadow: true }),
    box([2.4, 8.15, 0.6], 'churchCreamPlaster', { pos: [0, 8.125, 17.1], receiveShadow: true }),
    box([0.6, 12.2, 34.6], 'churchCreamPlaster', { pos: [-11.1, 6.1, 0], receiveShadow: true }),
    box([0.6, 12.2, 34.6], 'churchCreamPlaster', { pos: [11.1, 6.1, 0], receiveShadow: true }),
  );
  colliders.push(
    collider([0, 6.0, -17.1], [11.3, 6.0, 0.35]),
    collider([-6.25, 6.0, 17.1], [5.05, 6.0, 0.35]),
    collider([6.25, 6.0, 17.1], [5.05, 6.0, 0.35]),
    collider([0, 8.125, 17.1], [1.2, 4.075, 0.35]),
    collider([-11.1, 6.0, 0], [0.35, 6.0, 17.3]),
    collider([11.1, 6.0, 0], [0.35, 6.0, 17.3]),
  );

  // Continuous slate-teal frieze with gold Latin inscription ("TV ES PETRVS...") wrapping all 4 walls
  parts.push(
    box([21.6, 0.92, 0.24], 'churchLatinFrieze', { pos: [0, 9.75, -16.68], castShadow: false }),
    box([21.6, 0.92, 0.24], 'churchLatinFrieze', { pos: [0, 9.75, 16.68], castShadow: false }),
    box([0.24, 0.92, 33.6], 'churchLatinFrieze', { pos: [-10.68, 9.75, 0], castShadow: false }),
    box([0.24, 0.92, 33.6], 'churchLatinFrieze', { pos: [10.68, 9.75, 0], castShadow: false }),
  );

  // Fluted Greek Revival wall pilasters with gilded Ionic capitals (single-volume hall: NO freestanding columns!)
  for (const pz of [10.0, 5.8, 1.6, -2.6, -6.8, -11.0]) {
    for (const side of [-1, 1] as const) {
      parts.push(
        box([0.42, 8.8, 0.88], 'churchBeauxArtsMarble', { pos: [side * 10.58, 4.6, pz] }),
        box([0.52, 0.42, 1.06], 'goldAccent', { pos: [side * 10.55, 9.1, pz] }),
      );
    }
  }

  // Flat plaster central ceiling + 2 carved gilded starburst medallions + coved filigree lunette perimeter
  parts.push(
    box([22.2, 0.45, 34.2], 'churchCreamPlaster', { pos: [0, 12.1, 0], castShadow: false }),
    box([3.2, 0.14, 3.2], 'churchCeilingMedallion', { pos: [0, 11.84, 3.8], castShadow: false }),
    box([3.2, 0.14, 3.2], 'churchCeilingMedallion', { pos: [0, 11.84, -4.6], castShadow: false }),
    // Sloped coved perimeter inlaid with uplit arched white plaster filigree lunettes
    box([2.8, 0.35, 33.6], 'churchFiligreeLunette', {
      pos: [-9.5, 11.05, 0],
      rot: [0, 0, -0.62],
      castShadow: false,
    }),
    box([2.8, 0.35, 33.6], 'churchFiligreeLunette', {
      pos: [9.5, 11.05, 0],
      rot: [0, 0, 0.62],
      castShadow: false,
    }),
    box([21.6, 0.24, 0.2], 'goldAccent', { pos: [0, 10.3, -16.6], castShadow: false }),
  );
  for (const bz of [-12.0, -4.6, 3.8, 11.2]) {
    parts.push(
      box([16.8, 0.34, 0.48], 'churchBeauxArtsMarble', {
        pos: [0, 11.72, bz],
        castShadow: false,
      }),
    );
  }

  // 14 dark mahogany/walnut pews (7 left, 7 right) keeping wide center aisle x in [-2.0, +2.0] open
  const pew = createChurchPewBlueprint();
  for (const pz of [9.6, 7.2, 4.8, 2.4, 0.0, -2.4, -4.8]) {
    children.push(
      child(pew, [-5.4, 0, pz], undefined, [1.2, 1, 1]),
      child(pew, [5.4, 0, pz], undefined, [1.2, 1, 1]),
    );
  }

  // Tall flat-topped rectangular figural stained-glass windows + warm lantern sconces between bays
  for (const wz of [7.9, 3.7, -0.5, -4.7, -8.9]) {
    for (const side of [-1, 1] as const) {
      parts.push(
        box([0.18, 5.4, 1.95], 'churchStainedGlass', { pos: [side * 10.74, 5.3, wz] }),
        box([0.24, 5.65, 0.18], 'churchBeauxArtsMarble', { pos: [side * 10.72, 5.3, wz - 1.02] }),
        box([0.24, 5.65, 0.18], 'churchBeauxArtsMarble', { pos: [side * 10.72, 5.3, wz + 1.02] }),
        // Wall lantern sconce on adjacent pilaster
        box([0.18, 0.48, 0.24], 'churchCrystalGlow', { pos: [side * 10.35, 3.6, wz + 2.1] }),
        box([0.22, 0.1, 0.28], 'goldAccent', { pos: [side * 10.35, 3.88, wz + 2.1] }),
      );
    }
  }

  // Walkable 3-step Beaux-Arts Sanctuary (z = -10.4..-16.8, top y = 0.54m)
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
    box([21.6, 0.54, 5.4], 'churchBeauxArtsMarble', { pos: [0, 0.27, -14.1], receiveShadow: true }),
    box([4.2, 0.03, 4.4], 'churchSanctuaryCarpet', { pos: [0, 0.555, -13.4] }),
    // Low white marble communion rail flanking center opening (x in [-2.5, +2.5] clear)
    box([7.1, 0.72, 0.24], 'churchBeauxArtsMarble', { pos: [-6.05, 0.9, -11.65] }),
    box([7.2, 0.1, 0.34], 'goldAccent', { pos: [-6.05, 1.3, -11.65] }),
    box([7.1, 0.72, 0.24], 'churchBeauxArtsMarble', { pos: [6.05, 0.9, -11.65] }),
    box([7.2, 0.1, 0.34], 'goldAccent', { pos: [6.05, 1.3, -11.65] }),
    // Hexagonal white marble pulpit (left) & dark wood ambo (right)
    cylinder(0.68, 0.56, 1.85, 6, 'churchBeauxArtsMarble', { pos: [-5.6, 1.46, -10.0] }),
    cylinder(0.74, 0.74, 0.12, 6, 'goldAccent', { pos: [-5.6, 2.42, -10.0] }),
    box([0.92, 1.25, 0.65], 'churchOakPew', { pos: [5.6, 1.16, -10.0] }),
    box([0.98, 0.1, 0.72], 'goldAccent', { pos: [5.6, 1.82, -10.0] }),
  );
  colliders.push(
    collider([0, 0.27, -14.1], [10.8, 0.27, 2.7]),
    collider([-6.05, 0.95, -11.65], [3.55, 0.45, 0.16]),
    collider([6.05, 0.95, -11.65], [3.55, 0.45, 0.16]),
    collider([-5.6, 1.3, -10.0], [0.7, 1.1, 0.7]),
    collider([5.6, 1.2, -10.0], [0.5, 0.75, 0.4]),
  );

  // 1905 Beaux-Arts Tripartite Carrara Marble High Altar Reredos, Green Frontal & Pediment
  parts.push(
    box([4.4, 1.05, 1.25], 'churchBeauxArtsMarble', { pos: [0, 1.065, -14.8] }),
    box([3.8, 0.82, 0.12], 'churchGreenAltarMarble', { pos: [0, 1.065, -14.16] }),
    box([4.7, 0.14, 1.48], 'churchBeauxArtsMarble', { pos: [0, 1.66, -14.8] }),
    box([5.2, 0.85, 0.65], 'churchBeauxArtsMarble', { pos: [0, 2.15, -15.3] }),
    box([0.78, 1.05, 0.62], 'goldAccent', { pos: [0, 2.65, -15.1] }),
    box([0.16, 0.62, 0.16], 'goldAccent', { pos: [0, 3.45, -15.1] }),
    box([0.4, 0.14, 0.16], 'goldAccent', { pos: [0, 3.55, -15.1] }),
    // Paired freestanding veined marble columns framing 1789 Crucifixion + Sts. Peter & Paul niches
    cylinder(0.24, 0.28, 6.2, 8, 'churchBeauxArtsMarble', { pos: [-2.65, 4.6, -16.1] }),
    cylinder(0.24, 0.28, 6.2, 8, 'churchBeauxArtsMarble', { pos: [-3.45, 4.6, -16.1] }),
    cylinder(0.24, 0.28, 6.2, 8, 'churchBeauxArtsMarble', { pos: [2.65, 4.6, -16.1] }),
    cylinder(0.24, 0.28, 6.2, 8, 'churchBeauxArtsMarble', { pos: [3.45, 4.6, -16.1] }),
    // Classical reredos entablature, triangular pediment & gilded cross finial
    box([8.4, 0.52, 0.9], 'churchBeauxArtsMarble', { pos: [0, 7.95, -16.1] }),
    box([8.6, 0.18, 1.0], 'goldAccent', { pos: [0, 8.26, -16.1] }),
    trianglePrism(8.4, 1.55, 0.85, 'churchBeauxArtsMarble', { pos: [0, 8.32, -16.52] }),
    box([0.14, 0.92, 0.14], 'goldAccent', { pos: [0, 10.25, -16.1] }),
    box([0.48, 0.14, 0.14], 'goldAccent', { pos: [0, 10.42, -16.1] }),
    // Framed 1789 Crucifixion altarpiece + white marble statue niches (Sts. Peter & Paul)
    box([4.2, 5.4, 0.22], 'churchCrucifixionArt', { pos: [0, 5.1, -16.56] }),
    cylinder(0.32, 0.36, 1.9, 8, 'churchBeauxArtsMarble', { pos: [-4.6, 3.8, -16.2] }),
    cylinder(0.32, 0.36, 1.9, 8, 'churchBeauxArtsMarble', { pos: [4.6, 3.8, -16.2] }),
  );
  colliders.push(collider([0, 1.3, -14.8], [2.4, 0.8, 0.8]));

  for (const ax of [-2.05, -1.55, -1.05, 1.05, 1.55, 2.05]) {
    parts.push(
      cylinder(0.06, 0.09, 0.35, 6, 'goldAccent', { pos: [ax, 1.9, -14.95] }),
      cylinder(0.04, 0.04, 0.42, 6, 'churchCandleWax', { pos: [ax, 2.28, -14.95] }),
      box([0.045, 0.08, 0.045], 'churchCandleFlame', { pos: [ax, 2.54, -14.95] }),
    );
  }

  // Pedimented side shrines (Virgin Mary left, St. Joseph right) + chancel gilded Kilgen organ screens
  for (const side of [-1, 1] as const) {
    parts.push(
      box([3.2, 1.05, 1.05], 'churchBeauxArtsMarble', { pos: [side * 7.6, 1.065, -15.4] }),
      box([2.8, 0.72, 0.1], 'churchGreenAltarMarble', { pos: [side * 7.6, 1.05, -14.86] }),
      box([3.5, 0.12, 1.24], 'goldAccent', { pos: [side * 7.6, 1.65, -15.4] }),
      box([2.5, 3.4, 0.34], 'churchBeauxArtsMarble', { pos: [side * 7.6, 3.4, -16.2] }),
      trianglePrism(2.8, 0.85, 0.42, 'churchBeauxArtsMarble', { pos: [side * 7.6, 5.1, -16.4] }),
      cylinder(0.28, 0.32, 1.75, 8, 'churchBeauxArtsMarble', {
        pos: [side * 7.6, 2.95, -15.95],
      }),
      // High chancel gold-painted organ pipe screen above sacristy side walls
      box([0.24, 3.2, 3.4], 'churchOakPew', { pos: [side * 10.58, 6.4, -13.6] }),
      box([0.26, 2.6, 2.8], 'goldAccent', { pos: [side * 10.52, 6.4, -13.6] }),
    );
    colliders.push(collider([side * 7.6, 1.2, -15.4], [1.75, 0.7, 0.65]));
  }
  const votiveStand = createVotiveCandleStandBlueprint();
  children.push(
    child(votiveStand, [-8.3, 0.54, -12.6], [0, 0.25, 0]),
    child(votiveStand, [8.3, 0.54, -12.6], [0, -0.25, 0]),
  );

  // Rear Choir Gallery (y = 4.9m) with 5-bay cream-and-gold classical Kilgen pipe organ case
  parts.push(
    box([21.4, 0.42, 3.8], 'churchCreamPlaster', { pos: [0, 4.9, 14.9], castShadow: false }),
    box([21.4, 1.05, 0.28], 'churchBeauxArtsMarble', { pos: [0, 5.62, 13.05] }),
    box([21.4, 0.12, 0.36], 'goldAccent', { pos: [0, 6.2, 13.05] }),
    // 5-bay cream-and-gold classical organ casework + central pediment
    box([8.4, 2.1, 1.4], 'churchBeauxArtsMarble', { pos: [0, 6.15, 15.8] }),
    trianglePrism(3.6, 1.1, 1.2, 'churchBeauxArtsMarble', { pos: [0, 10.45, 15.1] }),
  );
  for (let i = -8; i <= 8; i += 1) {
    const height = 3.8 - Math.abs(i) * 0.18;
    parts.push(
      cylinder(0.11, 0.11, height, 6, 'goldAccent', {
        pos: [i * 0.42, 7.1 + height * 0.5, 15.5],
      }),
    );
  }
  for (const dx of [-3.9, 3.9]) {
    parts.push(box([2.2, 3.85, 0.22], 'churchOakPew', { pos: [dx, 1.925, 16.68] }));
  }
  for (const dx of [-3.9, 0, 3.9]) {
    parts.push(box([2.6, 0.35, 0.36], 'churchBeauxArtsMarble', { pos: [dx, 3.95, 16.6] }));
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
          subtitle: '22 BARCLAY STREET',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [0, 5.62, 12.86], rot: [0, Math.PI, 0] },
    ),
  );

  // Three multi-tiered crystal chandeliers suspended along the central axis
  const chandelier = createInteriorChandelierBlueprint('goldAccent', 'churchCrystalGlow', 12);
  for (const cz of [8.2, 3.8, -4.6]) {
    children.push(child(chandelier, [0, 9.2, cz]));
  }

  return {
    name: 'St_Peters_Church_Interior',
    parts,
    colliders,
    lights: [
      pointLight([0, 6.8, -14.2], 0xffe2a8, 15, 24, 1.75),
      pointLight([-8.5, 6.2, 2.0], 0xd9a86c, 9, 18, 1.8),
      pointLight([8.5, 6.2, 2.0], 0xd9a86c, 9, 18, 1.8),
    ],
    halos: [
      halo([0, 5.2, -15.6], [5.2, 3.8], 0xffd47a, 0.18),
      halo([0, 2.45, -14.9], [4.0, 1.4], 0xffcc70, 0.22),
    ],
    children,
  };
}
