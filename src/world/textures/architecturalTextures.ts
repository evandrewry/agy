import type * as THREE from 'three';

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
 * The Woolworth Building: creamy-ivory glazed Gothic terracotta piers, pointed lancet tracery,
 * polychrome accents, and gold-on-cobalt-blue glazed spandrel panels.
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
    rect(ctx, pxPos, 0, 1, 64, '#9c9076');
    rect(ctx, pxPos + 1, 0, 1, 64, '#d9ceb6');
    rect(ctx, pxPos + 2, 0, 3, 64, '#f7f1e1');
    rect(ctx, pxPos + 5, 0, 1, 64, '#bdb197');
  }

  for (let r = 0; r < 4; r += 1) {
    const y0 = r * 16;
    for (const pxPos of piers) {
      const wx = pxPos + 6;
      const ww = 9;

      // Cobalt-blue & gold Gothic trefoil spandrel panel + emerald/crimson glaze accents
      rect(ctx, wx, y0, ww, 4, '#162f60');
      rect(ctx, wx + 1, y0 + 1, 2, 2, '#deb652');
      rect(ctx, wx + 6, y0 + 1, 2, 2, '#deb652');
      px(ctx, wx + 4, y0 + 1, '#fff0ad');
      px(ctx, wx + 4, y0 + 2, '#2d7a6e');
      px(ctx, wx + 3, y0 + 3, '#8f3028');
      px(ctx, wx + 5, y0 + 3, '#8f3028');

      // Deepened lancet window recess + beveled terracotta tracery cusp
      rect(ctx, wx, y0 + 4, ww, 11, '#1d2329');
      ditherRect(ctx, wx + 1, y0 + 5, ww - 2, 10, '#46617a', '#293b4d', 0.4);
      rect(ctx, wx + 4, y0 + 4, 1, 11, '#efe7d3');
      rect(ctx, wx, y0 + 4, 2, 1, '#f7f0de');
      rect(ctx, wx + 7, y0 + 4, 2, 1, '#f7f0de');
      px(ctx, wx + 2, y0 + 5, '#95b7d6');
      px(ctx, wx + 6, y0 + 6, '#7ea2c4');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Sculpted weathered cream-taupe pixel stone for Woolworth gargoyles, owls, pinnacles, and archivolts.
 */
export function createWoolworthCarvedStoneTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  ditherRect(ctx, 0, 0, 48, 48, '#ddd1ba', '#cdc0a6', 0.38);
  stippleRect(ctx, 0, 0, 48, 48, ['#efe5d1', '#9e9078', '#b5a78e'], 0.2, 313);

  for (let y = 0; y < 48; y += 12) {
    rect(ctx, 0, y, 48, 1, '#efe6d4');
    rect(ctx, 0, y + 11, 48, 1, '#8c7e67');
    const shift = (y / 12) % 2 === 0 ? 0 : 12;
    for (let x = shift; x < 48; x += 24) {
      rect(ctx, x, y + 1, 1, 10, '#968870');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Monumental rusticated lower-story limestone ashlar and blind tracery frieze for Woolworth base.
 */
export function createWoolworthBaseLimestoneTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  rect(ctx, 0, 0, 64, 64, '#dfd3bd');

  for (let row = 0; row < 8; row += 1) {
    const y = row * 8;
    ditherRect(ctx, 0, y, 64, 8, row % 2 === 0 ? '#e6dac5' : '#dbd0b9', '#cbbda4', 0.3);
    stippleRect(ctx, 0, y, 64, 8, ['#f2ead8', '#aa9b82'], 0.11, 317 + row);
    rect(ctx, 0, y, 64, 1, '#f5eee0');
    rect(ctx, 0, y + 7, 64, 1, '#877964');

    const offset = row % 2 === 0 ? 0 : 16;
    for (let x = offset; x < 64; x += 32) {
      rect(ctx, x, y, 1, 8, '#877964');
      rect(ctx, (x + 1) % 64, y + 1, 1, 6, '#f5eee0');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Alpha-cutout dark oiled-bronze Gothic lancet mullions, cusped tracery, and rose quatrefoil transoms.
 */
export function createWoolworthBronzeTraceryTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ctx.clearRect(0, 0, 64, 64);

  // Outer perimeter & mid-transom bronze frame bars
  rect(ctx, 0, 0, 64, 3, '#2b2016');
  rect(ctx, 0, 61, 64, 3, '#2b2016');
  rect(ctx, 0, 0, 3, 64, '#2b2016');
  rect(ctx, 61, 0, 3, 64, '#2b2016');
  rect(ctx, 0, 22, 64, 2, '#3d2d1d');
  rect(ctx, 0, 24, 64, 1, '#785a3a');

  // Vertical slender Gothic lancet mullions
  for (const mx of [15, 31, 47]) {
    rect(ctx, mx, 3, 2, 58, '#2e2217');
    rect(ctx, mx + 2, 3, 1, 58, '#735638');
  }

  // Rose quatrefoil tracery transom in upper section (y = 4..20)
  for (const cx of [16, 32, 48]) {
    rect(ctx, cx - 5, 7, 10, 2, '#42311f');
    rect(ctx, cx - 5, 16, 10, 2, '#42311f');
    rect(ctx, cx - 6, 9, 2, 7, '#42311f');
    rect(ctx, cx + 4, 9, 2, 7, '#42311f');
    px(ctx, cx, 6, '#c89d54');
    px(ctx, cx - 4, 12, '#c89d54');
    px(ctx, cx + 4, 12, '#c89d54');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY, { alphaCutout: true });
}

/**
 * Rich royal cobalt-blue glazed terracotta tablet with gilded Gothic filigree motifs.
 */
export function createWoolworthCobaltSpandrelTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  ditherRect(ctx, 0, 0, 48, 48, '#1b3973', '#132a57', 0.4);
  stippleRect(ctx, 0, 0, 48, 48, ['#28509c', '#0d1e42'], 0.14, 337);

  // Cream & gold gothic frame border + heraldic diamond trellis
  rect(ctx, 0, 0, 48, 2, '#f0e6d0');
  rect(ctx, 0, 46, 48, 2, '#f0e6d0');
  rect(ctx, 0, 0, 2, 48, '#f0e6d0');
  rect(ctx, 46, 0, 2, 48, '#f0e6d0');

  for (let cy = 12; cy <= 36; cy += 12) {
    for (let cx = 12; cx <= 36; cx += 12) {
      rect(ctx, cx - 2, cy - 2, 5, 5, '#d1a43f');
      px(ctx, cx, cy, '#fff1b3');
      px(ctx, cx - 3, cy, '#d1a43f');
      px(ctx, cx + 3, cy, '#d1a43f');
      px(ctx, cx, cy - 3, '#d1a43f');
      px(ctx, cx, cy + 3, '#d1a43f');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Oxidized verdigris standing-seam copper accented with weathered gold-leaf Gothic cresting bands.
 */
export function createWoolworthSpireCopperTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#569c82', '#44826b', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#79bfa5', '#346653', '#b8d9c8'], 0.15, 241);

  for (let x = 0; x < 64; x += 8) {
    rect(ctx, x, 0, 1, 64, '#83ccb1');
    rect(ctx, x + 1, 0, 1, 64, '#2f5e4d');
  }

  // Gilded Gothic dormer & cresting horizontal bands
  for (const gy of [10, 30, 50]) {
    rect(ctx, 0, gy, 64, 2, '#d1a64b');
    rect(ctx, 0, gy + 2, 64, 1, '#f5db87');
    for (let x = 2; x < 64; x += 8) {
      rect(ctx, x, gy - 2, 3, 2, '#d1a64b');
      px(ctx, x + 1, gy - 3, '#fff0ad');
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
 * City Hall Park: NYC Parks bluestone & hexagonal slate path paving tiles.
 */
export function createCityHallBluestoneTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#6d7682', '#5d6673', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#7f8894', '#49515c', '#8c94a0'], 0.15, 397);

  for (let row = 0; row < 4; row += 1) {
    const y = row * 16;
    rect(ctx, 0, y, 64, 1, '#3b424d');
    rect(ctx, 0, y + 1, 64, 1, '#848e9c');
    const stagger = row % 2 === 0 ? 0 : 8;
    for (let x = stagger; x < 64; x += 16) {
      rect(ctx, x, y, 1, 16, '#3b424d');
      rect(ctx, x + 1, y + 2, 1, 12, '#7d8794');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * New York City Hall: French Renaissance Alabama limestone ashlar & multi-pane Georgian sashes.
 */
export function createCityHallFacadeTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#e6e0d2', '#d8d1c2', 0.38);
  stippleRect(ctx, 0, 0, 64, 64, ['#f2ede0', '#b8b0a0'], 0.1, 409);

  for (let row = 0; row < 2; row += 1) {
    const y0 = row * 32;
    rect(ctx, 0, y0, 64, 2, '#f5f0e6');
    rect(ctx, 0, y0 + 2, 64, 1, '#b5ad9c');

    for (let x = 4; x < 60; x += 16) {
      // Pedimented lintel + tall multi-pane window + sill
      rect(ctx, x - 1, y0 + 5, 10, 2, '#f5f0e6');
      rect(ctx, x, y0 + 7, 8, 19, '#a69e8e');
      rect(ctx, x + 1, y0 + 8, 6, 17, '#293440');
      rect(ctx, x + 4, y0 + 8, 1, 17, '#ded8c8');
      rect(ctx, x + 1, y0 + 13, 6, 1, '#ded8c8');
      rect(ctx, x + 1, y0 + 19, 6, 1, '#ded8c8');
      rect(ctx, x - 1, y0 + 26, 10, 2, '#b0a896');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 15 Park Row (Park Row Building): Beaux-Arts cream-buff rusticated masonry with paired classical windows.
 */
export function createParkRowBeauxArtsTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#d6c8b0', '#c7b89e', 0.4);
  stippleRect(ctx, 0, 0, 64, 64, ['#e6dac4', '#a89980'], 0.12, 419);

  for (let row = 0; row < 4; row += 1) {
    const y0 = row * 16;
    rect(ctx, 0, y0, 64, 2, '#ece2ce');
    rect(ctx, 0, y0 + 2, 64, 1, '#9c8d73');
    for (let x = 4; x < 62; x += 12) {
      rect(ctx, x, y0 + 4, 8, 10, '#e6dac4');
      rect(ctx, x + 1, y0 + 5, 6, 8, '#28313b');
      rect(ctx, x + 4, y0 + 5, 1, 8, '#c7b89e');
      rect(ctx, x - 1, y0 + 14, 10, 1, '#9c8d73');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 25 Park Row: Art Deco fluted pale limestone piers with tall dark-bronze casement windows.
 */
export function createParkRowArtDecoTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#dfd7c8', '#cec5b4', 0.35);

  for (let x = 0; x < 64; x += 16) {
    rect(ctx, x, 0, 4, 64, '#ede6d8');
    rect(ctx, x + 2, 0, 1, 64, '#b8ae9c');
    for (let y = 0; y < 64; y += 16) {
      rect(ctx, x + 4, y, 12, 2, '#3d2e22');
      rect(ctx, x + 4, y + 2, 12, 12, '#283440');
      ditherRect(ctx, x + 5, y + 3, 4, 10, '#475c70', '#314252', 0.45);
      ditherRect(ctx, x + 10, y + 3, 5, 10, '#475c70', '#314252', 0.45);
      rect(ctx, x + 9, y + 2, 1, 12, '#3d2e22');
      rect(ctx, x + 4, y + 14, 12, 2, '#cfc6b4');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 38 Park Row (Potter Building): Queen Anne rich red brick with terracotta stringcourses & arched windows.
 */
export function createParkRowRedBrickTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#8f3829', '#782c1f', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#a84632', '#591e14'], 0.16, 433);

  for (let row = 0; row < 4; row += 1) {
    const y0 = row * 16;
    rect(ctx, 0, y0, 64, 2, '#b55336');
    rect(ctx, 0, y0 + 2, 64, 1, '#4f1b12');
    for (let x = 3; x < 62; x += 12) {
      rect(ctx, x, y0 + 3, 8, 2, '#c96544');
      rect(ctx, x + 1, y0 + 5, 6, 9, '#242930');
      rect(ctx, x + 2, y0 + 6, 2, 7, '#3f4d5c');
      rect(ctx, x + 5, y0 + 6, 1, 7, '#3f4d5c');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 41 Park Row (Old NY Times Building): Romanesque Revival rusticated Indiana limestone arches.
 */
export function createParkRowRomanesqueStoneTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#c9bca3', '#b6a78c', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#dbd0ba', '#8f816a'], 0.15, 449);

  for (let row = 0; row < 4; row += 1) {
    const y0 = row * 16;
    rect(ctx, 0, y0, 64, 2, '#dfd4be');
    rect(ctx, 0, y0 + 15, 64, 1, '#857760');
    for (let x = 2; x < 62; x += 16) {
      rect(ctx, x, y0 + 3, 12, 11, '#857760');
      rect(ctx, x + 1, y0 + 4, 10, 10, '#262d36');
      rect(ctx, x + 5, y0 + 4, 2, 10, '#c2b499');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Brooklyn Bridge: monumental weathered grey-tan granite ashlar masonry blocks.
 */
export function createBrooklynBridgeGraniteTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#9c978d', '#878278', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#b8b2a6', '#5e5950'], 0.18, 467);

  for (let row = 0; row < 8; row += 1) {
    const y = row * 8;
    rect(ctx, 0, y, 64, 1, '#59554d');
    rect(ctx, 0, y + 1, 64, 1, '#b5afa2');
    const stagger = row % 2 === 0 ? 0 : 12;
    for (let x = stagger; x < 64; x += 24) {
      rect(ctx, x, y, 1, 8, '#59554d');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}
