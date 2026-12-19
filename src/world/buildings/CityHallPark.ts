import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cone,
  cylinder,
  type HaloSpec,
  halo,
  type MaterialId,
  type MeshPartSpec,
  octahedron,
  PART_TAG,
  pointLight,
  type PointLightSpec,
  propCollider,
  trianglePrism,
} from '@/world/core/Blueprint';
import { createClassicParkBenchBlueprint } from '@/world/prefabs/ClassicParkBench';
import { createHistoricParkLampBlueprint } from '@/world/prefabs/HistoricParkLamp';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';
import { createVehicleBlueprint } from '@/world/prefabs/Vehicle';

export type Point2D = readonly [number, number];

/**
 * Exact convex east/southeast boundary of City Hall Park at uniform 0.70x real map scale:
 * - Park Row Seg 1 fence (zL = -18.0): x = 103.643 - 1.140162 * z
 * - Park Row Seg 2 fence (zL2 = -9.0): x = 126.455 - 0.660605 * z
 * - Centre Street west fence (xL = -9.2): x = 177.397 - 0.185071 * z
 * Because the polygon is strictly convex, taking Math.min guarantees zero road bleed everywhere.
 */
export function eastFenceX(z: number): number {
  const seg1 = 103.643 - 1.140162 * z;
  const seg2 = 126.455 - 0.660605 * z;
  const centre = 177.397 - 0.185071 * z;
  return Math.min(seg1, seg2, centre);
}

/**
 * Adds a granite-curbed wrought-iron City Hall Park perimeter fence span supporting both
 * axis-aligned and diagonal segments.
 */
export function buildFenceSpan(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  parts: MeshPartSpec[],
  colliders: ColliderSpec[],
  options?: { fullHeightCollider?: boolean },
): void {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 0.05) {
    return;
  }
  const mx = (x0 + x1) * 0.5;
  const mz = (z0 + z1) * 0.5;
  const yaw = Math.atan2(-dz, dx);

  parts.push(
    box([len, 0.44, 0.46], 'stPetersSmoothGranite', { pos: [mx, 0.36, mz], rot: [0, yaw, 0] }),
    box([len, 0.08, 0.08], 'castIron', { pos: [mx, 0.72, mz], rot: [0, yaw, 0] }),
    box([len, 0.08, 0.08], 'castIron', { pos: [mx, 1.56, mz], rot: [0, yaw, 0] }),
  );

  const picketCount = Math.max(2, Math.floor(len / 0.95));
  for (let i = 0; i <= picketCount; i += 1) {
    const t = i / picketCount;
    const px = x0 + dx * t;
    const pz = z0 + dz * t;
    parts.push(box([0.05, 1.05, 0.05], 'castIron', { pos: [px, 1.08, pz] }));
  }

  const pierCount = Math.max(1, Math.round(len / 8));
  for (let i = 0; i <= pierCount; i += 1) {
    const t = i / pierCount;
    const px = x0 + dx * t;
    const pz = z0 + dz * t;
    parts.push(
      box([0.66, 1.65, 0.66], 'stPetersSmoothGranite', { pos: [px, 0.98, pz], rot: [0, yaw, 0] }),
      box([0.78, 0.16, 0.78], 'stPetersSmoothGranite', { pos: [px, 1.84, pz], rot: [0, yaw, 0] }),
    );
  }

  const halfY = options?.fullHeightCollider ? 6.0 : 0.95;
  colliders.push(collider([mx, halfY, mz], [len * 0.5, halfY, 0.4], [0, yaw, 0]));
}

/**
 * Adds a pair of granite gate piers topped with bronze globe lanterns framing an open park gateway.
 */
export function addGatePiers(
  piers: readonly Point2D[],
  parts: MeshPartSpec[],
  colliders: ColliderSpec[],
  halos: HaloSpec[],
  monumental = false,
): void {
  const shaftW = monumental ? 1.0 : 0.82;
  const shaftH = monumental ? 2.35 : 2.05;
  const capW = monumental ? 1.18 : 0.98;
  const bulbY = monumental ? 3.24 : 2.94;
  for (const [gx, gz] of piers) {
    parts.push(
      box([shaftW, shaftH, shaftW], 'stPetersSmoothGranite', {
        pos: [gx, 0.14 + shaftH * 0.5, gz],
        castShadow: true,
      }),
      box([capW, 0.22, capW], 'stPetersSmoothGranite', { pos: [gx, 0.14 + shaftH + 0.08, gz] }),
      cylinder(0.13, 0.19, 0.42, 8, 'cityHallBronze', { pos: [gx, 0.14 + shaftH + 0.39, gz] }),
      octahedron(monumental ? 0.24 : 0.2, 'lampBulb', { pos: [gx, bulbY, gz] }),
    );
    colliders.push(collider([gx, 1.5, gz], [shaftW * 0.52, 1.5, shaftW * 0.52]));
    halos.push(
      halo([gx, bulbY, gz], [monumental ? 2.1 : 1.7, monumental ? 2.1 : 1.7], 0xffcc7a, 0.58),
    );
  }
}

/**
 * Connects polyline waypoints with overlapping box segments and cylinder caps for seamless curved walkways.
 */
export function addCurvedWalkway(
  points: readonly Point2D[],
  width: number,
  yCenter: number,
  material: MaterialId,
  parts: MeshPartSpec[],
  height = 0.03,
): void {
  for (let i = 0; i < points.length; i += 1) {
    const [x0, z0] = points[i];
    parts.push(
      cylinder(width * 0.5, width * 0.5, height, 12, material, {
        pos: [x0, yCenter, z0],
        receiveShadow: true,
      }),
    );
    if (i < points.length - 1) {
      const [x1, z1] = points[i + 1];
      const dx = x1 - x0;
      const dz = z1 - z0;
      const len = Math.hypot(dx, dz);
      if (len < 0.05) {
        continue;
      }
      const yaw = Math.atan2(-dz, dx);
      parts.push(
        box([len + width * 0.25, height, width], material, {
          pos: [(x0 + x1) * 0.5, yCenter, (z0 + z1) * 0.5],
          rot: [0, yaw, 0],
          receiveShadow: true,
        }),
      );
    }
  }
}

/**
 * Adds iconic low black wrought-iron NYC Parks hoop edging outlining manicured lawns.
 */
