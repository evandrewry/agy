import type * as THREE from 'three';

import {
  createPixelCanvas,
  ditherRect,
  finalizePixelTexture,
  px,
  rect,
  stippleRect,
} from '@/world/core/PixelArtCanvas';
import type { ResourceTracker } from '@/world/core/ResourceTracker';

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
