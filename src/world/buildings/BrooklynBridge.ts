import {
  type Blueprint,
  box,
  cylinder,
  type HaloSpec,
  halo,
  type MeshPartSpec,
  octahedron,
  plane,
  pointedArch,
} from '@/world/core/Blueprint';

/**
 * Brooklyn Bridge at uniform 0.70x real map scale, anchored at [206.0, 0, -104.0], rotY = -0.24 rad:
 * - Local (0, 0, 0) touches down directly at Park Row & Centre Street, immediately south of the
 *   Manhattan Municipal Building (whose south wing ends at z ≈ -140.8).
 * - Pedestrian promenade & vehicular ramps rise from grade (lx = 0..70) past the iconic circular
 *   cloverleaf loop ramp (center [66, 0, -34], r = 16m) tucked against the Municipal Building's south flank.
 * - Park Row NE passes beneath an arched viaduct span at lx = 78..98; Frankfort St parallels south (lz = 20..32).
 * - Manhattan brick viaduct (lx = 70..205) climbs to the granite anchorage (lx = 215), then across
 *   the East River (lx = 385..980) with twin Neo-Gothic towers at lx = 415 & lx = 755 (340m = 0.70x real 486.3m!).
 */
export function createBrooklynBridgeBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const halos: HaloSpec[] = [];

  const manhattanTowerX = 415;
  const brooklynTowerX = 755;
  const span = brooklynTowerX - manhattanTowerX; // 340m (0.70x real 486.3m)
  const midSpan = (manhattanTowerX + brooklynTowerX) * 0.5;
  const cableZs = [-11.6, -4.4, 4.4, 11.6] as const;

  const deckY = (x: number): number => {
    const t = (x - midSpan) / 215;
    return 37.5 - 6.0 * Math.min(1.05, t * t);
  };

  const cableY = (x: number): number => {
    if (x >= manhattanTowerX && x <= brooklynTowerX) {
      const u = (x - midSpan) / (span * 0.5);
      return 41.0 + 52.5 * u * u;
    }
    if (x < manhattanTowerX) {
      const u = Math.min(1, (manhattanTowerX - x) / (manhattanTowerX - 215));
      return 93.5 - 60.0 * Math.pow(u, 1.32);
    }
    const u = Math.min(1, (x - brooklynTowerX) / (945 - brooklynTowerX));
    return 93.5 - 60.0 * Math.pow(u, 1.32);
  };

  const addChord = (
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    thickness: number,
    material: 'brooklynBridgeCable' | 'brooklynBridgeDeck' = 'brooklynBridgeCable',
  ): void => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    const horiz = Math.hypot(dx, dz);
    const length = Math.hypot(horiz, dy);
    if (length < 0.05) return;
    const pitch = Math.atan2(dy, horiz);
    const yaw = Math.atan2(-dz, dx);
    parts.push(
      box([length, thickness, thickness], material, {
        pos: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
        rot: [0, yaw, pitch],
      }),
    );
  };

  // Waterfront apron east of BarclayRoadway (y = -0.28 prevents z-fighting) + East River seawall & water
  parts.push(
    box([210.0, 0.4, 340.0], 'asphaltRoad', { pos: [280.0, -0.48, 0], receiveShadow: true }),
    box([10.0, 2.4, 360.0], 'brooklynBridgeGranite', { pos: [385.0, -0.4, 0] }),
    // FDR Drive double yellow lines running N-S just west of East River seawall
    box([0.16, 0.015, 330.0], 'roadPaintYellow', { pos: [373.8, 0.01, 0] }),
    box([0.16, 0.015, 330.0], 'roadPaintYellow', { pos: [374.2, 0.01, 0] }),
    // East River water horizon plane (lx = 385..985)
    box([600.0, 0.2, 560.0], 'plazaWater', { pos: [685.0, -0.18, 0], receiveShadow: true }),
  );

  // =========================================================================
  // 1. PARK ROW & CENTRE ST ENTRANCE RAMP + PEDESTRIAN PROMENADE (lx = 0..70)
  // =========================================================================
  parts.push(
    // Touchdown granite plaza apron meeting Park Row & Centre St at (0, 0, 0)
    box([20.0, 0.24, 26.8], 'cityHallBluestone', { pos: [6.0, 0.12, 0], receiveShadow: true }),
    box([1.4, 0.36, 26.8], 'brooklynBridgeGranite', { pos: [-3.5, 0.18, 0] }),
    // Overhead green DOT Brooklyn Bridge entrance gantry on flat apron before the slope starts
    box([1.5, 1.3, 1.5], 'brooklynBridgeGranite', { pos: [1.6, 0.65, -7.2] }),
    box([1.5, 1.3, 1.5], 'brooklynBridgeGranite', { pos: [1.6, 0.65, 7.2] }),
    box([0.75, 7.8, 0.75], 'darkMetal', { pos: [1.6, 5.1, -7.2] }),
    box([0.75, 7.8, 0.75], 'darkMetal', { pos: [1.6, 5.1, 7.2] }),
    box([0.85, 2.0, 15.6], 'darkMetal', { pos: [1.6, 8.2, 0] }),
    // Double-sided DOT signage (west Park Row face + east bridge face)
    plane(
      11.2,
      1.75,
      {
        sign: {
          label: 'BROOKLYN BRIDGE',
          subtitle: 'PROMENADE · PARK ROW',
          bg: '#1b4a33',
          fg: '#f2f5f0',
        },
      },
      { pos: [1.14, 8.2, 0], rot: [0, -Math.PI * 0.5, 0] },
    ),
    plane(
      11.2,
      1.75,
      {
        sign: {
          label: 'BROOKLYN BRIDGE',
          subtitle: 'TO CENTRE ST & PARK ROW',
          bg: '#1b4a33',
          fg: '#f2f5f0',
        },
      },
      { pos: [2.06, 8.2, 0], rot: [0, Math.PI * 0.5, 0] },
    ),
  );

  // Sloped pedestrian boardwalk promenade & flanking roadways (lx = 4..70, y = 0.25 -> 14.0m)
  const rampStartX = 4.0;
  const rampEndX = 70.0;
  const rampSegs = 8;
  for (let i = 0; i < rampSegs; i += 1) {
    const x0 = rampStartX + (i / rampSegs) * (rampEndX - rampStartX);
    const x1 = rampStartX + ((i + 1) / rampSegs) * (rampEndX - rampStartX);
    const y0 = 0.25 + (i / rampSegs) * 13.75;
    const y1 = 0.25 + ((i + 1) / rampSegs) * 13.75;
    const segRun = x1 - x0;
    const len = Math.hypot(segRun, y1 - y0);
    const pitch = Math.atan2(y1 - y0, segRun);
    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5;
    parts.push(
      // Main vehicular roadway slab
      box([len + 0.35, 1.2, 22.4], 'brooklynBridgeDeck', {
        pos: [mx, my, 0],
        rot: [0, 0, pitch],
        castShadow: true,
        receiveShadow: true,
      }),
      // Elevated central wooden boardwalk promenade
      box([len + 0.35, 0.72, 5.4], 'brooklynBridgeWoodDeck', {
        pos: [mx, my + 0.88, 0],
        rot: [0, 0, pitch],
        receiveShadow: true,
      }),
      // Flanking granite promenade curbs & steel pedestrian railings
      box([len + 0.35, 0.9, 0.36], 'brooklynBridgeGranite', {
        pos: [mx, my + 0.92, -2.85],
        rot: [0, 0, pitch],
      }),
      box([len + 0.35, 0.9, 0.36], 'brooklynBridgeGranite', {
        pos: [mx, my + 0.92, 2.85],
        rot: [0, 0, pitch],
      }),
      box([len + 0.35, 0.14, 0.16], 'darkMetal', {
        pos: [mx, my + 1.72, -2.85],
        rot: [0, 0, pitch],
      }),
      box([len + 0.35, 0.14, 0.16], 'darkMetal', {
        pos: [mx, my + 1.72, 2.85],
        rot: [0, 0, pitch],
      }),
      // Outer granite parapet walls + steel guardrails eliminating floating-plank silhouette
      box([len + 0.35, 1.35, 0.72], 'brooklynBridgeGranite', {
        pos: [mx, my + 0.88, -10.95],
        rot: [0, 0, pitch],
        castShadow: true,
      }),
      box([len + 0.35, 1.35, 0.72], 'brooklynBridgeGranite', {
        pos: [mx, my + 0.88, 10.95],
        rot: [0, 0, pitch],
        castShadow: true,
      }),
      box([len + 0.35, 0.16, 0.22], 'brooklynBridgeCable', {
        pos: [mx, my + 1.88, -10.95],
        rot: [0, 0, pitch],
      }),
      box([len + 0.35, 0.16, 0.22], 'brooklynBridgeCable', {
        pos: [mx, my + 1.88, 10.95],
        rot: [0, 0, pitch],
      }),
    );

    if (i < 4) {
      // Lower approach: solid granite retaining abutment wall tucked cleanly beneath deck (top <= y0 - 0.6)
      const wallH = Math.max(0.25, y0 - 0.62);
      if (y0 > 0.7) {
        parts.push(
          box([segRun + 0.25, wallH, 21.8], 'brooklynBridgeGranite', {
            pos: [mx, wallH * 0.5, 0],
            castShadow: true,
            receiveShadow: true,
          }),
        );
      }
    } else {
      // Upper approach: rhythmic masonry piers & brick spandrel beams transitioning into viaduct
      const pierH = Math.max(1.2, my - 0.5);
      for (const pz of [-9.4, 9.4]) {
        parts.push(
          box([2.3, pierH, 2.4], 'brooklynBridgeGranite', {
            pos: [x0, pierH * 0.5, pz],
            castShadow: true,
          }),
        );
      }
      parts.push(
        box([segRun + 0.2, 1.6, 21.2], 'parkRowRedBrick', {
          pos: [mx, my - 1.15, 0],
          rot: [0, 0, pitch],
        }),
      );
    }

    if (i % 2 === 1) {
      for (const lz of [-10.95, -2.85, 2.85, 10.95]) {
        const postH = Math.abs(lz) < 4 ? 2.4 : 2.8;
        parts.push(
          cylinder(0.11, 0.15, postH, 6, 'darkMetal', {
            pos: [mx, my + 1.3 + postH * 0.5, lz],
          }),
          octahedron(0.32, 'lampBulb', { pos: [mx, my + 1.45 + postH, lz] }),
        );
        halos.push(halo([mx, my + 1.45 + postH, lz], [2.4, 2.4], 0xffca7a, 0.42));
      }
    }
  }

  // Northbound Centre St off-ramp spur curving smoothly with side parapets & cylindrical piers
  const spurWaypoints: readonly (readonly [number, number, number])[] = [
    [42.0, 8.2, -10.5],
    [34.0, 6.4, -15.0],
    [26.0, 4.6, -20.0],
    [19.0, 2.9, -25.2],
    [13.0, 1.45, -30.5],
    [8.0, 0.35, -36.5],
  ];
  for (let i = 0; i < spurWaypoints.length - 1; i += 1) {
    const [x0, y0, z0] = spurWaypoints[i];
    const [x1, y1, z1] = spurWaypoints[i + 1];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    const horiz = Math.hypot(dx, dz);
    const len = Math.hypot(horiz, dy);
    const yaw = Math.atan2(-dz, dx);
    const pitch = Math.atan2(dy, horiz);
    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    const nx = -dz / horiz;
    const nz = dx / horiz;
    parts.push(
      box([len + 0.6, 1.0, 6.2], 'brooklynBridgeDeck', {
        pos: [mx, my, mz],
        rot: [0, yaw, pitch],
        castShadow: true,
      }),
      // Outer & inner concrete Jersey-style parapets
      box([len + 0.6, 1.05, 0.48], 'brooklynBridgeGranite', {
        pos: [mx + nx * 2.95, my + 0.78, mz + nz * 2.95],
        rot: [0, yaw, pitch],
      }),
      box([len + 0.6, 1.05, 0.48], 'brooklynBridgeGranite', {
        pos: [mx - nx * 2.95, my + 0.78, mz - nz * 2.95],
        rot: [0, yaw, pitch],
      }),
    );
    if (i < spurWaypoints.length - 2) {
      parts.push(
        cylinder(0.85, 1.05, Math.max(0.6, y0 - 0.2), 8, 'brooklynBridgeGranite', {
          pos: [x0, (y0 - 0.2) * 0.5, z0],
        }),
        box([1.4, 0.7, 5.6], 'brooklynBridgeGranite', {
          pos: [x0, y0 - 0.55, z0],
          rot: [0, yaw, 0],
        }),
      );
    }
  }

  // =========================================================================
  // 2. CIRCULAR CLOVERLEAF LOOP RAMP (south of Municipal Bldg at [66, 0, -34], r = 16m)
  // =========================================================================
  const loopCx = 66.0;
  const loopCz = -34.0;
  const loopR = 16.0;
  parts.push(
    cylinder(loopR - 3.6, loopR - 3.6, 0.25, 24, 'cityHallLawn', {
      pos: [loopCx, 0.125, loopCz],
      receiveShadow: true,
    }),
    cylinder(loopR - 3.2, loopR - 3.2, 0.35, 24, 'brooklynBridgeGranite', {
      pos: [loopCx, 0.08, loopCz],
    }),
  );
  const loopSegs = 20;
  const loopElev = (a: number): number =>
    5.2 + 1.8 * Math.sin(a) + 2.4 * (0.5 + 0.5 * Math.cos(a - 0.5));
  for (let i = 0; i < loopSegs; i += 1) {
    const a0 = (i / loopSegs) * Math.PI * 2;
    const a1 = ((i + 1) / loopSegs) * Math.PI * 2;
    const x0 = loopCx + Math.cos(a0) * loopR;
    const z0 = loopCz + Math.sin(a0) * loopR;
    const y0 = loopElev(a0);
    const x1 = loopCx + Math.cos(a1) * loopR;
    const z1 = loopCz + Math.sin(a1) * loopR;
    const y1 = loopElev(a1);
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    const horiz = Math.hypot(dx, dz);
    const len = Math.hypot(horiz, dy);
    const yaw = Math.atan2(-dz, dx);
    const pitch = Math.atan2(dy, horiz);
    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    const radX = Math.cos((a0 + a1) * 0.5);
    const radZ = Math.sin((a0 + a1) * 0.5);
    parts.push(
      box([len + 0.65, 1.1, 6.6], 'brooklynBridgeDeck', {
        pos: [mx, my, mz],
        rot: [0, yaw, pitch],
        castShadow: true,
      }),
      // Outer & inner concrete/steel parapets around the loop deck
      box([len + 0.7, 1.05, 0.48], 'brooklynBridgeGranite', {
        pos: [mx + radX * 3.1, my + 0.78, mz + radZ * 3.1],
        rot: [0, yaw, pitch],
      }),
      box([len + 0.7, 1.05, 0.48], 'brooklynBridgeGranite', {
        pos: [mx - radX * 3.1, my + 0.78, mz - radZ * 3.1],
        rot: [0, yaw, pitch],
      }),
    );
    if (i % 2 === 0) {
      parts.push(
        cylinder(0.85, 1.08, Math.max(0.6, y0 - 0.2), 8, 'brooklynBridgeGranite', {
          pos: [x0, (y0 - 0.2) * 0.5, z0],
        }),
        box([1.5, 0.75, 5.8], 'brooklynBridgeGranite', {
          pos: [x0, y0 - 0.55, z0],
          rot: [0, yaw, 0],
        }),
      );
    }
  }

  // 2-segment sloped tangent connector joining loop south arc into main bridge approach deck
  const connectorWaypoints: readonly (readonly [number, number, number])[] = [
    [66.0, loopElev(Math.PI * 0.5), -18.0],
    [60.0, (loopElev(Math.PI * 0.5) + 11.4) * 0.5, -13.75],
    [54.0, 11.4, -9.5],
  ];
  for (let i = 0; i < connectorWaypoints.length - 1; i += 1) {
    const [x0, y0, z0] = connectorWaypoints[i];
    const [x1, y1, z1] = connectorWaypoints[i + 1];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    const horiz = Math.hypot(dx, dz);
    const len = Math.hypot(horiz, dy);
    const yaw = Math.atan2(-dz, dx);
    const pitch = Math.atan2(dy, horiz);
    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    const nx = -dz / horiz;
    const nz = dx / horiz;
    parts.push(
      box([len + 0.65, 1.1, 6.2], 'brooklynBridgeDeck', {
        pos: [mx, my, mz],
        rot: [0, yaw, pitch],
        castShadow: true,
      }),
      box([len + 0.65, 1.05, 0.48], 'brooklynBridgeGranite', {
        pos: [mx + nx * 2.95, my + 0.78, mz + nz * 2.95],
        rot: [0, yaw, pitch],
      }),
      box([len + 0.65, 1.05, 0.48], 'brooklynBridgeGranite', {
        pos: [mx - nx * 2.95, my + 0.78, mz - nz * 2.95],
        rot: [0, yaw, pitch],
      }),
    );
  }

  // Frankfort Street parallel along south flank (lz = +20..+32) + Park Row NE underpass (lx = 78..98)
  parts.push(
    box([190.0, 0.15, 2.0], 'sidewalkConcrete', { pos: [95.0, 0.075, 20.0] }),
    box([190.0, 0.15, 2.0], 'sidewalkConcrete', { pos: [95.0, 0.075, 32.0] }),
    box([190.0, 0.16, 0.22], 'graniteCurb', { pos: [95.0, 0.08, 21.0] }),
    box([190.0, 0.16, 0.22], 'graniteCurb', { pos: [95.0, 0.08, 31.0] }),
    // Park Row diagonal roadway passing beneath bridge arch at lx = 78..98
    box([14.0, 0.02, 110.0], 'sidewalkConcrete', { pos: [88.0, 0.01, -26.0], rot: [0, -0.35, 0] }),
    box([0.16, 0.025, 108.0], 'roadPaintYellow', { pos: [88.0, 0.015, -26.0], rot: [0, -0.35, 0] }),
  );
  for (let x = 8.0; x <= 184.0; x += 7.0) {
    parts.push(box([2.8, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.008, 26.0] }));
  }

  // =========================================================================
  // 3. MANHATTAN BRICK ARCHED VIADUCT (lx = 70..205) & GRANITE ANCHORAGES
  // =========================================================================
  const viaductSegs = 9;
  for (let i = 0; i < viaductSegs; i += 1) {
    const x0 = 70 + i * 15;
    const x1 = x0 + 15;
    const mx = (x0 + x1) * 0.5;
    const y0 = 14.0 + (i / viaductSegs) * 17.5;
    const y1 = 14.0 + ((i + 1) / viaductSegs) * 17.5;
    const my = (y0 + y1) * 0.5;
    const pitch = Math.atan2(y1 - y0, x1 - x0);
    const isUnderpassSpan = mx >= 76 && mx <= 99;
    parts.push(
      box([15.4, 2.2, 23.8], 'brooklynBridgeDeck', {
        pos: [mx, my, 0],
        rot: [0, 0, pitch],
        castShadow: true,
      }),
      // Elevated wooden boardwalk promenade & outer granite parapets along viaduct
      box([15.4, 0.72, 5.4], 'brooklynBridgeWoodDeck', {
        pos: [mx, my + 1.42, 0],
        rot: [0, 0, pitch],
      }),
      box([15.4, 1.3, 0.72], 'brooklynBridgeGranite', {
        pos: [mx, my + 1.35, -11.5],
        rot: [0, 0, pitch],
      }),
      box([15.4, 1.3, 0.72], 'brooklynBridgeGranite', {
        pos: [mx, my + 1.35, 11.5],
        rot: [0, 0, pitch],
      }),
      // Iconic red-brick & granite Manhattan arched vaults in every viaduct bay
      pointedArch(isUnderpassSpan ? 21.0 : 14.8, my - 0.8, 22.8, 'parkRowRedBrick', {
        pos: [mx, 0, 0],
        archWidthRatio: isUnderpassSpan ? 0.74 : 0.68,
        springRatio: 0.56,
        apexRatio: 0.88,
        segments: 6,
      }),
      box([15.4, 0.85, 23.6], 'brooklynBridgeGranite', {
        pos: [mx, my - 0.95, 0],
        rot: [0, 0, pitch],
      }),
    );
  }

  for (const ax of [215.0, 945.0]) {
    parts.push(
      box([20.0, 32.5, 27.6], 'brooklynBridgeGranite', {
        pos: [ax, 16.25, 0],
        castShadow: true,
        receiveShadow: true,
      }),
      box([21.6, 2.4, 29.0], 'brooklynBridgeGranite', { pos: [ax, 33.0, 0] }),
    );
  }

  // =========================================================================
  // 4. TWIN MONUMENTAL NEO-GOTHIC GRANITE TOWERS (lx = 415 & lx = 755, y = 0..94.5m)
  // =========================================================================
  for (const tx of [manhattanTowerX, brooklynTowerX]) {
    parts.push(
      box([14.4, 6.0, 31.6], 'brooklynBridgeGranite', {
        pos: [tx, 3.0, 0],
        castShadow: true,
        receiveShadow: true,
      }),
      box([12.6, 26.0, 29.2], 'brooklynBridgeGranite', {
        pos: [tx, 19.0, 0],
        castShadow: true,
        receiveShadow: true,
      }),
      pointedArch(12.4, 46.0, 11.4, 'brooklynBridgeGranite', {
        pos: [tx, 32.0, -6.4],
        rot: [0, Math.PI * 0.5, 0],
        archWidthRatio: 0.66,
        springRatio: 0.58,
        apexRatio: 0.9,
        segments: 6,
        castShadow: true,
      }),
      pointedArch(12.4, 46.0, 11.4, 'brooklynBridgeGranite', {
        pos: [tx, 32.0, 6.4],
        rot: [0, Math.PI * 0.5, 0],
        archWidthRatio: 0.66,
        springRatio: 0.58,
        apexRatio: 0.9,
        segments: 6,
        castShadow: true,
      }),
      box([12.6, 10.5, 29.6], 'brooklynBridgeGranite', { pos: [tx, 83.25, 0], castShadow: true }),
      box([14.4, 3.4, 31.4], 'brooklynBridgeGranite', { pos: [tx, 89.8, 0] }),
      box([13.0, 2.2, 30.0], 'brooklynBridgeGranite', { pos: [tx, 92.6, 0] }),
    );
    for (const bz of [-13.2, 0, 13.2]) {
      parts.push(
        box([13.6, 54.0, 3.0], 'brooklynBridgeGranite', { pos: [tx, 57.0, bz], castShadow: true }),
        box([14.4, 24.0, 2.4], 'brooklynBridgeGranite', { pos: [tx, 42.0, bz] }),
        box([11.8, 3.0, 3.4], 'brooklynBridgeGranite', { pos: [tx, 93.8, bz] }),
      );
    }
    for (const bz of [-12.5, 12.5]) {
      parts.push(
        cylinder(0.18, 0.24, 2.0, 6, 'darkMetal', { pos: [tx, 95.3, bz] }),
        octahedron(0.95, 'brooklynBridgeBeacon', { pos: [tx, 96.4, bz] }),
      );
      halos.push(halo([tx, 96.4, bz], [9.5, 9.5], 0xff5533, 0.62));
    }
  }

  // =========================================================================
  // 5. CAMBERED SUSPENDED DECK (lx = 215..950) & STIFFENING TRUSS
  // =========================================================================
  const deckMinX = 215;
  const deckMaxX = 950;
  const deckSegs = 42;
  const deckStep = (deckMaxX - deckMinX) / deckSegs;

  for (let i = 0; i < deckSegs; i += 1) {
    const x0 = deckMinX + i * deckStep;
    const x1 = x0 + deckStep;
    const y0 = deckY(x0);
    const y1 = deckY(x1);
    const len = Math.hypot(x1 - x0, y1 - y0);
    const pitch = Math.atan2(y1 - y0, x1 - x0);
    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5;

    parts.push(
      box([len + 0.4, 2.5, 24.8], 'brooklynBridgeDeck', {
        pos: [mx, my, 0],
        rot: [0, 0, pitch],
        castShadow: true,
      }),
      box([len + 0.35, 0.7, 5.2], 'parkRowLimestone', {
        pos: [mx, my + 1.55, 0],
        rot: [0, 0, pitch],
      }),
    );
    for (const tz of [-12.2, 12.2]) {
      addChord(x0, y0 + 2.4, tz, x1, y1 + 2.4, tz, 0.48);
      addChord(x0, y0 - 1.1, tz, x1, y1 - 1.1, tz, 0.48);
    }
    if (i % 3 === 0) {
      for (const lz of [-12.0, 12.0]) {
        parts.push(octahedron(0.45, 'lampBulb', { pos: [mx, my + 3.2, lz] }));
        halos.push(halo([mx, my + 3.2, lz], [4.2, 4.2], 0xffca7a, 0.46));
      }
    }
  }

  // =========================================================================
  // 6. FOUR PARABOLIC MAIN CABLES, VERTICAL SUSPENDERS & DIAGONAL STAYS
  // =========================================================================
  const cableBands: readonly [number, number, number][] = [
    [215, manhattanTowerX, 10],
    [manhattanTowerX, brooklynTowerX, 18],
    [brooklynTowerX, 945, 10],
  ];
  for (const [startX, endX, steps] of cableBands) {
    const step = (endX - startX) / steps;
    for (let i = 0; i < steps; i += 1) {
      const x0 = startX + i * step;
      const x1 = x0 + step;
      const y0 = cableY(x0);
      const y1 = cableY(x1);
      for (const cz of cableZs) {
        addChord(x0, y0, cz, x1, y1, cz, 0.72);
      }
      if (startX === manhattanTowerX && i % 2 === 1) {
        for (const cz of [-11.6, 11.6]) {
          parts.push(octahedron(0.38, 'lampBulb', { pos: [x0, y0, cz] }));
          halos.push(halo([x0, y0, cz], [3.6, 3.6], 0xffd185, 0.42));
        }
      }
    }
  }

  for (let x = 225; x <= 935; x += 22) {
    if (Math.abs(x - manhattanTowerX) < 8 || Math.abs(x - brooklynTowerX) < 8) continue;
    const topY = cableY(x);
    const botY = deckY(x) + 1.0;
    if (topY - botY < 1.2) continue;
    for (const cz of cableZs) {
      addChord(x, botY, cz, x, topY, cz, 0.28);
    }
  }

  for (const tx of [manhattanTowerX, brooklynTowerX]) {
    for (const offset of [-130, -95, -62, -32, 32, 62, 95, 130]) {
      const anchorX = Math.max(220, Math.min(940, tx + offset));
      const anchorY = deckY(anchorX) + 2.2;
      for (const cz of [-11.6, 11.6]) {
        addChord(tx, 89.0, cz, anchorX, anchorY, cz, 0.32);
      }
    }
  }

  return {
    name: 'Brooklyn_Bridge_Skyline',
    parts,
    halos,
  };
}
