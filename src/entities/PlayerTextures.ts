import * as THREE from 'three';

import {
  createPixelCanvas,
  ditherRect,
  hash2d,
  px,
  rect,
  stippleRect,
} from '@/world/core/PixelArtCanvas';

export interface PlayerTextureSet {
  tankTop: THREE.CanvasTexture;
  shorts: THREE.CanvasTexture;
  skin: THREE.CanvasTexture;
  hair: THREE.CanvasTexture;
  head: THREE.CanvasTexture;
  leather: THREE.CanvasTexture;
  boots: THREE.CanvasTexture;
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

/**
 * Generates PS1 / Queen's Domain crisp 32x32 procedural pixel textures for the heroine.
 * Textured cylinders use `rotation.y = Math.PI`, mapping canvas center x=16 to front (+Z)
 * and edges x=0/31 to back (-Z).
 */
export function createPlayerTextures(): PlayerTextureSet {
  // 1. Classic turquoise/jade teal ribbed knit tank top with front scoop neck & racerback cuts
  const tankCanvas = createPixelCanvas(32, 32);
  ditherRect(tankCanvas.ctx, 0, 0, 32, 32, '#2b9490', '#217572', 0.42);
  stippleRect(tankCanvas.ctx, 0, 0, 32, 32, ['#3cb0ab', '#185755'], 0.14, 11);
  for (let x = 0; x < 32; x += 3) {
    rect(tankCanvas.ctx, x, 0, 1, 32, '#1d6663');
  }
  // Scoop neckline front cutout (x=11..20, y=0..6) in sun-tanned skin
  ditherRect(tankCanvas.ctx, 11, 0, 10, 5, '#d9a684', '#cc9672', 0.3);
  ditherRect(tankCanvas.ctx, 13, 5, 6, 2, '#d9a684', '#cc9672', 0.3);
  rect(tankCanvas.ctx, 11, 5, 2, 1, '#185755');
  rect(tankCanvas.ctx, 19, 5, 2, 1, '#185755');
  rect(tankCanvas.ctx, 13, 7, 6, 1, '#185755');
  // Racerback shoulder cutouts (x=5..9 and x=22..26, y=0..6) in skin
  ditherRect(tankCanvas.ctx, 5, 0, 5, 7, '#d9a684', '#cc9672', 0.3);
  ditherRect(tankCanvas.ctx, 22, 0, 5, 7, '#d9a684', '#cc9672', 0.3);
  // Dark saddle-leather backpack shoulder straps
  rect(tankCanvas.ctx, 10, 0, 2, 22, '#4a2c18');
  rect(tankCanvas.ctx, 20, 0, 2, 22, '#4a2c18');
  // Under-bust seam & bottom hem shading
  rect(tankCanvas.ctx, 0, 14, 32, 1, '#164d4b');
  rect(tankCanvas.ctx, 12, 15, 8, 1, '#185755');
  rect(tankCanvas.ctx, 0, 29, 32, 3, '#164d4b');

  // 2. Weathered khaki cargo adventure shorts
  const shortsCanvas = createPixelCanvas(32, 32);
  ditherRect(shortsCanvas.ctx, 0, 0, 32, 32, '#a3875c', '#8a7048', 0.44);
  stippleRect(shortsCanvas.ctx, 0, 0, 32, 32, ['#baa074', '#6e5736'], 0.16, 17);
  // Waistband stitching & center front fly
  rect(shortsCanvas.ctx, 0, 0, 32, 3, '#755e3b');
  rect(shortsCanvas.ctx, 0, 1, 32, 1, '#baa074');
  rect(shortsCanvas.ctx, 15, 3, 2, 11, '#5e4a2d');
  // Cargo side pocket flaps
  rect(shortsCanvas.ctx, 5, 10, 6, 10, '#806742');
  rect(shortsCanvas.ctx, 5, 10, 6, 2, '#5e4a2d');
  rect(shortsCanvas.ctx, 22, 10, 6, 10, '#806742');
  rect(shortsCanvas.ctx, 22, 10, 6, 2, '#5e4a2d');
  // Dark cuff hem
  rect(shortsCanvas.ctx, 0, 29, 32, 3, '#4f3d23');

  // 3. Warm sun-tanned athletic skin with subtle muscle & knee shading
  const skinCanvas = createPixelCanvas(32, 32);
  ditherRect(skinCanvas.ctx, 0, 0, 32, 32, '#d9a684', '#cc9672', 0.35);
  stippleRect(skinCanvas.ctx, 0, 0, 32, 32, ['#e4b696', '#ba8360'], 0.12, 23);
  ditherRect(skinCanvas.ctx, 12, 15, 8, 4, '#cc9672', '#ba8360', 0.4);

  // 4. Chestnut-espresso woven braided hair texture
  const hairCanvas = createPixelCanvas(32, 32);
  ditherRect(hairCanvas.ctx, 0, 0, 32, 32, '#4a2b1c', '#381f14', 0.45);
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      const diagA = (x + y) % 8;
      const diagB = (x - y + 32) % 8;
      if (diagA === 0 || diagB === 0) {
        px(hairCanvas.ctx, x, y, '#26130b');
      } else if (diagA === 2 || diagB === 2) {
        px(hairCanvas.ctx, x, y, '#633c28');
      }
    }
  }

  // 5. Expressive retro heroine face + center-parted bangs (x=16 front, sides/back hair)
  const headCanvas = createPixelCanvas(32, 32);
  ditherRect(headCanvas.ctx, 0, 0, 32, 32, '#d9a684', '#cc9672', 0.28);
  // Dark chestnut hair covering back (x < 9 || x > 23) and crown (y < 8)
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      const inHair = x < 9 || x > 23 || y < 8;
      if (inHair && hash2d(x, y, 41) < 0.95) {
        const shade = hash2d(x, y, 43);
        px(headCanvas.ctx, x, y, shade < 0.25 ? '#633c28' : shade < 0.65 ? '#4a2b1c' : '#381f14');
      }
    }
  }
  // Center-parted bangs framing forehead & temples
  rect(headCanvas.ctx, 9, 7, 3, 9, '#4a2b1c');
  rect(headCanvas.ctx, 12, 8, 2, 4, '#381f14');
  rect(headCanvas.ctx, 20, 7, 3, 9, '#4a2b1c');
  rect(headCanvas.ctx, 18, 8, 2, 4, '#381f14');
  // Arched brows
  rect(headCanvas.ctx, 10, 12, 4, 1, '#26130b');
  rect(headCanvas.ctx, 18, 12, 4, 1, '#26130b');
  px(headCanvas.ctx, 11, 11, '#381f14');
  px(headCanvas.ctx, 20, 11, '#381f14');
  // Expressive dark eyes (upper lash, chestnut iris, sclera glint)
  rect(headCanvas.ctx, 11, 14, 3, 2, '#3d2417');
  rect(headCanvas.ctx, 18, 14, 3, 2, '#3d2417');
  rect(headCanvas.ctx, 11, 14, 3, 1, '#1a110d');
  rect(headCanvas.ctx, 18, 14, 3, 1, '#1a110d');
  px(headCanvas.ctx, 11, 15, '#f2ece6');
  px(headCanvas.ctx, 18, 15, '#f2ece6');
  // Warm cheek blush, subtle nose shade & muted rose-terracotta lips
  rect(headCanvas.ctx, 10, 18, 2, 2, '#cf8b72');
  rect(headCanvas.ctx, 20, 18, 2, 2, '#cf8b72');
  rect(headCanvas.ctx, 15, 19, 2, 2, '#bd8764');
  rect(headCanvas.ctx, 14, 23, 4, 2, '#a6524b');
  rect(headCanvas.ctx, 15, 23, 2, 1, '#bf6a60');

  // 6. Dark saddle-brown utility leather with stitched flap & brass clasp
  const leatherCanvas = createPixelCanvas(32, 32);
  ditherRect(leatherCanvas.ctx, 0, 0, 32, 32, '#57341e', '#422514', 0.44);
  stippleRect(leatherCanvas.ctx, 0, 0, 32, 32, ['#6e4429', '#2e180b'], 0.16, 31);
  rect(leatherCanvas.ctx, 0, 13, 32, 2, '#2e180b');
  rect(leatherCanvas.ctx, 0, 15, 32, 1, '#7a5436');
  rect(leatherCanvas.ctx, 13, 12, 6, 5, '#d9aa4e');
  rect(leatherCanvas.ctx, 15, 14, 2, 2, '#422514');

  // 7. Laced dark-brown combat boots with ankle collar, tan laces, brass eyelets & lug sole
  const bootCanvas = createPixelCanvas(32, 32);
  ditherRect(bootCanvas.ctx, 0, 0, 32, 26, '#3d2518', '#2b1910', 0.42);
  rect(bootCanvas.ctx, 0, 0, 32, 3, '#21130c');
  // Front lace placket (x=13..18)
  rect(bootCanvas.ctx, 13, 3, 6, 21, '#21130c');
  for (let ly = 4; ly <= 21; ly += 3) {
    px(bootCanvas.ctx, 13, ly, '#cca04a');
    px(bootCanvas.ctx, 18, ly, '#cca04a');
    rect(bootCanvas.ctx, 14, ly, 4, 1, '#8c6846');
  }
  // Thick black lug rubber sole
  rect(bootCanvas.ctx, 0, 26, 32, 6, '#171412');
  for (let x = 0; x < 32; x += 4) {
    rect(bootCanvas.ctx, x, 30, 2, 2, '#0d0b0a');
  }

  const tankTop = toNearestTexture(tankCanvas.canvas);
  const shorts = toNearestTexture(shortsCanvas.canvas);
  const skin = toNearestTexture(skinCanvas.canvas);
  const hair = toNearestTexture(hairCanvas.canvas);
  const head = toNearestTexture(headCanvas.canvas);
  const leather = toNearestTexture(leatherCanvas.canvas);
  const boots = toNearestTexture(bootCanvas.canvas);

  return {
    tankTop,
    shorts,
    skin,
    hair,
    head,
    leather,
    boots,
    all: [tankTop, shorts, skin, hair, head, leather, boots],
  };
}
