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
  type MeshPartSpec,
  octahedron,
  PART_TAG,
  pointLight,
  type PointLightSpec,
  trianglePrism,
} from '@/world/core/Blueprint';
import { createClassicParkBenchBlueprint } from '@/world/prefabs/ClassicParkBench';
import { createHistoricParkLampBlueprint } from '@/world/prefabs/HistoricParkLamp';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';

function buildFenceSpan(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  parts: MeshPartSpec[],
  colliders: ColliderSpec[],
): void {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  const mx = (x0 + x1) * 0.5;
  const mz = (z0 + z1) * 0.5;
  const isAlongZ = Math.abs(dz) > Math.abs(dx);

  const baseSize: readonly [number, number, number] = isAlongZ
    ? [0.46, 0.44, len]
    : [len, 0.44, 0.46];
  const railSize: readonly [number, number, number] = isAlongZ
    ? [0.08, 0.08, len]
    : [len, 0.08, 0.08];

  parts.push(
    box(baseSize, 'stPetersSmoothGranite', { pos: [mx, 0.36, mz] }),
    box(railSize, 'castIron', { pos: [mx, 0.72, mz] }),
    box(railSize, 'castIron', { pos: [mx, 1.56, mz] }),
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
      box([0.66, 1.65, 0.66], 'stPetersSmoothGranite', { pos: [px, 0.98, pz] }),
      box([0.78, 0.16, 0.78], 'stPetersSmoothGranite', { pos: [px, 1.84, pz] }),
    );
  }

  const halfX = isAlongZ ? 0.38 : len * 0.5;
  const halfZ = isAlongZ ? len * 0.5 : 0.38;
  colliders.push(collider([mx, 0.95, mz], [halfX, 0.95, halfZ]));
}

