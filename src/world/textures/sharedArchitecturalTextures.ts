import type * as THREE from 'three';

import {
  createPixelCanvas,
  ditherRect,
  finalizePixelTexture,
  hash2d,
  rect,
  stippleRect,
} from '@/world/core/PixelArtCanvas';
import type { ResourceTracker } from '@/world/core/ResourceTracker';

/**
 * Pale warm cream ashlar limestone pixel blocks (shared across Barclay, Four Seasons, Plaza, City Hall, Park Row).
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
 * Weathered pale-gray Quincy granite pixel ashlar (shared across St. Peter's, Plaza, City Hall, and curbs).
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
 * 90 Church Street (Federal Office Building) & modernist concrete vertical-slot limestone panels.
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
 * Speckled dark tan-brown granite plinth pixel texture for podium bases.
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
 * Oxidized verdigris mint-green copper pixel texture.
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
