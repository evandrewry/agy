import * as THREE from 'three';

import { createBarkTexture, createFoliageCardTexture } from '@/scenes/barclay/BarclayTextures';
import type { ResourceTracker } from '@/scenes/barclay/ResourceTracker';

export interface RetroTreeAssets {
  trunkGeo: THREE.BufferGeometry;
  branchGeo: THREE.BufferGeometry;
  cardGeo: THREE.BufferGeometry;
  tuftGeo: THREE.BufferGeometry;
  barkMat: THREE.MeshStandardMaterial;
  oliveCardMat: THREE.MeshStandardMaterial;
  autumnCardMat: THREE.MeshStandardMaterial;
  oliveTuftMat: THREE.MeshStandardMaterial;
  autumnTuftMat: THREE.MeshStandardMaterial;
}

export function createRetroTreeAssets(tracker: ResourceTracker): RetroTreeAssets {
  const barkTex = createBarkTexture(tracker, 1, 2);
  const oliveTex = createFoliageCardTexture(tracker, 'olive');
  const autumnTex = createFoliageCardTexture(tracker, 'autumn');

  return {
    trunkGeo: tracker.trackGeometry(new THREE.CylinderGeometry(0.11, 0.22, 3.6, 6)),
    branchGeo: tracker.trackGeometry(new THREE.CylinderGeometry(0.05, 0.09, 1.35, 5)),
    cardGeo: tracker.trackGeometry(new THREE.PlaneGeometry(3.3, 3.3)),
    tuftGeo: tracker.trackGeometry(new THREE.DodecahedronGeometry(1.1, 0)),
    barkMat: tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: barkTex,
        roughness: 0.94,
        metalness: 0.02,
        flatShading: true,
      }),
    ),
    oliveCardMat: tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: oliveTex,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.88,
        metalness: 0.0,
      }),
    ),
    autumnCardMat: tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: autumnTex,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.88,
        metalness: 0.0,
      }),
    ),
    oliveTuftMat: tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x35592b,
        roughness: 0.92,
        flatShading: true,
      }),
    ),
    autumnTuftMat: tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x875628,
        roughness: 0.92,
        flatShading: true,
      }),
    ),
  };
}

/**
 * Builds an art-directed low-poly pixel-card tree (craggy trunk + alpha-cutout foliage cards
 * + faceted shadow tufts), eliminating smooth Roblox lollipop spheres.
 */
export function buildRetroTree(
  parent: THREE.Object3D,
  assets: RetroTreeAssets,
  x: number,
  y: number,
  z: number,
  scale = 1.0,
  autumn = false,
): THREE.Group {
  const tree = new THREE.Group();
  tree.position.set(x, y, z);
  tree.scale.setScalar(scale);
  parent.add(tree);

  const trunk = new THREE.Mesh(assets.trunkGeo, assets.barkMat);
  trunk.position.y = 1.8;
  trunk.castShadow = true;
  tree.add(trunk);

  const branchA = new THREE.Mesh(assets.branchGeo, assets.barkMat);
  branchA.position.set(-0.42, 3.0, 0.15);
  branchA.rotation.z = 0.65;
  tree.add(branchA);

  const branchB = new THREE.Mesh(assets.branchGeo, assets.barkMat);
  branchB.position.set(0.45, 3.25, -0.2);
  branchB.rotation.z = -0.58;
  tree.add(branchB);

  const cardMat = autumn ? assets.autumnCardMat : assets.oliveCardMat;
  const tuftMat = autumn ? assets.autumnTuftMat : assets.oliveTuftMat;

  const tuft = new THREE.Mesh(assets.tuftGeo, tuftMat);
  tuft.position.set(0, 4.1, 0);
  tuft.scale.set(1.25, 0.85, 1.25);
  tree.add(tuft);

  const cardSpecs = [
    { px: 0, py: 4.35, pz: 0, ry: 0.25, rx: 0.18 },
    { px: 0, py: 4.35, pz: 0, ry: 1.35, rx: -0.18 },
    { px: 0.45, py: 3.9, pz: -0.3, ry: 0.85, rx: 0.35 },
    { px: -0.45, py: 3.95, pz: 0.35, ry: -0.65, rx: -0.3 },
    { px: 0, py: 4.95, pz: 0, ry: 0.0, rx: Math.PI * 0.46 },
  ];

  for (const cs of cardSpecs) {
    const card = new THREE.Mesh(assets.cardGeo, cardMat);
    card.position.set(cs.px, cs.py, cs.pz);
    card.rotation.set(cs.rx, cs.ry, 0);
    tree.add(card);
  }

  return tree;
}
