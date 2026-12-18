import * as THREE from 'three';

import type { ResourceTracker } from '@/scenes/barclay/ResourceTracker';

function makeCanvas(
  width: number,
  height: number,
): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D context for procedural architectural texture');
  }
  return { canvas, ctx };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  transparent = false,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, Math.max(1, anisotropy));
  texture.wrapS = repeatX === 1 && transparent ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  texture.wrapT = repeatY === 1 && transparent ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.needsUpdate = true;
  return tracker.trackTexture(texture);
}

/**
 * 10 Barclay Street (Barclay Tower): pale warm cream/buff precast limestone piers,
 * dark bronze window frames, blue-sky glass, and horizontal PTAC louver bands.
 */
export function createBarclayShaftTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#dfd5c5';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle limestone grain + precast joint lines
  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? 'rgba(130,115,96,0.22)' : 'rgba(155,140,120,0.12)';
    ctx.fillRect(0, y, 512, 2);
  }
  for (let x = 0; x < 512; x += 64) {
    ctx.fillStyle = 'rgba(128,113,94,0.18)';
    ctx.fillRect(x, 0, 2, 512);
  }

  // 2 bays wide x 4 floors tall
  const rows = 4;
  const rowH = 512 / rows;
  const bayStarts = [26, 282];
  const bayWidth = 204;

  for (let r = 0; r < rows; r += 1) {
    const y0 = r * rowH;

    // Stone floor band + chamfered spandrel highlight
    ctx.fillStyle = '#e7dfd0';
    ctx.fillRect(0, y0, 512, 8);
    ctx.fillStyle = '#cfc3b0';
    ctx.fillRect(0, y0 + rowH - 8, 512, 8);

    for (const bx of bayStarts) {
      // PTAC louver strip beneath window
      ctx.fillStyle = '#6f6557';
      ctx.fillRect(bx + 12, y0 + rowH - 30, bayWidth - 24, 15);
      ctx.fillStyle = '#4e473e';
      for (let lx = bx + 16; lx < bx + bayWidth - 18; lx += 6) {
        ctx.fillRect(lx, y0 + rowH - 28, 3, 11);
      }

      // Dark bronze window outer frame
      ctx.fillStyle = '#332b24';
      ctx.fillRect(bx, y0 + 16, bayWidth, 74);

      // Sky-blue reflective glazing
      const glassGrad = ctx.createLinearGradient(bx, y0 + 18, bx, y0 + 88);
      glassGrad.addColorStop(0, '#537391');
      glassGrad.addColorStop(0.45, '#7ba0bf');
      glassGrad.addColorStop(0.65, '#435e78');
      glassGrad.addColorStop(1, '#2d4154');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(bx + 5, y0 + 21, bayWidth - 10, 64);

      // Interior drapery silhouette hint
      ctx.fillStyle = 'rgba(235, 224, 206, 0.16)';
      ctx.fillRect(bx + 8, y0 + 22, 34, 62);
      ctx.fillRect(bx + bayWidth - 42, y0 + 22, 34, 62);

      // Crisp dark bronze vertical mullions (3-pane bay)
      ctx.fillStyle = '#2d2620';
      ctx.fillRect(bx + bayWidth * 0.33, y0 + 18, 5, 70);
      ctx.fillRect(bx + bayWidth * 0.66, y0 + 18, 5, 70);
      ctx.fillRect(bx + 5, y0 + 62, bayWidth - 10, 4);
    }
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * Pale warm cream/buff ashlar limestone for 10 Barclay podium piers and frieze.
 */
export function createBarclayLimestoneTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#e2d8c7';
  ctx.fillRect(0, 0, 512, 512);

  const courseH = 64;
  for (let row = 0; row < 8; row += 1) {
    const y = row * courseH;
    const shade = (row % 3) * 4 - 4;
    ctx.fillStyle = `rgb(${226 + shade}, ${216 + shade}, ${199 + shade})`;
    ctx.fillRect(0, y, 512, courseH);

    // Subtle limestone veining
    ctx.fillStyle = 'rgba(170, 156, 134, 0.12)';
    ctx.fillRect(0, y + courseH * 0.45, 512, 3);

    // Horizontal course joint
    ctx.fillStyle = 'rgba(118, 106, 90, 0.32)';
    ctx.fillRect(0, y, 512, 2);

    // Staggered vertical stone joints
    const offset = row % 2 === 0 ? 0 : 128;
    for (let x = offset; x < 512; x += 256) {
      ctx.fillRect(x, y, 2, courseH);
    }
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * Cast-bronze crisscrossed diamond-and-rosette transom lattice frieze spanning 10 Barclay colonnade.
 */
export function createBronzeLatticeTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.clearRect(0, 0, 512, 256);

  // Subtle dark tinted upper transom glass backing
  ctx.fillStyle = 'rgba(22, 26, 32, 0.32)';
  ctx.fillRect(0, 0, 512, 256);

  // Top and bottom bronze channel borders
  ctx.fillStyle = '#4f3c26';
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillRect(0, 238, 512, 18);
  ctx.fillStyle = '#8b6a43';
  ctx.fillRect(0, 18, 512, 5);
  ctx.fillRect(0, 233, 512, 5);

  // Diagonal lattice bars
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#5f472d';
  const step = 128;
  for (let x = -256; x <= 768; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 12);
    ctx.lineTo(x + 256, 244);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 256, 12);
    ctx.lineTo(x, 244);
    ctx.stroke();
  }

  // Warm metallic highlight strokes
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#99764a';
  for (let x = -256; x <= 768; x += step) {
    ctx.beginPath();
    ctx.moveTo(x - 2, 12);
    ctx.lineTo(x + 254, 244);
    ctx.stroke();
  }

  // Bronze rosette medallions at intersections
  for (let x = 0; x <= 512; x += step) {
    for (const cy of [128]) {
      ctx.fillStyle = '#4d3a24';
      ctx.beginPath();
      ctx.arc(x, cy, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#b18a57';
      ctx.beginPath();
      ctx.arc(x, cy, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5d462b';
      ctx.beginPath();
      ctx.arc(x, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY, false);
}

/**
 * Polished taupe-gray granite colonnade paving framed with charcoal reveal borders.
 */
export function createColonnadeFloorTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#8b8276';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle granite speckle
  for (let i = 0; i < 1600; i += 1) {
    const px = (i * 197) % 512;
    const py = (i * 313) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(225,215,202,0.16)' : 'rgba(55,50,45,0.16)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Border frame bands inside tile
  ctx.strokeStyle = '#3b3530';
  ctx.lineWidth = 24;
  ctx.strokeRect(12, 12, 488, 488);

  // Brass/bronze reveal accent line
  ctx.strokeStyle = '#9c7e52';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 448, 448);

  // Inner ashlar stone grid
  ctx.strokeStyle = 'rgba(58, 52, 46, 0.35)';
  ctx.lineWidth = 3;
  for (let p = 128; p < 512; p += 128) {
    ctx.beginPath();
    ctx.moveTo(p, 24);
    ctx.lineTo(p, 488);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(24, p);
    ctx.lineTo(488, p);
    ctx.stroke();
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * Recessed dark green-teal glazed mosaic niche tile for 10 Barclay west fountain alcove.
 */
export function createTealMosaicTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#0f2b2a';
  ctx.fillRect(0, 0, 256, 256);

  const palette = ['#174a47', '#1e5b58', '#143c3a', '#246c68', '#1b514e'];
  const tile = 16;
  for (let y = 0; y < 256; y += tile) {
    for (let x = 0; x < 256; x += tile) {
      const idx = (x * 7 + y * 13) % palette.length;
      ctx.fillStyle = palette[idx];
      ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
      ctx.fillStyle = 'rgba(180, 245, 240, 0.14)';
      ctx.fillRect(x + 2, y + 2, tile - 6, 2);
    }
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * Raised brushed gold "10" address numeral plaque above the revolving door.
 */
export function createAddressTenTexture(
  tracker: ResourceTracker,
  anisotropy: number,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  // Subtle bronze backing shadow
  ctx.fillStyle = 'rgba(20, 16, 12, 0.55)';
  ctx.font = '700 164px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('10', 131, 134);

  const goldGrad = ctx.createLinearGradient(0, 48, 0, 208);
  goldGrad.addColorStop(0, '#f4dc9c');
  goldGrad.addColorStop(0.5, '#d5af5d');
  goldGrad.addColorStop(1, '#9c7834');
  ctx.fillStyle = goldGrad;
  ctx.fillText('10', 128, 130);

  return finalizeTexture(canvas, tracker, anisotropy, 1, 1, true);
}

/**
 * Four Seasons Hotel / 30 Park Place: RAMSA pale Indiana limestone with fluted pilasters
 * and dark oiled-bronze recessed casement windows.
 */
export function createFourSeasonsLimestoneTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#e7ddc9';
  ctx.fillRect(0, 0, 512, 512);

  // Vertical pilaster grooves
  for (let x = 0; x < 512; x += 256) {
    ctx.fillStyle = '#ede4d3';
    ctx.fillRect(x, 0, 38, 512);
    ctx.fillStyle = 'rgba(130, 118, 100, 0.22)';
    ctx.fillRect(x + 10, 0, 4, 512);
    ctx.fillRect(x + 22, 0, 4, 512);
    ctx.fillStyle = '#ede4d3';
    ctx.fillRect(x + 218, 0, 38, 512);
  }

  const rows = 4;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r += 1) {
    const y0 = r * rowH;

    // Classical cornice / belt course
    ctx.fillStyle = '#efe7d7';
    ctx.fillRect(0, y0, 512, 10);
    ctx.fillStyle = '#cbbca3';
    ctx.fillRect(0, y0 + 10, 512, 4);

    for (const bx of [54, 310]) {
      const bw = 148;
      // Dark bronze frame + Juliette balcony bar
      ctx.fillStyle = '#292420';
      ctx.fillRect(bx, y0 + 22, bw, 88);

      const glassGrad = ctx.createLinearGradient(bx, y0 + 26, bx, y0 + 106);
      glassGrad.addColorStop(0, '#44596b');
      glassGrad.addColorStop(0.5, '#68849c');
      glassGrad.addColorStop(1, '#314252');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(bx + 5, y0 + 27, bw - 10, 78);

      // Bronze French casement mullions
      ctx.fillStyle = '#26211d';
      ctx.fillRect(bx + bw * 0.5 - 2, y0 + 26, 4, 80);
      ctx.fillRect(bx + 4, y0 + 58, bw - 8, 4);
      // Lower Juliette rail
      ctx.fillStyle = '#1f1b18';
      ctx.fillRect(bx + 2, y0 + 82, bw - 4, 4);
      for (let gx = bx + 14; gx < bx + bw - 10; gx += 14) {
        ctx.fillRect(gx, y0 + 82, 2, 24);
      }
    }
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * Walkable Through-Block Public Plaza Park banded medium-gray & silvery granite pavers.
 */
export function createPlazaPaverTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#9ca1a6';
  ctx.fillRect(0, 0, 512, 512);

  const bandH = 64;
  for (let row = 0; row < 8; row += 1) {
    const y = row * bandH;
    const isLightBand = row % 4 === 0;
    ctx.fillStyle = isLightBand ? '#b9bec2' : row % 2 === 0 ? '#93989e' : '#8a8f95';
    ctx.fillRect(0, y, 512, bandH);

    // Subtle granite speckle
    for (let x = 0; x < 512; x += 12) {
      ctx.fillStyle = (x + row * 7) % 3 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(30,34,40,0.08)';
      ctx.fillRect(x, y + ((x * 5) % bandH), 3, 2);
    }

    ctx.fillStyle = 'rgba(48, 52, 58, 0.38)';
    ctx.fillRect(0, y, 512, 2);
    const shift = (row % 2) * 64;
    for (let x = shift; x < 512; x += 128) {
      ctx.fillRect(x, y, 2, bandH);
    }
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * The Woolworth Building: creamy-ivory glazed architectural terracotta piers,
 * Gothic tracery window arches, and gold-on-cobalt-blue glazed spandrel panels.
 */
export function createWoolworthTerracottaTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#ece4d0';
  ctx.fillRect(0, 0, 512, 512);

  // Continuous beveled Gothic vertical piers
  const pierCols = [0, 128, 256, 384];
  for (const px of pierCols) {
    // Pier core
    ctx.fillStyle = '#f2ebd9';
    ctx.fillRect(px + 2, 0, 34, 512);
    // Bevel shadow strips creating Gothic depth
    ctx.fillStyle = '#cfc4ac';
    ctx.fillRect(px + 36, 0, 6, 512);
    ctx.fillStyle = '#d7ccb4';
    ctx.fillRect(px, 0, 4, 512);
  }

  const rows = 4;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r += 1) {
    const y0 = r * rowH;

    for (const px of pierCols) {
      const wx = px + 44;
      const ww = 76;

      // Cobalt-blue & gold Gothic glazed spandrel panel below each floor's window
      ctx.fillStyle = '#1f3b6d';
      ctx.fillRect(wx, y0 + 2, ww, 30);

      // Gold tracery foilwork over cobalt blue
      ctx.strokeStyle = '#cda74a';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx + 4, y0 + 5, ww - 8, 24);
      ctx.beginPath();
      ctx.arc(wx + ww * 0.3, y0 + 17, 7, 0, Math.PI * 2);
      ctx.arc(wx + ww * 0.7, y0 + 17, 7, 0, Math.PI * 2);
      ctx.stroke();

      // Recessed Gothic window void
      ctx.fillStyle = '#242a31';
      ctx.fillRect(wx, y0 + 34, ww, 88);

      const glassGrad = ctx.createLinearGradient(wx, y0 + 36, wx, y0 + 118);
      glassGrad.addColorStop(0, '#465d73');
      glassGrad.addColorStop(0.55, '#64809a');
      glassGrad.addColorStop(1, '#2b3947');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(wx + 5, y0 + 40, ww - 10, 78);

      // Cream terracotta center mullion + pointed cusp arch accent
      ctx.fillStyle = '#e5dcc5';
      ctx.fillRect(wx + ww * 0.5 - 3, y0 + 34, 6, 88);
      ctx.fillStyle = '#f2ebd9';
      ctx.beginPath();
      ctx.moveTo(wx, y0 + 34);
      ctx.lineTo(wx + ww * 0.25, y0 + 44);
      ctx.lineTo(wx + ww * 0.5, y0 + 34);
      ctx.lineTo(wx + ww * 0.75, y0 + 44);
      ctx.lineTo(wx + ww, y0 + 34);
      ctx.closePath();
      ctx.fill();
    }
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * 225 Broadway (Transportation Building): tan-buff brick and pale limestone trim bands.
 */
export function createTransportationFacadeTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#c5aa85';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle brick horizontal lines
  for (let y = 0; y < 512; y += 16) {
    ctx.fillStyle = 'rgba(110, 82, 52, 0.14)';
    ctx.fillRect(0, y, 512, 2);
  }

  const rows = 4;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r += 1) {
    const y0 = r * rowH;
    // Limestone belt band
    ctx.fillStyle = '#ded1bc';
    ctx.fillRect(0, y0, 512, 12);

    for (let x = 22; x < 500; x += 98) {
      ctx.fillStyle = '#e3d8c5';
      ctx.fillRect(x - 4, y0 + 22, 68, 86);
      ctx.fillStyle = '#333b44';
      ctx.fillRect(x, y0 + 26, 60, 78);
      ctx.fillStyle = '#60768a';
      ctx.fillRect(x + 4, y0 + 30, 24, 70);
      ctx.fillRect(x + 32, y0 + 30, 24, 70);
    }
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * St. Peter's Church (22 Barclay St): pale gray Greek Revival Quincy granite ashlar.
 */
export function createStPetersGraniteTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#a0a4a8';
  ctx.fillRect(0, 0, 512, 512);

  const courseH = 64;
  for (let row = 0; row < 8; row += 1) {
    const y = row * courseH;
    const tone = (row % 3) * 6 - 6;
    ctx.fillStyle = `rgb(${158 + tone}, ${162 + tone}, ${166 + tone})`;
    ctx.fillRect(0, y, 512, courseH);

    // Granite speckle
    for (let i = 0; i < 90; i += 1) {
      const sx = (i * 53 + row * 17) % 512;
      const sy = y + ((i * 29) % courseH);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(40,44,48,0.2)' : 'rgba(235,238,240,0.2)';
      ctx.fillRect(sx, sy, 2, 2);
    }

    ctx.fillStyle = 'rgba(55, 58, 62, 0.36)';
    ctx.fillRect(0, y, 512, 2);
    const offset = row % 2 === 0 ? 0 : 128;
    for (let x = offset; x < 512; x += 256) {
      ctx.fillRect(x, y, 2, courseH);
    }
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * 90 Church Street (Federal Office Building): stripped-classical pale limestone + vertical window slots.
 */
export function createFederalLimestoneTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#cdc8bc';
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 28; x < 512; x += 64) {
    ctx.fillStyle = '#333b44';
    ctx.fillRect(x, 0, 26, 512);
    ctx.fillStyle = '#4e6378';
    ctx.fillRect(x + 4, 0, 18, 512);

    // Recessed metal spandrel bars
    ctx.fillStyle = '#6d6960';
    for (let y = 0; y < 512; y += 128) {
      ctx.fillRect(x, y, 26, 36);
    }
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * 7 World Trade Center: high-reflectivity blue-silver curtain wall glass with crisp spandrels.
 */
export function createSevenWtcGlassTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  const bg = ctx.createLinearGradient(0, 0, 512, 512);
  bg.addColorStop(0, '#6a8fb3');
  bg.addColorStop(0.5, '#9ec1de');
  bg.addColorStop(1, '#587898');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 128) {
    ctx.fillStyle = '#3b5169';
    ctx.fillRect(0, y, 512, 16);
    ctx.fillStyle = '#d3e4f2';
    ctx.fillRect(0, y + 16, 512, 4);
  }
  for (let x = 0; x < 512; x += 64) {
    ctx.fillStyle = 'rgba(225, 240, 255, 0.25)';
    ctx.fillRect(x, 0, 3, 512);
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * NYC asphalt roadway texture with fine aggregate grain and subtle lane wear.
 */
export function createAsphaltRoadTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#2f3237';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4200; i += 1) {
    const px = (i * 173) % 512;
    const py = (i * 293) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(215, 220, 225, 0.08)' : 'rgba(12, 14, 18, 0.16)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Subtle longitudinal tire tracks
  ctx.fillStyle = 'rgba(20, 22, 25, 0.16)';
  ctx.fillRect(0, 140, 512, 56);
  ctx.fillRect(0, 316, 512, 56);

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * Manhattan brushed concrete sidewalk flags with recessed expansion joints.
 */
export function createSidewalkTexture(
  tracker: ResourceTracker,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#a3a5a6';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i += 1) {
    const px = (i * 139) % 512;
    const py = (i * 257) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(235, 238, 240, 0.1)' : 'rgba(65, 68, 72, 0.1)';
    ctx.fillRect(px, py, 2, 2);
  }

  ctx.strokeStyle = 'rgba(54, 58, 62, 0.45)';
  ctx.lineWidth = 4;
  for (let p = 0; p <= 512; p += 128) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }

  return finalizeTexture(canvas, tracker, anisotropy, repeatX, repeatY);
}

/**
 * Crisp NYC street signage, ONE WAY plaques, and awning typography.
 */
export function createStreetSignTexture(
  tracker: ResourceTracker,
  label: string,
  backgroundColor: string,
  textColor: string,
  anisotropy: number,
  subtitle?: string,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 160);
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = textColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (subtitle) {
    ctx.font = '700 44px "Space Grotesk", Arial, sans-serif';
    ctx.fillText(label, 256, 62);
    ctx.font = '600 26px "Space Grotesk", Arial, sans-serif';
    ctx.fillText(subtitle, 256, 114);
  } else {
    ctx.font = '700 54px "Space Grotesk", Arial, sans-serif';
    ctx.fillText(label, 256, 82);
  }

  return finalizeTexture(canvas, tracker, anisotropy, 1, 1, false);
}
