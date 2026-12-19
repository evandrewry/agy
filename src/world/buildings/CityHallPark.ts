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
  propCollider,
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
 * Walkable Lower Manhattan City Hall Park & New York City Hall at uniform 0.70x real map scale:
 * - West edge: Broadway (x = 72.0, z = +27.8 north past City Hall to Chambers St)
 * - Southeast diagonal edge: Park Row Seg 1 ([63.9, 0, 58.8], rotY = 0.72, zL = -18.0)
 *   x_fence(z) = 72.0 + (27.75 - z) * 1.14016 (leaves zero grass bleed onto Park Row)
 * - Restored 1871 Jacob Wrey Mould Fountain at real map position [102.0, 0.19, -34.0]
 * - Security perimeter fence at z = -56.0; City Hall at [142.0, 0.19, -102.0] facing south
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
  //    (strictly west of Park Row fence: x=72@z=27.8 -> x=103.7@z=0 -> x=158.9@z=-48.4)
  // =========================================================================
  const wedgeStrips: readonly [number, number, number, number][] = [
    [118.0, -76.0, 92.0, 68.0],
    [114.0, -39.0, 84.0, 26.0],
    [98.0, -14.0, 52.0, 24.0],
    [81.0, 12.0, 18.0, 28.0],
  ];
  for (const [cx, cz, w, d] of wedgeStrips) {
    parts.push(
      box([w, 0.03, d], 'cityHallBluestone', { pos: [cx, 0.14, cz], receiveShadow: true }),
    );
    colliders.push(collider([cx, 0.08, cz], [w * 0.5, 0.08, d * 0.5]));
  }

  // Diagonal Park Row interior bluestone border strip mounted cleanly in Seg 1 frame
  parts.push(
    box([116.0, 0.03, 5.2], 'cityHallBluestone', {
      pos: [113.5, 0.168, -11.9],
      rot: [0, 0.72, 0],
      receiveShadow: true,
    }),
  );
  colliders.push(collider([113.5, 0.08, -11.9], [58.0, 0.08, 2.6], [0, 0.72, 0]));

  // Bluestone plazas & main axial walkways (top at y = 0.187)
  const fx = 102.0;
  const fz = -34.0;
  parts.push(
    // Fountain Circle Plaza around real-map Jacob Wrey Mould Fountain
    cylinder(10.5, 10.5, 0.03, 24, 'cityHallBluestone', {
      pos: [fx, 0.172, fz],
      receiveShadow: true,
    }),
    // South Tip Plaza near sealed Broadway gate
    cylinder(4.2, 4.2, 0.03, 16, 'cityHallBluestone', {
      pos: [77.0, 0.172, 22.0],
      receiveShadow: true,
    }),
    // Barclay St Gateway connector (72, 0) running NE straight to Fountain Circle (102, -34)
    box([46.0, 0.03, 7.6], 'cityHallBluestone', {
      pos: [87.0, 0.172, -17.0],
      rot: [0, 0.848, 0],
      receiveShadow: true,
    }),
    // Broadway interior promenade along west fence
    box([4.2, 0.03, 84.0], 'cityHallBluestone', { pos: [74.5, 0.172, -14.0], receiveShadow: true }),
    // Woolworth / Park Place Gateway axial walk directly east into Fountain Circle
    box([30.0, 0.03, 6.2], 'cityHallBluestone', { pos: [87.0, 0.172, -34.0], receiveShadow: true }),
    // Diagonal Promenade ascending from Fountain Circle toward City Hall South Forecourt
    box([54.0, 0.03, 8.2], 'cityHallBluestone', {
      pos: [122.0, 0.172, -60.0],
      rot: [0, 0.91, 0],
      receiveShadow: true,
    }),
    // Steve Flanders Square / City Hall South Forecourt
    box([56.0, 0.03, 30.0], 'cityHallBluestone', {
      pos: [142.0, 0.172, -79.0],
      receiveShadow: true,
    }),
  );

  // Curbed green lawn beds cleanly inset west of Park Row fence
  const lawnBeds: readonly [number, number, number, number][] = [
    [86.5, -16.5, 13.0, 14.0],
    [83.5, 7.5, 9.5, 12.0],
    [118.0, -34.5, 11.0, 16.0],
    [89.0, -49.5, 16.0, 10.5],
    [118.0, -78.0, 14.0, 26.0],
    [164.0, -82.0, 16.0, 28.0],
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
  // Broadway western border (x = 72.0): open gateways at [-5..+5], [-36..-28], [+20..+26]
  buildFenceSpan(72.0, 26.0, 72.0, 27.8, parts, colliders);
  buildFenceSpan(72.0, 5.0, 72.0, 20.0, parts, colliders);
  buildFenceSpan(72.0, -28.0, 72.0, -5.0, parts, colliders);
  buildFenceSpan(72.0, -56.0, 72.0, -36.0, parts, colliders);
  colliders.push(collider([72.0, 6.0, 27.8], [0.8, 6.0, 0.8]));

  // Monumental Barclay St Main Gateway piers flanking x = 72.0, z = ±5.4
  for (const gz of [-5.4, 5.4]) {
    parts.push(
      box([1.0, 2.35, 1.0], 'stPetersSmoothGranite', { pos: [72.0, 1.32, gz], castShadow: true }),
      box([1.18, 0.22, 1.18], 'stPetersSmoothGranite', { pos: [72.0, 2.55, gz] }),
      cylinder(0.14, 0.2, 0.45, 8, 'cityHallBronze', { pos: [72.0, 2.86, gz] }),
      octahedron(0.24, 'lampBulb', { pos: [72.0, 3.24, gz] }),
    );
    colliders.push(collider([72.0, 1.5, gz], [0.52, 1.5, 0.52]));
    halos.push(halo([72.0, 3.24, gz], [2.1, 2.1], 0xffcc7a, 0.6));
  }

  // Park Row SE border fence mounted in Park Row Seg 1 frame ([63.9, 0, 58.8], rotY = 0.72, zL = -18.0)
  const parkRowFenceParts: MeshPartSpec[] = [];
  const parkRowFenceColliders: ColliderSpec[] = [];
  buildFenceSpan(26.5, -18.0, 62.0, -18.0, parkRowFenceParts, parkRowFenceColliders);
  buildFenceSpan(70.0, -18.0, 104.0, -18.0, parkRowFenceParts, parkRowFenceColliders);
  buildFenceSpan(112.0, -18.0, 142.0, -18.0, parkRowFenceParts, parkRowFenceColliders);
  children.push(
    child(
      {
        name: 'CityHallPark_ParkRowFence',
        parts: parkRowFenceParts,
        colliders: parkRowFenceColliders,
      },
      [63.9, 0, 58.8],
      [0, 0.72, 0],
    ),
  );

  // =========================================================================
  // 3. JACOB WREY MOULD FOUNTAIN (1871 CENTERPIECE AT [102.0, 0.19, -34.0])
  // =========================================================================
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
    colliders.push(propCollider([cx, 1.6, cz], [0.28, 1.6, 0.28]));
    halos.push(halo([cx, 3.08, cz], [1.9, 1.9], 0xffca7a, 0.58));
  }
  lights.push(pointLight([fx, 2.8, fz], 0xffca7a, 3.2, 22, 1.4));
  colliders.push(collider([fx, 0.65, fz], [4.55, 0.65, 4.55]));

  // =========================================================================
  // 4. NATHAN HALE MONUMENT, LIBERTY POLE, BENCHES, LAMPS & TREES
  // =========================================================================
  parts.push(
    // Nathan Hale Statue (1893, by Frederick MacMonnies) along SE side of Steve Flanders Sq
    box([1.4, 0.35, 1.4], 'stPetersSmoothGranite', { pos: [126.0, 0.36, -62.0] }),
    box([0.85, 1.65, 0.85], 'stPetersSmoothGranite', { pos: [126.0, 1.35, -62.0] }),
    cylinder(0.24, 0.3, 1.55, 8, 'cityHallBronze', { pos: [126.0, 2.95, -62.0] }),
    cylinder(0.16, 0.18, 0.35, 8, 'cityHallBronze', { pos: [126.0, 3.9, -62.0] }),
    // Sons of Liberty Pole (1921 replica of 1766 mast)
    cylinder(0.55, 0.68, 0.9, 8, 'stPetersSmoothGranite', { pos: [90.0, 0.62, -50.0] }),
    cylinder(0.12, 0.22, 13.5, 8, 'cityHallMarble', { pos: [90.0, 7.8, -50.0], castShadow: true }),
    box([3.2, 0.1, 0.1], 'cityHallMarble', { pos: [90.0, 11.4, -50.0] }),
    cone(0.28, 0.65, 6, 'goldAccent', { pos: [90.0, 14.8, -50.0] }),
  );
  colliders.push(
    propCollider([126.0, 1.8, -62.0], [0.7, 1.8, 0.7]),
    propCollider([90.0, 1.8, -50.0], [0.58, 1.8, 0.58]),
  );

  // Classic NYC Parks benches facing Fountain Circle, walkways & lawns
  const benchPlacements: readonly [number, number, number][] = [
    [fx - 6.8, fz + 6.2, 2.35],
    [fx + 6.8, fz + 6.2, -2.35],
    [fx - 6.8, fz - 6.2, 0.78],
    [fx + 6.8, fz - 6.2, -0.78],
    [82.0, -5.0, 0.72],
    [93.0, -16.0, -2.4],
    [77.0, 11.5, Math.PI * 0.5],
    [77.0, -21.0, Math.PI * 0.5],
    [114.0, -49.5, 0.88],
    [131.0, -50.0, -2.2],
  ];
  for (const [bx, bz, rotY] of benchPlacements) {
    children.push(child(parkBench, [bx, 0.185, bz], [0, rotY, 0]));
  }

  // Historic NYC Parks pedestrian post lamps along promenades
  const lampCoords: readonly [number, number][] = [
    [75.4, -9.0],
    [75.4, 8.5],
    [75.4, -27.5],
    [75.4, -44.0],
    [86.0, -12.0],
    [95.0, -24.0],
    [97.0, -43.0],
    [108.0, -43.0],
    [116.0, -49.0],
    [130.0, -49.0],
    [119.0, -68.0],
    [159.0, -68.0],
  ];
  for (const [lx, lz] of lampCoords) {
    children.push(child(parkLamp, [lx, 0.185, lz]));
  }

  // Mature shade trees framing lawns while keeping ENE Municipal Bldg & Brooklyn Bridge vistas clear
  const parkTreeCoords: readonly [number, number, number][] = [
    [80.0, 4.0, 1.24],
    [83.5, 13.0, 1.2],
    [78.0, -14.0, 1.28],
    [89.0, -20.0, 1.24],
    [82.0, -48.5, 1.26],
    [95.0, -51.0, 1.22],
    [118.0, -32.0, 1.3],
    [122.0, -42.0, 1.24],
    [116.0, -76.0, 1.3],
    [118.0, -88.0, 1.26],
    [164.0, -76.0, 1.32],
    [166.0, -90.0, 1.28],
  ];
  parkTreeCoords.forEach(([tx, tz, sc], idx) => {
    children.push(child(idx % 3 === 0 ? autumnTree : oliveTree, [tx, 0.19, tz], undefined, sc));
  });

  // Security perimeter fence separating playable park from City Hall forecourt (z = -56.0)
  parts.push(box([86.0, 1.35, 0.14], 'castIron', { pos: [115.0, 0.85, -56.0] }));
  for (const px of [72, 82, 92, 102, 112, 122, 132, 142, 152, 158]) {
    parts.push(box([0.65, 1.65, 0.65], 'stPetersSmoothGranite', { pos: [px, 1.0, -56.0] }));
  }

  // =========================================================================
  // 5. NEW YORK CITY HALL (pos: [142.0, 0.19, -102.0], FACING SOUTH +Z, 42m x 16m)
  // =========================================================================
  const chx = 142.0;
  const chz = -102.0;
  parts.push(
    // Raised Missouri granite rusticated basement & central 2-story classical body
    box([42.0, 2.2, 15.6], 'stPetersSmoothGranite', {
      pos: [chx, 1.29, chz],
      castShadow: true,
      receiveShadow: true,
    }),
    box([21.0, 12.6, 14.6], 'cityHallFacade', {
      pos: [chx, 8.69, chz - 0.2],
      castShadow: true,
      receiveShadow: true,
    }),
    // Projecting west & east classical pavilions
    box([10.5, 13.0, 16.4], 'cityHallFacade', {
      pos: [chx - 15.75, 8.89, chz + 0.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([10.5, 13.0, 16.4], 'cityHallFacade', {
      pos: [chx + 15.75, 8.89, chz + 0.6],
      castShadow: true,
      receiveShadow: true,
    }),
    // Classical entablatures, projecting portico roof deck & 2nd-story balustrade
    box([42.8, 1.0, 17.0], 'cityHallMarble', { pos: [chx, 15.3, chz + 0.1] }),
    box([16.0, 0.75, 4.8], 'cityHallMarble', { pos: [chx, 9.25, chz + 6.4], castShadow: true }),
    box([15.8, 0.9, 0.24], 'cityHallMarble', { pos: [chx, 10.08, chz + 8.65] }),
    // Roofline balustrade across central pavilion & corner pedestals
    box([42.4, 1.05, 0.28], 'cityHallMarble', { pos: [chx, 16.32, chz + 8.2] }),
    box([42.4, 1.05, 0.28], 'cityHallMarble', { pos: [chx, 16.32, chz - 7.8] }),
    // Central entry tall arched doors, transom backing & dark bronze jamb mullions
    box([6.4, 5.4, 0.45], 'fourSeasonsLobbyGlow', { pos: [chx, 5.1, chz + 6.9] }),
    box([0.18, 5.4, 0.52], 'cityHallBronze', { pos: [chx - 1.9, 5.1, chz + 6.95] }),
    box([0.18, 5.4, 0.52], 'cityHallBronze', { pos: [chx, 5.1, chz + 6.95] }),
    box([0.18, 5.4, 0.52], 'cityHallBronze', { pos: [chx + 1.9, 5.1, chz + 6.95] }),
    box([6.4, 0.22, 0.52], 'cityHallBronze', { pos: [chx, 5.7, chz + 6.95] }),
    box([7.0, 5.8, 0.35], 'cityHallMarble', { pos: [chx, 5.2, chz + 6.8] }),
  );

  // Grand 7-step south granite staircase & cheek walls
  for (let step = 0; step < 7; step += 1) {
    const sy = 0.32 + step * 0.29;
    const sz = chz + 9.6 - step * 0.32;
    parts.push(
      box([12.6, 0.3, 0.44], 'stPetersSmoothGranite', {
        pos: [chx, sy, sz],
        receiveShadow: true,
      }),
    );
  }
  for (const cx of [chx - 6.6, chx + 6.6]) {
    parts.push(
      box([0.65, 1.4, 3.0], 'stPetersSmoothGranite', { pos: [cx, 0.9, chz + 8.6] }),
      cylinder(0.12, 0.18, 0.85, 8, 'cityHallBronze', { pos: [cx, 2.0, chz + 9.8] }),
      octahedron(0.22, 'lampBulb', { pos: [cx, 2.6, chz + 9.8] }),
    );
    halos.push(halo([cx, 2.6, chz + 9.8], [2.2, 2.2], 0xffcf88, 0.6));
  }

  // 10-column classical Ionic/Corinthian portico (6 front columns + 4 side return columns)
  for (let i = 0; i < 6; i += 1) {
    const colX = chx - 5.8 + i * 2.32;
    parts.push(
      cylinder(0.28, 0.34, 6.4, 8, 'cityHallMarble', {
        pos: [colX, 5.65, chz + 7.7],
        castShadow: true,
      }),
      box([0.8, 0.32, 0.8], 'cityHallMarble', { pos: [colX, 2.5, chz + 7.7] }),
      box([0.82, 0.34, 0.82], 'cityHallMarble', { pos: [colX, 8.85, chz + 7.7] }),
    );
  }
  for (const colX of [chx - 5.8, chx + 5.8]) {
    for (const colZ of [chz + 6.2, chz + 4.7]) {
      parts.push(cylinder(0.28, 0.34, 6.4, 8, 'cityHallMarble', { pos: [colX, 5.65, colZ] }));
    }
  }
  lights.push(pointLight([chx, 6.4, chz + 8.0], 0xffcf88, 2.8, 20, 1.4));

  // 1917 Rebuilt Central Clock Tower, Octagonal Cupola & Gilded Statue of Justice
  const cupZ = chz + 0.6;
  parts.push(
    box([6.2, 4.4, 6.2], 'cityHallMarble', { pos: [chx, 17.6, cupZ], castShadow: true }),
    trianglePrism(5.8, 1.45, 0.3, 'cityHallMarble', { pos: [chx, 19.6, cupZ + 2.95] }),
    cylinder(2.5, 2.6, 5.4, 8, 'cityHallMarble', { pos: [chx, 22.5, cupZ], castShadow: true }),
    cylinder(2.85, 2.85, 0.55, 8, 'cityHallMarble', { pos: [chx, 25.3, cupZ] }),
    cylinder(1.2, 2.4, 2.5, 8, 'cityHallMarble', { pos: [chx, 26.8, cupZ] }),
    cone(1.3, 1.9, 8, 'cityHallMarble', { pos: [chx, 29.0, cupZ] }),
    cylinder(0.18, 0.24, 1.9, 6, 'goldAccent', { pos: [chx, 30.7, cupZ] }),
    octahedron(0.35, 'goldAccent', { pos: [chx, 31.85, cupZ] }),
    box([1.45, 1.45, 0.22], 'lampBulb', { pos: [chx, 21.6, cupZ + 2.58] }),
    box([0.22, 1.45, 1.45], 'lampBulb', { pos: [chx - 2.58, 21.6, cupZ] }),
    box([0.22, 1.45, 1.45], 'lampBulb', { pos: [chx + 2.58, 21.6, cupZ] }),
  );
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const cx = chx + Math.cos(angle) * 2.62;
    const cz = cupZ + Math.sin(angle) * 2.62;
    parts.push(cylinder(0.12, 0.14, 4.8, 6, 'cityHallMarble', { pos: [cx, 22.5, cz] }));
  }
  halos.push(halo([chx, 31.85, cupZ], [2.4, 2.4], 0xffe099, 0.55));

  colliders.push(
    collider([115.0, 6.0, -56.0], [43.5, 6.0, 0.5]),
    collider([chx, 8.0, chz], [21.5, 8.0, 8.5]),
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
