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

/**
 * Tweed Courthouse (52 Chambers St): Italianate pale Tuckahoe white marble with round-arched windows.
 */
export function createTweedCourthouseTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#ece8de', '#ded9cc', 0.35);
  stippleRect(ctx, 0, 0, 64, 64, ['#f7f4ec', '#c5bfb0'], 0.12, 479);

  for (let row = 0; row < 2; row += 1) {
    const y0 = row * 32;
    rect(ctx, 0, y0, 64, 2, '#f7f4eb');
    rect(ctx, 0, y0 + 2, 64, 1, '#a8a293');
    rect(ctx, 0, y0 + 30, 64, 2, '#b8b1a2');

    for (let x = 4; x < 60; x += 16) {
      // Carved marble architrave hood & recessed Italianate arched window
      rect(ctx, x - 1, y0 + 5, 10, 2, '#f7f4eb');
      rect(ctx, x, y0 + 7, 8, 2, '#b8b1a2');
      rect(ctx, x, y0 + 9, 8, 17, '#8f897a');
      rect(ctx, x + 1, y0 + 9, 6, 16, '#26303b');
      rect(ctx, x + 4, y0 + 9, 1, 16, '#e6e1d5');
      rect(ctx, x + 1, y0 + 16, 6, 1, '#e6e1d5');
      rect(ctx, x - 1, y0 + 26, 10, 2, '#b5ae9e');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 280 Broadway (NYC Department of Buildings / The Sun Building): 1846 Italianate Tuckahoe marble facade.
 */
export function createDobSunBuildingTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#ebe6da', '#dcd6c8', 0.35);
  stippleRect(ctx, 0, 0, 64, 64, ['#f5f1e6', '#bfb8a8'], 0.1, 491);

  // Quoined corner vertical pier seams
  for (let y = 0; y < 64; y += 8) {
    rect(ctx, 0, y, 3, 4, '#f5f1e6');
    rect(ctx, 0, y + 4, 2, 4, '#b5ae9e');
  }

  for (let row = 0; row < 4; row += 1) {
    const y0 = row * 16;
    rect(ctx, 0, y0, 64, 2, '#f5f1e6');
    rect(ctx, 0, y0 + 2, 64, 1, '#aea798');
    for (let x = 5; x < 60; x += 12) {
      // Triangular/segmental pedimented window lintel
      rect(ctx, x + 1, y0 + 3, 6, 1, '#f5f1e6');
      rect(ctx, x, y0 + 4, 8, 1, '#a69f90');
      rect(ctx, x, y0 + 5, 8, 9, '#2a333d');
      rect(ctx, x + 3, y0 + 5, 1, 9, '#ebe6da');
      rect(ctx, x + 1, y0 + 9, 6, 1, '#ebe6da');
      rect(ctx, x - 1, y0 + 14, 10, 1, '#9e9788');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 51 / 49 Chambers Street (Former Emigrant Industrial Savings Bank): 1912 Beaux-Arts warm cream limestone.
 */
export function createEmigrantBankTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#ddd2be', '#cdc0a8', 0.4);
  stippleRect(ctx, 0, 0, 64, 64, ['#ece2cf', '#b0a28b'], 0.14, 521);

  for (let x = 0; x < 64; x += 16) {
    rect(ctx, x, 0, 4, 64, '#eae0cc');
    rect(ctx, x + 3, 0, 1, 64, '#9c8e77');
    for (let y = 0; y < 64; y += 16) {
      rect(ctx, x + 4, y, 12, 3, '#cfc2aa');
      rect(ctx, x + 5, y + 3, 10, 11, '#262b33');
      ditherRect(ctx, x + 6, y + 4, 3, 9, '#44596e', '#2e3e4f', 0.45);
      ditherRect(ctx, x + 11, y + 4, 3, 9, '#44596e', '#2e3e4f', 0.45);
      rect(ctx, x + 9, y + 3, 2, 11, '#2e241b');
      rect(ctx, x + 4, y + 14, 12, 2, '#b0a28b');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Manhattan Municipal Building (1 Centre St): pale Hallowell/Maine granite classical skyscraper piers.
 */
export function createMunicipalBuildingTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#d4cfc5', '#c2bdb2', 0.38);
  stippleRect(ctx, 0, 0, 64, 64, ['#e6e2d8', '#9c968b'], 0.14, 541);

  for (let x = 0; x < 64; x += 16) {
    rect(ctx, x, 0, 4, 64, '#e3dfd6');
    rect(ctx, x + 3, 0, 1, 64, '#8c867b');
    for (let y = 0; y < 64; y += 16) {
      rect(ctx, x + 4, y, 12, 2, '#9e988c');
      rect(ctx, x + 5, y + 2, 10, 12, '#242b33');
      ditherRect(ctx, x + 6, y + 3, 3, 10, '#465b70', '#304050', 0.45);
      ditherRect(ctx, x + 11, y + 3, 3, 10, '#465b70', '#304050', 0.45);
      rect(ctx, x + 9, y + 2, 2, 12, '#e3dfd6');
      rect(ctx, x + 4, y + 14, 12, 2, '#bab4a8');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 26 Federal Plaza (Jacob K. Javits Federal Building):
 * Irregular modernist checkerboard of pale Alabama limestone panels,
 * dark charcoal Minnesota granite panels, and recessed office windows.
 */
export function createJavitsFederalTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#d0ccc4', '#bfbbb2', 0.36);
  stippleRect(ctx, 0, 0, 64, 64, ['#e2dfd8', '#7d7a74'], 0.14, 557);

  for (let row = 0; row < 4; row += 1) {
    const y0 = row * 16;
    rect(ctx, 0, y0, 64, 3, '#dedad2');
    rect(ctx, 0, y0 + 14, 64, 2, '#9e9a92');
    for (let col = 0; col < 4; col += 1) {
      const x0 = col * 16;
      const isDarkPier = (row + col * 2) % 3 === 1 || (row % 2 === 1 && col === 2);
      if (isDarkPier) {
        ditherRect(ctx, x0, y0, 5, 16, '#2c3036', '#1f2228', 0.45);
      } else {
        ditherRect(ctx, x0, y0, 5, 16, '#d4d0c8', '#b8b4ac', 0.35);
      }
      rect(ctx, x0 + 5, y0 + 3, 11, 11, '#1e242c');
      ditherRect(ctx, x0 + 6, y0 + 4, 4, 9, '#46586b', '#2e3c4a', 0.42);
      ditherRect(ctx, x0 + 11, y0 + 4, 4, 9, '#46586b', '#2e3c4a', 0.42);
      rect(ctx, x0 + 10, y0 + 3, 1, 11, '#9ca2aa');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 290 Broadway (Ted Weiss Federal Building):
 * Deer Isle warm grey-pink granite panelized grid with punched aluminum-framed windows.
 */
export function createTedWeissFederalTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#c9beb6', '#b6aaa1', 0.38);
  stippleRect(ctx, 0, 0, 64, 64, ['#dad0c8', '#8f847c'], 0.14, 571);

  for (let row = 0; row < 4; row += 1) {
    const y0 = row * 16;
    rect(ctx, 0, y0, 64, 3, '#d6ccc4');
    rect(ctx, 0, y0 + 14, 64, 2, '#968b83');
    for (let x = 0; x < 64; x += 16) {
      rect(ctx, x, y0, 3, 16, '#d2c8bf');
      rect(ctx, x + 3, y0, 1, 16, '#877d75');
      rect(ctx, x + 4, y0 + 3, 12, 11, '#262d36');
      ditherRect(ctx, x + 5, y0 + 4, 4, 9, '#4a5c6e', '#324252', 0.45);
      ditherRect(ctx, x + 11, y0 + 4, 4, 9, '#4a5c6e', '#324252', 0.45);
      rect(ctx, x + 9, y0 + 3, 2, 11, '#aeb4bc');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 31 Chambers Street (Surrogate's Courthouse / Hall of Records):
 * Pale Hallowell Maine granite Beaux-Arts piers with recessed classical sash bays.
 */
export function createSurrogatesCourtTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#d8d3c9', '#c7c1b5', 0.36);
  stippleRect(ctx, 0, 0, 64, 64, ['#eae6dc', '#9b9589'], 0.14, 587);

  for (let row = 0; row < 2; row += 1) {
    const y0 = row * 32;
    rect(ctx, 0, y0, 64, 3, '#e8e4da');
    rect(ctx, 0, y0 + 29, 64, 3, '#b5afa2');
    for (let x = 2; x < 62; x += 16) {
      rect(ctx, x, y0 + 5, 12, 3, '#eae6dc');
      rect(ctx, x + 1, y0 + 8, 10, 18, '#232a32');
      ditherRect(ctx, x + 2, y0 + 9, 8, 16, '#435568', '#2a3746', 0.42);
      rect(ctx, x + 5, y0 + 9, 2, 16, '#dcd7cd');
      rect(ctx, x + 2, y0 + 16, 8, 1, '#dcd7cd');
      rect(ctx, x, y0 + 26, 12, 2, '#9b9589');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 250 Broadway (Emery Roth 1962 International Style):
 * Dark slate glass curtain wall with crisp vertical silver aluminum mullions & grey metal spandrels.
 */
export function createModernGlassTowerTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#26313d', '#1d252e', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#3a4a5c', '#151b22'], 0.16, 601);

  for (let y0 = 0; y0 < 64; y0 += 16) {
    // Dark charcoal metal spandrel band
    ditherRect(ctx, 0, y0 + 11, 64, 5, '#343b44', '#262b33', 0.4);
    rect(ctx, 0, y0 + 11, 64, 1, '#58626e');
    // Glazed curtain-wall ribbon with cool sky reflection hint
    ditherRect(ctx, 0, y0, 64, 11, '#334659', '#24313f', 0.45);
  }

  // Thin vertical silver aluminum mullions
  for (let x = 0; x < 64; x += 8) {
    rect(ctx, x, 0, 1, 64, '#aeb6bf');
    rect(ctx, x + 1, 0, 1, 64, '#56606b');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * West Broadway historic white marble & limestone towers (Home Life 256, Postal Telegraph 253, etc.).
 */
export function createBroadwayBeauxArtsTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#ebe4d6', '#ddd4c3', 0.36);
  stippleRect(ctx, 0, 0, 64, 64, ['#f5efe3', '#b3aa98'], 0.12, 619);

  for (let x = 0; x < 64; x += 16) {
    rect(ctx, x, 0, 4, 64, '#f2ece0');
    rect(ctx, x + 3, 0, 1, 64, '#a69d8c');
    for (let y = 0; y < 64; y += 16) {
      rect(ctx, x + 4, y, 12, 2, '#f5efe3');
      rect(ctx, x + 5, y + 2, 10, 12, '#242b34');
      ditherRect(ctx, x + 6, y + 3, 3, 10, '#44576b', '#2b3847', 0.42);
      ditherRect(ctx, x + 11, y + 3, 3, 10, '#44576b', '#2b3847', 0.42);
      rect(ctx, x + 9, y + 2, 2, 12, '#e3dccd');
      rect(ctx, x + 4, y + 14, 12, 2, '#b8af9e');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 11–15 Park Place (Park-Murray Building, 1927):
 * Warm buff/tan brick & limestone Art Deco-Renaissance piers with paired sash windows.
 */
export function createParkMurrayFacadeTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#cdb999', '#b8a382', 0.38);
  stippleRect(ctx, 0, 0, 64, 64, ['#deccb0', '#8f7b5d'], 0.14, 631);

  for (let x = 0; x < 64; x += 16) {
    rect(ctx, x, 0, 4, 64, '#d9c8ac');
    rect(ctx, x + 3, 0, 1, 64, '#8a7658');
    for (let y = 0; y < 64; y += 16) {
      rect(ctx, x + 4, y, 12, 2, '#b39e7e');
      rect(ctx, x + 5, y + 2, 10, 12, '#222830');
      ditherRect(ctx, x + 6, y + 3, 3, 10, '#44586c', '#2b3947', 0.44);
      ditherRect(ctx, x + 11, y + 3, 3, 10, '#44586c', '#2b3947', 0.44);
      rect(ctx, x + 9, y + 2, 2, 12, '#cbb899');
      rect(ctx, x + 4, y + 14, 12, 2, '#e3d5bd');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 19 Park Place (Iris Tribeca), 45 Park Place & 30 Warren glass cube:
 * Dark charcoal-bronze mullions framing tall floor-to-ceiling reflective residential glass bays.
 */
export function createIrisGlassTowerTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#24313f', '#1a232e', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#3a4e63', '#121820'], 0.16, 643);

  for (let y0 = 0; y0 < 64; y0 += 16) {
    ditherRect(ctx, 0, y0 + 12, 64, 4, '#282522', '#1c1917', 0.42);
    rect(ctx, 0, y0 + 12, 64, 1, '#6e6459');
    ditherRect(ctx, 0, y0, 64, 12, '#354b60', '#253545', 0.45);
  }

  for (let x = 0; x < 64; x += 16) {
    rect(ctx, x, 0, 2, 64, '#262320');
    rect(ctx, x + 2, 0, 1, 64, '#6e6459');
    rect(ctx, x + 9, 0, 1, 64, '#445463');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 27 Park Place / 111 Church St:
 * Dark slate-charcoal painted brick with rhythmic industrial loft windows & subtle stone sills.
 */
export function createCharcoalBrickLoftTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#45484f', '#363940', 0.4);
  stippleRect(ctx, 0, 0, 64, 64, ['#585c66', '#26292e'], 0.18, 659);

  for (let y = 0; y < 64; y += 8) {
    rect(ctx, 0, y, 64, 1, '#2b2d33');
  }

  for (let x = 0; x < 64; x += 16) {
    for (let y = 0; y < 64; y += 16) {
      rect(ctx, x + 3, y + 2, 10, 11, '#1b2026');
      ditherRect(ctx, x + 4, y + 3, 3, 9, '#3e5266', '#283645', 0.44);
      ditherRect(ctx, x + 9, y + 3, 3, 9, '#3e5266', '#283645', 0.44);
      rect(ctx, x + 7, y + 2, 2, 11, '#2a2c30');
      rect(ctx, x + 3, y + 13, 10, 2, '#696d75');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 101 Warren Street (SOM):
 * Bold pale warm Jura-limestone elongated checkerboard/lacework grid framing recessed glass bays.
 */
export function createWarren101GridTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#d9cfb8', '#c7bca3', 0.36);
  stippleRect(ctx, 0, 0, 64, 64, ['#eae2ce', '#9c9078'], 0.14, 673);

  for (let row = 0; row < 4; row += 1) {
    const y0 = row * 16;
    rect(ctx, 0, y0, 64, 3, '#e3dac5');
    rect(ctx, 0, y0 + 14, 64, 2, '#a69a82');
    for (let col = 0; col < 4; col += 1) {
      const x0 = col * 16;
      const offsetShift = (row % 2) * 8;
      const bayX = (x0 + offsetShift) % 64;
      rect(ctx, bayX, y0, 4, 16, '#dfd6bf');
      rect(ctx, bayX + 4, y0, 1, 16, '#8f836c');
      rect(ctx, bayX + 5, y0 + 3, 11, 11, '#1c232b');
      ditherRect(ctx, bayX + 6, y0 + 4, 4, 9, '#3d5166', '#263442', 0.44);
      ditherRect(ctx, bayX + 11, y0 + 4, 4, 9, '#3d5166', '#263442', 0.44);
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 33 Thomas Street (AT&T Long Lines Building):
 * Completely windowless flame-treated warm pinkish-grey Swedish granite precast panels.
 */
export function createAttLongLinesGraniteTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#aa9c95', '#92847d', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#bfb0a8', '#665b56', '#c9bab2'], 0.22, 683);

  for (let x = 0; x < 64; x += 8) {
    rect(ctx, x, 0, 1, 64, '#453c38');
    rect(ctx, x + 1, 0, 1, 64, '#c4b6af');
  }

  for (let y = 0; y < 64; y += 16) {
    rect(ctx, 0, y, 64, 1, '#544a46');
    rect(ctx, 0, y + 1, 64, 1, '#b5a7a0');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 33 Thomas Street: Matte charcoal-black recessed horizontal intake louver slats (10th & 29th floors).
 */
export function createAttLouverTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#111216', '#0a0b0d', 0.44);
  stippleRect(ctx, 0, 0, 64, 64, ['#1e2128', '#050608'], 0.16, 691);

  for (let y = 0; y < 64; y += 4) {
    rect(ctx, 0, y, 64, 1, '#2d313a');
    rect(ctx, 0, y + 2, 64, 2, '#060709');
  }

  for (let x = 0; x < 64; x += 16) {
    rect(ctx, x, 0, 2, 64, '#24272e');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * 56 Leonard Street (The Jenga Building):
 * Crisp cool-silver/blue modern curtain wall with fine mullions and bright concrete slab lines.
 */
export function createJengaGlassFacadeTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#364d63', '#283b4d', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#587896', '#1c2a38'], 0.16, 709);

  for (let y0 = 0; y0 < 64; y0 += 16) {
    rect(ctx, 0, y0, 64, 2, '#dfe3e8');
    rect(ctx, 0, y0 + 2, 64, 1, '#7c8a99');
    ditherRect(ctx, 0, y0 + 3, 64, 12, '#4b6b8a', '#314961', 0.44);
    rect(ctx, 0, y0 + 15, 64, 1, '#b5bec7');
  }

  for (let x = 0; x < 64; x += 8) {
    rect(ctx, x, 0, 1, 64, '#95a5b5');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * City Hall Park: iconic NYC Parks dark charcoal-slate hexagonal asphalt block pavers.
 */
export function createCityHallHexPaverTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#575f6b', '#4b535e', 0.44);
  stippleRect(ctx, 0, 0, 64, 64, ['#6e7784', '#3b424c'], 0.14, 719);

  // Tile staggered chamfered hexagonal joints on a 16x16 grid
  for (let row = 0; row < 4; row += 1) {
    const y0 = row * 16;
    const xOff = row % 2 === 0 ? 0 : 8;
    for (let col = -1; col <= 4; col += 1) {
      const cx = col * 16 + xOff;
      // Vertical middle edges
      rect(ctx, (cx + 64) % 64, y0 + 4, 1, 8, '#333a44');
      // Subtle light highlight inside paver edge
      rect(ctx, (cx + 65) % 64, y0 + 5, 1, 6, '#6e7784');
      // Diagonal top/bottom chamfer edges forming hex silhouette
      for (let d = 0; d < 4; d += 1) {
        px(ctx, (cx + d + 64) % 64, y0 + 3 - d, '#333a44');
        px(ctx, (cx + 16 - d + 64) % 64, y0 + 3 - d, '#333a44');
        px(ctx, (cx + d + 64) % 64, y0 + 12 + d, '#333a44');
        px(ctx, (cx + 16 - d + 64) % 64, y0 + 12 + d, '#333a44');
      }
      // Top & bottom flat hex edges
      for (let s = 4; s <= 12; s += 1) {
        px(ctx, (cx + s + 64) % 64, y0, '#333a44');
        px(ctx, (cx + s + 64) % 64, y0 + 1, '#6e7784');
      }
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * City Hall ceremonial south forecourt & Brooklyn Bridge–City Hall plaza pale buff-ivory stone slabs.
 */
export function createCityHallForecourtStoneTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#cfc9bc', '#c2bba9', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#ded8cb', '#b0a899'], 0.14, 727);

  for (let row = 0; row < 4; row += 1) {
    const y = row * 16;
    rect(ctx, 0, y, 64, 1, '#9b9485');
    rect(ctx, 0, y + 1, 64, 1, '#ded8cb');
    const stagger = row % 2 === 0 ? 0 : 12;
    for (let x = stagger; x < 64; x += 24) {
      rect(ctx, x, y, 1, 16, '#9b9485');
      rect(ctx, (x + 1) % 64, y + 2, 1, 12, '#ded8cb');
    }
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Rich dark planting mulch bed texture for City Hall Park monuments and shrub rings.
 */
export function createCityHallMulchBedTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#3d2e22', '#302319', 0.46);
  stippleRect(ctx, 0, 0, 64, 64, ['#523e2d', '#283d20', '#241a12'], 0.24, 733);

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Classic MTA Hunter Green painted cast-iron railing & post texture for NYC Subway entrances.
 */
export function createNycSubwayGreenTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#1c4b36', '#143928', 0.44);
  stippleRect(ctx, 0, 0, 64, 64, ['#296348', '#0e291c'], 0.14, 743);

  for (let x = 0; x < 64; x += 8) {
    rect(ctx, x, 0, 1, 64, '#296348');
    rect(ctx, x + 1, 0, 1, 64, '#0f2b1e');
  }

  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Brooklyn Bridge elevated wooden boardwalk promenade plank decking.
 */
export function createBrooklynBridgeWoodDeckTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#9a7a56', '#856746', 0.42);
  stippleRect(ctx, 0, 0, 64, 64, ['#b08f69', '#6b5134'], 0.16, 761);

  for (let x = 0; x < 64; x += 4) {
    rect(ctx, x, 0, 1, 64, '#594128');
    rect(ctx, x + 1, 0, 1, 64, '#ab8a63');
    // Staggered transverse plank joints & iron fastener heads
    const jointY = (x * 7) % 64;
    rect(ctx, x, jointY, 4, 1, '#523b24');
    rect(ctx, x + 1, (jointY + 2) % 64, 1, 1, '#3d2c1c');
    rect(ctx, x + 3, (jointY + 34) % 64, 1, 1, '#3d2c1c');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Manhattan Municipal Building (1 Centre St) triumphal arch coffered barrel-vault ceiling
 * with sculpted cream-granite frames and warm gilded central rosettes.
 */
export function createMunicipalArchCofferTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 64);
  ditherRect(ctx, 0, 0, 64, 64, '#e3dcd0', '#d2cab9', 0.32);

  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      const ox = col * 32;
      const oy = row * 32;
      rect(ctx, ox + 1, oy + 1, 30, 30, '#ebe5d8');
      rect(ctx, ox + 4, oy + 4, 24, 24, '#9b9282');
      rect(ctx, ox + 6, oy + 6, 20, 20, '#c7bfb0');
      rect(ctx, ox + 8, oy + 8, 16, 16, '#7a7162');
      rect(ctx, ox + 10, oy + 10, 12, 12, '#a89f8d');
      // Sculpted rosette medallion in each recessed coffer
      rect(ctx, ox + 13, oy + 13, 6, 6, '#d9bf7a');
      rect(ctx, ox + 14, oy + 14, 4, 4, '#f0dc9e');
      rect(ctx, ox + 15, oy + 15, 2, 2, '#9c7d3c');
    }
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Municipal Building classical bas-relief sculptural frieze (inspired by Adolph Weinman's
 * carved allegories, shields, festoon garlands, and dentil molding on the triumphal arch).
 */
export function createMunicipalArchReliefTexture(
  tracker: ResourceTracker,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(64, 32);
  ditherRect(ctx, 0, 0, 64, 32, '#cfc8ba', '#beb6a6', 0.38);

  // Upper & lower carved cornice / dentil courses
  rect(ctx, 0, 0, 64, 2, '#f0ebe0');
  rect(ctx, 0, 2, 64, 2, '#7d7668');
  for (let x = 0; x < 64; x += 4) {
    rect(ctx, x, 4, 2, 2, '#eae4d8');
  }
  rect(ctx, 0, 26, 64, 2, '#7d7668');
  rect(ctx, 0, 28, 64, 4, '#e6e0d3');

  // Deeply shadowed sculptural frieze field with winged figures, shields & festoons
  rect(ctx, 0, 6, 64, 20, '#6e675b');
  for (const cx of [12, 32, 52]) {
    // Winged relief figure / crest silhouette
    rect(ctx, cx - 2, 9, 4, 14, '#e3ddd0');
    rect(ctx, cx - 1, 7, 2, 3, '#f2ede2');
    rect(ctx, cx - 6, 11, 4, 3, '#d6cfc1');
    rect(ctx, cx + 2, 11, 4, 3, '#d6cfc1');
    rect(ctx, cx - 4, 14, 8, 2, '#c4bcae');
    rect(ctx, cx - 3, 22, 6, 2, '#b0a798');
  }
  // Carved festoon garlands between figures
  for (const gx of [22, 42]) {
    rect(ctx, gx - 3, 14, 6, 2, '#d9d2c4');
    rect(ctx, gx - 2, 16, 4, 2, '#ede7da');
    rect(ctx, gx - 1, 18, 2, 2, '#b8b0a1');
  }
  return finalizePixelTexture(canvas, tracker, repeatX, repeatY);
}

/**
 * Iconic NYC MTA Chambers St (J / Z) subway entrance blade sign with brown bullets.
 */
export function createMunicipalSubwaySignTexture(tracker: ResourceTracker): THREE.CanvasTexture {
  const { canvas, ctx } = createPixelCanvas(128, 40);
  // Black MTA enamel background with thin crisp white top stripe
  rect(ctx, 0, 0, 128, 40, '#101417');
  rect(ctx, 0, 0, 128, 3, '#1c4b36');
  rect(ctx, 4, 5, 120, 2, '#f4f6f8');
  rect(ctx, 0, 37, 128, 3, '#1c4b36');

  // Authentic MTA Nassau St brown (J) and (Z) bullet circles
  for (const [bx, letter] of [
    [18, 'J'],
    [39, 'Z'],
  ] as const) {
    for (let dy = -8; dy <= 8; dy += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        if (dx * dx + dy * dy <= 64) {
          rect(ctx, bx + dx, 22 + dy, 1, 1, '#996633');
        }
      }
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, bx, 23);
  }

  ctx.fillStyle = '#f7f9fa';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CHAMBERS ST', 52, 18);
  ctx.fillStyle = '#c8d6cc';
  ctx.font = '8px monospace';
  ctx.fillText('SUBWAY · J / Z', 52, 30);

  return finalizePixelTexture(canvas, tracker, 1, 1, { clamp: true });
}