export function addLawnHoopBorder(
  points: readonly Point2D[],
  parts: MeshPartSpec[],
  closed = false,
): void {
  const segCount = closed ? points.length : points.length - 1;
  for (let i = 0; i < segCount; i += 1) {
    const [x0, z0] = points[i];
    const [x1, z1] = points[(i + 1) % points.length];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) {
      continue;
    }
    const yaw = Math.atan2(-dz, dx);
    // Low edging top rail & base rim seated on lawn (top y = 0.56)
    parts.push(
      box([len, 0.04, 0.045], 'castIron', {
        pos: [(x0 + x1) * 0.5, 0.52, (z0 + z1) * 0.5],
        rot: [0, yaw, 0],
      }),
      box([len, 0.03, 0.04], 'castIron', {
        pos: [(x0 + x1) * 0.5, 0.3, (z0 + z1) * 0.5],
        rot: [0, yaw, 0],
      }),
    );
    const postCount = Math.max(1, Math.round(len / 1.6));
    for (let p = 0; p < postCount; p += 1) {
      const t = p / postCount;
      parts.push(box([0.04, 0.36, 0.04], 'castIron', { pos: [x0 + dx * t, 0.36, z0 + dz * t] }));
    }
  }
  if (!closed && points.length > 0) {
    const [lx, lz] = points[points.length - 1];
    parts.push(box([0.04, 0.36, 0.04], 'castIron', { pos: [lx, 0.36, lz] }));
  }
}

/**
 * Emits zero-bleed horizontal lawn strips and coarse solid floor colliders clamped strictly inside
 * Broadway (x >= 72.15) and eastFenceX(z) - 0.45.
 */
export function addSlicedParkLawns(
  zSouth: number,
  zNorth: number,
  sliceStep: number,
  parts: MeshPartSpec[],
  colliders: ColliderSpec[],
): void {
  const xMin = 72.15;
  for (let zs = zSouth; zs > zNorth; zs -= sliceStep) {
    const zn = Math.max(zNorth, zs - sliceStep);
    const d = zs - zn;
    const xMax = Math.min(eastFenceX(zs), eastFenceX(zn)) - 0.45;
    const w = xMax - xMin;
    if (w <= 0.2) {
      continue;
    }
    const cx = (xMin + xMax) * 0.5;
    const cz = (zs + zn) * 0.5;
    parts.push(
      box([w, 0.04, d + 0.04], 'cityHallLawn', { pos: [cx, 0.14, cz], receiveShadow: true }),
    );
  }
  const colStep = 8.0;
  for (let zs = zSouth; zs > zNorth; zs -= colStep) {
    const zn = Math.max(zNorth, zs - colStep);
    const d = zs - zn;
    const xMax = Math.min(eastFenceX(zs), eastFenceX(zn)) - 0.45;
    const w = xMax - xMin;
    if (w <= 0.2) {
      continue;
    }
    colliders.push(
      collider([(xMin + xMax) * 0.5, 0.08, (zs + zn) * 0.5], [w * 0.5, 0.08, d * 0.5]),
    );
  }
}

/**
 * Walkable Lower Manhattan City Hall Park & New York City Hall at uniform 0.70x real map scale,
 * matching real-world satellite layout:
 * - Zero-bleed lush green curved lawns framed by wrought-iron hoop edging and dense shade canopy
 * - Southern Tip Plaza & twin curved promenades enclosing the central teardrop lawn
 * - Concentric Fountain Circle with restored 1871 Jacob Wrey Mould Fountain at [102.0, 0.19, -34.0]
 * - City Hall South Ceremonial Forecourt (Steve Flanders Square), West Official Parking Apron &
 *   guard booth, security perimeter fencing (south fence at z = -56.0), and upgraded New York City Hall
 *   with projecting wings, flared grand steps, twin rooftop skylights, and 1917 clock cupola.
 */