/**
 * Walkable Lower Manhattan City Hall Park & New York City Hall east across Broadway:
 * - Bounded west by Broadway (x = 72), southeast by Park Row diagonal, north by City Hall (z = -50)
 * - Open walkable perimeter gateways onto bluestone promenades and manicured lawn beds
 * - Restored 1871 Jacob Wrey Mould Fountain centered across from Barclay St (pos: [88.5, 0.19, -4.0])
 * - Nathan Hale monument, 1766/1921 Liberty Pole, Classic Park Benches & Historic Park Lamps
 * - Full New York City Hall with grand stair, 10-column portico, balustrades & 1917 clock cupola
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

  // =========================================================================
  // 1. WALKABLE WEDGE FLOOR, BLUESTONE PROMENADES & MANICURED LAWN BEDS
  // =========================================================================
  const wedgeStrips: readonly [number, number, number, number][] = [
    [102.0, -54.0, 56.0, 40.0],
    [92.0, -25.0, 40.0, 18.0],
    [85.5, -7.0, 27.0, 18.0],
    [75.5, 17.0, 7.0, 30.0],
  ];
  for (const [cx, cz, w, d] of wedgeStrips) {
    parts.push(
      box([w, 0.03, d], 'cityHallBluestone', { pos: [cx, 0.14, cz], receiveShadow: true }),
    );
    colliders.push(collider([cx, 0.08, cz], [w * 0.5, 0.08, d * 0.5]));
  }

  // Diagonal Park Row interior bluestone walkway & edge floor collider
  parts.push(
    box([98.0, 0.03, 4.6], 'cityHallBluestone', {
      pos: [104.03, 0.168, -8.66],
      rot: [0, 0.941, 0],
      receiveShadow: true,
    }),
  );
  colliders.push(collider([104.03, 0.08, -8.66], [49.0, 0.08, 2.3], [0, 0.941, 0]));

  // Bluestone plazas & main axial walkways (top at y = 0.187)
  parts.push(
    cylinder(9.8, 9.8, 0.03, 24, 'cityHallBluestone', {
      pos: [88.5, 0.172, -4.0],
      receiveShadow: true,
    }),
    cylinder(3.8, 3.8, 0.03, 16, 'cityHallBluestone', {
      pos: [76.5, 0.172, 27.0],
      receiveShadow: true,
    }),
    // Barclay St Gateway Plaza connecting Broadway (x=72) straight into Fountain Circle
    box([10.0, 0.03, 8.2], 'cityHallBluestone', { pos: [77.0, 0.172, -4.0], receiveShadow: true }),
    // Grand Central Axial Promenade up toward City Hall
    box([8.2, 0.03, 26.0], 'cityHallBluestone', { pos: [92.5, 0.172, -25.0], receiveShadow: true }),
    // City Hall South Forecourt extending up to realigned City Hall steps
    box([36.0, 0.03, 22.0], 'cityHallBluestone', {
      pos: [100.0, 0.172, -51.0],
      receiveShadow: true,
    }),
    // Broadway interior promenade & North Gateway spur
    box([3.6, 0.03, 67.0], 'cityHallBluestone', { pos: [75.0, 0.172, -4.5], receiveShadow: true }),
    box([20.0, 0.03, 4.6], 'cityHallBluestone', { pos: [82.0, 0.172, -23.0], receiveShadow: true }),
  );

  // Curbed green lawn beds cleanly inset inside the Park Row hypotenuse
  const lawnBeds: readonly [number, number, number, number][] = [
    [82.6, -23.0, 10.3, 19.0],
    [80.5, 13.1, 6.1, 12.6],
    [103.4, -25.2, 12.0, 14.4],
    [78.5, -56.0, 8.5, 22.0],
    [122.0, -56.0, 12.0, 22.0],
  ];
  for (const [lx, lz, lw, ld] of lawnBeds) {
    parts.push(
      box([lw, 0.03, ld], 'cityHallLawn', { pos: [lx, 0.158, lz], receiveShadow: true }),
      box([lw + 0.25, 0.18, 0.22], 'stPetersSmoothGranite', { pos: [lx, 0.24, lz - ld * 0.5] }),
      box([lw + 0.25, 0.18, 0.22], 'stPetersSmoothGranite', { pos: [lx, 0.24, lz + ld * 0.5] }),
      box([0.22, 0.18, ld], 'stPetersSmoothGranite', { pos: [lx - lw * 0.5, 0.24, lz] }),
      box([0.22, 0.18, ld], 'stPetersSmoothGranite', { pos: [lx + lw * 0.5, 0.24, lz] }),
    );
  }

  // =========================================================================
  // 2. BROADWAY & PARK ROW PERIMETER STONE/IRON FENCE WITH OPEN GATEWAYS
  // =========================================================================
  // Broadway western border (x = 72.0): leaves 3 gateways at [-5..+5], [-26..-20], [+24..+30]
  buildFenceSpan(72.0, 30.0, 72.0, 36.0, parts, colliders);
  buildFenceSpan(72.0, 5.0, 72.0, 24.0, parts, colliders);
  buildFenceSpan(72.0, -20.0, 72.0, -5.0, parts, colliders);
  buildFenceSpan(72.0, -44.0, 72.0, -26.0, parts, colliders);
  // Close southern triangle tip seamlessly between Broadway (72.0, 30.0) and Park Row south (78.8, 29.8)
  buildFenceSpan(72.0, 30.0, 78.8, 29.8, parts, colliders);
  colliders.push(collider([75.4, 6.0, 29.9], [3.6, 6.0, 0.45]));

  // Monumental Barclay St Main Gateway piers flanking x = 72.0, z = ±5.4
  for (const gz of [-5.4, 5.4]) {
    parts.push(
      box([1.0, 2.35, 1.0], 'stPetersSmoothGranite', { pos: [72.0, 1.32, gz], castShadow: true }),
      box([1.18, 0.22, 1.18], 'stPetersSmoothGranite', { pos: [72.0, 2.55, gz] }),
      cylinder(0.14, 0.2, 0.45, 8, 'cityHallBronze', { pos: [72.0, 2.86, gz] }),
      octahedron(0.24, 'lampBulb', { pos: [72.0, 3.24, gz] }),
    );
    halos.push(halo([72.0, 3.24, gz], [2.1, 2.1], 0xffcc7a, 0.6));
  }

  // Park Row eastern border fence mounted in Park Row diagonal frame (zL = -16.0)
  const parkRowFenceParts: MeshPartSpec[] = [];
  const parkRowFenceColliders: ColliderSpec[] = [];
  buildFenceSpan(-4.0, -16.0, 14.0, -16.0, parkRowFenceParts, parkRowFenceColliders);
  buildFenceSpan(22.0, -16.0, 48.0, -16.0, parkRowFenceParts, parkRowFenceColliders);
  buildFenceSpan(56.0, -16.0, 83.0, -16.0, parkRowFenceParts, parkRowFenceColliders);
  children.push(
    child(
      {
        name: 'CityHallPark_ParkRowFence',
        parts: parkRowFenceParts,
        colliders: parkRowFenceColliders,
      },
      [94.0, 0, 36.0],
      [0, 0.941, 0],
    ),
  );

  // =========================================================================
  // 3. JACOB WREY MOULD FOUNTAIN (1871 VICTORIAN CENTERPIECE AT [88.5, 0.19, -4.0])
  // =========================================================================
  const fx = 88.5;
  const fz = -4.0;
  parts.push(
    cylinder(4.65, 4.85, 0.62, 12, 'stPetersSmoothGranite', {
      pos: [fx, 0.5, fz],
      castShadow: true,
      receiveShadow: true,
    }),
    cylinder(4.25, 4.25, 0.14, 16, 'plazaWater', { pos: [fx, 0.72, fz], tag: PART_TAG.water }),
    cylinder(0.95, 1.35, 1.15, 10, 'stPetersSmoothGranite', { pos: [fx, 1.25, fz] }),
    cylinder(2.15, 1.45, 0.34, 12, 'stPetersSmoothGranite', {
      pos: [fx, 1.85, fz],
      castShadow: true,
    }),
    cylinder(1.9, 1.9, 0.1, 12, 'plazaWater', { pos: [fx, 2.02, fz], tag: PART_TAG.water }),
    cylinder(0.42, 0.62, 0.85, 8, 'cityHallBronze', { pos: [fx, 2.45, fz] }),
    cylinder(1.05, 0.65, 0.24, 10, 'stPetersSmoothGranite', { pos: [fx, 2.95, fz] }),
    cylinder(0.14, 0.26, 1.35, 6, 'plazaGlassShingle', { pos: [fx, 3.65, fz] }),
    cone(0.42, 1.55, 8, 'plazaGlassShingle', { pos: [fx, 3.78, fz] }),
  );
  // 4 Victorian bronze candelabra standards mounted at cardinal rim points
  for (const [cx, cz] of [
    [fx + 4.45, fz],
    [fx - 4.45, fz],
    [fx, fz + 4.45],
    [fx, fz - 4.45],
  ] as const) {
    parts.push(
      box([0.52, 0.85, 0.52], 'stPetersSmoothGranite', { pos: [cx, 0.6, cz] }),
      cylinder(0.09, 0.14, 1.85, 8, 'cityHallBronze', { pos: [cx, 1.92, cz] }),
      box([0.55, 0.08, 0.08], 'cityHallBronze', { pos: [cx, 2.86, cz] }),
      octahedron(0.16, 'lampBulb', { pos: [cx, 3.12, cz] }),
      octahedron(0.11, 'lampBulb', { pos: [cx - 0.26, 2.98, cz] }),
      octahedron(0.11, 'lampBulb', { pos: [cx + 0.26, 2.98, cz] }),
    );
    halos.push(halo([cx, 3.08, cz], [1.9, 1.9], 0xffca7a, 0.58));
  }
  lights.push(pointLight([fx, 2.8, fz], 0xffca7a, 3.2, 20, 1.4));
  colliders.push(collider([fx, 0.65, fz], [4.55, 0.65, 4.55]));

  // =========================================================================
  // 4. NATHAN HALE MONUMENT, LIBERTY POLE, BENCHES, LAMPS & TREES
  // =========================================================================
  parts.push(
    // Nathan Hale Statue (1893, by Frederick MacMonnies) along NW Broadway path
    box([1.4, 0.35, 1.4], 'stPetersSmoothGranite', { pos: [82.8, 0.36, -19.5] }),
    box([0.85, 1.65, 0.85], 'stPetersSmoothGranite', { pos: [82.8, 1.35, -19.5] }),
    cylinder(0.24, 0.3, 1.55, 8, 'cityHallBronze', { pos: [82.8, 2.95, -19.5] }),
    cylinder(0.16, 0.18, 0.35, 8, 'cityHallBronze', { pos: [82.8, 3.9, -19.5] }),
    // Sons of Liberty Pole (1921 replica of 1766 mast)
    cylinder(0.55, 0.68, 0.9, 8, 'stPetersSmoothGranite', { pos: [81.2, 0.62, -31.0] }),
    cylinder(0.12, 0.22, 13.5, 8, 'cityHallMarble', { pos: [81.2, 7.8, -31.0], castShadow: true }),
    box([3.2, 0.1, 0.1], 'cityHallMarble', { pos: [81.2, 11.4, -31.0] }),
    cone(0.28, 0.65, 6, 'goldAccent', { pos: [81.2, 14.8, -31.0] }),
  );

  // 10 Classic NYC Parks benches facing Fountain Plaza, Axial Promenade & paths
  const benchPlacements: readonly [number, number, number][] = [
    [82.8, 1.8, 2.35],
    [94.2, 1.8, -2.35],
    [82.8, -9.8, 0.78],
    [94.2, -9.8, -0.78],
    [88.6, -17.0, Math.PI * 0.5],
    [88.6, -27.5, Math.PI * 0.5],
    [96.4, -20.5, -Math.PI * 0.5],
    [96.4, -30.5, -Math.PI * 0.5],
    [76.8, 12.0, Math.PI * 0.5],
    [103.0, -4.0, -2.5],
  ];
  for (const [bx, bz, rotY] of benchPlacements) {
    children.push(child(parkBench, [bx, 0.185, bz], [0, rotY, 0]));
  }

  // 12 Historic NYC Parks pedestrian post lamps along walkways & forecourt
  const lampCoords: readonly [number, number][] = [
    [75.4, -8.8],
    [75.4, 0.8],
    [75.4, -23.0],
    [75.4, 24.5],
    [83.8, -11.4],
    [93.2, -11.4],
    [87.6, -20.0],
    [97.2, -20.0],
    [87.6, -32.0],
    [97.2, -32.0],
    [84.0, -39.5],
    [108.0, -39.5],
  ];
  for (const [lx, lz] of lampCoords) {
    children.push(child(parkLamp, [lx, 0.185, lz]));
  }

  // 14 Mature shade trees on lawn beds & borders — Axial Promenade & ENE Brooklyn Bridge vista stay open
  const parkTreeCoords: readonly [number, number, number][] = [
    [79.2, -16.5, 1.3],
    [79.2, -28.0, 1.25],
    [85.2, -28.5, 1.2],
    [79.0, 9.5, 1.22],
    [80.8, 17.5, 1.18],
    [74.5, 22.0, 1.15],
    [101.0, -29.5, 1.3],
    [107.0, -23.0, 1.24],
    [102.5, -19.5, 1.18],
    [75.5, -48.0, 1.28],
    [78.5, -62.0, 1.32],
    [120.5, -48.0, 1.28],
    [124.5, -62.0, 1.32],
    [98.2, 1.5, 1.2],
  ];
  parkTreeCoords.forEach(([tx, tz, sc], idx) => {
    children.push(child(idx % 3 === 0 ? autumnTree : oliveTree, [tx, 0.19, tz], undefined, sc));
  });

  // =========================================================================
  // 5. NEW YORK CITY HALL (pos: [100.0, 0.19, -68.0], FACING SOUTH +Z)
  // =========================================================================
  const chx = 100.0;
  const chz = -68.0;
  parts.push(
    // Raised Missouri granite rusticated basement & central 2-story classical body
    box([33.2, 2.2, 13.4], 'stPetersSmoothGranite', {
      pos: [chx, 1.29, chz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([16.8, 12.0, 12.6], 'cityHallFacade', {
      pos: [chx, 8.39, chz - 0.2],
      castShadow: true,
      receiveShadow: true,
    }),
    // Projecting west & east classical pavilions
    box([8.4, 12.4, 14.2], 'cityHallFacade', {
      pos: [chx - 12.4, 8.59, chz + 0.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([8.4, 12.4, 14.2], 'cityHallFacade', {
      pos: [chx + 12.4, 8.59, chz + 0.6],
      castShadow: true,
      receiveShadow: true,
    }),
    // Classical entablatures, projecting portico roof deck & 2nd-story balustrade
    box([34.0, 1.0, 14.8], 'cityHallMarble', { pos: [chx, 14.7, chz + 0.1] }),
    box([13.4, 0.75, 4.4], 'cityHallMarble', { pos: [chx, 8.95, chz + 5.6], castShadow: true }),
    box([13.2, 0.9, 0.24], 'cityHallMarble', { pos: [chx, 9.78, chz + 7.65] }),
    // Roofline balustrade across central pavilion & corner pedestals
    box([33.6, 1.05, 0.28], 'cityHallMarble', { pos: [chx, 15.72, chz + 7.3] }),
    box([33.6, 1.05, 0.28], 'cityHallMarble', { pos: [chx, 15.72, chz - 6.8] }),
    // Central entry tall arched doors, transom backing & dark bronze jamb mullions
    box([5.4, 5.2, 0.45], 'fourSeasonsLobbyGlow', { pos: [chx, 5.0, chz + 6.0] }),
    box([0.18, 5.2, 0.52], 'cityHallBronze', { pos: [chx - 1.6, 5.0, chz + 6.05] }),
    box([0.18, 5.2, 0.52], 'cityHallBronze', { pos: [chx, 5.0, chz + 6.05] }),
    box([0.18, 5.2, 0.52], 'cityHallBronze', { pos: [chx + 1.6, 5.0, chz + 6.05] }),
    box([5.4, 0.22, 0.52], 'cityHallBronze', { pos: [chx, 5.6, chz + 6.05] }),
    box([6.0, 5.6, 0.35], 'cityHallMarble', { pos: [chx, 5.1, chz + 5.9] }),
    // Security perimeter fence separating City Hall forecourt (z = -40.5)
    box([48.0, 1.35, 0.14], 'castIron', { pos: [98.0, 0.85, -40.5] }),
  );

  for (const px of [74, 82, 90, 102, 110, 118]) {
    parts.push(box([0.65, 1.65, 0.65], 'stPetersSmoothGranite', { pos: [px, 1.0, -40.5] }));
  }

  // Grand 7-step south granite staircase & cheek walls
  for (let step = 0; step < 7; step += 1) {
    const sy = 0.32 + step * 0.29;
    const sz = chz + 8.6 - step * 0.32;
    parts.push(
      box([10.6, 0.3, 0.44], 'stPetersSmoothGranite', {
        pos: [chx, sy, sz],
        receiveShadow: true,
      }),
    );
  }
  for (const cx of [chx - 5.5, chx + 5.5]) {
    parts.push(
      box([0.6, 1.4, 2.8], 'stPetersSmoothGranite', { pos: [cx, 0.9, chz + 7.6] }),
      cylinder(0.12, 0.18, 0.85, 8, 'cityHallBronze', { pos: [cx, 2.0, chz + 8.8] }),
      octahedron(0.22, 'lampBulb', { pos: [cx, 2.6, chz + 8.8] }),
    );
    halos.push(halo([cx, 2.6, chz + 8.8], [2.2, 2.2], 0xffcf88, 0.6));
  }

  // 10-column classical Ionic/Corinthian portico (6 front columns + 4 side return columns)
  for (let i = 0; i < 6; i += 1) {
    const colX = chx - 4.8 + i * 1.92;
    parts.push(
      cylinder(0.26, 0.32, 6.2, 8, 'cityHallMarble', {
        pos: [colX, 5.5, chz + 6.8],
        castShadow: true,
      }),
      box([0.75, 0.32, 0.75], 'cityHallMarble', { pos: [colX, 2.45, chz + 6.8] }),
      box([0.78, 0.34, 0.78], 'cityHallMarble', { pos: [colX, 8.6, chz + 6.8] }),
    );
  }
  for (const colX of [chx - 4.8, chx + 4.8]) {
    for (const colZ of [chz + 5.4, chz + 4.0]) {
      parts.push(cylinder(0.26, 0.32, 6.2, 8, 'cityHallMarble', { pos: [colX, 5.5, colZ] }));
    }
  }
  lights.push(pointLight([chx, 6.2, chz + 7.0], 0xffcf88, 2.8, 18, 1.4));

  // 1917 Rebuilt Central Clock Tower, Octagonal Cupola & Gilded Statue of Justice
  const cupZ = chz + 0.6;
  parts.push(
    box([5.6, 4.2, 5.6], 'cityHallMarble', { pos: [chx, 16.9, cupZ], castShadow: true }),
    trianglePrism(5.2, 1.35, 0.28, 'cityHallMarble', { pos: [chx, 18.8, cupZ + 2.66] }),
    cylinder(2.3, 2.4, 5.2, 8, 'cityHallMarble', { pos: [chx, 21.6, cupZ], castShadow: true }),
    cylinder(2.65, 2.65, 0.55, 8, 'cityHallMarble', { pos: [chx, 24.3, cupZ] }),
    cylinder(1.1, 2.2, 2.4, 8, 'cityHallMarble', { pos: [chx, 25.7, cupZ] }),
    cone(1.2, 1.8, 8, 'cityHallMarble', { pos: [chx, 27.8, cupZ] }),
    cylinder(0.18, 0.24, 1.8, 6, 'goldAccent', { pos: [chx, 29.4, cupZ] }),
    octahedron(0.32, 'goldAccent', { pos: [chx, 30.5, cupZ] }),
    // Glowing clock dials on South, West & East octagonal belfry faces
    box([1.35, 1.35, 0.22], 'lampBulb', { pos: [chx, 20.8, cupZ + 2.38] }),
    box([0.22, 1.35, 1.35], 'lampBulb', { pos: [chx - 2.38, 20.8, cupZ] }),
    box([0.22, 1.35, 1.35], 'lampBulb', { pos: [chx + 2.38, 20.8, cupZ] }),
  );
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const cx = chx + Math.cos(angle) * 2.42;
    const cz = cupZ + Math.sin(angle) * 2.42;
    parts.push(cylinder(0.12, 0.14, 4.6, 6, 'cityHallMarble', { pos: [cx, 21.6, cz] }));
  }
  halos.push(halo([chx, 30.5, cupZ], [2.4, 2.4], 0xffe099, 0.55));

  colliders.push(
    collider([101.25, 6.0, -40.5], [29.75, 6.0, 0.5]),
    collider([chx, 8.0, chz], [17.0, 8.0, 7.5]),
  );

  return {
    name: 'City_Hall_Park',
    parts,
    colliders,
    lights,
    halos,
    children,
  };
}
