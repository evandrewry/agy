import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cylinder,
  halo,
  type HaloSpec,
  type MaterialId,
  type MeshPartSpec,
  plane,
  pointLight,
  type PointLightSpec,
  SIGN_FINISH,
} from '@/world/core/Blueprint';
import { createGarageCarBlueprint } from '@/world/prefabs/GarageCar';
import { createVehicleBlueprint } from '@/world/prefabs/Vehicle';

const P1_Y = -4.2;
const P2_Y = -8.4;
const P3_Y = -12.6;
const CEIL_BOTTOM_Y = -0.8;
const CEIL_TOP_Y = -0.52;

const COLUMN_XS = [-12.0, -5.5, 1.0, 7.5, 13.5] as const;
const COLUMN_ZS = [-6.0, 6.0] as const;

/**
 * Adds a concrete traction-grooved sloped ramp and matching rotated Rapier collider
 * whose top driving surface aligns flush with both endpoint elevations.
 */
function addSlopedRamp(
  parts: MeshPartSpec[],
  colliders: ColliderSpec[],
  axis: 'x' | 'z',
  startCoord: number,
  startY: number,
  endCoord: number,
  endY: number,
  crossCoord: number,
  width: number,
  thickness = 0.28,
): number {
  const delta = endCoord - startCoord;
  const horizRun = Math.abs(delta);
  const drop = startY - endY;
  const slopeLen = Math.hypot(horizRun, drop);
  const angleMag = Math.atan2(Math.abs(drop), horizRun);
  const midCoord = (startCoord + endCoord) * 0.5;
  const midTopY = (startY + endY) * 0.5;
  const centerY = midTopY - thickness / (2 * Math.cos(angleMag));

  if (axis === 'z') {
    // Rotating +angle around X tilts +Z downward; negate when startCoord (+Z) is higher than endCoord (-Z).
    const rotX = (delta < 0 ? -1 : 1) * Math.atan2(drop, horizRun);
    parts.push(
      box([width, thickness, slopeLen], 'garageRampDeck', {
        pos: [crossCoord, centerY, midCoord],
        rot: [rotX, 0, 0],
        receiveShadow: true,
      }),
    );
    colliders.push(
      collider(
        [crossCoord, centerY, midCoord],
        [width * 0.5, thickness * 0.5, slopeLen * 0.5],
        [rotX, 0, 0],
      ),
    );
    return rotX;
  }

  // Rotating -angle around Z tilts +X downward; use -atan2(drop, delta) for signed delta.
  const rotZ = -Math.atan2(drop, delta);
  parts.push(
    box([slopeLen, thickness, width], 'garageRampDeck', {
      pos: [midCoord, centerY, crossCoord],
      rot: [0, 0, rotZ],
      receiveShadow: true,
    }),
  );
  colliders.push(
    collider(
      [midCoord, centerY, crossCoord],
      [slopeLen * 0.5, thickness * 0.5, width * 0.5],
      [0, 0, rotZ],
    ),
  );
  return rotZ;
}

/**
 * Adds a horizontal floor slab (top face at `topY`) and matching static Rapier box collider.
 */
function addFloorSlab(
  parts: MeshPartSpec[],
  colliders: ColliderSpec[],
  xMin: number,
  xMax: number,
  zMin: number,
  zMax: number,
  topY: number,
  thickness: number,
  material: MaterialId = 'garageFloor',
): void {
  const w = xMax - xMin;
  const d = zMax - zMin;
  const cx = (xMin + xMax) * 0.5;
  const cz = (zMin + zMax) * 0.5;
  const cy = topY - thickness * 0.5;
  parts.push(box([w, thickness, d], material, { pos: [cx, cy, cz], receiveShadow: true }));
  colliders.push(collider([cx, cy, cz], [w * 0.5, thickness * 0.5, d * 0.5]));
}

/**
 * Woolworth Building Multi-Level Underground Parking Garage (P1 / P2 / P3):
 * Local space `x in [-20.0, +20.0]`, `z in [-13.2, +13.2]`, mounted at `[27.4, 0.0, -23.6]`
 * directly beneath the 30 Park Place Annex & Woolworth Building base.
 * - Entry Ramp (Street y=+0.10 -> P1 y=-4.20) aligns flush with Barclay St 24 HR GARAGE portal
 * - Level P1 (Amber): Valet kiosk, arrival bays, pay-on-foot vestibule, east elevators
 * - Level P2 (Teal): West EV charging deck, executive parking, east elevators & fire stair
 * - Level P3 (Crimson/Sodium): Deep VIP sub-basement & 1913 Woolworth caisson vault chamber
 */
export function createWoolworthParkingGarageBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const lights: PointLightSpec[] = [];
  const halos: HaloSpec[] = [];
  const children: BlueprintChild[] = [];

  const silverSedan = createGarageCarBlueprint('silverSedan');
  const navySuv = createGarageCarBlueprint('navySuv');
  const burgundySedan = createGarageCarBlueprint('burgundySedan');
  const slateSuv = createGarageCarBlueprint('slateSuv');
  const taxi = createVehicleBlueprint('taxi');
  const townCar = createVehicleBlueprint('townCar');

  // =========================================================================
  // 1. P1 CEILING SLAB (split around Entry Ramp opening x in [-18.3, -14.1], z in [+0.2, +13.2])
  // =========================================================================
  const ceilThick = CEIL_TOP_Y - CEIL_BOTTOM_Y;
  const ceilMidY = (CEIL_TOP_Y + CEIL_BOTTOM_Y) * 0.5;
  parts.push(
    box([34.1, ceilThick, 26.4], 'garageCeiling', { pos: [2.95, ceilMidY, 0] }),
    box([1.7, ceilThick, 26.4], 'garageCeiling', { pos: [-19.15, ceilMidY, 0] }),
    box([4.2, ceilThick, 13.4], 'garageCeiling', { pos: [-16.2, ceilMidY, -6.5] }),
  );
  colliders.push(
    collider([2.95, ceilMidY, 0], [17.05, ceilThick * 0.5, 13.2]),
    collider([-19.15, ceilMidY, 0], [0.85, ceilThick * 0.5, 13.2]),
    collider([-16.2, ceilMidY, -6.5], [2.1, ceilThick * 0.5, 6.7]),
  );

  // =========================================================================
  // 2. FLOOR SLABS (split around Ramp 1 on P1 & Ramp 2 on P2; solid bedrock on P3)
  // =========================================================================
  // Level P1 (y = -4.20), cutout x in [-7.5, +5.5], z in [-13.2, -8.4]
  addFloorSlab(parts, colliders, -20.0, -7.5, -13.2, 13.2, P1_Y, 0.4);
  addFloorSlab(parts, colliders, 5.5, 20.0, -13.2, 13.2, P1_Y, 0.4);
  addFloorSlab(parts, colliders, -7.5, 5.5, -8.4, 13.2, P1_Y, 0.4);

  // Level P2 (y = -8.40), cutout x in [-7.5, +5.5], z in [+8.4, +13.2]
  addFloorSlab(parts, colliders, -20.0, -7.5, -13.2, 13.2, P2_Y, 0.4);
  addFloorSlab(parts, colliders, 5.5, 20.0, -13.2, 13.2, P2_Y, 0.4);
  addFloorSlab(parts, colliders, -7.5, 5.5, -13.2, 8.4, P2_Y, 0.4);

  // Level P3 (y = -12.60), solid bedrock concrete mat slab
  addFloorSlab(parts, colliders, -20.0, 20.0, -13.2, 13.2, P3_Y, 0.5);

  // =========================================================================
  // 3. OUTER RETAINING WALLS (full height y in [-13.0, -0.52])
  // =========================================================================
  parts.push(
    // West wall
    box([0.35, 12.48, 26.8], 'garageWall', { pos: [-20.15, -6.76, 0], receiveShadow: true }),
    // East wall
    box([0.35, 12.48, 26.8], 'garageWall', { pos: [20.15, -6.76, 0], receiveShadow: true }),
    // North wall
    box([40.6, 12.48, 0.35], 'garageWall', { pos: [0, -6.76, -13.35], receiveShadow: true }),
    // South wall split clear of Entry Ramp opening (x in [-18.3, -14.1], y > -4.2)
    box([2.0, 12.48, 0.35], 'garageWall', { pos: [-19.3, -6.76, 13.35], receiveShadow: true }),
    box([34.4, 12.48, 0.35], 'garageWall', { pos: [3.1, -6.76, 13.35], receiveShadow: true }),
    box([4.2, 8.8, 0.35], 'garageWall', { pos: [-16.2, -8.6, 13.35], receiveShadow: true }),
  );
  colliders.push(
    collider([-20.15, -6.76, 0], [0.22, 6.24, 13.4]),
    collider([20.15, -6.76, 0], [0.22, 6.24, 13.4]),
    collider([0, -6.76, -13.35], [20.3, 6.24, 0.22]),
    collider([-19.3, -6.76, 13.35], [1.0, 6.24, 0.22]),
    collider([3.1, -6.76, 13.35], [17.2, 6.24, 0.22]),
    collider([-16.2, -8.6, 13.35], [2.1, 4.4, 0.22]),
  );

  // =========================================================================
  // 4. THREE SLOPED RAMPS + TUNNEL WALLS & SAFETY PARAPETS
  // =========================================================================
  // Entry Ramp (Street +0.10 at z=+13.4 -> P1 -4.20 at z=+0.4)
  const entryRotX = addSlopedRamp(parts, colliders, 'z', 13.4, 0.1, 0.4, P1_Y, -16.2, 4.2, 0.28);
  // Concrete side tunnel walls framing Entry Ramp from street throat down to P1
  for (const wx of [-18.45, -13.95]) {
    parts.push(
      box([0.3, 8.0, 13.4], 'garageWall', { pos: [wx, -0.4, 6.8], receiveShadow: true }),
      box([0.12, 0.34, 13.0], 'garageHazardStripe', {
        pos: [wx + (wx < -16.2 ? 0.18 : -0.18), -1.0, 6.9],
        rot: [entryRotX, 0, 0],
      }),
    );
    colliders.push(collider([wx, -0.4, 6.8], [0.16, 4.0, 6.7]));
  }
  // Sloped ceiling lid above Entry Ramp (3.45m clearance above driving surface)
  parts.push(
    box([4.5, 0.28, 13.8], 'garageCeiling', {
      pos: [-16.2, 1.55, 6.9],
      rot: [entryRotX, 0, 0],
    }),
  );
  // Overhead clearance hazard bar at driveway entrance & convex mirror at ramp foot
  parts.push(
    box([4.1, 0.24, 0.16], 'garageHazardStripe', { pos: [-16.2, 2.72, 12.6] }),
    plane(
      2.6,
      0.34,
      {
        sign: {
          label: 'MAX CLEARANCE 6\'8"',
          bg: '#1c1e22',
          fg: '#f2b830',
        },
      },
      { pos: [-16.2, 2.72, 12.7] },
    ),
    cylinder(0.45, 0.45, 0.12, 10, 'garagePipeSteel', {
      pos: [-16.2, -1.65, -0.35],
      rot: [Math.PI * 0.5, 0, 0],
    }),
    cylinder(0.38, 0.38, 0.14, 10, 'garageFluorescentTube', {
      pos: [-16.2, -1.65, -0.3],
      rot: [Math.PI * 0.5, 0, 0],
    }),
  );
  // Entry ramp ceiling strips & lighting
  for (const rz of [10.0, 6.2, 2.6]) {
    const ry = P1_Y + ((rz - 0.4) / 13.0) * 4.3 + 3.2;
    parts.push(box([1.8, 0.08, 0.22], 'garageFluorescentTube', { pos: [-16.2, ry, rz] }));
  }
  lights.push(pointLight([-16.2, -0.1, 8.2], 0xffe4b8, 12, 18, 1.65));
  lights.push(pointLight([-16.2, -2.0, 2.4], 0xffdca8, 11, 16, 1.65));

  // Ramp 1 (P1 -4.20 at x=-7.5 -> P2 -8.40 at x=+5.5, north perimeter lane z=-10.5)
  addSlopedRamp(parts, colliders, 'x', -7.5, P1_Y, 5.5, P2_Y, -10.5, 4.2, 0.28);
  // P1 safety parapet along south edge of Ramp 1 cutout (z=-8.25) & east headwall rail (x=+5.65)
  parts.push(
    box([13.2, 1.15, 0.28], 'garageWall', { pos: [-1.0, P1_Y + 0.575, -8.25] }),
    box([13.2, 0.24, 0.32], 'garageHazardStripe', { pos: [-1.0, P1_Y + 0.92, -8.25] }),
    box([0.28, 1.15, 4.9], 'garageWall', { pos: [5.65, P1_Y + 0.575, -10.7] }),
    box([0.32, 0.24, 4.9], 'garageHazardStripe', { pos: [5.65, P1_Y + 0.92, -10.7] }),
    // Mechanical partition enclosing low triangle beneath Ramp 1 west end on P2
    box([6.2, 3.8, 0.26], 'garageWall', { pos: [-4.5, P2_Y + 1.9, -8.35] }),
    box([0.26, 3.8, 4.8], 'garageWall', { pos: [-7.55, P2_Y + 1.9, -10.75] }),
    box([6.0, 0.24, 0.3], 'garageHazardStripe', { pos: [-4.5, P2_Y + 1.0, -8.28] }),
    // Overhead backlit Ramp 1 directional sign on P1
    plane(
      3.6,
      0.72,
      {
        sign: {
          label: 'P2 · P3 LOWER LEVELS',
          bg: '#181a1e',
          fg: '#ffb647',
          subtitle: 'DOWN RAMP →',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-7.7, P1_Y + 3.0, -10.5], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );
  colliders.push(
    collider([-1.0, P1_Y + 0.65, -8.25], [6.6, 0.65, 0.16]),
    collider([5.65, P1_Y + 0.65, -10.7], [0.16, 0.65, 2.45]),
    collider([-4.5, P2_Y + 1.9, -8.35], [3.1, 1.9, 0.16]),
    collider([-7.55, P2_Y + 1.9, -10.75], [0.16, 1.9, 2.4]),
  );

  // Ramp 2 (P2 -8.40 at x=+5.5 -> P3 -12.60 at x=-7.5, south perimeter lane z=+10.5)
  addSlopedRamp(parts, colliders, 'x', 5.5, P2_Y, -7.5, P3_Y, 10.5, 4.2, 0.28);
  // P2 safety parapet along north edge of Ramp 2 cutout (z=+8.25) & west headwall rail (x=-7.65)
  parts.push(
    box([13.2, 1.15, 0.28], 'garageWall', { pos: [-1.0, P2_Y + 0.575, 8.25] }),
    box([13.2, 0.24, 0.32], 'garageHazardStripe', { pos: [-1.0, P2_Y + 0.92, 8.25] }),
    box([0.28, 1.15, 4.9], 'garageWall', { pos: [-7.65, P2_Y + 0.575, 10.7] }),
    box([0.32, 0.24, 4.9], 'garageHazardStripe', { pos: [-7.65, P2_Y + 0.92, 10.7] }),
    // Mechanical partition enclosing low triangle beneath Ramp 2 east end on P3
    box([4.4, 3.8, 0.26], 'garageWall', { pos: [3.4, P3_Y + 1.9, 8.35] }),
    box([0.26, 3.8, 4.8], 'garageWall', { pos: [5.55, P3_Y + 1.9, 10.75] }),
    box([4.2, 0.24, 0.3], 'garageHazardStripe', { pos: [3.4, P3_Y + 1.0, 8.28] }),
    // Overhead backlit Ramp 2 directional sign on P2
    plane(
      3.8,
      0.72,
      {
        sign: {
          label: 'P3 · CAISSON VAULT',
          bg: '#161b1d',
          fg: '#5ae6d6',
          subtitle: '← DOWN RAMP',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [5.7, P2_Y + 3.0, 10.5], rot: [0, Math.PI * 0.5, 0] },
    ),
  );
  colliders.push(
    collider([-1.0, P2_Y + 0.65, 8.25], [6.6, 0.65, 0.16]),
    collider([-7.65, P2_Y + 0.65, 10.7], [0.16, 0.65, 2.45]),
    collider([3.4, P3_Y + 1.9, 8.35], [2.2, 1.9, 0.16]),
    collider([5.55, P3_Y + 1.9, 10.75], [0.16, 1.9, 2.4]),
  );

  // =========================================================================
  // 5. SHARED STRUCTURAL COLUMNS, T-BEAMS, PIPES, STRIPING & LIGHTING PER FLOOR
  // =========================================================================
  const floorConfigs: readonly {
    label: string;
    y: number;
    ceilY: number;
    colMat: MaterialId;
    lightMat: MaterialId;
    lightColor: number;
    accentFg: string;
    accentBg: string;
    pipeZ: number;
  }[] = [
    {
      label: 'P1',
      y: P1_Y,
      ceilY: CEIL_BOTTOM_Y,
      colMat: 'garageColumnP1',
      lightMat: 'garageFluorescentTube',
      lightColor: 0xffe4b8,
      accentFg: '#ffaf42',
      accentBg: '#1c1d21',
      pipeZ: -4.2,
    },
    {
      label: 'P2',
      y: P2_Y,
      ceilY: P1_Y - 0.4,
      colMat: 'garageColumnP2',
      lightMat: 'garageFluorescentTube',
      lightColor: 0xd9f7f2,
      accentFg: '#4fd6c8',
      accentBg: '#131d1d',
      pipeZ: -4.2,
    },
    {
      label: 'P3',
      y: P3_Y,
      ceilY: P2_Y - 0.4,
      colMat: 'garageColumnP3',
      lightMat: 'garageSodiumLight',
      lightColor: 0xffc478,
      accentFg: '#e87868',
      accentBg: '#1e1616',
      pipeZ: -4.2,
    },
  ];

  for (const cfg of floorConfigs) {
    const clearH = cfg.ceilY - cfg.y;
    const midY = cfg.y + clearH * 0.5;

    // Color-coded concrete column grid with yellow-black hazard bases (drive aisles stay wide open)
    for (const cx of COLUMN_XS) {
      for (const cz of COLUMN_ZS) {
        parts.push(
          box([0.62, clearH, 0.62], cfg.colMat, { pos: [cx, midY, cz] }),
          box([0.68, 0.85, 0.68], 'garageHazardStripe', { pos: [cx, cfg.y + 0.425, cz] }),
          plane(
            0.56,
            0.34,
            {
              sign: {
                label: cfg.label,
                bg: cfg.accentBg,
                fg: cfg.accentFg,
              },
            },
            {
              pos: [cx, cfg.y + 2.05, cz + (cz > 0 ? -0.32 : 0.32)],
              rot: [0, cz > 0 ? Math.PI : 0, 0],
            },
          ),
        );
        colliders.push(collider([cx, midY, cz], [0.34, clearH * 0.5, 0.34]));
      }
      // Overhead concrete T-beam spanning across deck between N/S columns (skip entry opening on P1 west)
      if (!(cfg.label === 'P1' && cx < -11.0)) {
        parts.push(box([0.46, 0.32, 24.4], 'garageWall', { pos: [cx, cfg.ceilY - 0.16, 0] }));
      }
    }

    // Overhead galvanized HVAC duct + red fire-sprinkler main along drive aisle ceiling
    parts.push(
      box([36.0, 0.36, 0.68], 'garagePipeSteel', { pos: [0.5, cfg.ceilY - 0.24, cfg.pipeZ] }),
      cylinder(0.08, 0.08, 36.0, 6, 'garageFirePipeRed', {
        pos: [0.5, cfg.ceilY - 0.2, 4.2],
        rot: [0, 0, Math.PI * 0.5],
      }),
    );

    // Overhead aisle light fixtures + floor-distributed point lights (6 per floor + 2 extra hero lights)
    for (const lx of [-10.0, 0.0, 10.0]) {
      for (const lz of [-2.0, 2.0]) {
        parts.push(
          box([2.2, 0.08, 0.26], cfg.lightMat, { pos: [lx, cfg.ceilY - 0.08, lz] }),
          box([2.35, 0.06, 0.34], 'darkMetal', { pos: [lx, cfg.ceilY - 0.04, lz] }),
        );
        lights.push(
          pointLight(
            [lx, cfg.ceilY - 0.55, lz],
            cfg.lightColor,
            cfg.label === 'P3' ? 14 : 15,
            22,
            1.5,
          ),
        );
      }
    }
    halos.push(
      halo([-10.0, cfg.ceilY - 0.25, 0], [3.2, 1.8], cfg.lightColor, 0.2),
      halo([10.0, cfg.ceilY - 0.25, 0], [3.2, 1.8], cfg.lightColor, 0.2),
    );

    // East Elevator Vestibule (P1/P2/P3 passenger lobby alcoves)
    const elZ = cfg.label === 'P3' ? 9.8 : -0.5;
    parts.push(
      box([0.24, 3.2, 5.4], 'garageWall', { pos: [19.85, cfg.y + 1.6, elZ] }),
      box([0.2, 2.4, 1.2], 'garagePipeSteel', { pos: [19.72, cfg.y + 1.2, elZ - 1.2] }),
      box([0.2, 2.4, 1.2], 'garagePipeSteel', { pos: [19.72, cfg.y + 1.2, elZ + 1.2] }),
      box([0.24, 0.35, 4.2], 'darkMetal', { pos: [19.72, cfg.y + 2.65, elZ] }),
      plane(
        3.4,
        0.58,
        {
          sign: {
            label: `${cfg.label} · ELEVATORS`,
            bg: cfg.accentBg,
            fg: cfg.accentFg,
            subtitle: 'LOBBY & STREET',
          },
        },
        { pos: [19.65, cfg.y + 3.02, elZ], rot: [0, -Math.PI * 0.5, 0] },
      ),
    );
    // Floor-edge white aisle guide dashes
    for (let dx = -12.0; dx <= 12.0; dx += 4.8) {
      parts.push(box([2.2, 0.015, 0.14], 'roadPaintWhite', { pos: [dx, cfg.y + 0.01, 0] }));
    }
  }

  // Helper to paint white parking stall striping, concrete wheel stops & bay status LEDs
  const addParkingBay = (
    x: number,
    z: number,
    floorY: number,
    ceilY: number,
    side: 'north' | 'south' | 'west',
    occupied: boolean,
  ): void => {
    const ledMat: MaterialId = occupied ? 'garageOccupiedRedGlow' : 'garageEvGreenGlow';
    if (side === 'west') {
      parts.push(
        box([4.8, 0.016, 0.12], 'roadPaintWhite', { pos: [x, floorY + 0.01, z - 1.45] }),
        box([4.8, 0.016, 0.12], 'roadPaintWhite', { pos: [x, floorY + 0.01, z + 1.45] }),
        box([0.22, 0.14, 1.85], 'garageCaissonConcrete', { pos: [x - 1.95, floorY + 0.07, z] }),
        box([0.16, 0.12, 0.16], ledMat, { pos: [x + 1.5, ceilY - 0.18, z] }),
      );
      return;
    }
    const stopZ = side === 'north' ? z - 1.95 : z + 1.95;
    const ledZ = side === 'north' ? z + 1.45 : z - 1.45;
    parts.push(
      box([0.12, 0.016, 4.8], 'roadPaintWhite', { pos: [x - 1.45, floorY + 0.01, z] }),
      box([0.12, 0.016, 4.8], 'roadPaintWhite', { pos: [x + 1.45, floorY + 0.01, z] }),
      box([1.85, 0.14, 0.22], 'garageCaissonConcrete', { pos: [x, floorY + 0.07, stopZ] }),
      box([0.16, 0.12, 0.16], ledMat, { pos: [x, ceilY - 0.18, ledZ] }),
    );
  };

  // =========================================================================
  // 6. LEVEL P1 (AMBER) — VALET KIOSK, PAY-ON-FOOT & ARRIVAL BAYS
  // =========================================================================
  parts.push(
    // Glazed Valet Attendant Kiosk
    box([2.2, 2.35, 2.2], 'darkMetal', { pos: [-12.4, P1_Y + 1.175, 5.2] }),
    box([2.05, 1.1, 2.26], 'fourSeasonsGlass', { pos: [-12.4, P1_Y + 1.52, 5.2] }),
    box([2.26, 1.1, 2.05], 'fourSeasonsGlass', { pos: [-12.4, P1_Y + 1.52, 5.2] }),
    box([0.8, 0.42, 0.14], 'garageFluorescentTube', { pos: [-12.4, P1_Y + 1.32, 4.18] }),
    plane(
      2.1,
      0.42,
      {
        sign: {
          label: 'VALET · ATTENDED',
          bg: '#1c1d21',
          fg: '#ffb238',
          subtitle: 'LEVEL P1',
        },
      },
      { pos: [-12.4, P1_Y + 2.55, 4.05], rot: [0, Math.PI, 0] },
    ),
    // Pay-on-Foot kiosk near East elevator vestibule
    box([0.75, 1.65, 0.48], 'garageColumnP1', { pos: [18.9, P1_Y + 0.825, 3.2] }),
    box([0.5, 0.36, 0.5], 'garageFluorescentTube', { pos: [18.9, P1_Y + 1.24, 3.2] }),
    plane(
      1.6,
      0.34,
      {
        sign: {
          label: 'PAY ON FOOT',
          bg: '#1c1d21',
          fg: '#ffbe55',
        },
      },
      { pos: [18.88, P1_Y + 2.05, 3.2], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );
  colliders.push(
    collider([-12.4, P1_Y + 1.2, 5.2], [1.12, 1.2, 1.12]),
    collider([18.9, P1_Y + 0.85, 3.2], [0.4, 0.85, 0.26]),
  );

  addParkingBay(-4.0, 10.2, P1_Y, CEIL_BOTTOM_Y, 'south', true);
  addParkingBay(1.5, 10.2, P1_Y, CEIL_BOTTOM_Y, 'south', true);
  addParkingBay(7.0, 10.2, P1_Y, CEIL_BOTTOM_Y, 'south', true);
  addParkingBay(12.5, 10.2, P1_Y, CEIL_BOTTOM_Y, 'south', false);
  addParkingBay(10.8, -10.2, P1_Y, CEIL_BOTTOM_Y, 'north', true);
  addParkingBay(15.8, -10.2, P1_Y, CEIL_BOTTOM_Y, 'north', true);

  children.push(
    child(silverSedan, [-4.0, P1_Y, 10.2], [0, -Math.PI * 0.5, 0]),
    child(taxi, [1.5, P1_Y, 10.2], [0, -Math.PI * 0.5, 0]),
    child(townCar, [7.0, P1_Y, 10.2], [0, -Math.PI * 0.5, 0]),
    child(navySuv, [10.8, P1_Y, -10.2], [0, Math.PI * 0.5, 0]),
    child(burgundySedan, [15.8, P1_Y, -10.2], [0, Math.PI * 0.5, 0]),
  );

  // =========================================================================
  // 7. LEVEL P2 (TEAL) — WEST EV CHARGING DECK & EXECUTIVE PARKING
  // =========================================================================
  parts.push(
    plane(
      4.2,
      0.66,
      {
        sign: {
          label: 'EV CHARGING · LEVEL P2',
          bg: '#0f241f',
          fg: '#42f598',
          subtitle: 'HIGH-SPEED CHARGERS',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [-19.9, P2_Y + 2.8, 0.2], rot: [0, Math.PI * 0.5, 0] },
    ),
    // Fire-exit stair door adjacent to east elevator lobby
    box([0.2, 2.35, 1.15], 'garageFirePipeRed', { pos: [19.82, P2_Y + 1.175, 4.4] }),
    plane(
      1.05,
      0.26,
      {
        sign: {
          label: 'EXIT STAIR',
          bg: '#3b1010',
          fg: '#ffd8d8',
        },
      },
      { pos: [19.72, P2_Y + 2.58, 4.4], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );
  // 4 EV charging pedestals along west wall with glowing green strips
  for (const ez of [-4.2, -1.2, 1.8, 4.8]) {
    parts.push(
      box([0.38, 1.55, 0.42], 'darkMetal', { pos: [-19.45, P2_Y + 0.775, ez] }),
      box([0.42, 0.78, 0.14], 'garageEvGreenGlow', { pos: [-19.24, P2_Y + 1.08, ez] }),
      box([0.16, 0.04, 2.4], 'garageEvGreenGlow', { pos: [-19.0, P2_Y + 0.02, ez] }),
    );
    colliders.push(collider([-19.45, P2_Y + 0.8, ez], [0.22, 0.8, 0.24]));
  }
  lights.push(pointLight([-15.8, P2_Y + 2.6, 0.2], 0x52ffaa, 11, 16, 1.7));

  addParkingBay(-16.8, -2.8, P2_Y, P1_Y - 0.4, 'west', true);
  addParkingBay(-16.8, 0.2, P2_Y, P1_Y - 0.4, 'west', false);
  addParkingBay(-16.8, 3.2, P2_Y, P1_Y - 0.4, 'west', true);
  addParkingBay(10.8, -10.2, P2_Y, P1_Y - 0.4, 'north', true);
  addParkingBay(15.8, -10.2, P2_Y, P1_Y - 0.4, 'north', true);
  addParkingBay(10.8, 10.2, P2_Y, P1_Y - 0.4, 'south', true);
  addParkingBay(15.8, 10.2, P2_Y, P1_Y - 0.4, 'south', true);

  children.push(
    child(slateSuv, [-16.8, P2_Y, -2.8], [0, 0, 0]),
    child(silverSedan, [-16.8, P2_Y, 3.2], [0, 0, 0]),
    child(burgundySedan, [10.8, P2_Y, -10.2], [0, Math.PI * 0.5, 0]),
    child(townCar, [15.8, P2_Y, -10.2], [0, Math.PI * 0.5, 0]),
    child(navySuv, [10.8, P2_Y, 10.2], [0, -Math.PI * 0.5, 0]),
    child(silverSedan, [15.8, P2_Y, 10.2], [0, -Math.PI * 0.5, 0]),
  );

  // =========================================================================
  // 8. LEVEL P3 (CRIMSON/SODIUM) — DEEP VIP STORAGE & 1913 CAISSON VAULT
  // =========================================================================
  // Monumental 1913 Woolworth pneumatic caisson piers framing the East Vault chamber
  for (const cz of [-5.2, 3.2]) {
    parts.push(
      box([2.2, 3.8, 2.2], 'garageCaissonConcrete', { pos: [14.2, P3_Y + 1.9, cz] }),
      box([2.32, 0.55, 2.32], 'garageHazardStripe', { pos: [14.2, P3_Y + 0.55, cz] }),
      cylinder(0.14, 0.14, 3.8, 8, 'garageCopperPipe', { pos: [12.95, P3_Y + 1.9, cz] }),
      cylinder(0.11, 0.11, 3.8, 8, 'garagePipeSteel', { pos: [12.95, P3_Y + 1.9, cz + 0.38] }),
    );
    colliders.push(collider([14.2, P3_Y + 1.9, cz], [1.14, 1.9, 1.14]));
  }
  // Overhead steam & water pipe bundle crossing the caisson vault ceiling
  for (const [py, pz, mat] of [
    [P2_Y - 0.82, -2.5, 'garageCopperPipe'],
    [P2_Y - 0.82, -1.7, 'garagePipeSteel'],
    [P2_Y - 0.82, -0.9, 'garageFirePipeRed'],
    [P2_Y - 0.82, 0.8, 'garageCopperPipe'],
  ] as const) {
    parts.push(
      cylinder(0.12, 0.12, 9.8, 8, mat, {
        pos: [15.1, py, pz],
        rot: [0, 0, Math.PI * 0.5],
      }),
    );
  }
  // Recessed 1913 riveted bronze-and-iron subterranean foundation vault door
  parts.push(
    box([0.55, 3.6, 5.2], 'garageCaissonConcrete', { pos: [19.72, P3_Y + 1.8, -1.0] }),
    box([0.28, 2.85, 2.85], 'garageVaultDoor', { pos: [19.44, P3_Y + 1.55, -1.0] }),
    box([0.38, 0.14, 3.6], 'garageHazardStripe', { pos: [18.95, P3_Y + 0.07, -1.0] }),
    plane(
      4.4,
      0.72,
      {
        sign: {
          label: 'WOOLWORTH FOUNDATION',
          bg: '#211812',
          fg: '#f2cf7e',
          subtitle: 'CAISSON LEVEL · 1913',
          finish: SIGN_FINISH.marquee,
        },
      },
      { pos: [19.42, P3_Y + 3.22, -1.0], rot: [0, -Math.PI * 0.5, 0] },
    ),
    // Sump floor drain grates in deep sub-basement aisle
    box([1.8, 0.02, 0.65], 'darkMetal', { pos: [11.0, P3_Y + 0.01, -1.0] }),
    box([1.8, 0.02, 0.65], 'darkMetal', { pos: [-11.5, P3_Y + 0.01, 2.5] }),
  );
  lights.push(pointLight([16.2, P3_Y + 2.8, -1.0], 0xffb35c, 18, 22, 1.5));
  halos.push(halo([18.9, P3_Y + 2.3, -1.0], [3.6, 2.2], 0xffc26e, 0.24));

  addParkingBay(-14.5, -10.2, P3_Y, P2_Y - 0.4, 'north', true);
  addParkingBay(-9.5, -10.2, P3_Y, P2_Y - 0.4, 'north', true);
  addParkingBay(3.5, -10.2, P3_Y, P2_Y - 0.4, 'north', true);
  addParkingBay(-16.6, 0.5, P3_Y, P2_Y - 0.4, 'west', true);
  addParkingBay(-14.5, 10.2, P3_Y, P2_Y - 0.4, 'south', true);

  children.push(
    child(townCar, [-14.5, P3_Y, -10.2], [0, Math.PI * 0.5, 0]),
    child(silverSedan, [-9.5, P3_Y, -10.2], [0, Math.PI * 0.5, 0]),
    child(burgundySedan, [3.5, P3_Y, -10.2], [0, Math.PI * 0.5, 0]),
    child(navySuv, [-16.6, P3_Y, 0.5], [0, 0, 0]),
    child(slateSuv, [-14.5, P3_Y, 10.2], [0, -Math.PI * 0.5, 0]),
  );

  return {
    name: 'Woolworth_Parking_Garage',
    parts,
    colliders,
    lights,
    halos,
    children,
  };
}
