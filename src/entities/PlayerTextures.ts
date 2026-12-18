import * as THREE from 'three';

import {
  createPixelCanvas,
  ditherRect,
  hash2d,
  px,
  rect,
  stippleRect,
} from '@/scenes/barclay/PixelArtCanvas';

export interface PlayerTextureSet {
  coat: THREE.CanvasTexture;
  trousers: THREE.CanvasTexture;
  scarf: THREE.CanvasTexture;
  satchel: THREE.CanvasTexture;
  head: THREE.CanvasTexture;
  beanie: THREE.CanvasTexture;
  all: THREE.CanvasTexture[];
}

function toNearestTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createPlayerTextures(): PlayerTextureSet {
  // 1. Weathered rust-sienna wool trenchcoat
  const coatCanvas = createPixelCanvas(32, 32);
  ditherRect(coatCanvas.ctx, 0, 0, 32, 32, '#9e4527', '#82361c', 0.42);
  stippleRect(coatCanvas.ctx, 0, 0, 32, 32, ['#b85635', '#632713'], 0.14, 7);
  // Center lapel placket + brass buttons
  rect(coatCanvas.ctx, 14, 0, 4, 32, '#692a14');
  for (const by of [6, 12, 18, 24]) {
    rect(coatCanvas.ctx, 15, by, 2, 2, '#d4a650');
  }
  // Pocket flaps & hem trim
  rect(coatCanvas.ctx, 4, 18, 7, 2, '#592210');
  rect(coatCanvas.ctx, 21, 18, 7, 2, '#592210');
  rect(coatCanvas.ctx, 0, 30, 32, 2, '#471a0b');

  // 2. Dark indigo trousers + leather boots
  const trouserCanvas = createPixelCanvas(32, 32);
  ditherRect(trouserCanvas.ctx, 0, 0, 32, 22, '#2d3442', '#232936', 0.4);
  stippleRect(trouserCanvas.ctx, 0, 0, 32, 22, ['#3a4354', '#1a1f29'], 0.14, 19);
  rect(trouserCanvas.ctx, 0, 21, 32, 2, '#3d4657');
  // Boot upper & sole
  ditherRect(trouserCanvas.ctx, 0, 23, 32, 7, '#3b2619', '#2b1b11', 0.4);
  rect(trouserCanvas.ctx, 0, 30, 32, 2, '#171412');

  // 3. Woven ochre-crimson scarf
  const scarfCanvas = createPixelCanvas(32, 32);
  ditherRect(scarfCanvas.ctx, 0, 0, 32, 32, '#c98a38', '#ad7228', 0.4);
  for (let y = 0; y < 32; y += 8) {
    rect(scarfCanvas.ctx, 0, y, 32, 2, '#7d2f22');
    rect(scarfCanvas.ctx, 0, y + 3, 32, 1, '#e8b666');
  }

  // 4. Saddle-leather courier satchel
  const satchelCanvas = createPixelCanvas(32, 32);
  ditherRect(satchelCanvas.ctx, 0, 0, 32, 32, '#5e3c24', '#472c19', 0.45);
  stippleRect(satchelCanvas.ctx, 0, 0, 32, 32, ['#784e30', '#331e0f'], 0.16, 31);
  rect(satchelCanvas.ctx, 0, 14, 32, 2, '#29170b');
  rect(satchelCanvas.ctx, 13, 12, 6, 5, '#d4a650');
  rect(satchelCanvas.ctx, 15, 14, 2, 2, '#472c19');

  // 5. Stylized low-poly traveler face + hair (cylinder UVs map center U=0.5 front-ish or U=0)
  const headCanvas = createPixelCanvas(32, 32);
  ditherRect(headCanvas.ctx, 0, 0, 32, 32, '#d8aa88', '#c49472', 0.25);
  // Textured dark espresso hair around sides/back & brow fringe
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      const inBack = x < 8 || x > 24 || y < 8;
      if (inBack && hash2d(x, y, 41) < 0.92) {
        px(headCanvas.ctx, x, y, hash2d(x, y, 43) < 0.4 ? '#36271d' : '#4a3629');
      }
    }
  }
  // Eyes & brow pixels on front half (centered around x=16)
  rect(headCanvas.ctx, 11, 14, 3, 2, '#211c18');
  rect(headCanvas.ctx, 18, 14, 3, 2, '#211c18');
  px(headCanvas.ctx, 11, 14, '#e8e0d8');
  px(headCanvas.ctx, 18, 14, '#e8e0d8');
  rect(headCanvas.ctx, 10, 12, 4, 1, '#3b291d');
  rect(headCanvas.ctx, 18, 12, 4, 1, '#3b291d');

  // 6. Ribbed deep slate-teal knit watch cap beanie
  const beanieCanvas = createPixelCanvas(32, 32);
  ditherRect(beanieCanvas.ctx, 0, 0, 32, 32, '#2f3d42', '#232f33', 0.42);
  for (let x = 0; x < 32; x += 3) {
    rect(beanieCanvas.ctx, x, 20, 1, 12, '#415259');
    rect(beanieCanvas.ctx, x + 1, 20, 1, 12, '#182124');
  }
  rect(beanieCanvas.ctx, 0, 20, 32, 1, '#4c5f66');

  const coat = toNearestTexture(coatCanvas.canvas);
  const trousers = toNearestTexture(trouserCanvas.canvas);
  const scarf = toNearestTexture(scarfCanvas.canvas);
  const satchel = toNearestTexture(satchelCanvas.canvas);
  const head = toNearestTexture(headCanvas.canvas);
  const beanie = toNearestTexture(beanieCanvas.canvas);

  return {
    coat,
    trousers,
    scarf,
    satchel,
    head,
    beanie,
    all: [coat, trousers, scarf, satchel, head, beanie],
  };
}
