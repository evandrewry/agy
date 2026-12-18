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
 * Weathered white timber with NYPD royal-blue painted bands for street barricades.
 */
export function createPoliceBarrierStripeTexture(tracker: ResourceTracker): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  ditherRect(ctx, 0, 0, 32, 32, '#e6e8ec', '#d0d4db', 0.38);
  stippleRect(ctx, 0, 0, 32, 32, ['#b2b8c2', '#f7f8fa'], 0.14, 503);

  // Diagonal NYPD royal-blue caution bands at left & right plank ends
  for (let y = 0; y < 32; y += 1) {
    const shift = Math.floor(y * 0.5);
    rect(ctx, (2 + shift) % 10, y, 4, 1, '#133a7c');
    rect(ctx, 22 + ((shift + 2) % 8), y, 4, 1, '#133a7c');
  }
  rect(ctx, 0, 0, 32, 1, '#8c94a0');
  rect(ctx, 0, 31, 32, 1, '#6f7785');

  return finalizePixelTexture(canvas, tracker, 1, 1);
}

/**
 * High-visibility orange NYC street cone with crisp white reflective collar bands.
 */
export function createTrafficConeTexture(tracker: ResourceTracker): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  ditherRect(ctx, 0, 0, 32, 32, '#eb611c', '#cf4e11', 0.36);
  stippleRect(ctx, 0, 0, 32, 32, ['#ff7b33', '#a83c08'], 0.1, 509);
  // Dual white reflective collar bands
  rect(ctx, 0, 7, 32, 4, '#eef2f5');
  rect(ctx, 0, 15, 32, 3, '#eef2f5');
  return finalizePixelTexture(canvas, tracker, 1, 1);
}
