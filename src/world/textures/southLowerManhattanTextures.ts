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

// ---------------------------------------------------------------------------
// St. Paul's Chapel (Trinity Parish, 1766) — Schist, brownstone, steeple & glass
// ---------------------------------------------------------------------------

export function createStPaulsSchistTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#7d7870', '#69645c', 0.48);

  // Irregular Manhattan mica-schist fieldstone ashlar blocks
  const palette = ['#8f8778', '#756f66', '#9b8b72', '#645f59', '#837b6c'] as const;
  for (let row = 0; row < 8; row += 1) {
    const y = row * 8;
    const offset = row % 2 === 0 ? 0 : 6;
    let x = -offset;
    while (x < 64) {
      const w = 10 + Math.floor(hash2d(x + 20, y, 613) * 8);
      const tone = palette[Math.floor(hash2d(x + 20, y, 617) * palette.length) % palette.length];
      rect(ctx, Math.max(0, x + 1), y + 1, Math.min(w - 1, 64 - Math.max(0, x + 1)), 6, tone);
      // Occasional subtle mica glint
      if (hash2d(x + 20, y, 619) > 0.72) {
        px(ctx, Math.max(0, x + 3), y + 3, '#b5ada0');
      }
      x += w;
    }
    rect(ctx, 0, y, 64, 1, '#4f4a44');
  }
  stippleRect(ctx, 0, 0, 64, 64, ['#a49a89', '#57524c'], 0.14, 631);
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createStPaulsBrownstoneTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  ditherRect(ctx, 0, 0, 48, 48, '#93604a', '#7e4e3a', 0.45);
  stippleRect(ctx, 0, 0, 48, 48, ['#a8725a', '#693d2d', '#875743'], 0.22, 641);

  for (let y = 0; y < 48; y += 12) {
    rect(ctx, 0, y, 48, 1, '#5d3729');
    rect(ctx, 0, y + 1, 48, 1, '#aa765f');
    const stagger = (y / 12) % 2 === 0 ? 0 : 12;
    for (let x = stagger; x < 48; x += 24) {
      rect(ctx, x, y, 1, 12, '#633c2e');
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createStPaulsSteepleTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  ditherRect(ctx, 0, 0, 48, 48, '#eae3d2', '#ddd4bf', 0.42);
  stippleRect(ctx, 0, 0, 48, 48, ['#f5f0e2', '#c8beaa'], 0.14, 647);

  // Classic colonial Georgian painted wood clapboard & panel seams
  for (let y = 0; y < 48; y += 6) {
    rect(ctx, 0, y, 48, 1, '#bfb5a0');
    rect(ctx, 0, y + 1, 48, 1, '#f4eee0');
  }
  rect(ctx, 0, 0, 2, 48, '#d4cab5');
  rect(ctx, 46, 0, 2, 48, '#d4cab5');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createStPaulsWindowTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(32, 48);
  // Brownstone surround & dark reveal
  rect(ctx, 0, 0, 32, 48, '#8a5943');
  rect(ctx, 3, 4, 26, 42, '#5a4332');
  // Arched Georgian glass opening filled with warm dusk amber
  rect(ctx, 6, 12, 20, 31, '#d99e4b');
  ditherRect(ctx, 6, 12, 20, 31, '#f2ca78', '#c4863c', 0.42);
  rect(ctx, 8, 8, 16, 4, '#f0c46f');
  rect(ctx, 11, 6, 10, 2, '#f7d996');

  // Crisp ivory wooden Georgian muntin grid
  for (const mx of [12, 19]) {
    rect(ctx, mx, 6, 1, 37, '#e8dfd0');
  }
  for (const my of [12, 20, 28, 36]) {
    rect(ctx, 6, my, 20, 1, '#e8dfd0');
  }
  rect(ctx, 5, 43, 22, 3, '#c8b8a0');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

// ---------------------------------------------------------------------------
// World Trade Center Plaza — Oculus, PAC NYC, 3 WTC & 4 WTC
// ---------------------------------------------------------------------------

export function createOculusSteelTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  ditherRect(ctx, 0, 0, 48, 48, '#f0f2f5', '#e2e7ed', 0.4);
  stippleRect(ctx, 0, 0, 48, 48, ['#ffffff', '#cbd3dc'], 0.14, 653);

  // Clean structural painted steel rib seams
  for (let y = 0; y < 48; y += 12) {
    rect(ctx, 0, y, 48, 1, '#bcc5cf');
  }
  rect(ctx, 0, 0, 1, 48, '#b4bec9');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createPacMarbleTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  ditherRect(ctx, 0, 0, 48, 48, '#e8dcc6', '#d8cab0', 0.44);

  // Horizontal bookmatched Estremoz marble veins laminated inside glass panels
  for (let y = 0; y < 48; y += 1) {
    for (let x = 0; x < 48; x += 1) {
      const symX = Math.abs(x - 23.5);
      const vein = Math.sin(symX * 0.25 + y * 0.14) + Math.cos(y * 0.35 - symX * 0.1) * 0.45;
      if (vein > 1.05) px(ctx, x, y, '#b8a68d');
      else if (vein < -0.95) px(ctx, x, y, '#f7f0e2');
    }
  }
  // Translucent panel grid joints
  for (let y = 0; y < 48; y += 12) {
    rect(ctx, 0, y, 48, 1, '#9c8c75');
  }
  for (let x = 0; x < 48; x += 16) {
    rect(ctx, x, 0, 1, 48, '#9c8c75');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createWtc3GlassTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#566f85', '#465c70', 0.45);

  // Curtain wall mullions & horizontal slab bands
  for (let y = 0; y < 64; y += 8) {
    rect(ctx, 0, y, 64, 2, '#92a2b2');
    for (let x = 0; x < 64; x += 8) {
      if (hash2d(x, y, 661) > 0.62) {
        ditherRect(ctx, x + 1, y + 2, 6, 5, '#e8c488', '#6b869e', 0.42);
      }
      rect(ctx, x, y, 1, 8, '#778899');
    }
  }

  // Richard Rogers signature external diagonal steel K-bracing lattice
  for (let i = 0; i < 32; i += 1) {
    rect(ctx, i, i * 2, 2, 2, '#c8d1db');
    rect(ctx, 62 - i, i * 2, 2, 2, '#c8d1db');
    rect(ctx, i, 62 - i * 2, 2, 2, '#b0bcc7');
    rect(ctx, 62 - i, 62 - i * 2, 2, 2, '#b0bcc7');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createWtc4GlassTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#627688', '#526576', 0.42);

  // Minimalist vertical silver-slate reflective glass ribbons
  for (let x = 0; x < 64; x += 8) {
    const shade = x % 16 === 0 ? '#748899' : '#586c7e';
    rect(ctx, x + 1, 0, 6, 64, shade);
    rect(ctx, x, 0, 1, 64, '#90a2b2');
  }
  for (let y = 0; y < 64; y += 8) {
    rect(ctx, 0, y, 64, 1, '#445566');
    for (let x = 0; x < 64; x += 8) {
      if (hash2d(x, y, 673) > 0.66) {
        ditherRect(ctx, x + 1, y + 1, 6, 6, '#e2c28e', '#748899', 0.45);
      }
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

// ---------------------------------------------------------------------------
// Canyon of Heroes — Black steel skyscrapers & neoclassical Equitable granite
// ---------------------------------------------------------------------------

export function createBlackSteelTowerTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#24272d', '#1c1f24', 0.48);

  // Matte-black structural steel spandrels & piers framing deep dusk glass
  for (let y = 0; y < 64; y += 8) {
    rect(ctx, 0, y, 64, 3, '#17191d');
    for (let x = 0; x < 64; x += 8) {
      const lit = hash2d(x, y, 683);
      if (lit > 0.68) {
        ditherRect(ctx, x + 1, y + 3, 6, 4, '#e6b873', '#8a6b42', 0.45);
      } else if (lit > 0.45) {
        rect(ctx, x + 1, y + 3, 6, 4, '#34404d');
      } else {
        rect(ctx, x + 1, y + 3, 6, 4, '#262f38');
      }
      rect(ctx, x, y, 1, 8, '#14161a');
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createEquitableFacadeTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#cfc5b2', '#beb39e', 0.44);
  stippleRect(ctx, 0, 0, 64, 64, ['#dcd3c2', '#a89d8a'], 0.16, 691);

  // Neoclassical buff granite & brick masonry window bays (120 / 195 Broadway)
  for (let y = 0; y < 64; y += 8) {
    rect(ctx, 0, y, 64, 2, '#b0a591');
    for (let x = 0; x < 64; x += 8) {
      const lit = hash2d(x, y, 697);
      const winColor = lit > 0.62 ? '#e6be78' : lit > 0.35 ? '#4a525e' : '#323842';
      rect(ctx, x + 2, y + 2, 4, 5, winColor);
      rect(ctx, x, y, 1, 8, '#9e937f');
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}
