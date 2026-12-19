import {
  createPixelCanvas,
  ditherRect,
  finalizePixelTexture,
  hash2d,
  px,
  rect,
  stippleRect,
} from '@/world/core/PixelArtCanvas';
import type { ResourceTracker } from '@/world/core/ResourceTracker';

// ---------------------------------------------------------------------------
// Woolworth Building Lobby (233 Broadway) — Skyros marble, Byzantine mosaics,
// diagonal diamond floor, Tiffany bronze elevators, Jennewein murals & directory
// ---------------------------------------------------------------------------

export function createSkyrosMarbleTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#dfd0b5', '#d2be9c', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#eadcc4', '#c5af89', '#efe5d0'], 0.2, 401);

  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const wave = Math.sin((x + y * 0.75) * 0.16) + Math.cos((x * 0.45 - y) * 0.22) * 0.6;
      if (wave > 1.05) {
        px(ctx, x, y, '#9b7b58');
      } else if (wave > 0.85) {
        px(ctx, x, y, '#ba9d76');
      } else if (wave < -1.18) {
        px(ctx, x, y, '#f4ecdb');
      }
    }
  }

  for (const gy of [0, 32]) {
    rect(ctx, 0, gy, 64, 1, '#9b8667');
  }
  for (const gx of [0, 32]) {
    rect(ctx, gx, 0, 1, 64, '#a6906f');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createWoolworthMosaicFloorTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  // Diagonal polished cream & warm honey-tan marble lattice with dark terracotta cabochons
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const u = (x + y) % 32;
      const v = (x - y + 64) % 32;
      const tileChecker = (Math.floor((x + y) / 32) + Math.floor((x - y + 64) / 32)) % 2;
      const base = tileChecker === 0 ? '#e2d5be' : '#d5c3a4';
      px(ctx, x, y, base);

      // Subtle grout seams forming the diagonal grid
      if (u === 0 || v === 0) {
        px(ctx, x, y, '#9e8c71');
      }
      // Small dark terracotta diamond cabochons at grid intersections
      const du = Math.min(u, 32 - u);
      const dv = Math.min(v, 32 - v);
      if (du + dv <= 4) {
        px(ctx, x, y, du + dv <= 2 ? '#7c3d2d' : '#a66942');
      }
    }
  }
  stippleRect(ctx, 0, 0, 64, 64, ['#efe6d5', '#c5b293'], 0.12, 419);
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createByzantineVaultMosaicTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#244b57', '#1a364c', 0.48);

  // Shimmering gold, teal-green, cobalt & ivory glass tesserae grid
  for (let y = 0; y < 64; y += 4) {
    for (let x = 0; x < 64; x += 4) {
      const r = hash2d(x, y, 433);
      let tile: string;
      if (r < 0.24) tile = '#236355';
      else if (r < 0.45) tile = '#284f7e';
      else if (r < 0.68) tile = '#e2bf63';
      else if (r < 0.82) tile = '#f2e5c2';
      else tile = '#b68934';
      rect(ctx, x, y, 3, 3, tile);
      px(ctx, x, y, '#faeab0');
    }
  }

  // Coffered rosette medallions centered in each 32x32 quadrant
  for (const cy of [16, 48]) {
    for (const cx of [16, 48]) {
      for (let dy = -12; dy <= 12; dy += 1) {
        for (let dx = -12; dx <= 12; dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d >= 9.5 && d <= 12) px(ctx, cx + dx, cy + dy, '#e3bc56');
          else if (d >= 5.5 && d < 9.5) {
            px(ctx, cx + dx, cy + dy, Math.abs(dx) + Math.abs(dy) < 9 ? '#24584c' : '#2a4d78');
          } else if (d < 4.5) px(ctx, cx + dx, cy + dy, '#f5d980');
        }
      }
    }
  }
  // Golden vault rib borders
  for (const g of [0, 31, 63]) {
    rect(ctx, g, 0, 1, 64, '#d9b04a');
    rect(ctx, 0, g, 64, 1, '#d9b04a');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createWoolworthStarburstDomeTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  rect(ctx, 0, 0, 64, 64, '#1f4952');

  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const dx = x - 31.5;
      const dy = y - 31.5;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const rays = Math.cos(ang * 12);
      if (r < 7) {
        px(ctx, x, y, '#fae298');
      } else if (r < 14) {
        px(ctx, x, y, rays > 0 ? '#e3b84c' : '#22594e');
      } else if (r < 24) {
        px(ctx, x, y, rays > 0.2 ? '#f0cf72' : r > 19 ? '#244878' : '#1f524a');
      } else if (r < 29) {
        px(ctx, x, y, (Math.floor(x / 3) + Math.floor(y / 3)) % 2 === 0 ? '#d8af49' : '#284a70');
      } else {
        px(ctx, x, y, '#c99c3b');
      }
    }
  }
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createWoolworthSideCofferTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  rect(ctx, 0, 0, 64, 64, '#a6823a');
  for (const cy of [0, 32]) {
    for (const cx of [0, 32]) {
      rect(ctx, cx + 1, cy + 1, 30, 30, '#6e5225');
      rect(ctx, cx + 3, cy + 3, 26, 26, '#d4af5a');
      rect(ctx, cx + 6, cy + 6, 20, 20, '#244e4a');
      rect(ctx, cx + 9, cy + 9, 14, 14, '#1b3d4a');
      rect(ctx, cx + 13, cy + 13, 6, 6, '#ebd07e');
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createWoolworthMuralTexture(tracker: ResourceTracker, theme: 'commerce' | 'labor') {
  const { canvas, ctx } = createPixelCanvas(64, 48);
  // Deep cobalt-and-gold allegorical lunette sky (inspired by C. Paul Jennewein)
  ditherRect(ctx, 0, 0, 64, 48, '#234070', '#182c52', 0.5);
  for (let y = 0; y < 48; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const dist = Math.hypot((x - 31.5) / 31.0, (y - 46) / 42.0);
      if (dist > 0.96 && dist <= 1.08) px(ctx, x, y, '#d9b052');
      else if (dist > 1.08) px(ctx, x, y, '#382a18');
    }
  }
  // Golden sunburst behind enthroned central Queen
  for (let y = 8; y < 42; y += 1) {
    for (let x = 14; x < 50; x += 1) {
      if (Math.hypot(x - 31.5, y - 26) < 13) {
        px(ctx, x, y, (x + y) % 2 === 0 ? '#ebc86c' : '#c89b3b');
      }
    }
  }
  // Central enthroned allegorical figure in crimson & gold robes
  rect(ctx, 27, 22, 10, 22, '#9e262f');
  rect(ctx, 29, 25, 6, 17, '#e2bd62');
  rect(ctx, 29, 15, 6, 6, '#e6c5a3');
  rect(ctx, 28, 12, 8, 3, '#f0cf70'); // crown

  if (theme === 'commerce') {
    // Winged caduceus staff + stylized merchant ship & green-gold attendants
    rect(ctx, 39, 16, 2, 26, '#f2d98a');
    rect(ctx, 37, 16, 6, 2, '#f2d98a');
    rect(ctx, 11, 28, 12, 16, '#2e6856');
    rect(ctx, 14, 22, 5, 5, '#e6c5a3');
    rect(ctx, 43, 28, 10, 16, '#36607a');
    rect(ctx, 45, 22, 5, 5, '#e6c5a3');
    rect(ctx, 6, 36, 10, 4, '#d9b570'); // ship hull
  } else {
    // Golden gear wheel, anvil & emerald-robed harvest/artisan attendants
    rect(ctx, 12, 26, 11, 18, '#286452');
    rect(ctx, 15, 21, 5, 5, '#e0bc96');
    rect(ctx, 42, 26, 11, 18, '#b57b2f');
    rect(ctx, 44, 21, 5, 5, '#e0bc96');
    rect(ctx, 20, 34, 6, 6, '#c89b3b');
    rect(ctx, 49, 34, 7, 8, '#e3c059'); // wheat sheaf
  }
  rect(ctx, 0, 44, 64, 4, '#b88f37');
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createGothicSkylightTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#f2d080', '#e8ba5f', 0.45);
  ditherRect(ctx, 6, 6, 52, 52, '#fae2a2', '#f0cf7b', 0.4);
  rect(ctx, 18, 18, 28, 28, '#fff0c4');

  for (const offset of [2, 54]) {
    rect(ctx, offset, 8, 8, 48, '#2b5d8c');
    rect(ctx, 8, offset, 48, 8, '#2d6856');
  }
  rect(ctx, 2, 2, 8, 8, '#b94435');
  rect(ctx, 54, 2, 8, 8, '#b94435');
  rect(ctx, 2, 54, 8, 8, '#b94435');
  rect(ctx, 54, 54, 8, 8, '#b94435');

  for (const line of [0, 16, 31, 32, 48, 63]) {
    rect(ctx, line, 0, 1, 64, '#2c251d');
    rect(ctx, 0, line, 64, 1, '#2c251d');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createBronzeElevatorTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(48, 64);
  // Tiffany Studios etched-steel arabesque tracery over gold-plated backing + filigree transom
  rect(ctx, 0, 0, 48, 64, '#2c2013');
  rect(ctx, 2, 2, 44, 60, '#785a2e');
  rect(ctx, 4, 4, 40, 56, '#48351e');

  // Pierced Gothic bronze filigree top transom grille
  rect(ctx, 4, 4, 40, 10, '#2a1f12');
  for (let gx = 5; gx < 43; gx += 4) {
    rect(ctx, gx, 5, 2, 8, '#d5af57');
    px(ctx, gx + 1, 7, '#f2d98a');
  }
  rect(ctx, 4, 14, 40, 2, '#9c7833');

  for (const doorX of [5, 25]) {
    ditherRect(ctx, doorX, 16, 18, 43, '#523b21', '#3d2c18', 0.45);
    // Gold-plated recessed backing showing etched arabesque lattice
    rect(ctx, doorX + 3, 19, 12, 36, '#b88f3d');
    for (let y = 19; y < 55; y += 6) {
      for (let x = doorX + 3; x < doorX + 15; x += 6) {
        rect(ctx, x, y, 5, 1, '#3b2b18');
        rect(ctx, x + 2, y, 1, 5, '#3b2b18');
        px(ctx, x + 1, y + 2, '#f0d588');
        px(ctx, x + 4, y + 4, '#3b2b18');
      }
    }
    rect(ctx, doorX + 2, 36, 14, 2, '#4a351c');
  }
  rect(ctx, 23, 16, 2, 44, '#1f160d');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createWoolworthDirectoryTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(48, 64);
  rect(ctx, 0, 0, 48, 64, '#7a5c2a');
  rect(ctx, 3, 3, 42, 58, '#191614');
  // Header "233" gold band
  rect(ctx, 5, 5, 38, 10, '#2e2418');
  rect(ctx, 16, 7, 16, 6, '#e8c46b');
  rect(ctx, 18, 8, 2, 4, '#2e2418');
  rect(ctx, 23, 8, 2, 4, '#2e2418');
  rect(ctx, 28, 8, 2, 4, '#2e2418');
  // Fine white-on-black tenant strip rows
  for (let y = 18; y < 58; y += 4) {
    rect(ctx, 6, y, 14 + ((y * 3) % 8), 1, '#dcd3be');
    rect(ctx, 32, y, 9, 1, '#b8a98a');
  }
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

// ---------------------------------------------------------------------------
// 10 Barclay Street Lobby — Aquamarina, Rosso Alicante, filigree bronze & rug
// ---------------------------------------------------------------------------

export function createAquamarinaFloorTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  // Softened pale cream & sea-mist green-veined Aquamarina marble slabs
  ditherRect(ctx, 0, 0, 64, 64, '#cad7d2', '#bbc9c3', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#dbe5e0', '#a9b9b3', '#e2e6dc'], 0.16, 461);

  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const v = Math.sin(x * 0.19 + Math.cos(y * 0.12) * 1.8);
      if (v > 0.88) px(ctx, x, y, '#e8eee9');
      else if (v < -0.9) px(ctx, x, y, '#8fa39d');
    }
  }

  // Thin geometric cream & brass mosaic stone border
  rect(ctx, 0, 0, 64, 2, '#d6c6a5');
  rect(ctx, 0, 62, 64, 2, '#d6c6a5');
  rect(ctx, 0, 0, 2, 64, '#d6c6a5');
  rect(ctx, 62, 0, 2, 64, '#d6c6a5');
  rect(ctx, 31, 0, 1, 64, '#9eafa8');
  rect(ctx, 0, 31, 64, 1, '#9eafa8');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createRossoAlicanteMarbleTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
  tileGrid = false,
) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#8b3f2f', '#733024', 0.48);
  stippleRect(ctx, 0, 0, 64, 64, ['#a4523c', '#5e241b', '#b8684a'], 0.18, 471);

  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const u = (x / 64) * Math.PI * 2;
      const v = (y / 64) * Math.PI * 2;
      const warp = Math.sin(u * 2 - v) * 0.42 + Math.cos(u + v * 3) * 0.22;
      const veinA = Math.abs(Math.sin(u + v * 2 + warp));
      const veinB = Math.abs(Math.sin(u * 2 - v + warp * 0.8 + 1.1));
      const dark = Math.sin(u + v - warp * 0.6);
      if (veinA < 0.065) px(ctx, x, y, '#e6d6c3');
      else if (veinA < 0.13 || veinB < 0.055) px(ctx, x, y, '#be9276');
      else if (dark < -0.78) px(ctx, x, y, '#4a1b14');
    }
  }
  if (tileGrid) {
    for (let y = 0; y < 64; y += 1) {
      for (let x = 0; x < 64; x += 1) {
        if ((x + y) % 32 === 0 || (x - y + 64) % 32 === 0) {
          px(ctx, x, y, '#d8c5a8');
        }
      }
    }
  } else {
    rect(ctx, 0, 0, 64, 1, '#58221a');
    rect(ctx, 0, 32, 64, 1, '#58221a');
    rect(ctx, 0, 0, 1, 64, '#58221a');
    rect(ctx, 32, 0, 1, 64, '#58221a');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createBarclayFiligreeElevatorTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(48, 64);
  rect(ctx, 0, 0, 48, 64, '#362719');
  rect(ctx, 2, 2, 44, 60, '#b58d42');
  for (const doorX of [4, 25]) {
    ditherRect(ctx, doorX, 4, 19, 56, '#c7a45a', '#9c7838', 0.4);
    // Warm frosted/ribbed backing
    ditherRect(ctx, doorX + 2, 6, 15, 52, '#d8cfb8', '#bfb39a', 0.45);
    // Geometric bronze diamond-and-cross filigree lattice
    for (let y = 6; y < 58; y += 1) {
      for (let x = 0; x < 15; x += 1) {
        const u = (x + y) % 10;
        const v = (x - y + 60) % 10;
        if (u === 0 || v === 0) px(ctx, doorX + 2 + x, y, '#6e5026');
        else if (u === 5 && v === 5) px(ctx, doorX + 2 + x, y, '#b88f3b');
      }
    }
    rect(ctx, doorX + 9, 6, 1, 52, '#5c411e');
  }
  rect(ctx, 23, 4, 2, 56, '#2e2014');
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createBarclayOldManhattanMuralTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(128, 56);

  // Sepia-amber archival sky gradient with Bayer dithering
  ditherRect(ctx, 0, 0, 128, 12, '#7d6245', '#967652', 0.45);
  ditherRect(ctx, 0, 12, 128, 12, '#967652', '#b99364', 0.5);
  ditherRect(ctx, 0, 24, 128, 10, '#b99364', '#d8b783', 0.55);
  ditherRect(ctx, 0, 34, 128, 9, '#d8b783', '#ead0a0', 0.45);
  stippleRect(ctx, 0, 0, 128, 36, ['#cbb087', '#6c5338'], 0.08, 709);

  // Drifting sepia watercolor cloud bands
  rect(ctx, 8, 9, 26, 3, '#c8a878');
  rect(ctx, 13, 7, 16, 2, '#d8bc8f');
  rect(ctx, 86, 11, 28, 3, '#c8a878');
  rect(ctx, 92, 9, 14, 2, '#d8bc8f');

  // Distant 19th-century low-rise Manhattan skyline silhouettes (left & right of 10 Barclay)
  const leftFar: readonly [number, number, number][] = [
    [2, 26, 10],
    [12, 28, 9],
    [21, 24, 8],
    [29, 27, 11],
    [40, 22, 9],
    [49, 25, 8],
  ];
  for (const [bx, topY, bw] of leftFar) {
    ditherRect(ctx, bx, topY, bw, 44 - topY, '#6e563d', '#5d4732', 0.45);
    rect(ctx, bx, topY, bw, 1, '#8c7050');
  }
  const rightFar: readonly [number, number, number][] = [
    [71, 25, 9],
    [80, 22, 10],
    [90, 27, 9],
    [99, 24, 11],
    [110, 26, 8],
    [118, 23, 8],
  ];
  for (const [bx, topY, bw] of rightFar) {
    ditherRect(ctx, bx, topY, bw, 44 - topY, '#6e563d', '#5d4732', 0.45);
    rect(ctx, bx, topY, bw, 1, '#8c7050');
  }

  // Historic church steeples flanking the block (St. Peter's & St. Paul's spires)
  rect(ctx, 25, 19, 3, 25, '#5b4530');
  rect(ctx, 26, 13, 1, 6, '#5b4530');
  px(ctx, 26, 11, '#ebd2a0');
  rect(ctx, 103, 18, 3, 26, '#5b4530');
  rect(ctx, 104, 10, 1, 8, '#5b4530');
  px(ctx, 104, 8, '#ebd2a0');

  // Centerpiece: unmistakable modern 10 Barclay Tower rising above old Manhattan
  // Penthouse crown & upper setbacks
  rect(ctx, 61, 3, 6, 4, '#c7b08a');
  rect(ctx, 60, 6, 8, 1, '#8e7351');
  ditherRect(ctx, 59, 7, 10, 8, '#dfd0b2', '#bfa57c', 0.35);
  rect(ctx, 58, 14, 12, 1, '#8e7351');
  ditherRect(ctx, 57, 15, 14, 10, '#e3d5b8', '#c4aa82', 0.35);
  // Main tower shaft with mitered dark corners & warm glowing window grid
  rect(ctx, 55, 24, 18, 2, '#91744f');
  ditherRect(ctx, 56, 25, 16, 19, '#e7d9bd', '#cab087', 0.32);
  rect(ctx, 56, 25, 1, 19, '#5e4c3a'); // mitered glass west edge
  rect(ctx, 71, 25, 1, 19, '#5e4c3a'); // mitered glass east edge
  // Upper bay vertical limestone ribs & setback windows
  for (let wy = 8; wy < 14; wy += 2) {
    for (let wx = 60; wx < 68; wx += 2) {
      px(ctx, wx, wy, (wx + wy) % 4 === 0 ? '#ffe09c' : '#6b533b');
    }
  }
  for (let wy = 16; wy < 24; wy += 2) {
    for (let wx = 58; wx < 70; wx += 2) {
      px(ctx, wx, wy, (wx * 3 + wy) % 5 === 0 ? '#ffe09c' : '#6b533b');
    }
  }
  for (let wy = 26; wy < 38; wy += 2) {
    for (let wx = 58; wx < 70; wx += 2) {
      px(ctx, wx, wy, (wx + wy * 2) % 4 === 0 ? '#ffe09c' : '#5e4934');
    }
  }
  // Signature 3-story fluted limestone colonnade base at street level
  rect(ctx, 55, 38, 18, 6, '#e6d6b6');
  rect(ctx, 55, 38, 18, 1, '#785a38');
  for (const colX of [56, 59, 62, 65, 68, 71]) {
    rect(ctx, colX, 39, 1, 5, '#cbb58d');
  }
  rect(ctx, 63, 40, 2, 4, '#2d1e12'); // revolving door archway
  px(ctx, 63, 39, '#f2cf7e'); // brushed gold "10" glint
  px(ctx, 64, 39, '#f2cf7e');

  // Foreground vintage 19th-century brick & brownstone walk-ups framing both sides of Barclay St
  const brownstones: readonly [number, number, number, string, string][] = [
    [2, 30, 12, '#7c5338', '#5c3c28'],
    [14, 33, 10, '#8d6443', '#6b4930'],
    [24, 29, 12, '#6d4b36', '#4d3525'],
    [36, 32, 11, '#8a5d3d', '#69442c'],
    [47, 35, 8, '#755339', '#573d29'],
    [73, 34, 9, '#7a5237', '#5c3c27'],
    [82, 30, 12, '#8b6242', '#694830'],
    [94, 32, 11, '#6f4c36', '#523828'],
    [105, 29, 12, '#83593a', '#634129'],
    [117, 33, 9, '#745238', '#573d29'],
  ];
  for (const [bx, topY, bw, cA, cB] of brownstones) {
    ditherRect(ctx, bx, topY, bw, 44 - topY, cA, cB, 0.4);
    rect(ctx, bx - 1, topY, bw + 2, 1, '#3d281a'); // cornice
    for (let wy = topY + 2; wy < 43; wy += 3) {
      for (let wx = bx + 2; wx < bx + bw - 2; wx += 3) {
        rect(ctx, wx, wy, 1, 2, (wx + wy) % 3 === 0 ? '#f0ca86' : '#3a291d');
      }
    }
  }
  // Wooden rooftop water towers on old tenements
  rect(ctx, 18, 28, 3, 3, '#4f3826');
  px(ctx, 19, 27, '#3d2a1c');
  rect(ctx, 88, 25, 3, 3, '#4f3826');
  px(ctx, 89, 24, '#3d2a1c');

  // Cobblestone Barclay Street foreground, vintage gaslights & horse-drawn carriages
  ditherRect(ctx, 0, 44, 128, 12, '#5a4533', '#443325', 0.5);
  stippleRect(ctx, 0, 45, 128, 10, ['#735a42', '#2e2219'], 0.22, 911);
  rect(ctx, 0, 44, 128, 1, '#8c7253'); // curb line

  // Vintage streetcar (right) & horse-drawn hansom carriage (left)
  rect(ctx, 28, 44, 8, 4, '#6e3a28');
  rect(ctx, 30, 45, 2, 2, '#f2cc80');
  rect(ctx, 33, 45, 2, 2, '#f2cc80');
  px(ctx, 29, 48, '#241810');
  px(ctx, 34, 48, '#241810');
  // Horse silhouette ahead of carriage
  rect(ctx, 37, 45, 3, 2, '#3d281a');
  px(ctx, 40, 44, '#3d281a');
  px(ctx, 37, 47, '#241810');
  px(ctx, 39, 47, '#241810');

  rect(ctx, 82, 43, 13, 5, '#8c6232'); // early streetcar
  rect(ctx, 83, 44, 2, 2, '#f5d28a');
  rect(ctx, 86, 44, 2, 2, '#f5d28a');
  rect(ctx, 89, 44, 2, 2, '#f5d28a');
  rect(ctx, 92, 44, 2, 2, '#f5d28a');
  px(ctx, 84, 48, '#241810');
  px(ctx, 92, 48, '#241810');

  // Brass globe gaslamps along historic sidewalk
  for (const lx of [12, 46, 78, 114]) {
    rect(ctx, lx, 39, 1, 6, '#2e2219');
    px(ctx, lx, 38, '#ffe099');
  }

  // Subtle bronze archival inner border
  rect(ctx, 0, 0, 128, 2, '#5e3c20');
  rect(ctx, 0, 54, 128, 2, '#5e3c20');
  rect(ctx, 0, 0, 2, 56, '#5e3c20');
  rect(ctx, 126, 0, 2, 56, '#5e3c20');

  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createBarclayScrollRugTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#d9d0be', '#cbbfa9', 0.42);
  rect(ctx, 2, 2, 60, 60, '#8f846d');
  rect(ctx, 5, 5, 54, 54, '#e2dac9');
  rect(ctx, 8, 8, 48, 48, '#a69a82');
  rect(ctx, 10, 10, 44, 44, '#d9d0be');
  // Classical scrollwork medallions
  for (let y = 14; y < 50; y += 12) {
    for (let x = 14; x < 50; x += 12) {
      rect(ctx, x + 2, y + 2, 6, 6, '#9c8f78');
      rect(ctx, x + 4, y + 4, 2, 2, '#ece4d4');
    }
  }
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createChiseledLimestoneTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#dfd3bc', '#d1c2a5', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#ece2cf', '#bfa989', '#c9b798'], 0.24, 487);

  for (let y = 0; y < 64; y += 16) {
    rect(ctx, 0, y, 64, 1, '#ab987a');
    rect(ctx, 0, y + 1, 64, 1, '#ece3d2');
    const stagger = (y / 16) % 2 === 0 ? 0 : 16;
    for (let x = stagger; x < 64; x += 32) {
      rect(ctx, x, y, 1, 16, '#b09d7f');
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createTamoWoodTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#a6713d', '#8e5c2e', 0.48);

  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const grain = Math.sin(x * 0.14 + Math.sin(y * 0.28) * 1.8) + Math.cos(y * 0.12) * 0.4;
      if (grain > 0.72) px(ctx, x, y, '#c48d52');
      else if (grain < -0.78) px(ctx, x, y, '#6b4220');
    }
  }
  for (const gx of [0, 16, 32, 48]) {
    rect(ctx, gx, 0, 1, 64, '#563317');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

// ---------------------------------------------------------------------------
// Four Seasons Hotel Lobby + CUT by Wolfgang Puck (99 Church St)
// ---------------------------------------------------------------------------

export function createTidalMarbleTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  // High-contrast book-matched charcoal, espresso & cream striped onyx veining
  ditherRect(ctx, 0, 0, 64, 64, '#ddd7cc', '#cfc7b8', 0.42);
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const symX = Math.abs(x - 31.5);
      const warp =
        Math.sin((symX / 32) * Math.PI * 2) * 5.8 + Math.sin((symX / 32) * Math.PI * 4 + 0.9) * 1.8;
      const bandPhase = ((y + warp) / 64) * Math.PI * 6;
      const v =
        Math.sin(bandPhase) +
        Math.sin(bandPhase * 2.0 + 0.7) * 0.36 +
        (hash2d(x, y, 509) - 0.5) * 0.16;
      if (v > 0.96) px(ctx, x, y, '#29231f');
      else if (v > 0.62) px(ctx, x, y, '#4a3d33');
      else if (v > 0.35) px(ctx, x, y, '#9c9184');
      else if (v < -0.72) px(ctx, x, y, '#f2ece2');
    }
  }
  rect(ctx, 31, 0, 1, 64, '#8c8378');
  rect(ctx, 0, 0, 1, 64, '#8c8378');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createTravertineWallTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#cfc6b8', '#c2b8a8', 0.44);
  stippleRect(ctx, 0, 0, 64, 64, ['#dcd5c8', '#b0a595'], 0.15, 515);
  for (let y = 0; y < 64; y += 2) {
    if (hash2d(0, y, 519) > 0.42) rect(ctx, 0, y, 64, 1, '#aba192');
  }
  rect(ctx, 0, 0, 64, 1, '#8f8577');
  rect(ctx, 0, 32, 64, 1, '#8f8577');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createTravertineFloorTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#c7b8a0', '#b7a68d', 0.46);
  stippleRect(ctx, 0, 0, 64, 64, ['#d6c8b2', '#9e8d74', '#dfd3be'], 0.2, 521);

  for (let y = 0; y < 64; y += 4) {
    if (hash2d(0, y, 523) > 0.5) {
      rect(ctx, 0, y, 64, 1, '#a6957c');
    }
  }
  rect(ctx, 0, 0, 64, 1, '#8c7c65');
  rect(ctx, 0, 32, 64, 1, '#8c7c65');
  rect(ctx, 0, 0, 1, 64, '#8c7c65');
  rect(ctx, 32, 0, 1, 64, '#8c7c65');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createWalnutPanelTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#473022', '#39261b', 0.48);
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const grain = Math.sin(x * 0.36 + Math.sin(y * 0.08) * 1.2);
      if (grain > 0.72) px(ctx, x, y, '#5e402d');
      else if (grain < -0.82) px(ctx, x, y, '#291b13');
    }
  }
  // Vertical bronze reveal seams
  for (const gx of [0, 16, 32, 48]) {
    rect(ctx, gx, 0, 1, 64, '#87663e');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createBronzeMeshScreenTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  rect(ctx, 0, 0, 32, 32, '#2d231a');
  for (let y = 0; y < 32; y += 2) {
    for (let x = 0; x < 32; x += 2) {
      px(ctx, x, y, (x + y) % 4 === 0 ? '#9c7847' : '#6e5231');
      px(ctx, x + 1, y + 1, '#4a3620');
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createFourSeasonsWingArtTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(48, 64);
  rect(ctx, 0, 0, 48, 64, '#1c1816');
  rect(ctx, 3, 3, 42, 58, '#e6e1d8');
  // Monochrome black-and-white sculptural wing/feather relief motif
  for (let y = 8; y < 56; y += 1) {
    const spread = Math.sin(((y - 8) / 48) * Math.PI) * 14;
    for (let x = Math.round(24 - spread); x <= Math.round(24 + spread); x += 1) {
      const feather = Math.sin(y * 0.55 + Math.abs(x - 24) * 0.35);
      if (Math.abs(x - 24) < 1.5) px(ctx, x, y, '#4a4642');
      else if (feather > 0.35) px(ctx, x, y, '#262321');
      else if (feather > -0.2) px(ctx, x, y, '#7c7670');
      else px(ctx, x, y, '#cfc9c0');
    }
  }
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createDarkOakTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  ditherRect(ctx, 0, 0, 48, 48, '#3b2c22', '#2f221a', 0.5);
  for (let y = 0; y < 48; y += 1) {
    for (let x = 0; x < 48; x += 1) {
      if (Math.sin(x * 0.45 + y * 0.08) > 0.8) {
        px(ctx, x, y, '#4f3b2e');
      } else if (hash2d(x, y, 541) < 0.08) {
        px(ctx, x, y, '#241912');
      }
    }
  }
  for (const gx of [0, 16, 32]) {
    rect(ctx, gx, 0, 1, 48, '#1e1510');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createGildedBooksTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 48);
  rect(ctx, 0, 0, 64, 48, '#291f17');

  const spinePalette = ['#d8b25c', '#e6c879', '#b88c3b', '#f0dc9d', '#9e7631', '#c7a048'] as const;
  for (let shelfY = 2; shelfY < 46; shelfY += 15) {
    rect(ctx, 0, shelfY + 12, 64, 2, '#5e462d');
    let bx = 2;
    while (bx < 60) {
      const w = 2 + Math.floor(hash2d(bx, shelfY, 563) * 3);
      const h = 8 + Math.floor(hash2d(bx, shelfY, 569) * 4);
      const color =
        spinePalette[
          Math.floor(hash2d(bx, shelfY, 577) * spinePalette.length) % spinePalette.length
        ];
      rect(ctx, bx, shelfY + (12 - h), w, h, color);
      px(ctx, bx, shelfY + (12 - h) + 2, '#fff0c4');
      bx += w + 1;
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createCutParquetFloorTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  // Warm medium-dark Versailles / chevron walnut parquet flooring
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const col = Math.floor(x / 16);
      const zig = col % 2 === 0 ? x % 16 : 15 - (x % 16);
      const plank = (y + zig) % 8;
      if (plank === 0) px(ctx, x, y, '#291a12');
      else if (x % 16 === 0) px(ctx, x, y, '#21150e');
      else if ((Math.floor((y + zig) / 8) + col) % 2 === 0) px(ctx, x, y, '#593926');
      else px(ctx, x, y, '#472c1c');
    }
  }
  stippleRect(ctx, 0, 0, 64, 64, ['#6b4630', '#332014'], 0.14, 581);
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createCutGoldBackbarTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 48);
  // Pleated champagne-gold metallic panel lit with warm amber tiers + bottle silhouettes
  for (let x = 0; x < 64; x += 1) {
    const shade = x % 4 === 0 ? '#8c6929' : x % 4 === 1 ? '#d4ad56' : '#efd386';
    rect(ctx, x, 0, 1, 48, shade);
  }
  for (const shelfY of [14, 28, 42]) {
    rect(ctx, 0, shelfY, 64, 2, '#4a3519');
    rect(ctx, 0, shelfY - 1, 64, 1, '#fff0be');
    for (let bx = 3; bx < 60; bx += 5) {
      const bh = 6 + Math.floor(hash2d(bx, shelfY, 587) * 5);
      const bCol = hash2d(bx, shelfY, 593) > 0.5 ? '#5c2d1e' : '#334d38';
      rect(ctx, bx, shelfY - bh - 1, 3, bh, bCol);
      rect(ctx, bx + 1, shelfY - bh - 3, 1, 2, '#e6c878');
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createCutFieryArtTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(64, 48);
  rect(ctx, 0, 0, 64, 48, '#1a0c0a');
  for (let y = 2; y < 46; y += 1) {
    for (let x = 2; x < 62; x += 1) {
      const r = Math.hypot((x - 32) / 28, (y - 24) / 22);
      const n = (hash2d(x, y, 599) - 0.5) * 0.25;
      const v = r + n;
      if (v < 0.35) px(ctx, x, y, '#ffdf88');
      else if (v < 0.62) px(ctx, x, y, '#eb6826');
      else if (v < 0.88) px(ctx, x, y, '#b31f24');
      else px(ctx, x, y, '#470c10');
    }
  }
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createCutWineWallTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 48);
  rect(ctx, 0, 0, 64, 48, '#1c1512');
  for (let sy = 4; sy < 46; sy += 8) {
    rect(ctx, 0, sy + 5, 64, 1, '#a68240');
    for (let bx = 2; bx < 62; bx += 4) {
      const lit = hash2d(bx, sy, 607) > 0.3;
      if (lit) {
        rect(ctx, bx, sy, 3, 5, '#47181c');
        px(ctx, bx + 1, sy + 1, '#c99652');
      }
    }
  }
  for (const gx of [0, 21, 42, 63]) {
    rect(ctx, gx, 0, 1, 48, '#755b38');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

// ---------------------------------------------------------------------------
// St. Peter's Roman Catholic Church (22 Barclay St) — Greek Revival hall,
// Latin inscription frieze, ceiling medallions, green altar marble & windows
// ---------------------------------------------------------------------------

export function createChurchPlasterTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#efe5cf', '#e3d5b8', 0.4);
  stippleRect(ctx, 0, 0, 64, 64, ['#f7f0e1', '#cfc0a1'], 0.16, 601);

  rect(ctx, 0, 0, 64, 2, '#c5b493');
  rect(ctx, 0, 62, 64, 2, '#c5b493');
  rect(ctx, 6, 6, 52, 52, '#d6c6a7');
  rect(ctx, 8, 8, 48, 48, '#ede2ca');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createCheckeredMarbleFloorTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  // Warm cream & pale taupe/grey-sage marble checkerboard
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      const dark = (row + col) % 2 === 1;
      const x = col * 32;
      const y = row * 32;
      if (dark) {
        ditherRect(ctx, x, y, 32, 32, '#b8b2a4', '#a8a192', 0.45);
        stippleRect(ctx, x, y, 32, 32, ['#c8c2b4', '#948d7f'], 0.18, 613 + row * 7 + col);
      } else {
        ditherRect(ctx, x, y, 32, 32, '#e7decb', '#dcd1ba', 0.45);
        stippleRect(ctx, x, y, 32, 32, ['#f4ede0', '#c7bca3'], 0.16, 631 + row * 7 + col);
      }
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createChurchLatinFriezeTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 24);
  // Slate-teal / sage-blue entablature frieze bearing raised gold Latin inscription
  ditherRect(ctx, 0, 0, 64, 24, '#4c6970', '#3f5960', 0.44);
  rect(ctx, 0, 0, 64, 3, '#d6b25c');
  rect(ctx, 0, 21, 64, 3, '#d6b25c');
  // Greek-key pixel border ticks
  for (let x = 0; x < 64; x += 8) {
    rect(ctx, x + 2, 1, 4, 1, '#f0d68c');
    rect(ctx, x + 2, 22, 4, 1, '#f0d68c');
  }
  // Stylized gold Latin inscription glyph bars ("TV ES PETRVS...")
  for (let x = 3; x < 61; x += 5) {
    rect(ctx, x, 8, 3, 8, '#e3be62');
    if (hash2d(x, 8, 643) > 0.5) rect(ctx, x + 1, 10, 1, 4, '#4c6970');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createChurchCeilingMedallionTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  rect(ctx, 0, 0, 64, 64, '#ece3d0');
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const dx = x - 31.5;
      const dy = y - 31.5;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const petal = Math.cos(ang * 10);
      if (r < 5) px(ctx, x, y, '#d4af55');
      else if (r < 17) px(ctx, x, y, petal > 0.2 ? '#e3c066' : '#c9b796');
      else if (r < 22) px(ctx, x, y, '#b59a62');
      else if (r < 28) px(ctx, x, y, petal > 0 ? '#f4edde' : '#d6c6a8');
      else if (r < 30.5) px(ctx, x, y, '#d9b45a');
    }
  }
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createChurchFiligreeLunetteTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(64, 32);
  rect(ctx, 0, 0, 64, 32, '#e3d6bc');
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const archDist = Math.hypot((x - 31.5) / 26, (y - 31) / 24);
      if (archDist < 0.9) {
        const lattice = (x + y) % 6 === 0 || (x - y + 64) % 6 === 0;
        px(ctx, x, y, lattice ? '#f5eedc' : '#857761');
      } else if (archDist < 1.0) {
        px(ctx, x, y, '#c9a653');
      }
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createChurchGreenAltarMarbleTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(64, 32);
  ditherRect(ctx, 0, 0, 64, 32, '#243b31', '#1a2c24', 0.45);
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const vein = Math.sin(x * 0.25 + y * 0.35);
      if (vein > 0.92) px(ctx, x, y, '#a6bfb2');
    }
  }
  rect(ctx, 2, 2, 60, 28, '#c9a148');
  rect(ctx, 4, 4, 56, 24, '#243b31');
  // Central gilded altar medallion
  for (let y = 8; y < 24; y += 1) {
    for (let x = 24; x < 40; x += 1) {
      const d = Math.hypot(x - 31.5, y - 15.5);
      if (d < 7) px(ctx, x, y, d < 5 ? '#e6c266' : '#8a6c2b');
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY, { clamp: true });
}

export function createCrucifixionAltarpieceTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(48, 64);

  rect(ctx, 0, 0, 48, 64, '#7d5c20');
  rect(ctx, 2, 2, 44, 60, '#d8b04f');
  rect(ctx, 4, 4, 40, 56, '#9c752b');
  rect(ctx, 5, 5, 38, 54, '#241c18');

  ditherRect(ctx, 6, 6, 36, 18, '#262f45', '#1b2030', 0.55);
  ditherRect(ctx, 6, 24, 36, 14, '#5a3a31', '#382a33', 0.5);
  ditherRect(ctx, 6, 38, 36, 20, '#36271f', '#241a15', 0.55);

  for (let y = 12; y < 38; y += 1) {
    for (let x = 12; x < 36; x += 1) {
      const dist = Math.hypot(x - 24, y - 24);
      if (dist < 10) {
        px(ctx, x, y, dist < 5 ? '#f5d27a' : '#b8883c');
      }
    }
  }

  rect(ctx, 23, 12, 2, 34, '#3a2216');
  rect(ctx, 13, 21, 22, 2, '#3a2216');
  rect(ctx, 22, 23, 4, 10, '#d6bda0');
  rect(ctx, 15, 22, 7, 2, '#cbb092');
  rect(ctx, 26, 22, 7, 2, '#cbb092');
  rect(ctx, 22, 30, 4, 4, '#ede6d8');
  rect(ctx, 23, 34, 2, 8, '#c7ab8e');

  rect(ctx, 11, 38, 6, 15, '#7a2528');
  rect(ctx, 12, 35, 4, 3, '#d4b89c');
  rect(ctx, 31, 38, 6, 15, '#25446f');
  rect(ctx, 32, 35, 4, 3, '#d4b89c');
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createStainedGlassWindowTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(32, 64);
  rect(ctx, 0, 0, 32, 64, '#1b1d24');

  // Rich figural cobalt, ruby, emerald & gold stained-glass window with top plaster grille panel
  rect(ctx, 2, 2, 28, 10, '#e3d6bc');
  for (let gx = 4; gx < 28; gx += 4) {
    rect(ctx, gx, 4, 2, 6, '#9e9076');
  }
  ditherRect(ctx, 3, 13, 26, 48, '#234a8a', '#193568', 0.45);
  rect(ctx, 9, 18, 14, 38, '#9e262b');
  rect(ctx, 12, 22, 8, 30, '#e6b84c');
  rect(ctx, 14, 26, 4, 22, '#fff0b3');
  rect(ctx, 10, 15, 12, 8, '#2a6f5b');
  rect(ctx, 13, 17, 6, 4, '#f4cf6a');

  for (const ly of [13, 25, 37, 49, 61]) {
    rect(ctx, 0, ly, 32, 2, '#1f1c19');
  }
  rect(ctx, 15, 13, 2, 49, '#1f1c19');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY, { clamp: true });
}