export function createCityHallParkBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const lights: PointLightSpec[] = [];
  const halos: HaloSpec[] = [];
  const children: BlueprintChild[] = [];

  const parkLamp = createHistoricParkLampBlueprint();
  const parkBench = createClassicParkBenchBlueprint();
  const oliveTree = createRetroTreeBlueprint('olive');
  const autumnTree = createRetroTreeBlueprint('autumn');
  const townCar = createVehicleBlueprint('townCar');

  // =========================================================================
  // 1. ZERO-BLEED LUSH LAWN BASE & DIAGONAL PARK ROW BORDER WALKS
  // =========================================================================
  addSlicedParkLawns(25.0, -114.0, 2.0, parts, colliders);

  // Diagonal Park Row interior hex-paver border walks tucked strictly inside Seg 1 & Seg 2 fences
  parts.push(
    box([109.0, 0.03, 3.4], 'cityHallHexPaver', {
      pos: [
        63.9 + 86.5 * Math.cos(0.72) + -19.8 * Math.sin(0.72),
        0.17,
        58.8 - 86.5 * Math.sin(0.72) + -19.8 * Math.cos(0.72),
      ],
      rot: [0, 0.72, 0],
      receiveShadow: true,
    }),
    box([68.0, 0.03, 3.4], 'cityHallHexPaver', {
      pos: [
        164.72 + 36.0 * Math.cos(0.987) + -10.8 * Math.sin(0.987),
        0.17,
        -41.6 - 36.0 * Math.sin(0.987) + -10.8 * Math.cos(0.987),
      ],
      rot: [0, 0.987, 0],
      receiveShadow: true,
    }),
  );
  colliders.push(
    collider(
      [
        63.9 + 86.5 * Math.cos(0.72) + -19.8 * Math.sin(0.72),
        0.08,
        58.8 - 86.5 * Math.sin(0.72) + -19.8 * Math.cos(0.72),
      ],
      [54.5, 0.08, 1.7],
      [0, 0.72, 0],
    ),
    collider(
      [
        164.72 + 36.0 * Math.cos(0.987) + -10.8 * Math.sin(0.987),
        0.08,
        -41.6 - 36.0 * Math.sin(0.987) + -10.8 * Math.cos(0.987),
      ],
      [34.0, 0.08, 1.7],
      [0, 0.987, 0],
    ),
  );

  // =========================================================================
  // 2. SOUTHERN TIP PLAZA, TWIN CURVED PROMENADES & FOUNTAIN CIRCLE
  // =========================================================================
  const fx = 102.0;
  const fz = -34.0;

  // Rounded Southern Tip Plaza ("The Tip") + flared Broadway tip connector (strictly inside Park Row)
  parts.push(
    cylinder(3.3, 3.3, 0.03, 18, 'cityHallHexPaver', {
      pos: [75.6, 0.172, 19.6],
      receiveShadow: true,
    }),
    cylinder(2.4, 2.4, 0.03, 16, 'cityHallForecourtStone', {
      pos: [75.6, 0.175, 19.6],
      receiveShadow: true,
    }),
    box([3.2, 0.03, 3.0], 'cityHallHexPaver', { pos: [74.0, 0.172, 22.0], receiveShadow: true }),
  );
  colliders.push(collider([75.6, 0.08, 19.6], [3.1, 0.08, 3.1]));

  // Twin sweeping curved promenades framing the iconic central teardrop/oval lawn
  addCurvedWalkway(
    [
      [75.6, 19.6],
      [75.2, 11.5],
      [75.0, 0.0],
      [76.0, -13.5],
      [82.5, -24.0],
      [92.5, -31.5],
    ],
    3.8,
    0.172,
    'cityHallHexPaver',
    parts,
  );
  addCurvedWalkway(
    [
      [75.6, 19.6],
      [84.0, 12.0],
      [94.0, 1.5],
      [104.0, -9.0],
      [110.5, -19.5],
      [109.5, -28.0],
    ],
    3.6,
    0.172,
    'cityHallHexPaver',
    parts,
  );

  // Barclay St Main Gateway connector (flush at x=72.15, keeps x=72..82.5, z=-2.5..+2.5 unobstructed)
  parts.push(
    box([10.4, 0.03, 4.6], 'cityHallHexPaver', {
      pos: [77.35, 0.172, 0.0],
      receiveShadow: true,
    }),
  );
  addCurvedWalkway(
    [
      [82.5, 0.0],
      [89.5, -11.5],
      [96.0, -24.0],
    ],
    4.6,
    0.172,
    'cityHallHexPaver',
    parts,
  );

  // Broadway interior border walk south of security fence (x = 74.2)
  parts.push(
    box([3.8, 0.03, 76.0], 'cityHallHexPaver', { pos: [74.2, 0.172, -18.0], receiveShadow: true }),
  );

  // Concentric Fountain Circle Plaza around 1871 Jacob Wrey Mould Fountain
  parts.push(
    cylinder(12.4, 12.4, 0.03, 28, 'cityHallHexPaver', {
      pos: [fx, 0.174, fz],
      receiveShadow: true,
    }),
    cylinder(9.6, 9.6, 0.03, 24, 'cityHallForecourtStone', {
      pos: [fx, 0.178, fz],
      receiveShadow: true,
    }),
    cylinder(6.4, 6.4, 0.03, 20, 'cityHallBluestone', {
      pos: [fx, 0.181, fz],
      receiveShadow: true,
    }),
  );

  // Radial walkways connecting Fountain Circle to Park Pl, Park Row gates & City Hall Forecourt
  parts.push(
    box([19.2, 0.03, 5.4], 'cityHallHexPaver', {
      pos: [81.75, 0.172, -34.0],
      receiveShadow: true,
    }),
  );
  // Beekman St Park Row gate (xL = 66, zL = -18 -> world [101.65, 1.75]) to twin east walk
  addCurvedWalkway(
    [
      [100.2, 0.6],
      [94.0, 1.5],
    ],
    4.0,
    0.172,
    'cityHallHexPaver',
    parts,
  );
  // Spruce St Park Row gate (xL = 108, zL = -18 -> world [133.23, -25.95]) to Fountain Circle
  addCurvedWalkway(
    [
      [131.6, -27.2],
      [121.0, -31.0],
      [113.0, -33.5],
    ],
    4.0,
    0.172,
    'cityHallHexPaver',
    parts,
  );
  // Central Axial Promenade ascending NNE from Fountain Circle toward City Hall South Forecourt
  addCurvedWalkway(
    [
      [106.0, -44.0],
      [116.0, -54.0],
      [122.0, -56.0],
      [134.0, -71.0],
    ],
    7.4,
    0.173,
    'cityHallHexPaver',
    parts,
  );
  // East curved walk skirting SE lawns toward Park Row Seg 2 bend
  addCurvedWalkway(
    [
      [113.0, -36.0],
      [130.0, -40.0],
      [148.0, -46.0],
    ],
    3.6,
    0.172,
    'cityHallHexPaver',
    parts,
  );

  // Low black wrought-iron lawn hoop borders outlining the iconic curved southern lawns
  // South Teardrop Lawn
  addLawnHoopBorder(
    [
      [77.8, 15.6],
      [81.6, 11.4],
      [87.4, 5.2],
      [82.8, 3.0],
      [77.4, 3.2],
      [77.2, 10.6],
    ],
    parts,
    true,
  );
  // West Crescent Lawn (between Barclay walk, Fountain Circle & Broadway walk)
  addLawnHoopBorder(
    [
      [77.4, -3.4],
      [81.8, -3.4],
      [87.6, -12.6],
      [91.4, -22.2],
      [89.4, -28.0],
      [82.8, -26.2],
      [77.8, -14.8],
    ],
    parts,
    true,
  );
  // East Crescent Lawn (between east promenade, Barclay walk & Spruce walk)
  addLawnHoopBorder(
    [
      [95.6, -3.2],
      [102.0, -10.0],
      [108.4, -19.8],
      [112.2, -26.8],
      [120.2, -28.4],
      [128.4, -24.8],
      [117.0, -14.4],
      [105.0, -4.6],
    ],
    parts,
    true,
  );
  // Liberty Lawn (NW quadrant south of security fence)
  addLawnHoopBorder(
    [
      [77.2, -37.8],
      [89.2, -37.8],
      [93.2, -45.5],
      [103.5, -53.8],
      [77.2, -53.8],
    ],
    parts,
    true,
  );

  // =========================================================================
  // 3. CITY HALL SOUTH FORECOURT, WEST OFFICIAL PARKING APRON & EAST ARM
  // =========================================================================
  // Wide pale-stone Steve Flanders Square ceremonial forecourt directly south of City Hall
  parts.push(
    box([48.0, 0.03, 24.0], 'cityHallForecourtStone', {
      pos: [142.0, 0.175, -83.5],
      receiveShadow: true,
    }),
    cylinder(15.5, 15.5, 0.03, 24, 'cityHallForecourtStone', {
      pos: [142.0, 0.176, -73.0],
      receiveShadow: true,
    }),
    // Darker bluestone inlaid axial path bands leading from south gate to grand steps
    box([7.8, 0.03, 22.0], 'cityHallBluestone', {
      pos: [142.0, 0.179, -79.5],
      receiveShadow: true,
    }),
    box([16.0, 0.03, 2.2], 'cityHallBluestone', {
      pos: [142.0, 0.179, -89.5],
      receiveShadow: true,
    }),
    // Rear north service apron facing north security fence
    box([36.0, 0.03, 6.5], 'cityHallHexPaver', {
      pos: [142.0, 0.173, -115.2],
      receiveShadow: true,
    }),
  );

  // West Security Driveway & Official Parking Apron (prominent in satellite at Murray St)
  parts.push(
    box([12.0, 0.03, 6.4], 'cityHallHexPaver', {
      pos: [78.15, 0.173, -88.2],
      receiveShadow: true,
    }),
    box([28.0, 0.03, 15.0], 'cityHallHexPaver', {
      pos: [97.0, 0.174, -89.0],
      receiveShadow: true,
    }),
    box([14.0, 0.03, 7.2], 'cityHallForecourtStone', {
      pos: [113.5, 0.175, -86.0],
      receiveShadow: true,
    }),
  );
  // Subtle painted parking stall stripes inside west apron
  for (let px = 86.5; px <= 111.5; px += 5.0) {
    parts.push(box([0.14, 0.012, 4.6], 'roadPaintWhite', { pos: [px, 0.193, -84.2] }));
  }
  // 5 parked official black sedans along the west security apron
  for (const cx of [89.0, 94.0, 99.0, 104.0, 109.0]) {
    children.push(child(townCar, [cx, 0.19, -84.5], [0, Math.PI * 0.5, 0], 0.88));
  }
  // NYPD / DCAS Security Guard Booth & gate arm at Murray St driveway entry
  parts.push(
    box([2.2, 0.22, 2.2], 'stPetersSmoothGranite', { pos: [76.5, 0.29, -85.5] }),
    box([1.9, 2.2, 1.9], 'cityHallBronze', { pos: [76.5, 1.5, -85.5], castShadow: true }),
    box([1.65, 1.05, 1.98], 'fourSeasonsLobbyGlow', { pos: [76.5, 1.85, -85.5] }),
    box([1.98, 1.05, 1.65], 'fourSeasonsLobbyGlow', { pos: [76.5, 1.85, -85.5] }),
    box([2.45, 0.24, 2.45], 'cityHallBronze', { pos: [76.5, 2.72, -85.5], castShadow: true }),
    box([0.18, 0.95, 0.18], 'darkMetal', { pos: [75.8, 0.66, -86.8] }),
    box([0.12, 0.1, 4.8], 'roadPaintWhite', { pos: [75.8, 1.08, -89.2] }),
    box([0.14, 0.12, 0.6], 'brooklynBridgeBeacon', { pos: [75.8, 1.08, -88.2] }),
    box([0.14, 0.12, 0.6], 'brooklynBridgeBeacon', { pos: [75.8, 1.08, -89.8] }),
  );
  colliders.push(propCollider([76.5, 1.5, -85.5], [1.15, 1.5, 1.15]));
  halos.push(halo([76.5, 1.85, -85.5], [2.2, 2.2], 0xffcf88, 0.45));

  // East Forecourt Arm connecting toward the East Transit Plaza (strictly inside eastFenceX)
  addCurvedWalkway(
    [
      [164.0, -84.0],
      [171.0, -94.0],
      [177.0, -108.0],
    ],
    4.6,
    0.175,
    'cityHallForecourtStone',
    parts,
  );

  // =========================================================================
  // 4. PERIMETER & SECURITY COMPOUND FENCING WITH OPEN GATE PIERS
  // =========================================================================
  // Broadway western border south of security compound (x = 72.0):
  // open gateways at [+20..+26] (Tip), [-5..+5] (Barclay St), [-36..-28] (Park Pl)
  buildFenceSpan(72.0, 26.0, 72.0, 27.8, parts, colliders);
  buildFenceSpan(72.0, 5.0, 72.0, 20.0, parts, colliders);
  buildFenceSpan(72.0, -28.0, 72.0, -5.0, parts, colliders);
  buildFenceSpan(72.0, -56.0, 72.0, -36.0, parts, colliders);
  colliders.push(collider([72.0, 6.0, 27.8], [0.8, 6.0, 0.8]));

  addGatePiers(
    [
      [72.0, -5.4],
      [72.0, 5.4],
    ],
    parts,
    colliders,
    halos,
    true,
  );
  addGatePiers(
    [
      [72.0, 19.6],
      [72.0, 26.2],
      [72.0, -27.8],
      [72.0, -36.2],
    ],
    parts,
    colliders,
    halos,
  );

  // West Security Compound Fence along Broadway (z = -56.0..-119.5) with closed Murray St gate
  buildFenceSpan(72.0, -84.0, 72.0, -56.0, parts, colliders, { fullHeightCollider: true });
  buildFenceSpan(72.0, -119.5, 72.0, -92.0, parts, colliders, { fullHeightCollider: true });
  // Ornamental closed vehicle gate at Murray St (z = -84..-92)
  parts.push(
    box([0.1, 1.85, 8.0], 'castIron', { pos: [72.0, 1.12, -88.0] }),
    box([0.14, 0.12, 8.0], 'cityHallBronze', { pos: [72.0, 2.02, -88.0] }),
  );
  for (let gz = -91.5; gz <= -84.5; gz += 0.7) {
    parts.push(box([0.05, 1.85, 0.05], 'castIron', { pos: [72.0, 1.1, gz] }));
  }
  colliders.push(collider([72.0, 6.0, -88.0], [0.45, 6.0, 4.2]));
  addGatePiers(
    [
      [72.0, -83.8],
      [72.0, -92.2],
    ],
    parts,
    colliders,
    halos,
  );

  // South City Hall Security Fence at z = -56.0 (keeps exact WorldArchitecture test hit at x=115, z=-56)
  buildFenceSpan(72.0, -56.0, 117.5, -56.0, parts, colliders);
  buildFenceSpan(126.5, -56.0, 162.5, -56.0, parts, colliders);
  // Closed ornamental double gates across axial promenade (x = 117.5..126.5)
  parts.push(
    box([9.0, 1.9, 0.1], 'castIron', { pos: [122.0, 1.15, -56.0] }),
    box([9.0, 0.12, 0.14], 'cityHallBronze', { pos: [122.0, 2.08, -56.0] }),
  );
  for (let gx = 118.0; gx <= 126.0; gx += 0.65) {
    parts.push(box([0.05, 1.9, 0.05], 'castIron', { pos: [gx, 1.15, -56.0] }));
  }
  addGatePiers(
    [
      [117.4, -56.0],
      [126.6, -56.0],
    ],
    parts,
    colliders,
    halos,
  );
  colliders.push(
    collider([115.0, 6.0, -56.0], [43.5, 6.0, 0.5]),
    collider([160.5, 6.0, -56.0], [2.5, 6.0, 0.5]),
  );

  // East & North Security Compound Fences separating City Hall yard from Greenway & East Transit Plaza
  buildFenceSpan(162.5, -56.0, 168.0, -68.0, parts, colliders, { fullHeightCollider: true });
  buildFenceSpan(168.0, -68.0, 171.5, -75.0, parts, colliders, { fullHeightCollider: true });
  buildFenceSpan(171.5, -75.0, 171.5, -105.0, parts, colliders, { fullHeightCollider: true });
  buildFenceSpan(171.5, -111.0, 171.5, -119.5, parts, colliders, { fullHeightCollider: true });
  // Closed east service gate at z = -105..-111
  parts.push(box([0.1, 1.85, 6.0], 'castIron', { pos: [171.5, 1.12, -108.0] }));
  colliders.push(collider([171.5, 6.0, -108.0], [0.45, 6.0, 3.2]));
  // North Security Fence along Greenway south edge (z = -119.5)
  buildFenceSpan(72.0, -119.5, 171.5, -119.5, parts, colliders, { fullHeightCollider: true });

  // Park Row SE border fence mounted in Park Row Seg 1 frame ([63.9, 0, 58.8], rotY = 0.72, zL = -18.0)
  const parkRowFenceParts: MeshPartSpec[] = [];
  const parkRowFenceColliders: ColliderSpec[] = [];
  const parkRowFenceHalos: HaloSpec[] = [];
  buildFenceSpan(26.5, -18.0, 62.0, -18.0, parkRowFenceParts, parkRowFenceColliders);
  buildFenceSpan(70.0, -18.0, 104.0, -18.0, parkRowFenceParts, parkRowFenceColliders);
  buildFenceSpan(112.0, -18.0, 142.0, -18.0, parkRowFenceParts, parkRowFenceColliders);
  addGatePiers(
    [
      [61.8, -18.0],
      [70.2, -18.0],
      [103.8, -18.0],
      [112.2, -18.0],
    ],
    parkRowFenceParts,
    parkRowFenceColliders,
    parkRowFenceHalos,
  );
  children.push(
    child(
      {
        name: 'CityHallPark_ParkRowFence',
        parts: parkRowFenceParts,
        colliders: parkRowFenceColliders,
        halos: parkRowFenceHalos,
      },
      [63.9, 0, 58.8],
      [0, 0.72, 0],
    ),
  );

  // =========================================================================
  // 5. UPGRADED 1871 JACOB WREY MOULD FOUNTAIN ([102.0, 0.19, -34.0])
  // =========================================================================
  parts.push(
    // Stepped granite plinth + deep carved outer basin & coping rim
    cylinder(5.2, 5.4, 0.24, 16, 'stPetersSmoothGranite', {
      pos: [fx, 0.29, fz],
      receiveShadow: true,
    }),
    cylinder(4.65, 4.85, 0.62, 16, 'stPetersSmoothGranite', {
      pos: [fx, 0.52, fz],
      castShadow: true,
      receiveShadow: true,
    }),
    cylinder(4.82, 4.82, 0.14, 16, 'cityHallMarble', { pos: [fx, 0.85, fz] }),
    cylinder(4.25, 4.25, 0.14, 16, 'plazaWater', { pos: [fx, 0.76, fz], tag: PART_TAG.water }),
    // Fluted bronze & limestone pedestal + 4 decorative scroll brackets
    cylinder(0.95, 1.38, 1.18, 10, 'stPetersSmoothGranite', { pos: [fx, 1.28, fz] }),
    box([2.2, 0.55, 0.24], 'cityHallBronze', { pos: [fx, 1.4, fz] }),
    box([0.24, 0.55, 2.2], 'cityHallBronze', { pos: [fx, 1.4, fz] }),
    // Scalloped mid-basin tazza + overflowing translucent veil
    cylinder(2.28, 1.42, 0.36, 16, 'stPetersSmoothGranite', {
      pos: [fx, 1.9, fz],
      castShadow: true,
    }),
    cylinder(2.04, 2.04, 0.12, 16, 'plazaWater', { pos: [fx, 2.08, fz], tag: PART_TAG.water }),
    // Upper bronze urn, basin & animated central + 4 angled side jet plumes
    cylinder(0.42, 0.65, 0.88, 10, 'cityHallBronze', { pos: [fx, 2.5, fz] }),
    cylinder(1.12, 0.68, 0.24, 12, 'stPetersSmoothGranite', { pos: [fx, 3.02, fz] }),
    cylinder(0.16, 0.28, 1.48, 8, 'plazaGlassShingle', {
      pos: [fx, 3.74, fz],
      tag: PART_TAG.water,
    }),
    cone(0.48, 1.72, 8, 'plazaGlassShingle', { pos: [fx, 3.88, fz], tag: PART_TAG.water }),
  );
  // 8 slender vertical spilling water streams revealing the granite pedestal and bronze brackets
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    parts.push(
      cylinder(0.05, 0.08, 0.96, 6, 'plazaGlassShingle', {
        pos: [fx + Math.cos(a) * 1.98, 1.44, fz + Math.sin(a) * 1.98],
        tag: PART_TAG.water,
      }),
    );
  }
  // 4 ornate Victorian 3-globe bronze candelabra lamps & angled side water jets
  for (const [cx, cz, jdx, jdz] of [
    [fx + 4.45, fz, -0.35, 0],
    [fx - 4.45, fz, 0.35, 0],
    [fx, fz + 4.45, 0, -0.35],
    [fx, fz - 4.45, 0, 0.35],
  ] as const) {
    parts.push(
      box([0.52, 0.85, 0.52], 'stPetersSmoothGranite', { pos: [cx, 0.6, cz] }),
      cylinder(0.09, 0.14, 1.85, 8, 'cityHallBronze', { pos: [cx, 1.92, cz] }),
      box([0.55, 0.08, 0.08], 'cityHallBronze', { pos: [cx, 2.86, cz] }),
      octahedron(0.16, 'lampBulb', { pos: [cx, 3.12, cz] }),
      octahedron(0.11, 'lampBulb', { pos: [cx - 0.26, 2.98, cz] }),
      octahedron(0.11, 'lampBulb', { pos: [cx + 0.26, 2.98, cz] }),
      // Side fountain jet plume arcing inward cleanly inside the basin rim
      cylinder(0.05, 0.09, 1.35, 6, 'plazaGlassShingle', {
        pos: [fx + jdx * 5.2, 1.72, fz + jdz * 5.2],
        rot: [jdz * 1.45, 0, -jdx * 1.45],
        tag: PART_TAG.water,
      }),
    );
    colliders.push(propCollider([cx, 1.6, cz], [0.28, 1.6, 0.28]));
    halos.push(halo([cx, 3.08, cz], [1.9, 1.9], 0xffca7a, 0.58));
  }
  lights.push(pointLight([fx, 2.8, fz], 0xffca7a, 3.4, 24, 1.4));
  // Preserve exact collider radius 4.55m for WorldArchitecture fountain raycast check
  colliders.push(collider([fx, 0.65, fz], [4.55, 0.65, 4.55]));

  // =========================================================================
  // 6. MONUMENTS, BENCHES, HISTORIC LAMPS & LUSH DECIDUOUS CANOPY
  // =========================================================================
  parts.push(
    // Nathan Hale Statue (1893, by Frederick MacMonnies) in circular curbed mulch bed
    cylinder(2.55, 2.65, 0.16, 16, 'stPetersSmoothGranite', { pos: [126.0, 0.24, -62.0] }),
    cylinder(2.35, 2.35, 0.06, 16, 'cityHallMulchBed', { pos: [126.0, 0.3, -62.0] }),
    cylinder(1.15, 1.35, 0.28, 8, 'stPetersSmoothGranite', { pos: [126.0, 0.42, -62.0] }),
    cylinder(0.62, 0.72, 1.65, 12, 'stPetersSmoothGranite', { pos: [126.0, 1.38, -62.0] }),
    cylinder(0.76, 0.72, 0.18, 12, 'cityHallMarble', { pos: [126.0, 2.28, -62.0] }),
    cylinder(0.24, 0.3, 1.55, 8, 'cityHallBronze', { pos: [126.0, 3.12, -62.0] }),
    cylinder(0.16, 0.18, 0.35, 8, 'cityHallBronze', { pos: [126.0, 4.08, -62.0] }),
    // Sons of Liberty Pole (1921 replica of 1766 mast) in circular curbed mulch bed
    cylinder(1.9, 2.0, 0.16, 12, 'stPetersSmoothGranite', { pos: [90.0, 0.24, -50.0] }),
    cylinder(1.7, 1.7, 0.06, 12, 'cityHallMulchBed', { pos: [90.0, 0.3, -50.0] }),
    cylinder(0.6, 0.74, 0.9, 8, 'stPetersSmoothGranite', { pos: [90.0, 0.68, -50.0] }),
    cylinder(0.42, 0.48, 0.35, 8, 'cityHallBronze', { pos: [90.0, 1.25, -50.0] }),
    cylinder(0.11, 0.22, 15.0, 8, 'cityHallMarble', { pos: [90.0, 8.85, -50.0], castShadow: true }),
    box([3.4, 0.1, 0.1], 'cityHallMarble', { pos: [90.0, 12.6, -50.0] }),
    cone(0.3, 0.7, 6, 'goldAccent', { pos: [90.0, 16.6, -50.0] }),
  );
  colliders.push(
    propCollider([126.0, 1.8, -62.0], [0.95, 1.8, 0.95]),
    propCollider([90.0, 1.8, -50.0], [0.72, 1.8, 0.72]),
  );

  // Classic NYC Parks benches: 8 around Fountain Circle (r = 10.7m, keeping W/SSW/NNE/E open) + walks
  const benchPlacements: readonly [number, number, number][] = [
    // Fountain Circle ring facing inward
    [fx - 6.8, fz + 8.2, 2.45],
    [fx - 2.6, fz + 10.4, 2.88],
    [fx + 3.2, fz + 10.2, -2.84],
    [fx + 7.4, fz + 7.7, -2.36],
    [fx - 7.8, fz - 7.3, 0.82],
    [fx - 3.6, fz - 10.1, 0.34],
    [fx + 7.6, fz - 7.5, -0.78],
    [fx + 9.9, fz - 4.0, -1.2],
    // Southern Tip Plaza & twin teardrop promenades
    [74.8, 17.8, 1.2],
    [77.6, 18.8, -2.1],
    [77.0, 11.5, Math.PI * 0.5],
    [86.2, 11.2, -2.25],
    [95.4, 0.8, -2.35],
    [106.0, -11.0, -2.35],
    // Broadway & central axial promenade benches
    [76.8, -21.0, Math.PI * 0.5],
    [83.8, -3.2, 0.6],
    [93.2, -16.8, -2.4],
    [114.0, -49.5, 0.88],
    [131.0, -50.0, -2.2],
    [129.0, -39.0, -1.8],
  ];
  for (const [bx, bz, rotY] of benchPlacements) {
    children.push(child(parkBench, [bx, 0.185, bz], [0, rotY, 0]));
  }

  // Historic NYC Parks cast-iron post lamps along walkways, plazas & City Hall forecourt
  const lampCoords: readonly [number, number][] = [
    [74.4, 17.5],
    [79.6, 17.8],
    [75.4, 8.5],
    [85.2, 13.8],
    [75.4, -9.0],
    [75.4, -27.5],
    [75.4, -44.0],
    [87.5, -13.0],
    [95.0, -22.5],
    [98.0, -44.0],
    [110.5, -42.5],
    [111.5, -20.0],
    [122.0, -30.0],
    [116.0, -49.0],
    [130.0, -49.0],
    [123.0, -68.0],
    [161.0, -68.0],
    [121.0, -88.0],
    [163.0, -88.0],
    [101.0, -95.0],
  ];
  for (const [lx, lz] of lampCoords) {
    children.push(child(parkLamp, [lx, 0.185, lz]));
  }

  // Dense mature deciduous tree canopy (~54 trees, ~80% olive / ~20% autumn) matching satellite imagery
  // Kept clear of Fountain Circle (r < 12.8), Barclay Gateway, South Forecourt & key photo sightlines
  const parkTreeCoords: readonly [number, number, number, number][] = [
    // South Teardrop Lawn (between twin curved promenades)
    [79.8, 13.2, 1.36, 0.3],
    [81.6, 8.4, 1.58, 1.4],
    [80.0, 4.0, 1.22, 2.5],
    [84.6, 4.6, 1.34, 0.9],
    // SE Tip & Park Row Seg 1 border lawns
    [89.8, 10.6, 1.56, 1.1],
    [93.6, 6.8, 1.62, 2.2],
    [83.2, 15.2, 1.32, 0.6],
    [96.8, 3.6, 1.45, 1.9],
    // West Crescent Lawn
    [78.8, -8.5, 1.62, 1.8],
    [82.8, -11.5, 1.78, 0.4],
    [79.2, -17.5, 1.68, 2.8],
    [85.2, -21.8, 1.74, 1.2],
    [78.2, -24.5, 1.42, 0.7],
    [83.6, -16.8, 1.82, 2.1],
    [80.4, -12.6, 1.56, 0.9],
    // East Crescent Lawn & Park Row Seg 1 canopy
    [101.5, -13.0, 1.68, 1.6],
    [106.5, -16.8, 1.84, 2.9],
    [113.8, -11.2, 1.72, 0.5],
    [116.5, -18.8, 1.82, 1.9],
    [122.4, -22.2, 1.64, 2.7],
    [109.2, -7.2, 1.6, 0.8],
    [111.5, -15.4, 1.86, 1.4],
    [119.5, -14.8, 1.76, 2.3],
    // NW Liberty Lawn & Broadway park buffer
    [79.5, -42.5, 1.76, 1.3],
    [83.8, -44.2, 1.68, 2.1],
    [79.8, -50.8, 1.72, 0.2],
    [93.8, -50.5, 1.6, 1.7],
    [99.5, -49.2, 1.58, 2.6],
    [85.5, -49.8, 1.82, 0.7],
    [89.0, -42.5, 1.64, 2.9],
    // East Shade Lawn south of security fence (leaves (132,-38) -> Brooklyn Bridge open)
    [122.0, -35.8, 1.42, 0.9],
    [128.5, -34.2, 1.38, 2.0],
    [138.0, -32.0, 1.35, 1.5],
    [146.5, -43.5, 1.48, 2.4],
    [152.5, -49.0, 1.68, 0.3],
    [143.5, -49.5, 1.62, 1.8],
    // Lawns framing City Hall West Security Parking Apron (z = -60..-116)
    [79.2, -62.5, 1.82, 1.2],
    [86.5, -66.0, 1.88, 2.6],
    [95.0, -64.5, 1.92, 0.4],
    [104.5, -65.5, 1.84, 1.8],
    [112.5, -69.5, 1.76, 2.9],
    [111.5, -77.5, 1.66, 0.7],
    [79.5, -75.0, 1.78, 2.3],
    [91.0, -72.0, 1.86, 1.1],
    [100.5, -72.5, 1.8, 2.5],
    [82.5, -104.0, 1.88, 1.1],
    [93.5, -106.5, 1.86, 2.5],
    [104.5, -104.5, 1.78, 0.8],
    [114.0, -109.5, 1.7, 1.9],
    [88.0, -112.0, 1.82, 0.5],
    [99.5, -113.0, 1.84, 2.2],
    // Lawns flanking City Hall East Wing
    [164.5, -68.0, 1.76, 1.4],
    [166.5, -77.0, 1.84, 2.7],
    [167.5, -110.5, 1.64, 0.6],
  ];
  parkTreeCoords.forEach(([tx, tz, sc, rotY], idx) => {
    children.push(child(idx % 5 === 0 ? autumnTree : oliveTree, [tx, 0.16, tz], [0, rotY, 0], sc));
  });

  // =========================================================================
  // 7. UPGRADED NEW YORK CITY HALL ([142.0, 0.19, -102.0], 46m x 20.4m)
  // =========================================================================
  const chx = 142.0;
  const chz = -102.0;
  parts.push(
    // Raised Missouri granite rusticated basement & central 2-story recessed body
    box([46.0, 2.2, 19.0], 'stPetersSmoothGranite', {
      pos: [chx, 1.29, chz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([23.6, 12.6, 17.6], 'cityHallFacade', {
      pos: [chx, 8.69, chz - 0.3],
      castShadow: true,
      receiveShadow: true,
    }),
    // Strongly projecting west & east French Renaissance pavilions
    box([11.2, 13.0, 20.4], 'cityHallFacade', {
      pos: [chx - 17.4, 8.89, chz + 0.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([11.2, 13.0, 20.4], 'cityHallFacade', {
      pos: [chx + 17.4, 8.89, chz + 0.6],
      castShadow: true,
      receiveShadow: true,
    }),
    // Classical entablatures, projecting cornice dentil band, portico deck & 2nd-story balcony
    box([46.8, 1.0, 21.0], 'cityHallMarble', { pos: [chx, 15.3, chz + 0.2], castShadow: true }),
    box([45.2, 0.35, 19.6], 'cityHallForecourtStone', {
      pos: [chx, 15.9, chz + 0.2],
      receiveShadow: true,
    }),
    box([17.6, 0.78, 5.2], 'cityHallMarble', { pos: [chx, 9.25, chz + 8.0], castShadow: true }),
    box([17.4, 0.9, 0.24], 'cityHallMarble', { pos: [chx, 10.08, chz + 10.45] }),
    // 4-sided roofline balustrade across entire City Hall crown
    box([46.2, 1.05, 0.28], 'cityHallMarble', { pos: [chx, 16.36, chz + 10.1] }),
    box([46.2, 1.05, 0.28], 'cityHallMarble', { pos: [chx, 16.36, chz - 9.6] }),
    box([0.28, 1.05, 19.8], 'cityHallMarble', { pos: [chx - 23.0, 16.36, chz + 0.25] }),
    box([0.28, 1.05, 19.8], 'cityHallMarble', { pos: [chx + 23.0, 16.36, chz + 0.25] }),
    // Twin iconic rectangular glazed rooftop skylights flanking the 1917 clock tower
    box([6.8, 0.65, 9.6], 'cityHallMarble', { pos: [chx - 14.5, 16.25, chz + 0.5] }),
    box([5.8, 0.35, 8.6], 'broadway250Glass', { pos: [chx - 14.5, 16.65, chz + 0.5] }),
    trianglePrism(5.8, 1.15, 8.6, 'broadway250Glass', {
      pos: [chx - 14.5, 16.75, chz - 3.8],
    }),
    box([6.8, 0.65, 9.6], 'cityHallMarble', { pos: [chx + 14.5, 16.25, chz + 0.5] }),
    box([5.8, 0.35, 8.6], 'broadway250Glass', { pos: [chx + 14.5, 16.65, chz + 0.5] }),
    trianglePrism(5.8, 1.15, 8.6, 'broadway250Glass', {
      pos: [chx + 14.5, 16.75, chz - 3.8],
    }),
    // Central south entry tall arched French doors, transom glow & bronze mullions
    box([7.0, 5.6, 0.45], 'fourSeasonsLobbyGlow', { pos: [chx, 5.1, chz + 8.55] }),
    box([0.18, 5.6, 0.52], 'cityHallBronze', { pos: [chx - 2.1, 5.1, chz + 8.6] }),
    box([0.18, 5.6, 0.52], 'cityHallBronze', { pos: [chx, 5.1, chz + 8.6] }),
    box([0.18, 5.6, 0.52], 'cityHallBronze', { pos: [chx + 2.1, 5.1, chz + 8.6] }),
    box([7.0, 0.22, 0.52], 'cityHallBronze', { pos: [chx, 5.7, chz + 8.6] }),
    box([7.6, 6.0, 0.35], 'cityHallMarble', { pos: [chx, 5.2, chz + 8.45] }),
    // North rear elevation facing Greenway & Tweed Courthouse (pilasters, glowing council hall windows & steps)
    box([9.2, 6.8, 0.45], 'fourSeasonsLobbyGlow', { pos: [chx, 10.2, chz - 9.15] }),
    box([7.8, 4.6, 0.45], 'fourSeasonsLobbyGlow', { pos: [chx, 4.6, chz - 9.15] }),
    box([10.4, 1.4, 2.2], 'stPetersSmoothGranite', { pos: [chx, 0.85, chz - 10.1] }),
    box([11.2, 0.5, 1.8], 'stPetersSmoothGranite', { pos: [chx, 0.4, chz - 11.4] }),
  );
  for (const px of [chx - 7.5, chx - 2.5, chx + 2.5, chx + 7.5]) {
    parts.push(box([0.65, 12.6, 0.5], 'cityHallMarble', { pos: [px, 8.7, chz - 9.25] }));
  }

  // Broad flared 8-step grand marble south staircase (16.8m bottom tapering to 13.4m top)
  for (let step = 0; step < 8; step += 1) {
    const sy = 0.31 + step * 0.26;
    const sz = chz + 11.7 - step * 0.34;
    const sw = 16.8 - step * 0.48;
    parts.push(
      box([sw, 0.28, 0.46], 'stPetersSmoothGranite', {
        pos: [chx, sy, sz],
        receiveShadow: true,
      }),
    );
  }
  for (const cx of [chx - 8.6, chx + 8.6]) {
    parts.push(
      box([0.75, 1.45, 3.2], 'stPetersSmoothGranite', { pos: [cx, 0.92, chz + 10.5] }),
      cylinder(0.13, 0.19, 0.88, 8, 'cityHallBronze', { pos: [cx, 2.04, chz + 11.9] }),
      octahedron(0.22, 'lampBulb', { pos: [cx, 2.66, chz + 11.9] }),
    );
    halos.push(halo([cx, 2.66, chz + 11.9], [2.2, 2.2], 0xffcf88, 0.6));
  }

  // 10-column classical Ionic/Corinthian portico (6 front columns + 4 side return columns)
  for (let i = 0; i < 6; i += 1) {
    const colX = chx - 6.4 + i * 2.56;
    parts.push(
      cylinder(0.3, 0.36, 6.4, 8, 'cityHallMarble', {
        pos: [colX, 5.65, chz + 9.4],
        castShadow: true,
      }),
      box([0.84, 0.32, 0.84], 'cityHallMarble', { pos: [colX, 2.5, chz + 9.4] }),
      box([0.86, 0.34, 0.86], 'cityHallMarble', { pos: [colX, 8.85, chz + 9.4] }),
    );
  }
  for (const colX of [chx - 6.4, chx + 6.4]) {
    for (const colZ of [chz + 7.7, chz + 6.1]) {
      parts.push(cylinder(0.3, 0.36, 6.4, 8, 'cityHallMarble', { pos: [colX, 5.65, colZ] }));
    }
  }
  lights.push(pointLight([chx, 6.4, chz + 9.8], 0xffcf88, 3.0, 22, 1.4));

  // 1917 Rebuilt Central Clock Tower, Octagonal Cupola & Gilded Statue of Justice
  const cupZ = chz + 0.6;
  parts.push(
    box([6.6, 4.6, 6.6], 'cityHallMarble', { pos: [chx, 18.0, cupZ], castShadow: true }),
    trianglePrism(6.2, 1.5, 0.32, 'cityHallMarble', { pos: [chx, 20.1, cupZ + 3.15] }),
    trianglePrism(6.2, 1.5, 0.32, 'cityHallMarble', { pos: [chx, 20.1, cupZ - 3.45] }),
    cylinder(2.6, 2.75, 5.6, 8, 'cityHallMarble', { pos: [chx, 23.1, cupZ], castShadow: true }),
    cylinder(2.98, 2.98, 0.56, 8, 'cityHallMarble', { pos: [chx, 26.0, cupZ] }),
    cylinder(1.26, 2.5, 2.6, 8, 'cityHallMarble', { pos: [chx, 27.55, cupZ] }),
    cone(1.38, 2.0, 8, 'cityHallMarble', { pos: [chx, 29.85, cupZ] }),
    cylinder(0.18, 0.24, 1.95, 6, 'goldAccent', { pos: [chx, 31.6, cupZ] }),
    octahedron(0.38, 'goldAccent', { pos: [chx, 32.8, cupZ] }),
    // 4-sided glowing clock faces (S, N, W, E)
    box([1.5, 1.5, 0.22], 'lampBulb', { pos: [chx, 22.1, cupZ + 2.72] }),
    box([1.5, 1.5, 0.22], 'lampBulb', { pos: [chx, 22.1, cupZ - 2.72] }),
    box([0.22, 1.5, 1.5], 'lampBulb', { pos: [chx - 2.72, 22.1, cupZ] }),
    box([0.22, 1.5, 1.5], 'lampBulb', { pos: [chx + 2.72, 22.1, cupZ] }),
  );
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const cx = chx + Math.cos(angle) * 2.76;
    const cz = cupZ + Math.sin(angle) * 2.76;
    parts.push(cylinder(0.12, 0.14, 5.0, 6, 'cityHallMarble', { pos: [cx, 23.1, cz] }));
  }
  halos.push(halo([chx, 32.8, cupZ], [2.5, 2.5], 0xffe099, 0.58));

  colliders.push(collider([chx, 8.0, chz], [23.2, 8.0, 10.2]));

  return {
    name: 'City_Hall_Park',
    parts,
    colliders,
    lights,
    halos,
    children,
  };
}
