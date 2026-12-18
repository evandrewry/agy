import type * as THREE from 'three';

import {
  createPixelCanvas,
  ditherRect,
  finalizePixelTexture,
  hash2d,
  px,
  rect,
  stippleRect,
} from '@/scenes/barclay/PixelArtCanvas';
import type { ResourceTracker } from '@/scenes/barclay/ResourceTracker';

/**
 * 10 Barclay Street (Barclay Tower): crisp low-res pixel-art pale warm cream precast limestone,
 * recessed dark-bronze mullions, sky-blue faceted glass, and horizontal PTAC louver bands.
 */
export function createBarclayShaftTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#dfd3be', '#d4c6af', 0.35);
  stippleRect(ctx, 0, 0, 64, 64, ['#e9decb', '#c6b69d'], 0.08, 11);

  const rows = 4;
  const rowH = 16;
  const bayStarts = [4, 36];
  const bayW = 24;

  for (let r = 0; r < rows; r += 1) {
    const y0 = r * rowH;
    rect(ctx, 0, y0, 64, 1, '#efe6d6');
    rect(ctx, 0, y0 + rowH - 1, 64, 1, '#b8a88e');

    for (const bx of bayStarts) {
      // PTAC louver grille under window
      rect(ctx, bx + 2, y0 + 12, bayW - 4, 3, '#574e43');
      for (let lx = bx + 3; lx < bx + bayW - 4; lx += 2) {
        rect(ctx, lx, y0 + 13, 1, 1, '#332d26');
      }

      // Dark bronze window surround
      rect(ctx, bx, y0 + 2, bayW, 9, '#2b231c');
      // Dusk sky-tinted glass
      ditherRect(ctx, bx + 1, y0 + 3, bayW - 2, 7, '#456380', '#344c63', 0.4);
      // 1px sky glint highlight
      px(ctx, bx + 2, y0 + 4, '#8db1d1');
      px(ctx, bx + 3, y0 + 4, '#6e92b5');
      px(ctx, bx + bayW - 4, y0 + 4, '#8db1d1');

      // Bronze mullions
      rect(ctx, bx + 8, y0 + 3, 1, 7, '#29211b');
      rect(ctx, bx + 15, y0 + 3, 1, 7, '#29211b');
      rect(ctx, bx + 1, y0 + 7, bayW - 2, 1, '#29211b');
    }
  }

  // Subtle vertical precast seam
  rect(ctx, 31, 0, 1, 64, '#bfb098');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Pale warm cream ashlar limestone pixel blocks for 10 Barclay podium piers and frieze.
 */
export function createBarclayLimestoneTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  rect(ctx, 0, 0, 64, 64, '#dfd3be');

  const courseH = 8;
  for (let row = 0; row < 8; row += 1) {
    const y = row * courseH;
    const base = row % 2 === 0 ? '#e3d8c4' : '#dad0bb';
    ditherRect(ctx, 0, y, 64, courseH, base, '#cfc2aa', 0.25);
    stippleRect(ctx, 0, y, 64, courseH, ['#eee4d3', '#c2b399'], 0.09, 21 + row);

    // Light top lip & dark mortar crevice
    rect(ctx, 0, y, 64, 1, '#f0e6d6');
    rect(ctx, 0, y + courseH - 1, 64, 1, '#9e8f77');

    const offset = row % 2 === 0 ? 0 : 16;
    for (let x = offset; x < 64; x += 32) {
      rect(ctx, x, y, 1, courseH, '#9e8f77');
      rect(ctx, (x + 1) % 64, y + 1, 1, courseH - 2, '#f0e6d6');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Cast-bronze crisscrossed diamond-and-rosette transom lattice grille (alpha-cutout).
 */
export function createBronzeLatticeTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 32);
  ctx.clearRect(0, 0, 64, 32);

  // Top & bottom bronze rail bars
  rect(ctx, 0, 0, 64, 2, '#3d2d1d');
  rect(ctx, 0, 2, 64, 1, '#8c693e');
  rect(ctx, 0, 29, 64, 1, '#8c693e');
  rect(ctx, 0, 30, 64, 2, '#3d2d1d');

  // Crisp pixel diagonal diamond grid (period 16x32)
  for (let x = -32; x < 96; x += 16) {
    for (let i = 0; i < 32; i += 1) {
      const px1 = x + Math.floor(i * 0.5);
      const px2 = x + 16 - Math.floor(i * 0.5);
      if (px1 >= 0 && px1 < 64) {
        px(ctx, px1, i, '#59422a');
        if (px1 + 1 < 64) px(ctx, px1 + 1, i, '#8c693e');
      }
      if (px2 >= 0 && px2 < 64) {
        px(ctx, px2, i, '#59422a');
        if (px2 + 1 < 64) px(ctx, px2 + 1, i, '#3d2d1d');
      }
    }
  }

  // Gold-bronze rosette medallions at intersections
  for (let cx = 8; cx < 64; cx += 16) {
    rect(ctx, cx - 2, 14, 5, 5, '#463420');
    rect(ctx, cx - 1, 15, 3, 3, '#c89e5c');
    px(ctx, cx, 16, '#f2d99b');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY, { alphaCutout: true });
}

