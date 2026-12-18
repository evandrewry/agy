import * as THREE from 'three';

import type { ResourceTracker } from '@/scenes/barclay/ResourceTracker';

export interface PixelFinalizeOptions {
  alphaCutout?: boolean;
  clamp?: boolean;
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

export function hash2d(x: number, y: number, seed = 0): number {
  let n = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519);
  n ^= Math.imul(seed + 1, 3266489917);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function createPixelCanvas(
  width: number,
  height: number,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D context for pixel-art texture');
  }
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

export function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
}

export function rect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

export function ditherRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colorA: string,
  colorB: string,
  density = 0.5,
): void {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const w0 = Math.floor(w);
  const h0 = Math.floor(h);
  const threshold = density * 16;

  ctx.fillStyle = colorA;
  ctx.fillRect(x0, y0, w0, h0);

  ctx.fillStyle = colorB;
  for (let py = 0; py < h0; py += 1) {
    const row = BAYER_4X4[(y0 + py) & 3];
    for (let pxPos = 0; pxPos < w0; pxPos += 1) {
      if (row[(x0 + pxPos) & 3] < threshold) {
        ctx.fillRect(x0 + pxPos, y0 + py, 1, 1);
      }
    }
  }
}

export function stippleRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: readonly string[],
  probability: number,
  seed = 1,
): void {
  if (colors.length === 0) return;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const w0 = Math.floor(w);
  const h0 = Math.floor(h);

  for (let py = 0; py < h0; py += 1) {
    for (let pxPos = 0; pxPos < w0; pxPos += 1) {
      const hVal = hash2d(x0 + pxPos, y0 + py, seed);
      if (hVal < probability) {
        const idx = Math.floor(hash2d(pxPos, py, seed + 17) * colors.length) % colors.length;
        ctx.fillStyle = colors[idx];
        ctx.fillRect(x0 + pxPos, y0 + py, 1, 1);
      }
    }
  }
}

export function finalizePixelTexture(
  canvas: HTMLCanvasElement,
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
  options?: PixelFinalizeOptions,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.anisotropy = 1;

  if (options?.alphaCutout) {
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
  } else {
    texture.minFilter = THREE.NearestMipmapLinearFilter;
    texture.generateMipmaps = true;
  }

  texture.wrapS = options?.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  texture.wrapT = options?.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.needsUpdate = true;

  return tracker.trackTexture(texture);
}
