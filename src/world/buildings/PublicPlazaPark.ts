import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cylinder,
  type MeshPartSpec,
  PART_TAG,
  propCollider,
} from '@/world/core/Blueprint';
import { createPlazaBistroSetBlueprint } from '@/world/prefabs/BistroSet';
import {
  createCurvedPlazaBenchBlueprint,
  createParkBenchBlueprint,
} from '@/world/prefabs/ParkBench';
import { createPlazaDeskLampBlueprint } from '@/world/prefabs/PlazaDeskLamp';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';

/**
 * Walkable Through-Block Public Plaza Park (`30 Park Place / 99 Church St`, `x in [-10, +7]`, `z in [-37.2, -9.8]`):
 * Organized in three ascending north-to-south thirds connected by centered illuminated stone steps
 * and accessible sloped ADA ramps:
 * - South Third (`z in [-18.8, -9.8]`, `y = 0.19`): signature translucent glass-shingle sculpture
 *   fountain at its center, 4 Honey Locust shade trees, Bertoia cafe seating, honed granite bench,
 *   illuminated floor oculi, and framing shrub planters
 * - Middle Third (`z in [-27.8, -19.8]`, `y = 0.55`): pair of curved under-lit slatted benches in
 *   landscaped east/west alcoves, Bertoia tables, cylindrical hi-lo drinking fountain, and boom-arm lamps
 * - North Third (`z in [-37.2, -29.0]`, `y = 0.91`): raised dark-metal & cascading glass water table,
 *   grove of 3 trees, perimeter planters, bicycle hoop, and Park Place terrace overlooks
 */
