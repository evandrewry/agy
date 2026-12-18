import type * as THREE from 'three';

import {
  createPixelCanvas,
  ditherRect,
  finalizePixelTexture,
  rect,
  stippleRect,
} from '@/world/core/PixelArtCanvas';
import type { ResourceTracker } from '@/world/core/ResourceTracker';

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