/**
 * Polished taupe-gray & charcoal-bordered pixel granite colonnade floor.
 */
export function createColonnadeFloorTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#8d8274', '#7e7365', 0.4);
  stippleRect(ctx, 0, 0, 64, 64, ['#a49889', '#6b6155'], 0.12, 33);

  // Dark charcoal border frame
  rect(ctx, 0, 0, 64, 3, '#332d28');
  rect(ctx, 0, 61, 64, 3, '#332d28');
  rect(ctx, 0, 0, 3, 64, '#332d28');
  rect(ctx, 61, 0, 3, 64, '#332d28');

  // Antique brass pixel reveal line
  rect(ctx, 4, 4, 56, 1, '#b18c54');
  rect(ctx, 4, 59, 56, 1, '#b18c54');
  rect(ctx, 4, 4, 1, 56, '#b18c54');
  rect(ctx, 59, 4, 1, 56, '#b18c54');

  // Ashlar inner paver joints
  for (let p = 16; p < 64; p += 16) {
    rect(ctx, p, 5, 1, 54, '#5a5147');
    rect(ctx, 5, p, 54, 1, '#5a5147');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Glazed dark green-teal glass mosaic tesserae for 10 Barclay fountain alcove.
 */
export function createTealMosaicTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  rect(ctx, 0, 0, 32, 32, '#0d2625');
  const palette = ['#164b48', '#1e5f5b', '#27746f', '#123d3a', '#1b5551'];

  for (let y = 0; y < 32; y += 4) {
    for (let x = 0; x < 32; x += 4) {
      const idx = Math.floor(hash2d(x, y, 47) * palette.length) % palette.length;
      rect(ctx, x, y, 3, 3, palette[idx]);
      px(ctx, x, y, '#65b8b3');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Raised pixel-art brushed-gold "10" plaque centered above revolving door.
 */
export function createAddressTenTexture(tracker: ResourceTracker): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  ctx.clearRect(0, 0, 32, 32);

  // Pixel glyph '1' (x=6..11, y=7..24) and '0' (x=15..25, y=7..24)
  const drawTen = (ox: number, oy: number, fill: string): void => {
    // '1'
    rect(ctx, 7 + ox, 7 + oy, 3, 18, fill);
    rect(ctx, 5 + ox, 9 + oy, 2, 2, fill);
    rect(ctx, 5 + ox, 23 + oy, 7, 2, fill);
    // '0'
    rect(ctx, 16 + ox, 7 + oy, 8, 2, fill);
    rect(ctx, 16 + ox, 23 + oy, 8, 2, fill);
    rect(ctx, 15 + ox, 8 + oy, 3, 16, fill);
    rect(ctx, 22 + ox, 8 + oy, 3, 16, fill);
  };

  drawTen(1, 1, '#3b2910');
  drawTen(0, 0, '#d8b058');
  // Top metallic glint pixels
  rect(ctx, 7, 7, 3, 1, '#fff0be');
  rect(ctx, 16, 7, 8, 1, '#fff0be');

  return finalizePixelTexture(canvas, tracker, 1, 1, { alphaCutout: true, clamp: true });
}

/**
 * Four Seasons Hotel / 30 Park Place: RAMSA pale Indiana limestone with fluted pixel pilasters
 * and dark oiled-bronze French casements.
 */
export function createFourSeasonsLimestoneTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#e7dcc8', '#dbceb6', 0.35);

  // Fluted pilaster columns
  for (let x = 0; x < 64; x += 32) {
    rect(ctx, x, 0, 5, 64, '#efe5d3');
    rect(ctx, x + 1, 0, 1, 64, '#b8aa91');
    rect(ctx, x + 3, 0, 1, 64, '#b8aa91');
    rect(ctx, x + 27, 0, 5, 64, '#efe5d3');
    rect(ctx, x + 28, 0, 1, 64, '#b8aa91');
    rect(ctx, x + 30, 0, 1, 64, '#b8aa91');
  }

  for (let r = 0; r < 4; r += 1) {
    const y0 = r * 16;
    rect(ctx, 0, y0, 64, 2, '#f2eadb');
    rect(ctx, 0, y0 + 2, 64, 1, '#b6a68c');

    for (const bx of [7, 39]) {
      const bw = 18;
      rect(ctx, bx, y0 + 4, bw, 11, '#26211c');
      ditherRect(ctx, bx + 1, y0 + 5, bw - 2, 9, '#3e5469', '#2c3d4f', 0.45);
      px(ctx, bx + 2, y0 + 6, '#84a2bd');
      px(ctx, bx + 11, y0 + 6, '#84a2bd');
      rect(ctx, bx + 8, y0 + 5, 1, 9, '#241f1a');
      rect(ctx, bx + 1, y0 + 9, bw - 2, 1, '#241f1a');
      // Juliette railing pixel bars
      rect(ctx, bx, y0 + 12, bw, 1, '#181512');
      for (let rx = bx + 2; rx < bx + bw; rx += 3) {
        rect(ctx, rx, y0 + 12, 1, 3, '#181512');
      }
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Walkable Through-Block Public Plaza Park banded medium-gray & silvery granite pavers.
 */
export function createPlazaPaverTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);

  for (let row = 0; row < 8; row += 1) {
    const y = row * 8;
    const isLight = row % 4 === 0;
    const colorA = isLight ? '#b7bcc1' : row % 2 === 0 ? '#91969c' : '#82878e';
    const colorB = isLight ? '#a6abb0' : '#7a7f86';
    ditherRect(ctx, 0, y, 64, 8, colorA, colorB, 0.35);
    stippleRect(ctx, 0, y, 64, 8, ['#cbd0d4', '#63686f'], 0.08, 60 + row);

    rect(ctx, 0, y, 64, 1, '#585d63');
    const shift = (row % 2) * 8;
    for (let x = shift; x < 64; x += 16) {
      rect(ctx, x, y, 1, 8, '#585d63');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * The Woolworth Building: creamy-ivory glazed Gothic terracotta piers, pointed tracery,
 * and gold-on-cobalt-blue glazed spandrel panels.
 */
export function createWoolworthTerracottaTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#ece2cc', '#ddd2b8', 0.3);

  const piers = [0, 16, 32, 48];
  for (const pxPos of piers) {
    rect(ctx, pxPos, 0, 1, 64, '#b8ac92');
    rect(ctx, pxPos + 1, 0, 4, 64, '#f5eedc');
    rect(ctx, pxPos + 5, 0, 1, 64, '#c7bba1');
  }

  for (let r = 0; r < 4; r += 1) {
    const y0 = r * 16;
    for (const pxPos of piers) {
      const wx = pxPos + 6;
      const ww = 9;

      // Cobalt-blue & gold Gothic spandrel panel
      rect(ctx, wx, y0, ww, 4, '#1b3564');
      rect(ctx, wx + 1, y0 + 1, 2, 2, '#d5ad4b');
      rect(ctx, wx + 6, y0 + 1, 2, 2, '#d5ad4b');
      px(ctx, wx + 4, y0 + 2, '#f5da82');

      // Gothic window + terracotta tracery cusp
      rect(ctx, wx, y0 + 4, ww, 11, '#232930');
      ditherRect(ctx, wx + 1, y0 + 5, ww - 2, 10, '#445d75', '#2d3f50', 0.4);
      rect(ctx, wx + 4, y0 + 4, 1, 11, '#e8dfc9');
      // Pointed cusp silhouette
      rect(ctx, wx, y0 + 4, 2, 1, '#f3ebd8');
      rect(ctx, wx + 7, y0 + 4, 2, 1, '#f3ebd8');
      px(ctx, wx + 2, y0 + 5, '#86a6c4');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 225 Broadway (Transportation Building): weathered tan-buff pixel brick and limestone belts.
 */
export function createTransportationFacadeTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#c2a47c', '#b09169', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#d4b994', '#8f724f'], 0.12, 88);

  for (let r = 0; r < 4; r += 1) {
    const y0 = r * 16;
    rect(ctx, 0, y0, 64, 2, '#dfd2bc');
    rect(ctx, 0, y0 + 2, 64, 1, '#8c7252');

    for (let x = 3; x < 62; x += 12) {
      rect(ctx, x, y0 + 4, 8, 10, '#dfd2bc');
      rect(ctx, x + 1, y0 + 5, 6, 9, '#2b333c');
      rect(ctx, x + 2, y0 + 6, 2, 7, '#4c657d');
      rect(ctx, x + 5, y0 + 6, 1, 7, '#4c657d');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * St. Peter's Church (22 Barclay St): weathered pale-gray Quincy granite pixel ashlar.
 */
export function createStPetersGraniteTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  rect(ctx, 0, 0, 64, 64, '#959a9f');

  for (let row = 0; row < 8; row += 1) {
    const y = row * 8;
    const base = row % 2 === 0 ? '#9da2a7' : '#8d9297';
    ditherRect(ctx, 0, y, 64, 8, base, '#7e8389', 0.35);
    stippleRect(ctx, 0, y, 64, 8, ['#b6bbc0', '#5d6268'], 0.14, 104 + row);
    rect(ctx, 0, y, 64, 1, '#b6bbc0');
    rect(ctx, 0, y + 7, 64, 1, '#585d63');

    const offset = row % 2 === 0 ? 0 : 16;
    for (let x = offset; x < 64; x += 32) {
      rect(ctx, x, y, 1, 8, '#585d63');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 90 Church Street (Federal Office Building): stripped-classical pale limestone + dark vertical slots.
 */
export function createFederalLimestoneTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#ccc6ba', '#bcb6aa', 0.35);

  for (let x = 3; x < 64; x += 8) {
    rect(ctx, x, 0, 3, 64, '#272f38');
    ditherRect(ctx, x + 1, 0, 1, 64, '#475b70', '#334457', 0.5);
    for (let y = 0; y < 64; y += 16) {
      rect(ctx, x, y, 3, 4, '#6b675d');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 7 World Trade Center: high-contrast blue-silver pixel curtain wall glass & steel fins.
 */
export function createSevenWtcGlassTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#6286a8', '#4f6f8f', 0.4);

  for (let y = 0; y < 64; y += 16) {
    rect(ctx, 0, y, 64, 2, '#2d3f52');
    rect(ctx, 0, y + 2, 64, 1, '#c3daed');
  }
  for (let x = 0; x < 64; x += 8) {
    rect(ctx, x, 0, 1, 64, '#7ba2c4');
  }
  stippleRect(ctx, 0, 0, 64, 64, ['#9ec2e0'], 0.06, 130);

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * NYC asphalt roadway texture on a 64x64 coarse tarmac pixel grid.
 */
export function createAsphaltRoadTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#2c2f36', '#24272d', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#3a3e47', '#1a1c21'], 0.16, 151);

  // Tire wear tracks
  ditherRect(ctx, 0, 16, 64, 8, '#23252b', '#1c1e24', 0.4);
  ditherRect(ctx, 0, 40, 64, 8, '#23252b', '#1c1e24', 0.4);

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Manhattan brushed concrete sidewalk flags with 1px dark expansion seams and grime stipple.
 */
export function createSidewalkTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#9fa2a6', '#919499', 0.35);
  stippleRect(ctx, 0, 0, 64, 64, ['#b4b7ba', '#75797e'], 0.12, 173);

  for (let p = 0; p < 64; p += 16) {
    rect(ctx, p, 0, 1, 64, '#4c5056');
    rect(ctx, 0, p, 64, 1, '#4c5056');
    rect(ctx, p + 1, 1, 1, 14, '#b8bbbf');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Crisp retro NYC street signage and awning plaques.
 */
export function createStreetSignTexture(
  tracker: ResourceTracker,
  label: string,
  backgroundColor: string,
  textColor: string,
  subtitle?: string,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(128, 40);
  rect(ctx, 0, 0, 128, 40, backgroundColor);
  rect(ctx, 2, 2, 124, 1, textColor);
  rect(ctx, 2, 37, 124, 1, textColor);
  rect(ctx, 2, 2, 1, 36, textColor);
  rect(ctx, 125, 2, 1, 36, textColor);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (subtitle) {
    ctx.font = 'bold 12px monospace';
    ctx.fillText(label, 64, 15);
    ctx.font = 'bold 7px monospace';
    ctx.fillText(subtitle, 64, 29);
  } else {
    ctx.font = 'bold 14px monospace';
    ctx.fillText(label, 64, 21);
  }

  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

/**
 * Scattered glowing warm dusk apartment & office window lights on black backing.
 */
export function createTowerWindowEmissiveTexture(
  tracker: ResourceTracker,
  cols: number,
  rows: number,
  seed: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const cellW = 8;
  const cellH = 8;
  const width = Math.max(16, cols * cellW);
  const height = Math.max(16, rows * cellH);
  const { canvas, ctx } = createPixelCanvas(width, height);
  rect(ctx, 0, 0, width, height, '#000000');

  const warmColors = ['#ffc36e', '#ffe29e', '#f29e57', '#ffd384'];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const litChance = hash2d(c, r, seed);
      if (litChance < 0.36) {
        const col = warmColors[Math.floor(hash2d(c + 5, r + 9, seed) * warmColors.length)];
        const x = c * cellW + 1;
        const y = r * cellH + 2;
        rect(ctx, x, y, cellW - 2, cellH - 3, col);
        // Subtle pixel mullion divider
        rect(ctx, x + Math.floor((cellW - 2) * 0.5), y, 1, cellH - 3, '#1f160d');
      }
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Speckled dark tan-brown granite plinth pixel texture for 10 Barclay podium bases.
 */
export function createDarkGranitePlinthTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#5a4b3f', '#4b3e33', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#756252', '#312821', '#8b7765'], 0.22, 211);
  rect(ctx, 0, 0, 64, 1, '#7a6857');
  rect(ctx, 0, 31, 64, 1, '#312821');
  rect(ctx, 31, 0, 1, 64, '#312821');

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Brushed dark architectural bronze pixel patina for doors, mullions, canopies, and fountains.
 */
export function createBronzePatinaTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#423221', '#35281a', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#5e4830', '#241b11', '#785e40'], 0.16, 227);
  for (let y = 0; y < 64; y += 8) {
    rect(ctx, 0, y, 64, 1, '#5e4830');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Oxidized verdigris mint-green copper pixel texture for the Woolworth spire roof.
 */
export function createVerdigrisCopperTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#569c82', '#44826b', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#79bfa5', '#346653', '#b8d9c8'], 0.15, 241);

  for (let x = 0; x < 64; x += 8) {
    rect(ctx, x, 0, 1, 64, '#79bfa5');
    rect(ctx, x + 1, 0, 1, 64, '#346653');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Craggy vertical pixel tree bark texture.
 */
export function createBarkTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 64);
  ditherRect(ctx, 0, 0, 32, 64, '#544233', '#423327', 0.45);

  for (let x = 2; x < 32; x += 5) {
    rect(ctx, x, 0, 1, 64, '#2e2219');
    rect(ctx, x + 1, 0, 1, 64, '#6e5745');
  }
  stippleRect(ctx, 0, 0, 32, 64, ['#2e2219', '#6e5745', '#3d4c2d'], 0.18, 257);

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Alpha-cutout crisp pixel-art leafy foliage boughs for retro trees.
 */
export function createFoliageCardTexture(
  tracker: ResourceTracker,
  variant: 'olive' | 'autumn' = 'olive',
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  ctx.clearRect(0, 0, 48, 48);

  const shadowCol = variant === 'autumn' ? '#52341c' : '#244021';
  const midCol = variant === 'autumn' ? '#8c5a2b' : '#3a6632';
  const lightCol = variant === 'autumn' ? '#c9883b' : '#5e9145';
  const highlightCol = variant === 'autumn' ? '#e8b658' : '#85b35d';

  const cx = 24;
  const cy = 24;
  for (let y = 0; y < 48; y += 1) {
    for (let x = 0; x < 48; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const jitter = (hash2d(Math.floor(x / 2), Math.floor(y / 2), 307) - 0.5) * 9;
      if (dist + jitter < 19.5) {
        const shade = -dy * 0.35 + (hash2d(x, y, 311) - 0.5) * 6;
        if (shade > 5.2) {
          px(ctx, x, y, highlightCol);
        } else if (shade > 1.2) {
          px(ctx, x, y, lightCol);
        } else if (shade > -3.5) {
          px(ctx, x, y, midCol);
        } else {
          px(ctx, x, y, shadowCol);
        }
      }
    }
  }

  return finalizePixelTexture(canvas, tracker, 1, 1, { alphaCutout: true, clamp: true });
}

/**
 * Pixel-art climbing Boston ivy texture for the 30 Park Place annex wall.
 */
export function createIvyTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  ditherRect(ctx, 0, 0, 48, 48, '#2b4d26', '#1e381b', 0.45);
  stippleRect(ctx, 0, 0, 48, 48, ['#3f6e35', '#5d8e46', '#7a5228', '#152913'], 0.32, 331);

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Dithered pixel park lawn grass for City Hall Park.
 */
export function createGrassTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#3e6935', '#315429', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#588747', '#264220', '#708242'], 0.22, 349);

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Pixelated cedar/oak timber plank texture for plaza benches and street crates.
 */
export function createWoodSlatTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 32);
  ditherRect(ctx, 0, 0, 64, 32, '#875b37', '#734b2b', 0.4);
  for (let y = 0; y < 32; y += 8) {
    rect(ctx, 0, y, 64, 1, '#a8784e');
    rect(ctx, 0, y + 7, 64, 1, '#472d18');
  }
  stippleRect(ctx, 0, 0, 64, 32, ['#5c3c22', '#9e6e46'], 0.14, 367);

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Deep burgundy ribbed pixel fabric awning texture for CUT by Wolfgang Puck.
 */
export function createAwningStripeTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  ditherRect(ctx, 0, 0, 32, 32, '#691923', '#521119', 0.35);
  for (let x = 0; x < 32; x += 8) {
    rect(ctx, x, 0, 2, 32, '#80232e');
    rect(ctx, x + 2, 0, 1, 32, '#3d0b11');
  }
  rect(ctx, 0, 30, 32, 2, '#d4b47a');

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Shimmering pixelated water ripple tile texture for 10 Barclay and Plaza fountains.
 */
export function createWaterTileTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  ditherRect(ctx, 0, 0, 32, 32, '#2d7d91', '#215f70', 0.45);
  stippleRect(ctx, 0, 0, 32, 32, ['#4aa6bd', '#8be0ed', '#174452'], 0.2, 389);

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Pixel-art vehicle bodywork texture (Yellow Cab checker stripe or dark town car).
 */
export function createCarBodyTexture(
  tracker: ResourceTracker,
  isTaxi: boolean,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 32);
  if (isTaxi) {
    ditherRect(ctx, 0, 0, 64, 32, '#e3a519', '#c98d12', 0.35);
    // Classic NYC taxi pixel checker band along middle
    for (let x = 0; x < 64; x += 4) {
      rect(ctx, x, 13, 2, 2, '#1d1e22');
      rect(ctx, x + 2, 15, 2, 2, '#1d1e22');
      rect(ctx, x + 2, 13, 2, 2, '#f0eee9');
      rect(ctx, x, 15, 2, 2, '#f0eee9');
    }
    rect(ctx, 0, 22, 64, 2, '#2b2d33');
  } else {
    ditherRect(ctx, 0, 0, 64, 32, '#1d222b', '#151920', 0.4);
    rect(ctx, 0, 14, 64, 1, '#687487');
    rect(ctx, 0, 22, 64, 2, '#11141a');
  }

  return finalizePixelTexture(canvas, tracker, 1, 1);
}

/**
 * Warm radial dithered pixel glow halo texture for streetlamps and chandeliers.
 */
export function createGlowHaloTexture(tracker: ResourceTracker): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  ctx.clearRect(0, 0, 32, 32);

  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      const dist = Math.hypot(x - 15.5, y - 15.5) / 15.5;
      if (dist <= 1) {
        const alpha = Math.pow(1 - dist, 2.1);
        ctx.fillStyle = `rgba(255, 208, 132, ${alpha.toFixed(3)})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return finalizePixelTexture(canvas, tracker, 1, 1, { alphaCutout: true, clamp: true });
}

/**
 * Moody golden-hour / dusk Manhattan pixel sky dome (256x128) with Bayer-dithered gradient
 * bands and stylized pixel clouds.
 */
export function createSkyDomeTexture(tracker: ResourceTracker): THREE.CanvasTexture {
  const width = 256;
  const height = 128;
  const { canvas, ctx } = createPixelCanvas(width, height);

  const stops = [
    { y: 0, color: '#1b2745' },
    { y: 26, color: '#273a61' },
    { y: 46, color: '#47577a' },
    { y: 60, color: '#7a6980' },
    { y: 72, color: '#bd7c66' },
    { y: 84, color: '#e3a674' },
    { y: 98, color: '#8f7276' },
    { y: 128, color: '#4a434b' },
  ];

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  for (let i = 0; i < stops.length - 1; i += 1) {
    const start = stops[i];
    const end = stops[i + 1];
    const span = Math.max(1, end.y - start.y);
    for (let y = start.y; y < end.y; y += 1) {
      const t = (y - start.y) / span;
      for (let x = 0; x < width; x += 1) {
        const threshold = bayer[y & 3][x & 3] / 16;
        ctx.fillStyle = t > threshold ? end.color : start.color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  // Stylized warm dusk pixel cloud ribbons near horizon
  const clouds = [
    { x: 24, y: 58, w: 38, h: 6 },
    { x: 96, y: 52, w: 48, h: 7 },
    { x: 174, y: 61, w: 42, h: 5 },
    { x: 215, y: 54, w: 30, h: 6 },
  ];
  for (const cl of clouds) {
    rect(ctx, cl.x + 4, cl.y, cl.w - 8, 2, '#997c8c');
    rect(ctx, cl.x, cl.y + 2, cl.w, cl.h - 3, '#cf947a');
    rect(ctx, cl.x + 2, cl.y + cl.h - 1, cl.w - 4, 1, '#f0ba88');
  }

  return finalizePixelTexture(canvas, tracker, 1, 1, { alphaCutout: true, clamp: true });
}
