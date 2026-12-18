import {
  type Blueprint,
  box,
  cylinder,
  type HaloSpec,
  halo,
  type MeshPartSpec,
  octahedron,
  pointedArch,
} from '@/world/core/Blueprint';

/**
 * Brooklyn Bridge spanning the East River in the eastern skyline vista:
 * - Twin 94.5m weathered granite Neo-Gothic towers with open pointed twin arches,
 *   stepped buttresses, corbelled cornices, cable saddles & red aviation beacons
 * - Masonry approach viaduct arches & stepped granite anchorages on both ends
 * - Cambered suspended deck with central promenade, steel stiffening chords,
 *   4 parabolic main cables, vertical suspenders, diagonal spider-web stays, and dusk lights
 */
export function createBrooklynBridgeBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const halos: HaloSpec[] = [];

  const manhattanTowerX = 0;
  const brooklynTowerX = 97;
  const span = brooklynTowerX - manhattanTowerX;
  const halfSpan = span * 0.5;
  const cableZs = [-11.6, -4.4, 4.4, 11.6] as const;

  const deckY = (x: number): number => {
    const t = (x - halfSpan) / 96;
    return 35.0 - 4.0 * Math.min(1.4, t * t);
  };

  const cableY = (x: number): number => {
    if (x >= manhattanTowerX && x <= brooklynTowerX) {
      const u = (x - halfSpan) / halfSpan;
      return 40.5 + 53.0 * u * u;
    }
    if (x < manhattanTowerX) {
      const u = Math.min(1, (manhattanTowerX - x) / 32);
      return 93.5 - 60.5 * Math.pow(u, 1.35);
    }
    const u = Math.min(1, (x - brooklynTowerX) / 41);
    return 93.5 - 60.5 * Math.pow(u, 1.35);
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
    const length = Math.hypot(dx, dy);
    if (length < 0.05) return;
    const pitch = Math.atan2(dy, dx);
    parts.push(
      box([length, thickness, thickness], material, {
        pos: [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
        rot: [0, 0, pitch],
      }),
    );
  };

  // East River water horizon plane (static, untagged)
  parts.push(
    box([250.0, 0.2, 270.0], 'plazaWater', { pos: [52.0, -0.18, 0], receiveShadow: true }),
  );

  // =========================================================================
  // 1. MANHATTAN BRICK VIADUCT & GRANITE ANCHORAGES
  // =========================================================================
  for (let i = 0; i < 4; i += 1) {
    const vx = -54 + i * 5.2;
    const vh = 16 + i * 3.8;
    parts.push(
      box([2.2, vh, 22.0], 'parkRowRedBrick', { pos: [vx - 2.0, vh * 0.5, 0] }),
      box([5.4, 3.2, 22.4], 'parkRowRedBrick', { pos: [vx, vh + 1.4, 0] }),
      box([5.4, 0.7, 23.0], 'brooklynBridgeGranite', { pos: [vx, vh + 3.1, 0] }),
    );
  }

  for (const ax of [-29.0, 143.0]) {
    parts.push(
      box([14.0, 32.0, 26.8], 'brooklynBridgeGranite', {
        pos: [ax, 16.0, 0],
        castShadow: true,
        receiveShadow: true,
      }),
      box([15.4, 2.2, 28.0], 'brooklynBridgeGranite', { pos: [ax, 32.6, 0] }),
    );
  }

  // =========================================================================
  // 2. TWIN MONUMENTAL NEO-GOTHIC GRANITE TOWERS (y = 0..94.5m)
  // =========================================================================
  for (const tx of [manhattanTowerX, brooklynTowerX]) {
    parts.push(
      // River caisson plinth & solid lower masonry shaft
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
      // Twin open pointed Gothic arches (openings along local X roadway axis)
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
      // Upper masonry entablature, corbelled Gothic cornice & parapet crest
      box([12.6, 10.5, 29.6], 'brooklynBridgeGranite', {
        pos: [tx, 83.25, 0],
        castShadow: true,
      }),
      box([14.4, 3.4, 31.4], 'brooklynBridgeGranite', { pos: [tx, 89.8, 0] }),
      box([13.0, 2.2, 30.0], 'brooklynBridgeGranite', { pos: [tx, 92.6, 0] }),
    );

    // Three projecting stepped Gothic buttresses flanking the twin arches
    for (const bz of [-13.2, 0, 13.2]) {
      parts.push(
        box([13.6, 54.0, 3.0], 'brooklynBridgeGranite', {
          pos: [tx, 57.0, bz],
          castShadow: true,
        }),
        box([14.4, 24.0, 2.4], 'brooklynBridgeGranite', { pos: [tx, 42.0, bz] }),
        box([11.8, 3.0, 3.4], 'brooklynBridgeGranite', { pos: [tx, 93.8, bz] }),
      );
    }

    // Dual red aviation beacons crowning each tower
    for (const bz of [-12.5, 12.5]) {
      parts.push(
        cylinder(0.18, 0.24, 2.0, 6, 'darkMetal', { pos: [tx, 95.3, bz] }),
        octahedron(0.85, 'brooklynBridgeBeacon', { pos: [tx, 96.4, bz] }),
      );
      halos.push(halo([tx, 96.4, bz], [7.5, 7.5], 0xff5533, 0.62));
    }
  }

  // =========================================================================
  // 3. CAMBERED ROADWAY DECK, PROMENADE & STIFFENING TRUSS
  // =========================================================================
  const deckMinX = -34;
  const deckMaxX = 148;
  const deckSegs = 26;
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
      box([len + 0.35, 2.5, 24.8], 'brooklynBridgeDeck', {
        pos: [mx, my, 0],
        rot: [0, 0, pitch],
        castShadow: true,
      }),
      box([len + 0.3, 0.7, 5.2], 'parkRowLimestone', {
        pos: [mx, my + 1.55, 0],
        rot: [0, 0, pitch],
      }),
    );

    for (const tz of [-12.2, 12.2]) {
      addChord(x0, y0 + 2.4, tz, x1, y1 + 2.4, tz, 0.45);
      addChord(x0, y0 - 1.1, tz, x1, y1 - 1.1, tz, 0.45);
    }

    if (i % 2 === 0 && mx > -24 && mx < 136) {
      for (const lz of [-12.0, 12.0]) {
        parts.push(octahedron(0.38, 'lampBulb', { pos: [mx, my + 3.2, lz] }));
        halos.push(halo([mx, my + 3.2, lz], [3.6, 3.6], 0xffca7a, 0.46));
      }
    }
  }

  // =========================================================================
  // 4. FOUR SWEEPING MAIN CABLES, VERTICAL SUSPENDERS & DIAGONAL STAYS
  // =========================================================================
  const cableBands: readonly [number, number, number][] = [
    [-32, manhattanTowerX, 6],
    [manhattanTowerX, brooklynTowerX, 12],
    [brooklynTowerX, 138, 6],
  ];

  for (const [startX, endX, steps] of cableBands) {
    const step = (endX - startX) / steps;
    for (let i = 0; i < steps; i += 1) {
      const x0 = startX + i * step;
      const x1 = x0 + step;
      const y0 = cableY(x0);
      const y1 = cableY(x1);
      for (const cz of cableZs) {
        addChord(x0, y0, cz, x1, y1, cz, 0.68);
      }
      if (startX === manhattanTowerX && i % 2 === 1) {
        for (const cz of [-11.6, 11.6]) {
          parts.push(octahedron(0.32, 'lampBulb', { pos: [x0, y0, cz] }));
          halos.push(halo([x0, y0, cz], [3.2, 3.2], 0xffd185, 0.42));
        }
      }
    }
  }

  // Vertical suspender cables
  for (let x = -28; x <= 134; x += 8) {
    if (Math.abs(x - manhattanTowerX) < 5.5 || Math.abs(x - brooklynTowerX) < 5.5) continue;
    const topY = cableY(x);
    const botY = deckY(x) + 1.0;
    if (topY - botY < 1.2) continue;
    for (const cz of cableZs) {
      addChord(x, botY, cz, x, topY, cz, 0.24);
    }
  }

  // Iconic diagonal spider-web cable stays from tower crowns to outer stiffening trusses
  for (const tx of [manhattanTowerX, brooklynTowerX]) {
    for (const offset of [-42, -32, -22, -12, 12, 22, 32, 42]) {
      const anchorX = Math.max(-30, Math.min(136, tx + offset));
      const anchorY = deckY(anchorX) + 2.2;
      for (const cz of [-11.6, 11.6]) {
        addChord(tx, 89.0, cz, anchorX, anchorY, cz, 0.28);
      }
    }
  }

  return {
    name: 'Brooklyn_Bridge_Skyline',
    parts,
    halos,
  };
}