export function createPublicPlazaParkBlueprint(): Blueprint {
  const southY = 0.19;
  const midY = 0.55;
  const northY = 0.91;
  const riserRise = 0.36;
  const rampLen = 2.8;
  const rampAngle = Math.atan2(riserRise, rampLen);

  const parts: MeshPartSpec[] = [
    // =========================================================================
    // 1. THREE ASCENDING TERRACE FLOORS (South 0.19m -> Middle 0.55m -> North 0.91m)
    // =========================================================================
    box([17.0, 0.08, 9.05], 'plazaPavers', {
      pos: [-1.5, southY - 0.04, -14.325],
      receiveShadow: true,
    }),
    box([17.0, 0.4, 8.05], 'plazaPavers', {
      pos: [-1.5, midY - 0.2, -23.825],
      receiveShadow: true,
    }),
    box([17.0, 0.76, 7.6], 'plazaPavers', {
      pos: [-1.5, northY - 0.38, -32.8],
      receiveShadow: true,
    }),
    // Flanking north terrace wings around the 4.8m centered Park Place stair opening
    box([6.1, 0.76, 0.6], 'plazaPavers', {
      pos: [-6.95, northY - 0.38, -36.9],
      receiveShadow: true,
    }),
    box([6.1, 0.76, 0.6], 'plazaPavers', {
      pos: [3.95, northY - 0.38, -36.9],
      receiveShadow: true,
    }),
    // Flanking Park Place granite border parapet curbs (leaving center open for stairs)
    box([6.0, 0.85, 0.35], 'fourSeasonsGranite', {
      pos: [-7.0, northY + 0.425, -37.25],
      receiveShadow: true,
    }),
    box([6.0, 0.85, 0.35], 'fourSeasonsGranite', {
      pos: [4.0, northY + 0.425, -37.25],
      receiveShadow: true,
    }),
    // 3 centered granite steps descending from north terrace (0.91m) to Park Place sidewalk (0.15m)
    box([4.8, 0.72, 0.4], 'fourSeasonsGranite', {
      pos: [-1.5, 0.36, -36.8],
      receiveShadow: true,
    }),
    box([4.6, 0.03, 0.04], 'plazaStepLight', {
      pos: [-1.5, 0.7, -37.01],
    }),
    box([4.8, 0.53, 0.4], 'fourSeasonsGranite', {
      pos: [-1.5, 0.265, -37.2],
      receiveShadow: true,
    }),
    box([4.6, 0.03, 0.04], 'plazaStepLight', {
      pos: [-1.5, 0.51, -37.41],
    }),
    box([4.8, 0.34, 0.4], 'fourSeasonsGranite', {
      pos: [-1.5, 0.17, -37.6],
      receiveShadow: true,
    }),
    box([4.6, 0.03, 0.04], 'plazaStepLight', {
      pos: [-1.5, 0.32, -37.81],
    }),
    // Low stone cheek walls flanking the Park Place stair descent
    box([0.28, 0.72, 1.2], 'plazaCastStone', { pos: [-4.02, 0.36, -37.2] }),
    box([0.28, 0.72, 1.2], 'plazaCastStone', { pos: [1.02, 0.36, -37.2] }),
  ];

  const colliders: ColliderSpec[] = [
    // Walkable Middle & North Third terrace slabs
    collider([-1.5, midY * 0.5, -23.8], [8.5, midY * 0.5, 4.0]),
    collider([-1.5, northY * 0.5, -32.8], [8.5, northY * 0.5, 3.8]),
    collider([-6.95, northY * 0.5, -36.9], [3.05, northY * 0.5, 0.3]),
    collider([3.95, northY * 0.5, -36.9], [3.05, northY * 0.5, 0.3]),
    // Low flanking Park Place parapet curbs (parapet height, not full-height invisible wall)
    collider([-7.0, northY + 0.45, -37.25], [3.0, 0.45, 0.25]),
    collider([4.0, northY + 0.45, -37.25], [3.0, 0.45, 0.25]),
    // Centered north stair steps + cheek wall prop colliders
    collider([-1.5, 0.36, -36.8], [2.4, 0.36, 0.2]),
    collider([-1.5, 0.265, -37.2], [2.4, 0.265, 0.2]),
    collider([-1.5, 0.17, -37.6], [2.4, 0.17, 0.2]),
    propCollider([-4.02, 0.36, -37.2], [0.14, 0.36, 0.6]),
    propCollider([1.02, 0.36, -37.2], [0.14, 0.36, 0.6]),
    // South Third Fountain & North Third Cascading Water Table colliders
    collider([-1.5, southY + 0.55, -14.4], [1.45, 0.55, 1.25]),
    collider([-1.5, northY + 0.55, -33.0], [1.35, 0.55, 0.95]),
  ];

  // =========================================================================
  // 2. TRANSITION 1 (South -> Middle at z = -19.8..-18.5): Centered 3 Steps + East ADA Ramp
  // =========================================================================
  for (let s = 0; s < 3; s += 1) {
    const h = (s + 1) * 0.12;
    const zPos = -18.8 - s * 0.4;
    parts.push(
      box([6.0, h, 0.42], 'fourSeasonsGranite', {
        pos: [-1.5, southY + h * 0.5, zPos],
        receiveShadow: true,
      }),
      box([5.8, 0.03, 0.04], 'plazaStepLight', {
        pos: [-1.5, southY + h - 0.02, zPos + 0.21],
      }),
    );
    if (s < 2) {
      colliders.push(collider([-1.5, southY + h * 0.5, zPos], [3.0, h * 0.5, 0.21]));
    }
  }
  // Glowing limestone cheek walls & west planting bed flanking Transition 1 steps
  parts.push(
    box([0.28, 0.52, 1.4], 'plazaCastStone', { pos: [-4.65, southY + 0.26, -19.2] }),
    box([0.28, 0.52, 1.4], 'plazaCastStone', { pos: [1.65, southY + 0.26, -19.2] }),
    box([0.04, 0.12, 0.24], 'plazaStepLight', { pos: [-4.49, southY + 0.24, -18.8] }),
    box([0.04, 0.12, 0.24], 'plazaStepLight', { pos: [1.49, southY + 0.36, -19.2] }),
    // East Walkable ADA Sloped Ramp (x in [2.4, 5.6], z = -17.0 -> -19.8)
    box([3.2, 0.12, 2.84], 'fourSeasonsGranite', {
      pos: [4.0, (southY + midY) * 0.5 - 0.06, -18.4],
      rot: [rampAngle, 0, 0],
      receiveShadow: true,
    }),
    box([0.06, 0.72, 2.84], 'plazaSteelRod', {
      pos: [2.45, (southY + midY) * 0.5 + 0.36, -18.4],
      rot: [rampAngle, 0, 0],
    }),
    box([0.06, 0.72, 2.84], 'plazaSteelRod', {
      pos: [5.55, (southY + midY) * 0.5 + 0.36, -18.4],
      rot: [rampAngle, 0, 0],
    }),
  );
  colliders.push(
    collider([4.0, (southY + midY) * 0.5 - 0.06, -18.4], [1.6, 0.06, 1.42], [rampAngle, 0, 0]),
    propCollider([-4.65, southY + 0.26, -19.2], [0.15, 0.26, 0.7]),
    propCollider([1.65, southY + 0.26, -19.2], [0.15, 0.26, 0.7]),
    propCollider(
      [2.45, (southY + midY) * 0.5 + 0.36, -18.4],
      [0.05, 0.36, 1.42],
      [rampAngle, 0, 0],
    ),
    propCollider(
      [5.55, (southY + midY) * 0.5 + 0.36, -18.4],
      [0.05, 0.36, 1.42],
      [rampAngle, 0, 0],
    ),
  );

  // =========================================================================
  // 3. TRANSITION 2 (Middle -> North at z = -29.0..-27.7): Centered 3 Steps + West ADA Ramp
  // =========================================================================
  for (let s = 0; s < 3; s += 1) {
    const h = (s + 1) * 0.12;
    const zPos = -28.0 - s * 0.4;
    parts.push(
      box([6.0, h, 0.42], 'fourSeasonsGranite', {
        pos: [-1.5, midY + h * 0.5, zPos],
        receiveShadow: true,
      }),
      box([5.8, 0.03, 0.04], 'plazaStepLight', {
        pos: [-1.5, midY + h - 0.02, zPos + 0.21],
      }),
    );
    if (s < 2) {
      colliders.push(collider([-1.5, midY + h * 0.5, zPos], [3.0, h * 0.5, 0.21]));
    }
  }
  parts.push(
    box([0.28, 0.52, 1.4], 'plazaCastStone', { pos: [-4.65, midY + 0.26, -28.4] }),
    box([0.28, 0.52, 1.4], 'plazaCastStone', { pos: [1.65, midY + 0.26, -28.4] }),
    box([0.04, 0.12, 0.24], 'plazaStepLight', { pos: [-4.49, midY + 0.24, -28.0] }),
    box([0.04, 0.12, 0.24], 'plazaStepLight', { pos: [1.49, midY + 0.36, -28.4] }),
    // West Walkable ADA Sloped Ramp (x in [-8.6, -5.6], z = -26.2 -> -29.0)
    box([3.0, 0.12, 2.84], 'fourSeasonsGranite', {
      pos: [-7.1, (midY + northY) * 0.5 - 0.06, -27.6],
      rot: [rampAngle, 0, 0],
      receiveShadow: true,
    }),
    box([0.06, 0.72, 2.84], 'plazaSteelRod', {
      pos: [-8.55, (midY + northY) * 0.5 + 0.36, -27.6],
      rot: [rampAngle, 0, 0],
    }),
    box([0.06, 0.72, 2.84], 'plazaSteelRod', {
      pos: [-5.65, (midY + northY) * 0.5 + 0.36, -27.6],
      rot: [rampAngle, 0, 0],
    }),
  );
  colliders.push(
    collider([-7.1, (midY + northY) * 0.5 - 0.06, -27.6], [1.5, 0.06, 1.42], [rampAngle, 0, 0]),
    propCollider([-4.65, midY + 0.26, -28.4], [0.15, 0.26, 0.7]),
    propCollider([1.65, midY + 0.26, -28.4], [0.15, 0.26, 0.7]),
    propCollider(
      [-8.55, (midY + northY) * 0.5 + 0.36, -27.6],
      [0.05, 0.36, 1.42],
      [rampAngle, 0, 0],
    ),
    propCollider(
      [-5.65, (midY + northY) * 0.5 + 0.36, -27.6],
      [0.05, 0.36, 1.42],
      [rampAngle, 0, 0],
    ),
  );

  // =========================================================================
  // 4. LANDSCAPED RAISED PLANTING BEDS THROUGHOUT ALL THREE THIRDS
  // =========================================================================
  const planterBeds: readonly { x: number; y: number; z: number; w: number; d: number }[] = [
    // South Third Barclay entry flanking beds + west terrace border bed
    { x: -7.2, y: southY, z: -10.7, w: 3.4, d: 1.3 },
    { x: 4.1, y: southY, z: -10.7, w: 3.4, d: 1.3 },
    { x: -8.9, y: southY, z: -14.4, w: 1.6, d: 4.4 },
    // Transition 1 west bed beside center steps & narrow east curb strip
    { x: -7.2, y: southY, z: -19.2, w: 4.6, d: 1.2 },
    { x: 6.3, y: southY, z: -18.4, w: 1.1, d: 2.4 },
    // Middle Third raised alcove planters flanking curved benches
    { x: -8.9, y: midY, z: -21.2, w: 1.5, d: 2.2 },
    { x: -8.9, y: midY, z: -26.4, w: 1.5, d: 2.0 },
    { x: 6.1, y: midY, z: -21.2, w: 1.4, d: 2.2 },
    { x: 6.1, y: midY, z: -26.4, w: 1.4, d: 2.2 },
    // Transition 2 east ornamental grass bed beside center steps
    { x: 4.3, y: midY, z: -28.4, w: 4.8, d: 1.2 },
    // North Third perimeter garden beds
    { x: -8.9, y: northY, z: -33.0, w: 1.6, d: 5.2 },
    { x: 6.0, y: northY, z: -33.2, w: 1.6, d: 4.8 },
  ];

  for (const bed of planterBeds) {
    parts.push(
      box([bed.w, 0.36, bed.d], 'plazaCastStone', {
        pos: [bed.x, bed.y + 0.18, bed.z],
        receiveShadow: true,
      }),
      box([bed.w - 0.18, 0.06, bed.d - 0.18], 'plazaSoil', {
        pos: [bed.x, bed.y + 0.36, bed.z],
      }),
      box([bed.w - 0.28, 0.32, bed.d - 0.28], 'annexIvy', {
        pos: [bed.x, bed.y + 0.52, bed.z],
      }),
    );
    colliders.push(collider([bed.x, bed.y + 0.35, bed.z], [bed.w * 0.5, 0.35, bed.d * 0.5]));
  }

  // Circular illuminated 4-quadrant glass floor oculus pavers (South & Middle Thirds)
  for (const [ox, oy, oz] of [
    [-3.8, southY, -12.6],
    [0.8, southY, -12.6],
    [-3.8, southY, -16.4],
    [0.8, southY, -16.4],
    [-3.6, midY, -22.2],
    [0.6, midY, -25.4],
  ] as const) {
    parts.push(
      cylinder(0.62, 0.62, 0.02, 10, 'darkMetal', { pos: [ox, oy + 0.008, oz] }),
      cylinder(0.5, 0.5, 0.025, 10, 'plazaOculus', { pos: [ox, oy + 0.012, oz] }),
    );
  }

  // =========================================================================
  // 5. WATER FEATURES: SOUTH THIRD GLASS-SHINGLE FOUNTAIN & NORTH WATER TABLE
  // =========================================================================
  const fx = -1.5;
  const fy = southY;
  const fz = -14.4;
  parts.push(
    // Dark granite curb + translucent glass reflecting basin
    box([2.8, 0.38, 2.4], 'fourSeasonsGranite', { pos: [fx, fy + 0.19, fz], receiveShadow: true }),
    box([2.55, 0.22, 2.15], 'plazaGlassShingle', { pos: [fx, fy + 0.44, fz] }),
    box([2.45, 0.06, 2.05], 'plazaWater', { pos: [fx, fy + 0.42, fz], tag: PART_TAG.water }),
  );
  // 10 brushed-steel structural rods + 28 frosted swirling glass shingle sculptures
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    const rad = 0.24 + (i % 3) * 0.24;
    parts.push(
      cylinder(0.024, 0.024, 2.45 + (i % 2) * 0.35, 5, 'plazaSteelRod', {
        pos: [fx + Math.cos(angle) * rad, fy + 1.38, fz + Math.sin(angle) * rad],
      }),
    );
  }
  for (let i = 0; i < 28; i += 1) {
    const angle = (i / 28) * Math.PI * 4.5;
    const rad = 0.18 + (i % 4) * 0.23;
    const yPos = fy + 0.72 + (i / 28) * 1.95;
    parts.push(
      box([0.46, 0.76, 0.04], 'plazaGlassShingle', {
        pos: [fx + Math.cos(angle) * rad, yPos, fz + Math.sin(angle) * rad],
        rot: [0.24 - (i % 3) * 0.16, angle + 0.85, ((i % 2) * 2 - 1) * 0.18],
      }),
    );
  }

  // North Third Raised Dark-Metal & Cascading Glass Water Table (-1.5, 0.91, -33.0)
  parts.push(
    box([2.6, 0.52, 1.8], 'darkMetal', {
      pos: [-1.5, northY + 0.26, -33.0],
      receiveShadow: true,
    }),
    box([2.72, 0.1, 1.92], 'plazaGlassShingle', { pos: [-1.5, northY + 0.56, -33.0] }),
    box([2.42, 0.06, 1.62], 'plazaWater', {
      pos: [-1.5, northY + 0.62, -33.0],
      tag: PART_TAG.water,
    }),
    box([1.8, 0.48, 0.06], 'plazaGlassShingle', {
      pos: [-1.5, northY + 0.84, -33.0],
      rot: [0.12, 0, 0],
    }),
  );

  // =========================================================================
  // 6. SHADE TREES, CURVED & STRAIGHT BENCHES, BISTRO SETS & FURNISHINGS
  // =========================================================================
  const oliveTree = createRetroTreeBlueprint('olive');
  const autumnTree = createRetroTreeBlueprint('autumn');
  const children: BlueprintChild[] = [];

  // 4 South Third trees + 2 Middle Third trees + 3 North Third trees with square tree grates
  const treeSpots: readonly [number, number, number][] = [
    [-6.0, southY, -12.2],
    [3.2, southY, -12.2],
    [-6.0, southY, -16.6],
    [3.2, southY, -16.6],
    [-5.8, midY, -21.2],
    [3.4, midY, -21.2],
    [-6.2, northY, -31.2],
    [3.4, northY, -31.2],
    [3.4, northY, -35.4],
  ];
  treeSpots.forEach(([tx, ty, tz], idx) => {
    parts.push(box([1.3, 0.03, 1.3], 'castIron', { pos: [tx, ty + 0.015, tz] }));
    children.push(child(idx % 2 === 1 ? autumnTree : oliveTree, [tx, ty, tz], undefined, 0.92));
  });

  // White Bertoia chairs & 8-petal flower tables throughout all three thirds
  const bistro = createPlazaBistroSetBlueprint();
  const bistroSpots: readonly [number, number, number][] = [
    [-5.4, southY, -14.4],
    [-7.5, southY, -16.2],
    [2.6, southY, -14.4],
    [4.8, southY, -16.4],
    [-4.8, midY, -23.6],
    [1.8, midY, -23.6],
    [-4.8, midY, -26.0],
    [1.8, midY, -26.0],
    [-5.4, northY, -33.6],
    [1.6, northY, -33.6],
    [-1.5, northY, -30.6],
  ];
  for (const [bx, by, bz] of bistroSpots) {
    children.push(child(bistro, [bx, by, bz]));
  }

  // Sleek black honed granite backless bench along East walkway in South Third
  parts.push(
    box([0.65, 0.44, 3.6], 'fourSeasonsGranite', {
      pos: [5.4, southY + 0.22, -14.0],
      castShadow: true,
      receiveShadow: true,
    }),
  );
  colliders.push(propCollider([5.4, southY + 0.23, -14.0], [0.33, 0.23, 1.8]));

  // Semi-circular curved under-lit slatted benches in Middle Third east & west alcoves
  const curvedBench = createCurvedPlazaBenchBlueprint();
  children.push(
    child(curvedBench, [-8.1, midY, -23.8]),
    child(curvedBench, [5.2, midY, -23.8], [0, Math.PI, 0]),
  );

  // Straight slatted under-lit bench on North Third east walkway
  const bench = createParkBenchBlueprint();
  children.push(child(bench, [5.2, northY, -30.8]));

  // Angled counterweight boom-arm plaza light standards across South, Middle & North Thirds
  const boomLamp = createPlazaDeskLampBlueprint();
  for (const lp of [
    { x: -7.2, y: southY, z: -13.4, dir: 1 },
    { x: 4.1, y: southY, z: -13.4, dir: -1 },
    { x: -7.2, y: midY, z: -22.8, dir: 1 },
    { x: 4.1, y: midY, z: -22.8, dir: -1 },
    { x: -7.2, y: northY, z: -32.2, dir: 1 },
    { x: 4.1, y: northY, z: -32.2, dir: -1 },
  ]) {
    children.push(child(boomLamp, [lp.x, lp.y, lp.z], lp.dir < 0 ? [0, Math.PI, 0] : undefined));
  }

  // White cylindrical hi-lo drinking fountain, square dark waste bins & single-hoop bike rack
  parts.push(
    // Hi-Lo cylindrical white drinking fountain on Middle Third east edge
    cylinder(0.14, 0.14, 0.92, 8, 'fourSeasonsTableWhite', {
      pos: [6.1, midY + 0.46, -21.0],
    }),
    box([0.36, 0.08, 0.22], 'fourSeasonsTableWhite', { pos: [5.92, midY + 0.72, -21.0] }),
    cylinder(0.15, 0.15, 0.06, 8, 'plazaSteelRod', { pos: [6.1, midY + 0.94, -21.0] }),
    cylinder(0.12, 0.12, 0.05, 8, 'plazaSteelRod', { pos: [5.8, midY + 0.78, -21.0] }),
    // Bike rack hoop near North Third NW terrace
    box([0.85, 0.75, 0.06], 'plazaSteelRod', { pos: [-7.2, northY + 0.375, -36.0] }),
  );
  colliders.push(
    propCollider([5.96, midY + 0.48, -21.0], [0.28, 0.48, 0.18]),
    propCollider([-7.2, northY + 0.38, -36.0], [0.44, 0.38, 0.08]),
  );
  for (const [tx, ty, tz] of [
    [-4.8, southY, -10.5],
    [1.8, southY, -10.5],
    [-4.8, northY, -35.6],
    [1.8, northY, -35.6],
  ] as const) {
    parts.push(
      box([0.46, 0.86, 0.46], 'darkMetal', { pos: [tx, ty + 0.43, tz], castShadow: true }),
      box([0.48, 0.08, 0.48], 'plazaSteelRod', { pos: [tx, ty + 0.88, tz] }),
    );
    colliders.push(propCollider([tx, ty + 0.46, tz], [0.24, 0.46, 0.24]));
  }

  return {
    name: 'Public_Plaza_Park',
    parts,
    colliders,
    children,
  };
}
