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
 * Brushed dark-concrete parking deck slab with expansion seams, tire wear streaks, and oil stipple.
 */
export function createGarageConcreteFloorTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#3d4147', '#34383e', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#494e56', '#2b2e33', '#23252a'], 0.18, 211);

  // Subtle tire-wear & oil darkening tracks
  ditherRect(ctx, 0, 14, 64, 10, '#32363c', '#292c32', 0.35);
  ditherRect(ctx, 0, 42, 64, 10, '#32363c', '#292c32', 0.35);
  stippleRect(ctx, 18, 28, 12, 8, ['#24262b', '#1e2024'], 0.25, 223);

  // Expansion joint grid lines
  rect(ctx, 0, 0, 64, 1, '#23252a');
  rect(ctx, 0, 32, 64, 1, '#26282e');
  rect(ctx, 0, 0, 1, 64, '#23252a');
  rect(ctx, 32, 0, 1, 64, '#26282e');

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Board-formed poured concrete retaining wall with horizontal lift seams, form-tie dots, and damp stains.
 */
export function createGarageConcreteWallTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#56595f', '#4b4e54', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#64686f', '#3d4045', '#34373c'], 0.16, 307);

  // Horizontal board-form lift seams
  for (let y = 0; y < 64; y += 16) {
    rect(ctx, 0, y, 64, 1, '#393c42');
    rect(ctx, 0, y + 1, 64, 1, '#666b73');
    // Subtle vertical mineral damp streaks
    ditherRect(ctx, (y * 3) % 56, y + 2, 5, 13, '#43464b', '#383b40', 0.35);
    // Form-tie plug holes
    for (const tx of [8, 24, 40, 56]) {
      px(ctx, tx, y + 8, '#2b2d31');
      px(ctx, tx + 1, y + 8, '#2b2d31');
      px(ctx, tx, y + 9, '#6c7078');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Ribbed traction-grooved concrete ramp deck with subtle yellow side wear stripes.
 */
export function createGarageRampGrooveTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#44484f', '#393c42', 0.4);
  stippleRect(ctx, 0, 0, 64, 64, ['#52565e', '#2d3035'], 0.14, 401);

  // Horizontal traction ridges
  for (let y = 0; y < 64; y += 4) {
    rect(ctx, 0, y, 64, 1, '#26292e');
    rect(ctx, 0, y + 1, 64, 1, '#585c64');
  }

  // Subtle painted safety edge stripes
  rect(ctx, 2, 0, 3, 64, '#d99e28');
  rect(ctx, 59, 0, 3, 64, '#d99e28');

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Crisp 45-degree yellow and charcoal diagonal hazard safety stripes for column bases and barriers.
 */
export function createHazardStripeTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      const stripe = (x + y) % 16;
      const isYellow = stripe < 8;
      if (isYellow) {
        const edge = stripe === 0 || stripe === 7;
        px(ctx, x, y, edge ? '#c98e1f' : '#e5a928');
      } else {
        const speckle = (x * 7 + y * 13) % 11 === 0;
        px(ctx, x, y, speckle ? '#2c2f35' : '#1c1e22');
      }
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Concrete structural column band painted with a level-coded identification stripe and white border trim.
 */
export function createGarageColumnBandTexture(
  tracker: ResourceTracker,
  accentHex: string,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 48);
  ditherRect(ctx, 0, 0, 32, 48, '#62666d', '#54585f', 0.4);
  stippleRect(ctx, 0, 0, 32, 48, ['#70747c', '#45484e'], 0.16, 521);

  // Crisp painted level band with white borders across upper midsection
  rect(ctx, 0, 14, 32, 2, '#e8e4da');
  rect(ctx, 0, 16, 32, 14, accentHex);
  ditherRect(ctx, 0, 26, 32, 4, accentHex, '#1c1e22', 0.18);
  rect(ctx, 0, 30, 32, 2, '#e8e4da');

  // Subtle corner scuffing near lower half
  stippleRect(ctx, 0, 34, 32, 14, ['#2d3035', '#3e4147'], 0.2, 541);

  return finalizePixelTexture(canvas, tracker, 1, 1);
}

/**
 * Heavy 1913 riveted bronze-and-iron subterranean foundation vault door with spoked wheel and bolt ring.
 */
export function createCaissonVaultDoorTexture(tracker: ResourceTracker): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  // Outer riveted cast-iron jamb frame
  ditherRect(ctx, 0, 0, 64, 64, '#2a2622', '#201c19', 0.4);
  rect(ctx, 4, 4, 56, 56, '#3b3228');
  ditherRect(ctx, 6, 6, 52, 52, '#4d4030', '#3d3326', 0.35);
  stippleRect(ctx, 6, 6, 52, 52, ['#63523d', '#29221a'], 0.14, 617);

  // Brass/bronze trim border & perimeter locking bolts
  rect(ctx, 6, 6, 52, 2, '#b89448');
  rect(ctx, 6, 56, 52, 2, '#8c6d30');
  rect(ctx, 6, 6, 2, 52, '#b89448');
  rect(ctx, 56, 6, 2, 52, '#8c6d30');

  for (let i = 10; i <= 54; i += 8) {
    rect(ctx, i, 9, 2, 2, '#d1ad5c');
    rect(ctx, i, 53, 2, 2, '#a38038');
    rect(ctx, 9, i, 2, 2, '#d1ad5c');
    rect(ctx, 53, i, 2, 2, '#a38038');
  }

  // Heavy iron locking ring + central spoked bronze handwheel
  rect(ctx, 22, 22, 20, 20, '#2a2219');
  rect(ctx, 24, 24, 16, 16, '#5c4b36');
  rect(ctx, 30, 14, 4, 36, '#c7a24f');
  rect(ctx, 14, 30, 36, 4, '#c7a24f');
  // Diagonal wheel spokes
  for (let d = -10; d <= 10; d += 1) {
    px(ctx, 32 + d, 32 + d, '#b89342');
    px(ctx, 32 + d, 32 - d, '#b89342');
  }
  rect(ctx, 28, 28, 8, 8, '#e0bf6c');
  rect(ctx, 30, 30, 4, 4, '#705522');

  // Side steel hinges
  rect(ctx, 2, 14, 6, 6, '#1f2024');
  rect(ctx, 2, 44, 6, 6, '#1f2024');

  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

/**
 * Retro dithered automotive paint with side trim molding and pixel specular highlight band.
 */
export function createGarageCarBodyTexture(
  tracker: ResourceTracker,
  baseHex: string,
  shadeHex: string,
  highlightHex: string,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  ditherRect(ctx, 0, 0, 32, 32, baseHex, shadeHex, 0.28);
  stippleRect(ctx, 0, 0, 32, 32, [highlightHex, shadeHex], 0.08, 709);

  // Upper shoulder specular band & dark lower molding trim
  rect(ctx, 0, 6, 32, 2, highlightHex);
  ditherRect(ctx, 0, 8, 32, 3, highlightHex, baseHex, 0.55);
  rect(ctx, 0, 22, 32, 2, '#1f2226');
  rect(ctx, 0, 24, 32, 8, shadeHex);

  return finalizePixelTexture(canvas, tracker, 1, 1);
}
