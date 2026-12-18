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
 * 7 World Trade Center / One WTC / Office towers: high-contrast blue-silver pixel curtain wall glass & steel fins.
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
 * 90 Church Street (U.S. Post Office & Federal Office Building): warm-ivory Indiana limestone
 * ashlar blocks, fluted vertical stone pier lines, tall steel casements & cast-aluminum star spandrels.
 */
export function createChurch90PostOfficeTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#dad1c1', '#cbc1af', 0.35);
  stippleRect(ctx, 0, 0, 64, 64, ['#e6decf', '#b5aa96'], 0.08, 519);

  const colW = 16;
  const rowH = 16;

  // Vertical classical fluted stone piers between recessed federal casement bays
  for (let x = 0; x < 64; x += colW) {
    rect(ctx, x, 0, 3, 64, '#e2dacb');
    rect(ctx, x + 1, 0, 1, 64, '#a89d8a');
    rect(ctx, x + 3, 0, 1, 64, '#f0e9da');
    rect(ctx, x + colW - 2, 0, 2, 64, '#bfb4a1');
  }

  for (let r = 0; r < 4; r += 1) {
    const y0 = r * rowH;
    rect(ctx, 0, y0, 64, 1, '#ece4d5');
    rect(ctx, 0, y0 + rowH - 1, 64, 1, '#a99d89');

    for (let c = 0; c < 4; c += 1) {
      const bx = c * colW + 4;
      // Steel federal casement window bay (10x9)
      rect(ctx, bx, y0 + 2, 10, 9, '#293440');
      ditherRect(ctx, bx + 1, y0 + 3, 8, 7, '#41566b', '#304356', 0.45);
      px(ctx, bx + 2, y0 + 4, '#8aaac7');
      px(ctx, bx + 7, y0 + 4, '#8aaac7');
      // Crisp casement glazing bars
      rect(ctx, bx + 5, y0 + 3, 1, 7, '#293440');
      rect(ctx, bx + 1, y0 + 6, 8, 1, '#293440');

      // Cast-aluminum Art Deco / Federal spandrel plate below window with star medallion
      rect(ctx, bx, y0 + 11, 10, 4, '#5d6670');
      rect(ctx, bx + 1, y0 + 12, 8, 2, '#7d8690');
      px(ctx, bx + 4, y0 + 12, '#cfd6de');
      px(ctx, bx + 5, y0 + 13, '#b8c2cc');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 100 Church Street (Emery Roth & Sons, 1958 Mid-Century Modern): silver-blue aluminum horizontal
 * spandrels, slate-navy panels, thin stainless mullions every 8px, and blue ribbon glazing.
 */
export function createChurch100CurtainWallTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#3b5570', '#2b4157', 0.4);

  const rowH = 16;
  for (let r = 0; r < 4; r += 1) {
    const y0 = r * rowH;
    // Brushed silver-aluminum sill & header spandrel rails
    rect(ctx, 0, y0, 64, 2, '#b7c3cf');
    rect(ctx, 0, y0 + 2, 64, 1, '#9aa8b8');
    // Slate-navy porcelain/enamel spandrel belt
    ditherRect(ctx, 0, y0 + 3, 64, 4, '#2a3a4c', '#1f2c3b', 0.45);
    rect(ctx, 0, y0 + 7, 64, 1, '#9aa8b8');
    // Dusk-tinted blue ribbon window band
    ditherRect(ctx, 0, y0 + 8, 64, 7, '#4d6b88', '#3b5570', 0.45);
    rect(ctx, 0, y0 + 15, 64, 1, '#1b242e');

    for (let x = 2; x < 64; x += 8) {
      px(ctx, x, y0 + 9, '#93b7d8');
      px(ctx, x + 1, y0 + 10, '#6a90b5');
    }
  }

  // Thin vertical stainless-steel curtain-wall mullions every 8px
  for (let x = 0; x < 64; x += 8) {
    rect(ctx, x, 0, 1, 64, '#ced8e2');
    rect(ctx, x + 7, 0, 1, 64, '#263442');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}
