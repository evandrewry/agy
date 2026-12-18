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
