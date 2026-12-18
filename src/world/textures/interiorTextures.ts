import type { ResourceTracker } from '@/world/core/ResourceTracker';
import {
  createPixelCanvas,
  ditherRect,
  finalizePixelTexture,
  hash2d,
  px,
  rect,
  stippleRect,
} from '@/world/core/PixelArtCanvas';

// ---------------------------------------------------------------------------
// Woolworth Building Lobby — Skyros marble, Byzantine mosaic, skylight & bronze
// ---------------------------------------------------------------------------

export function createSkyrosMarbleTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#dfd0b5', '#d2be9c', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#eadcc4', '#c5af89', '#efe5d0'], 0.2, 401);

  // Diagonal veined Greek Skyros marble bands (amber, rose-taupe, warm cream)
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const wave = Math.sin((x + y * 0.75) * 0.16) + Math.cos((x * 0.45 - y) * 0.22) * 0.6;
      if (wave > 1.05) {
        px(ctx, x, y, '#9b7b58');
      } else if (wave > 0.85) {
        px(ctx, x, y, '#ba9d76');
      } else if (wave < -1.18) {
        px(ctx, x, y, '#f4ecdb');
      }
    }
  }

  // Subtle ashlar stone panel joints
  for (const gy of [0, 32]) {
    rect(ctx, 0, gy, 64, 1, '#9b8667');
  }
  for (const gx of [0, 32]) {
    rect(ctx, gx, 0, 1, 64, '#a6906f');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createWoolworthMosaicFloorTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#d9cbb0', '#c8b493', 0.4);

  // Outer inlaid emerald & terracotta mosaic border
  rect(ctx, 0, 0, 64, 64, '#24453d');
  rect(ctx, 3, 3, 58, 58, '#c79f4e');
  rect(ctx, 5, 5, 54, 54, '#e2d5bd');
  rect(ctx, 9, 9, 46, 46, '#7a4534');
  rect(ctx, 11, 11, 42, 42, '#d8cab0');

  // Central octagonal diamond motif
  for (let y = 16; y < 48; y += 1) {
    for (let x = 16; x < 48; x += 1) {
      const manhattan = Math.abs(x - 31.5) + Math.abs(y - 31.5);
      if (manhattan < 6) {
        px(ctx, x, y, '#c79f4e');
      } else if (manhattan < 11) {
        px(ctx, x, y, '#294e45');
      } else if (manhattan < 13) {
        px(ctx, x, y, '#9b6c39');
      }
    }
  }
  stippleRect(ctx, 0, 0, 64, 64, ['#eadfc9', '#b8a280'], 0.14, 419);
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createByzantineVaultMosaicTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#274568', '#1d3552', 0.5);

  // Shimmering tesserae grid of gold, emerald, cobalt, and ivory glass tile
  for (let y = 0; y < 64; y += 4) {
    for (let x = 0; x < 64; x += 4) {
      const r = hash2d(x, y, 433);
      let tile: string;
      if (r < 0.24) tile = '#23594d';
      else if (r < 0.44) tile = '#2e5178';
      else if (r < 0.62) tile = '#e2bf63';
      else if (r < 0.78) tile = '#efe3c1';
      else tile = '#b68934';
      rect(ctx, x, y, 3, 3, tile);
      px(ctx, x, y, '#f8e6a8');
    }
  }

  // Diagonal gilded rib lattice across the vault
  for (let i = 0; i < 64; i += 1) {
    rect(ctx, i, i, 2, 2, '#e2b955');
    rect(ctx, 62 - i, i, 2, 2, '#c89b3b');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createGothicSkylightTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#f2d080', '#e8ba5f', 0.45);
  ditherRect(ctx, 6, 6, 52, 52, '#fae2a2', '#f0cf7b', 0.4);
  rect(ctx, 18, 18, 28, 28, '#fff0c4');

  // Sapphire & emerald leaded border medallions
  for (const offset of [2, 54]) {
    rect(ctx, offset, 8, 8, 48, '#2b5d8c');
    rect(ctx, 8, offset, 48, 8, '#2d6856');
  }
  rect(ctx, 2, 2, 8, 8, '#b94435');
  rect(ctx, 54, 2, 8, 8, '#b94435');
  rect(ctx, 2, 54, 8, 8, '#b94435');
  rect(ctx, 54, 54, 8, 8, '#b94435');

  // Dark lead cames & Gothic cross tracery
  for (const line of [0, 16, 31, 32, 48, 63]) {
    rect(ctx, line, 0, 1, 64, '#2c251d');
    rect(ctx, 0, line, 64, 1, '#2c251d');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createBronzeElevatorTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(48, 64);
  ditherRect(ctx, 0, 0, 48, 64, '#4d3a23', '#3b2b18', 0.5);

  // Outer gilded frame
  rect(ctx, 0, 0, 48, 64, '#2c2013');
  rect(ctx, 2, 2, 44, 60, '#785a2e');
  rect(ctx, 4, 4, 40, 56, '#48351e');

  // Twin elevator leaves with recessed coffered panels
  for (const doorX of [5, 25]) {
    ditherRect(ctx, doorX, 5, 18, 54, '#5c4324', '#4a351c', 0.45);
    rect(ctx, doorX + 3, 9, 12, 18, '#382815');
    rect(ctx, doorX + 4, 10, 10, 16, '#6e522c');
    rect(ctx, doorX + 3, 31, 12, 23, '#382815');
    rect(ctx, doorX + 4, 32, 10, 21, '#684c27');
    rect(ctx, doorX + 8, 9, 2, 45, '#b89042');
  }

  // Center seam & Gothic top transom grille
  rect(ctx, 23, 4, 2, 56, '#1f160d');
  for (let gx = 6; gx < 42; gx += 4) {
    rect(ctx, gx, 6, 2, 5, '#d5af57');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

// ---------------------------------------------------------------------------
// 10 Barclay Street Lobby — Aquamarina marble, chiseled limestone & Tamo wood
// ---------------------------------------------------------------------------

export function createAquamarinaFloorTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#7ea0a2', '#6b8c8e', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#96b8ba', '#567577', '#a8c6c7'], 0.22, 461);

  // Subtle white-gold aquamarine veining
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const v = Math.sin(x * 0.21 + Math.cos(y * 0.14) * 2.1);
      if (v > 0.9) px(ctx, x, y, '#c8dbda');
      else if (v < -0.92) px(ctx, x, y, '#476366');
    }
  }

  // Hand-crafted warm cream & brass mosaic stone border
  rect(ctx, 0, 0, 64, 2, '#d8c9ab');
  rect(ctx, 0, 62, 64, 2, '#d8c9ab');
  rect(ctx, 0, 0, 2, 64, '#d8c9ab');
  rect(ctx, 62, 0, 2, 64, '#d8c9ab');
  rect(ctx, 31, 0, 1, 64, '#526e70');
  rect(ctx, 0, 31, 64, 1, '#526e70');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createChiseledLimestoneTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#dfd3bc', '#d1c2a5', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#ece2cf', '#bfa989', '#c9b798'], 0.24, 487);

  // Horizontal French chiseled masonry courses
  for (let y = 0; y < 64; y += 16) {
    rect(ctx, 0, y, 64, 1, '#ab987a');
    rect(ctx, 0, y + 1, 64, 1, '#ece3d2');
    const stagger = (y / 16) % 2 === 0 ? 0 : 16;
    for (let x = stagger; x < 64; x += 32) {
      rect(ctx, x, y, 1, 16, '#b09d7f');
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createTamoWoodTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#a6713d', '#8e5c2e', 0.48);

  // Swirling Japanese Tamo & teak wood figure
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const grain = Math.sin(x * 0.14 + Math.sin(y * 0.28) * 1.8) + Math.cos(y * 0.12) * 0.4;
      if (grain > 0.72) px(ctx, x, y, '#c48d52');
      else if (grain < -0.78) px(ctx, x, y, '#6b4220');
    }
  }
  // Vertical teak slat joints
  for (const gx of [0, 16, 32, 48]) {
    rect(ctx, gx, 0, 1, 64, '#563317');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

// ---------------------------------------------------------------------------
// Four Seasons Hotel Lobby — Tidal wave marble, travertine, dark oak & books
// ---------------------------------------------------------------------------

export function createTidalMarbleTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#d8d3cb', '#cbc5bb', 0.45);
  stippleRect(ctx, 0, 0, 64, 64, ['#e4dfd7', '#beb7ac'], 0.15, 503);

  // Continuous horizontally-mirrored (bookmatched) flowing S-curve marble vein ribbons
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const symX = Math.abs(x - 31.5);
      const warp =
        Math.sin((symX / 32) * Math.PI * 2) * 5.2 + Math.sin((symX / 32) * Math.PI * 4 + 0.9) * 1.6;
      const bandPhase = ((y + warp) / 64) * Math.PI * 6;
      const v =
        Math.sin(bandPhase) +
        Math.sin(bandPhase * 2.0 + 0.7) * 0.32 +
        (hash2d(x, y, 509) - 0.5) * 0.18;
      if (v > 0.92) px(ctx, x, y, '#58534d');
      else if (v > 0.58) px(ctx, x, y, '#8f897f');
      else if (v > 0.34) px(ctx, x, y, '#b3ada3');
      else if (v < -0.78) px(ctx, x, y, '#ebe6de');
    }
  }
  // Subtle bookmatch center & slab edge seams
  rect(ctx, 31, 0, 1, 64, '#a8a298');
  rect(ctx, 0, 0, 1, 64, '#a8a298');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createTravertineFloorTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#c7b8a0', '#b7a68d', 0.46);
  stippleRect(ctx, 0, 0, 64, 64, ['#d6c8b2', '#9e8d74', '#dfd3be'], 0.2, 521);

  for (let y = 0; y < 64; y += 4) {
    if (hash2d(0, y, 523) > 0.5) {
      rect(ctx, 0, y, 64, 1, '#a6957c');
    }
  }
  rect(ctx, 0, 0, 64, 1, '#8c7c65');
  rect(ctx, 0, 32, 64, 1, '#8c7c65');
  rect(ctx, 0, 0, 1, 64, '#8c7c65');
  rect(ctx, 32, 0, 1, 64, '#8c7c65');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createDarkOakTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(48, 48);
  ditherRect(ctx, 0, 0, 48, 48, '#3b2c22', '#2f221a', 0.5);
  for (let y = 0; y < 48; y += 1) {
    for (let x = 0; x < 48; x += 1) {
      if (Math.sin(x * 0.45 + y * 0.08) > 0.8) {
        px(ctx, x, y, '#4f3b2e');
      } else if (hash2d(x, y, 541) < 0.08) {
        px(ctx, x, y, '#241912');
      }
    }
  }
  for (const gx of [0, 16, 32]) {
    rect(ctx, gx, 0, 1, 48, '#1e1510');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createGildedBooksTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 48);
  rect(ctx, 0, 0, 64, 48, '#291f17');

  const spinePalette = ['#d8b25c', '#e6c879', '#b88c3b', '#f0dc9d', '#9e7631', '#c7a048'] as const;
  for (let shelfY = 2; shelfY < 46; shelfY += 15) {
    rect(ctx, 0, shelfY + 12, 64, 2, '#5e462d');
    let bx = 2;
    while (bx < 60) {
      const w = 2 + Math.floor(hash2d(bx, shelfY, 563) * 3);
      const h = 8 + Math.floor(hash2d(bx, shelfY, 569) * 4);
      const color =
        spinePalette[
          Math.floor(hash2d(bx, shelfY, 577) * spinePalette.length) % spinePalette.length
        ];
      rect(ctx, bx, shelfY + (12 - h), w, h, color);
      px(ctx, bx, shelfY + (12 - h) + 2, '#fff0c4');
      bx += w + 1;
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

// ---------------------------------------------------------------------------
// St. Peter's Roman Catholic Church — Plaster, marble, altarpiece & stained glass
// ---------------------------------------------------------------------------

export function createChurchPlasterTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#efe5cf', '#e3d5b8', 0.4);
  stippleRect(ctx, 0, 0, 64, 64, ['#f7f0e1', '#cfc0a1'], 0.16, 601);

  // Classical recessed panel frame & subtle molding
  rect(ctx, 0, 0, 64, 2, '#c5b493');
  rect(ctx, 0, 62, 64, 2, '#c5b493');
  rect(ctx, 6, 6, 52, 52, '#d6c6a7');
  rect(ctx, 8, 8, 48, 48, '#ede2ca');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createCheckeredMarbleFloorTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      const dark = (row + col) % 2 === 1;
      const x = col * 32;
      const y = row * 32;
      if (dark) {
        ditherRect(ctx, x, y, 32, 32, '#3d3f44', '#2f3136', 0.45);
        stippleRect(ctx, x, y, 32, 32, ['#585c63', '#24262a'], 0.18, 613 + row * 7 + col);
      } else {
        ditherRect(ctx, x, y, 32, 32, '#e2d8c5', '#d4c7af', 0.45);
        stippleRect(ctx, x, y, 32, 32, ['#f0e9da', '#b9ab92'], 0.18, 631 + row * 7 + col);
      }
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

export function createCrucifixionAltarpieceTexture(tracker: ResourceTracker) {
  const { canvas, ctx } = createPixelCanvas(48, 64);

  // Ornate gilded Beaux-Arts outer frame
  rect(ctx, 0, 0, 48, 64, '#7d5c20');
  rect(ctx, 2, 2, 44, 60, '#d8b04f');
  rect(ctx, 4, 4, 40, 56, '#9c752b');
  rect(ctx, 5, 5, 38, 54, '#241c18');

  // Dramatic twilight sky gradient inside altarpiece
  ditherRect(ctx, 6, 6, 36, 18, '#262f45', '#1b2030', 0.55);
  ditherRect(ctx, 6, 24, 36, 14, '#5a3a31', '#382a33', 0.5);
  ditherRect(ctx, 6, 38, 36, 20, '#36271f', '#241a15', 0.55);

  // Warm glowing halo behind the cross
  for (let y = 12; y < 38; y += 1) {
    for (let x = 12; x < 36; x += 1) {
      const dist = Math.hypot(x - 24, y - 24);
      if (dist < 10) {
        px(ctx, x, y, dist < 5 ? '#f5d27a' : '#b8883c');
      }
    }
  }

  // Cross silhouette & central draped figure suggestion
  rect(ctx, 23, 12, 2, 34, '#3a2216');
  rect(ctx, 13, 21, 22, 2, '#3a2216');
  rect(ctx, 22, 23, 4, 10, '#d6bda0');
  rect(ctx, 15, 22, 7, 2, '#cbb092');
  rect(ctx, 26, 22, 7, 2, '#cbb092');
  rect(ctx, 22, 30, 4, 4, '#ede6d8');
  rect(ctx, 23, 34, 2, 8, '#c7ab8e');

  // Flanking robed figures below in muted crimson & ultramarine
  rect(ctx, 11, 38, 6, 15, '#7a2528');
  rect(ctx, 12, 35, 4, 3, '#d4b89c');
  rect(ctx, 31, 38, 6, 15, '#25446f');
  rect(ctx, 32, 35, 4, 3, '#d4b89c');
  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}

export function createStainedGlassWindowTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
) {
  const { canvas, ctx } = createPixelCanvas(32, 64);
  rect(ctx, 0, 0, 32, 64, '#1b1d24');

  // Jewel-toned ruby, sapphire, emerald & amber gothic lancet
  ditherRect(ctx, 3, 4, 26, 56, '#234a8a', '#1b3668', 0.48);
  rect(ctx, 9, 10, 14, 42, '#9e262b');
  rect(ctx, 12, 14, 8, 34, '#e6b84c');
  rect(ctx, 14, 18, 4, 26, '#fff0b3');

  // Upper rose medallion
  rect(ctx, 10, 6, 12, 10, '#2a6f5b');
  rect(ctx, 13, 8, 6, 6, '#f4cf6a');

  // Dark lead frame mullions
  for (const ly of [0, 16, 32, 48, 63]) {
    rect(ctx, 0, ly, 32, 2, '#1f1c19');
  }
  rect(ctx, 15, 0, 2, 64, '#1f1c19');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY, { clamp: true });
}

export function createCrimsonCarpetTexture(tracker: ResourceTracker, repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  ditherRect(ctx, 0, 0, 32, 32, '#6b1820', '#541118', 0.5);
  stippleRect(ctx, 0, 0, 32, 32, ['#822129', '#450d13'], 0.18, 677);

  // Woven gold side border runners
  rect(ctx, 1, 0, 2, 32, '#c79f4e');
  rect(ctx, 29, 0, 2, 32, '#c79f4e');
  rect(ctx, 4, 0, 1, 32, '#9c7833');
  rect(ctx, 27, 0, 1, 32, '#9c7833');
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}