export function createCrimsonCarpetTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  ditherRect(ctx, 0, 0, 32, 32, '#6b1820', '#541118', 0.5);
  stippleRect(ctx, 0, 0, 32, 32, ['#822129', '#450d13'], 0.18, 677);

  rect(ctx, 1, 0, 2, 32, '#c79f4e');
  rect(ctx, 29, 0, 2, 32, '#c79f4e');
  rect(ctx, 4, 0, 1, 32, '#9c7833');
  rect(ctx, 27, 0, 1, 32, '#9c7833');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

// ---------------------------------------------------------------------------
// 10 Barclay Street Service Wing — Package Room, Dry Cleaner & Mail Wall
// ---------------------------------------------------------------------------

export function createServiceCardboardBoxTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  ditherRect(ctx, 0, 0, 32, 32, '#b98d5c', '#a3784a', 0.42);
  stippleRect(ctx, 0, 0, 32, 32, ['#c99e6b', '#8d643c'], 0.16, 709);

  // Subtle corrugated border seam & packing tape strip
  rect(ctx, 0, 0, 32, 1, '#755231');
  rect(ctx, 0, 31, 32, 1, '#755231');
  rect(ctx, 0, 0, 1, 32, '#755231');
  rect(ctx, 31, 0, 1, 32, '#755231');
  rect(ctx, 0, 5, 32, 3, '#d7c097');
  rect(ctx, 14, 0, 4, 32, '#c8b083');
  rect(ctx, 15, 0, 2, 32, '#e2cea7');

  // White shipping label with barcode ticks & red "FRAGILE" sticker
  rect(ctx, 4, 11, 9, 8, '#f0ece0');
  rect(ctx, 5, 12, 6, 1, '#4a453e');
  rect(ctx, 5, 14, 7, 1, '#686259');
  for (let bx = 5; bx < 12; bx += 2) {
    rect(ctx, bx, 16, 1, 2, '#282520');
  }
  rect(ctx, 21, 21, 7, 5, '#b83c32');
  rect(ctx, 22, 23, 5, 1, '#f4e8d2');

  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createDryCleanGarmentRackTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  // Warm dark back-of-house tile & rail backdrop
  ditherRect(ctx, 0, 0, 48, 48, '#263434', '#1d2929', 0.45);
  for (let y = 8; y < 48; y += 8) {
    rect(ctx, 0, y, 48, 1, '#1a2424');
  }
  // Brushed brass conveyor rail + wire hanger hooks
  rect(ctx, 0, 4, 48, 2, '#c8a359');
  rect(ctx, 0, 5, 48, 1, '#8c6e32');

  const garments: readonly { x: number; w: number; h: number; body: string; shade: string }[] = [
    { x: 2, w: 6, h: 31, body: '#e5dfd0', shade: '#c6beab' },
    { x: 9, w: 5, h: 35, body: '#2c415e', shade: '#1f2f45' },
    { x: 15, w: 6, h: 29, body: '#dde6eb', shade: '#b5c4cd' },
    { x: 22, w: 6, h: 37, body: '#6e2a34', shade: '#4d1b22' },
    { x: 29, w: 5, h: 32, body: '#5c6f5e', shade: '#425244' },
    { x: 35, w: 6, h: 34, body: '#e8e2d5', shade: '#c7c0b0' },
    { x: 42, w: 4, h: 30, body: '#404854', shade: '#2a3038' },
  ];

  for (const g of garments) {
    const mid = g.x + Math.floor(g.w / 2);
    rect(ctx, mid, 6, 1, 3, '#b8bdc2');
    rect(ctx, g.x + 1, 8, g.w - 2, 2, '#a38042');
    rect(ctx, g.x, 10, g.w, g.h, g.body);
    rect(ctx, g.x + g.w - 1, 10, 1, g.h, g.shade);
    // Crisp plastic garment-bag highlight sheen & paper ticket tag
    rect(ctx, g.x + 1, 12, 1, g.h - 5, '#f6f8fa');
    rect(ctx, g.x + 1, 10 + Math.floor(g.h * 0.45), g.w - 2, 1, g.shade);
    rect(ctx, g.x + 1, 13, 2, 3, '#e6be6c');
  }
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createServiceMailboxBankTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  rect(ctx, 0, 0, 48, 48, '#3b2b1d');
  // 4 x 6 grid of brushed brass residential apartment mailboxes
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const mx = 2 + col * 11;
      const my = 2 + row * 7;
      ditherRect(ctx, mx, my, 10, 6, '#c7a45b', '#a88744', 0.35);
      rect(ctx, mx, my, 10, 1, '#e3c781');
      rect(ctx, mx + 2, my + 2, 3, 1, '#4d3a24');
      rect(ctx, mx + 7, my + 3, 2, 2, '#282018');
      px(ctx, mx + 8, my + 3, '#100c08');
    }
  }
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}
