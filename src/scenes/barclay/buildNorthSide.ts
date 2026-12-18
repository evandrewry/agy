import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import {
  createAwningStripeTexture,
  createBarclayLimestoneTexture,
  createBronzePatinaTexture,
  createFourSeasonsLimestoneTexture,
  createGlowHaloTexture,
  createIvyTexture,
  createPlazaPaverTexture,
  createStPetersGraniteTexture,
  createStreetSignTexture,
  createTowerWindowEmissiveTexture,
  createVerdigrisCopperTexture,
  createWaterTileTexture,
  createWoodSlatTexture,
  createWoolworthTerracottaTexture,
} from '@/scenes/barclay/BarclayTextures';
import { buildRetroTree, createRetroTreeAssets } from '@/scenes/barclay/buildRetroTree';
import type { ResourceTracker } from '@/scenes/barclay/ResourceTracker';

export interface NorthSideBuildResult {
  plazaWaterMesh: THREE.Mesh;
  colliders: RAPIER.Collider[];
}

/**
 * Builds the entire North side of Barclay Street in pixel-textured retro aesthetic:
 * 1. Four Seasons Hotel / 30 Park Place + curved canopy + halo + CUT striped awnings & cafe
 * 2. Walkable Through-Block Public Plaza Park with banded granite pavers, retro pixel-card trees, & glass-shingle fountain
 * 3. 30 Park Place 3-story limestone & pixel ivy annex
 * 4. The Woolworth Building with Gothic terracotta arcade, glowing dusk windows, & verdigris spire
 */
export function buildNorthSide(
  parent: THREE.Group,
  physics: PhysicsWorld,
  tracker: ResourceTracker,
): NorthSideBuildResult {
  const group = new THREE.Group();
  group.name = 'North_Side_Barclay';
  parent.add(group);

  const colliders: RAPIER.Collider[] = [];
  const addStaticBox = (
    cx: number,
    cy: number,
    cz: number,
    hx: number,
    hy: number,
    hz: number,
  ): void => {
    const { collider } = physics.createStaticBox({ x: cx, y: cy, z: cz }, { x: hx, y: hy, z: hz });
    colliders.push(collider);
  };

  // Shared Retro Architectural Materials
  const fsLimestoneTex = createFourSeasonsLimestoneTexture(tracker, 6, 18);
  const fsGlowTex = createTowerWindowEmissiveTexture(tracker, 4, 8, 202, 4, 9);
  const fsShaftMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: fsLimestoneTex,
      emissive: 0xffc675,
      emissiveMap: fsGlowTex,
      emissiveIntensity: 0.72,
      roughness: 0.76,
      metalness: 0.06,
    }),
  );

  const plainLimestoneTex = createBarclayLimestoneTexture(tracker, 4, 2);
  const plainLimestoneMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: plainLimestoneTex,
      color: 0xe6dcc9,
      roughness: 0.84,
      metalness: 0.04,
      flatShading: true,
    }),
  );

  const graniteTex = createStPetersGraniteTexture(tracker, 2, 1);
  const granitePlinthMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: graniteTex,
      roughness: 0.68,
      metalness: 0.06,
      flatShading: true,
    }),
  );

  const bronzeTex = createBronzePatinaTexture(tracker, 1, 1);
  const darkBronzeMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: bronzeTex,
      roughness: 0.45,
      metalness: 0.68,
      flatShading: true,
    }),
  );

  const warmGlassMat = tracker.trackMaterial(
    new THREE.MeshPhysicalMaterial({
      color: 0x6285a1,
      roughness: 0.18,
      metalness: 0.2,
      transparent: true,
      opacity: 0.56,
    }),
  );

  const lobbyWarmBackdropMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x453423,
      emissive: 0xe8ad5e,
      emissiveIntensity: 0.75,
      roughness: 0.55,
    }),
  );

  const haloTex = createGlowHaloTexture(tracker);
  const warmHaloMat = tracker.trackMaterial(
    new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xffd188,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    }),
  );

  const treeAssets = createRetroTreeAssets(tracker);

  // =========================================================================
  // 1. FOUR SEASONS HOTEL / 30 PARK PLACE (x in [-46, -10], 82 stories / ~212m)
  // =========================================================================
  const fsGroup = new THREE.Group();
  fsGroup.name = 'Four_Seasons_Hotel';
  group.add(fsGroup);

  const fsPlinth = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(36.0, 6.2, 20.4)),
    plainLimestoneMat,
  );
  fsPlinth.position.set(-28.0, 3.1, -20.2);
  fsPlinth.castShadow = true;
  fsPlinth.receiveShadow = true;
  fsGroup.add(fsPlinth);

  const fsGraniteBand = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(36.2, 1.35, 20.6)),
    granitePlinthMat,
  );
  fsGraniteBand.position.set(-28.0, 0.84, -20.2);
  fsGroup.add(fsGraniteBand);

  const fsEntranceBack = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(8.2, 4.4, 0.4)),
    lobbyWarmBackdropMat,
  );
  fsEntranceBack.position.set(-26.0, 2.35, -10.15);
  fsGroup.add(fsEntranceBack);

  const fsDoorPostGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.18, 4.2, 0.25));
  for (const dx of [-29.6, -27.8, -26.0, -24.2, -22.4]) {
    const post = new THREE.Mesh(fsDoorPostGeom, darkBronzeMat);
    post.position.set(dx, 2.25, -9.96);
    fsGroup.add(post);
  }
  const fsDoorGlass = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(7.2, 3.9, 0.12)),
    warmGlassMat,
  );
  fsDoorGlass.position.set(-26.0, 2.2, -10.0);
  fsGroup.add(fsDoorGlass);

  // Cantilevered Curved Dark-Bronze & Frosted-Glass Entrance Marquee (x = -26, z = -8.45)
  const marqueeRim = new THREE.Mesh(
    tracker.trackGeometry(
      new THREE.CylinderGeometry(4.5, 4.5, 0.48, 12, 1, false, -0.5 * Math.PI, Math.PI),
    ),
    darkBronzeMat,
  );
  marqueeRim.rotation.y = Math.PI;
  marqueeRim.scale.set(1.05, 1.0, 0.56);
  marqueeRim.position.set(-26.0, 4.55, -10.0);
  marqueeRim.castShadow = true;
  fsGroup.add(marqueeRim);

  const marqueeGlowMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xfff0d4,
      emissive: 0xffd28e,
      emissiveIntensity: 1.05,
      roughness: 0.35,
    }),
  );
  const marqueeSoffit = new THREE.Mesh(
    tracker.trackGeometry(
      new THREE.CylinderGeometry(4.1, 4.1, 0.08, 12, 1, false, -0.5 * Math.PI, Math.PI),
    ),
    marqueeGlowMat,
  );
  marqueeSoffit.rotation.y = Math.PI;
  marqueeSoffit.scale.set(1.02, 1.0, 0.52);
  marqueeSoffit.position.set(-26.0, 4.3, -10.0);
  fsGroup.add(marqueeSoffit);

  const fsSignTex = createStreetSignTexture(
    tracker,
    'FOUR SEASONS',
    '#201c18',
    '#e3cca0',
    '27 BARCLAY STREET',
  );
  const fsSignMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: fsSignTex,
      roughness: 0.42,
      metalness: 0.35,
    }),
  );
  const fsSignMesh = new THREE.Mesh(
    tracker.trackGeometry(new THREE.PlaneGeometry(4.2, 0.85)),
    fsSignMat,
  );
  fsSignMesh.position.set(-26.0, 4.88, -7.52);
  fsGroup.add(fsSignMesh);

  const fsEntryLight = new THREE.PointLight(0xffd28e, 14, 18, 1.4);
  fsEntryLight.position.set(-26.0, 3.9, -8.3);
  fsGroup.add(fsEntryLight);

  const fsHalo = new THREE.Sprite(warmHaloMat);
  fsHalo.position.set(-26.0, 4.0, -8.4);
  fsHalo.scale.set(3.2, 2.2, 1);
  fsGroup.add(fsHalo);

  // Three Angled Flagpoles Above Marquee (US, Canada, Four Seasons)
  const poleGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.04, 0.05, 2.8, 6));
  const flagGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.15, 0.72, 0.04));
  const flagConfigs = [
    { x: -28.0, color: 0x9e2330 },
    { x: -26.0, color: 0xc21b2b },
    { x: -24.0, color: 0x1a2d4c },
  ];
  for (const cfg of flagConfigs) {
    const pole = new THREE.Mesh(poleGeom, darkBronzeMat);
    pole.position.set(cfg.x, 6.2, -9.2);
    pole.rotation.x = Math.PI * 0.24;
    fsGroup.add(pole);

    const flagMat = tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: cfg.color,
        roughness: 0.78,
        flatShading: true,
      }),
    );
    const flag = new THREE.Mesh(flagGeom, flagMat);
    flag.position.set(cfg.x, 6.85, -8.25);
    flag.rotation.y = Math.PI * 0.14;
    fsGroup.add(flag);
  }

  // CUT by Wolfgang Puck — Pixel-striped Burgundy Red Awnings & Sidewalk Cafe
  const awningTex = createAwningStripeTexture(tracker, 2, 1);
  const burgundyAwningMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: awningTex,
      roughness: 0.8,
      metalness: 0.04,
      flatShading: true,
    }),
  );
  const cutSignTex = createStreetSignTexture(
    tracker,
    'CUT',
    '#5e141e',
    '#f2dec0',
    'BY WOLFGANG PUCK',
  );
  const cutSignMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: cutSignTex,
      roughness: 0.52,
    }),
  );

  for (const ax of [-16.6, -12.6]) {
    const awning = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(3.6, 0.9, 1.85)),
      burgundyAwningMat,
    );
    awning.position.set(ax, 3.85, -9.25);
    awning.rotation.x = 0.36;
    fsGroup.add(awning);

    const bistroGlass = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(3.3, 3.2, 0.16)),
      lobbyWarmBackdropMat,
    );
    bistroGlass.position.set(ax, 1.85, -9.98);
    fsGroup.add(bistroGlass);
  }

  const cutPlaque = new THREE.Mesh(
    tracker.trackGeometry(new THREE.PlaneGeometry(2.6, 0.72)),
    cutSignMat,
  );
  cutPlaque.position.set(-14.6, 4.5, -9.92);
  fsGroup.add(cutPlaque);

  // Café Umbrellas & Round Bistro Tables outside CUT
  const umbrellaMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xdccdb3,
      roughness: 0.84,
      flatShading: true,
    }),
  );
  const tableWhiteMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xe3dfd5,
      roughness: 0.58,
      metalness: 0.12,
      flatShading: true,
    }),
  );
  const ivyTex = createIvyTexture(tracker, 2, 1);
  const hedgeMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: ivyTex,
      roughness: 0.9,
      flatShading: true,
    }),
  );
  const umbPoleGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.035, 0.035, 2.35, 6));
  const umbCanopyGeom = tracker.trackGeometry(new THREE.ConeGeometry(1.15, 0.45, 7));
  const tableTopGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 8));
  const planterGeom = tracker.trackGeometry(new THREE.BoxGeometry(2.2, 0.62, 0.65));
  const hedgeBoxGeom = tracker.trackGeometry(new THREE.BoxGeometry(2.0, 0.48, 0.52));

  for (const cx of [-17.4, -14.6, -11.8]) {
    const planter = new THREE.Mesh(planterGeom, darkBronzeMat);
    planter.position.set(cx, 0.47, -7.85);
    fsGroup.add(planter);

    const shrub = new THREE.Mesh(hedgeBoxGeom, hedgeMat);
    shrub.position.set(cx, 0.86, -7.85);
    fsGroup.add(shrub);

    const pole = new THREE.Mesh(umbPoleGeom, darkBronzeMat);
    pole.position.set(cx, 1.35, -8.95);
    fsGroup.add(pole);

    const canopy = new THREE.Mesh(umbCanopyGeom, umbrellaMat);
    canopy.position.set(cx, 2.55, -8.95);
    fsGroup.add(canopy);

    const tableTop = new THREE.Mesh(tableTopGeom, tableWhiteMat);
    tableTop.position.set(cx, 0.92, -8.95);
    fsGroup.add(tableTop);
  }

  const cornerAwning = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(1.8, 0.9, 5.2)),
    burgundyAwningMat,
  );
  cornerAwning.position.set(-46.65, 3.85, -14.2);
  cornerAwning.rotation.z = 0.36;
  fsGroup.add(cornerAwning);

  // Upper 82-Story Limestone Tower Shaft & Setbacks (up to 212m)
  const fsMainShaft = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(34.5, 146.0, 19.2)),
    fsShaftMat,
  );
  fsMainShaft.position.set(-28.0, 79.2, -20.2);
  fsMainShaft.castShadow = true;
  fsMainShaft.receiveShadow = true;
  fsGroup.add(fsMainShaft);

  const cornerPierGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.4, 148.0, 1.4));
  for (const pxPos of [-45.1, -35.6, -20.4, -10.9]) {
    const p = new THREE.Mesh(cornerPierGeom, plainLimestoneMat);
    p.position.set(pxPos, 79.8, -10.5);
    fsGroup.add(p);
  }

  const fsTier2Tex = createFourSeasonsLimestoneTexture(tracker, 4, 4);
  const fsTier2Glow = createTowerWindowEmissiveTexture(tracker, 4, 5, 223, 3, 3);
  const fsTier2Mat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: fsTier2Tex,
      emissive: 0xffc675,
      emissiveMap: fsTier2Glow,
      emissiveIntensity: 0.72,
      roughness: 0.76,
      metalness: 0.06,
    }),
  );
  const fsSetback2 = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(25.0, 32.0, 14.8)),
    fsTier2Mat,
  );
  fsSetback2.position.set(-28.0, 168.0, -20.4);
  fsGroup.add(fsSetback2);

  const fsCrown = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(16.5, 24.0, 11.2)),
    plainLimestoneMat,
  );
  fsCrown.position.set(-28.0, 196.0, -20.4);
  fsGroup.add(fsCrown);

  const pinnacleMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xe6d8be,
      emissive: 0xffe4ad,
      emissiveIntensity: 0.35,
      roughness: 0.55,
      flatShading: true,
    }),
  );
  const pinnacleGeom = tracker.trackGeometry(new THREE.ConeGeometry(1.1, 6.5, 4));
  for (const cx of [-34.0, -22.0]) {
    const pin = new THREE.Mesh(pinnacleGeom, pinnacleMat);
    pin.rotation.y = Math.PI * 0.25;
    pin.position.set(cx, 211.0, -16.5);
    fsGroup.add(pin);
  }

  addStaticBox(-28.0, 12.0, -20.2, 18.0, 12.0, 10.2);

  // =========================================================================
  // 2. WALKABLE THROUGH-BLOCK PUBLIC PLAZA PARK (x in [-10, +7], z in [-9.75, -28])
  // =========================================================================
  const plazaGroup = new THREE.Group();
  plazaGroup.name = 'Public_Plaza_Park';
  group.add(plazaGroup);

  const plazaTex = createPlazaPaverTexture(tracker, 5, 6);
  const plazaMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: plazaTex,
      roughness: 0.68,
      metalness: 0.06,
    }),
  );

  const plazaDeck = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(17.0, 0.05, 18.5)),
    plazaMat,
  );
  plazaDeck.position.set(-1.5, 0.165, -18.95);
  plazaDeck.receiveShadow = true;
  plazaGroup.add(plazaDeck);

  const oculusMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x565b61,
      roughness: 0.56,
      metalness: 0.08,
      flatShading: true,
    }),
  );
  const oculusGeom = tracker.trackGeometry(new THREE.CylinderGeometry(2.2, 2.2, 0.02, 12));
  for (const oz of [-13.4, -23.8]) {
    const oculus = new THREE.Mesh(oculusGeom, oculusMat);
    oculus.position.set(-1.5, 0.185, oz);
    oculus.receiveShadow = true;
    plazaGroup.add(oculus);
  }

  const stepMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: graniteTex,
      roughness: 0.66,
      flatShading: true,
    }),
  );
  const stepLightMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xffe6ba,
      emissive: 0xffc773,
      emissiveIntensity: 1.1,
    }),
  );
  for (let s = 0; s < 3; s += 1) {
    const step = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(16.8, 0.16, 0.6)),
      stepMat,
    );
    step.position.set(-1.5, 0.24 + s * 0.16, -26.4 - s * 0.6);
    step.receiveShadow = true;
    plazaGroup.add(step);

    const glowLine = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(16.4, 0.03, 0.05)),
      stepLightMat,
    );
    glowLine.position.set(-1.5, 0.31 + s * 0.16, -26.12 - s * 0.6);
    plazaGroup.add(glowLine);
  }
  addStaticBox(-1.5, 1.5, -28.4, 8.8, 1.5, 0.45);

  // Raised Cast-Stone Planters with Boxwood & Retro Pixel-Card Honey Locust Trees
  const castStoneMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: plainLimestoneTex,
      color: 0xc2b7a5,
      roughness: 0.85,
      flatShading: true,
    }),
  );
  const soilMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x3b2f24,
      roughness: 0.95,
    }),
  );

  const planterPositions = [
    { x: -8.35, z: -13.2, w: 2.9, d: 4.8 },
    { x: -8.35, z: -21.2, w: 2.9, d: 5.2 },
    { x: 5.25, z: -13.4, w: 2.8, d: 4.8 },
    { x: 5.25, z: -21.2, w: 2.8, d: 5.0 },
  ];

  planterPositions.forEach((pl, idx) => {
    const curb = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(pl.w, 0.56, pl.d)),
      castStoneMat,
    );
    curb.position.set(pl.x, 0.44, pl.z);
    curb.receiveShadow = true;
    plazaGroup.add(curb);

    const soil = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(pl.w - 0.3, 0.08, pl.d - 0.3)),
      soilMat,
    );
    soil.position.set(pl.x, 0.72, pl.z);
    plazaGroup.add(soil);

    const boxwood = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(pl.w - 0.45, 0.52, pl.d - 0.55)),
      hedgeMat,
    );
    boxwood.position.set(pl.x, 0.98, pl.z);
    plazaGroup.add(boxwood);

    buildRetroTree(plazaGroup, treeAssets, pl.x, 0.72, pl.z, 0.92, idx % 2 === 1);
    addStaticBox(pl.x, 0.85, pl.z, pl.w * 0.5, 0.85, pl.d * 0.5);
  });

  // Signature Glass-Shingle "Chihuly"-style Water Fountain
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(-2.1, 0.18, -18.8);
  plazaGroup.add(fountainGroup);

  const basinRim = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(2.15, 2.25, 0.36, 12)),
    granitePlinthMat,
  );
  basinRim.position.y = 0.18;
  basinRim.receiveShadow = true;
  fountainGroup.add(basinRim);

  const pebbleBed = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(1.92, 1.92, 0.08, 12)),
    darkBronzeMat,
  );
  pebbleBed.position.y = 0.24;
  fountainGroup.add(pebbleBed);

  const plazaWaterTex = createWaterTileTexture(tracker, 3, 3);
  const plazaWaterMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: plazaWaterTex,
      emissive: 0x1a5666,
      emissiveIntensity: 0.58,
      roughness: 0.2,
      metalness: 0.25,
      transparent: true,
      opacity: 0.88,
    }),
  );
  const plazaWaterMesh = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(1.94, 1.94, 0.06, 12)),
    plazaWaterMat,
  );
  plazaWaterMesh.position.y = 0.33;
  fountainGroup.add(plazaWaterMesh);

  const rodMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xc2c8ce,
      roughness: 0.36,
      metalness: 0.82,
      flatShading: true,
    }),
  );
  const glassShingleMat = tracker.trackMaterial(
    new THREE.MeshPhysicalMaterial({
      color: 0xbde1f0,
      emissive: 0x3b768f,
      emissiveIntensity: 0.32,
      roughness: 0.18,
      metalness: 0.14,
      transparent: true,
      opacity: 0.74,
      side: THREE.DoubleSide,
      flatShading: true,
    }),
  );

  const fountainRodGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 5));
  const shingleGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.46, 0.88, 0.04));
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    const rad = 0.42 + (i % 3) * 0.34;
    const h = 0.85 + (i % 4) * 0.32;

    if (i % 2 === 0) {
      const rod = new THREE.Mesh(fountainRodGeom, rodMat);
      rod.position.set(Math.cos(angle) * rad * 0.65, 1.1, Math.sin(angle) * rad * 0.65);
      fountainGroup.add(rod);
    }

    const blade = new THREE.Mesh(shingleGeom, glassShingleMat);
    blade.position.set(Math.cos(angle) * rad, h + 0.32, Math.sin(angle) * rad);
    blade.rotation.y = angle + Math.PI * 0.35;
    blade.rotation.x = 0.22 - (i % 3) * 0.14;
    blade.rotation.z = ((i % 2) * 2 - 1) * 0.16;
    fountainGroup.add(blade);
  }
  addStaticBox(-2.1, 0.65, -18.8, 1.95, 0.65, 1.95);

  // White Bertoia Wire Patio Chairs & Round Bistro Tables
  const chairSeatGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.28, 0.22, 0.06, 7));
  const chairLegGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.04, 0.45, 0.04));
  const bistroTopGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.48, 0.48, 0.05, 8));
  const bistroPedGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6));

  for (const spot of [
    { x: -5.2, z: -13.0 },
    { x: 2.3, z: -14.8 },
    { x: 2.1, z: -21.6 },
  ]) {
    const top = new THREE.Mesh(bistroTopGeom, tableWhiteMat);
    top.position.set(spot.x, 0.92, spot.z);
    plazaGroup.add(top);

    const ped = new THREE.Mesh(bistroPedGeom, tableWhiteMat);
    ped.position.set(spot.x, 0.55, spot.z);
    plazaGroup.add(ped);

    for (const cAngle of [0, Math.PI]) {
      const cx = spot.x + Math.cos(cAngle) * 0.72;
      const cz = spot.z + Math.sin(cAngle) * 0.72;
      const seat = new THREE.Mesh(chairSeatGeom, tableWhiteMat);
      seat.position.set(cx, 0.6, cz);
      plazaGroup.add(seat);

      const back = new THREE.Mesh(chairSeatGeom, tableWhiteMat);
      back.rotation.z = Math.PI * 0.48;
      back.position.set(cx + Math.cos(cAngle) * 0.22, 0.85, cz);
      plazaGroup.add(back);

      const leg = new THREE.Mesh(chairLegGeom, tableWhiteMat);
      leg.position.set(cx, 0.38, cz);
      plazaGroup.add(leg);
    }
  }

  // Granite & Pixel Wood-Slat Benches with Warm Under-Bench Glow
  const benchWoodTex = createWoodSlatTexture(tracker, 1, 2);
  const benchWoodMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: benchWoodTex,
      roughness: 0.82,
      flatShading: true,
    }),
  );
  const benchSeatGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.75, 0.14, 3.2));
  const benchBaseGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.56, 0.36, 2.9));
  const benchGlowGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.58, 0.05, 2.8));

  for (const bx of [-6.45, 3.45]) {
    const base = new THREE.Mesh(benchBaseGeom, granitePlinthMat);
    base.position.set(bx, 0.34, -18.2);
    plazaGroup.add(base);

    const glow = new THREE.Mesh(benchGlowGeom, stepLightMat);
    glow.position.set(bx, 0.49, -18.2);
    plazaGroup.add(glow);

    const seat = new THREE.Mesh(benchSeatGeom, benchWoodMat);
    seat.position.set(bx, 0.57, -18.2);
    plazaGroup.add(seat);
  }

  // 4 Cantilevered Brushed-Steel "Desk-Lamp" Light Standards + Glow Halos
  const deskLampPostGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.09, 0.11, 4.7, 6));
  const deskLampArmGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.5, 0.14, 0.38));
  const deskLampLensGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.15, 0.04, 0.28));

  for (const lp of [
    { x: -6.85, z: -11.4, dir: 1 },
    { x: -6.85, z: -23.6, dir: 1 },
    { x: 3.75, z: -11.4, dir: -1 },
    { x: 3.75, z: -23.6, dir: -1 },
  ]) {
    const post = new THREE.Mesh(deskLampPostGeom, rodMat);
    post.position.set(lp.x, 2.52, lp.z);
    plazaGroup.add(post);

    const arm = new THREE.Mesh(deskLampArmGeom, rodMat);
    arm.position.set(lp.x + lp.dir * 0.65, 4.86, lp.z);
    plazaGroup.add(arm);

    const lens = new THREE.Mesh(deskLampLensGeom, stepLightMat);
    lens.position.set(lp.x + lp.dir * 0.72, 4.77, lp.z);
    plazaGroup.add(lens);

    const lampHalo = new THREE.Sprite(warmHaloMat);
    lampHalo.position.set(lp.x + lp.dir * 0.72, 4.65, lp.z);
    lampHalo.scale.set(2.0, 1.5, 1);
    plazaGroup.add(lampHalo);
  }

  // =========================================================================
  // 3. 30 PARK PLACE 3-STORY LIMESTONE & PIXEL IVY ANNEX (x in [+7, +14])
  // =========================================================================
  const annexMesh = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(7.0, 12.6, 18.2)),
    plainLimestoneMat,
  );
  annexMesh.position.set(10.5, 6.45, -19.1);
  annexMesh.castShadow = true;
  annexMesh.receiveShadow = true;
  group.add(annexMesh);

  const annexWindow = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(4.4, 8.0, 0.22)),
    warmGlassMat,
  );
  annexWindow.position.set(10.5, 5.1, -9.96);
  group.add(annexWindow);

  const ivyWallTex = createIvyTexture(tracker, 3, 2);
  const ivyWallMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: ivyWallTex,
      roughness: 0.9,
      flatShading: true,
    }),
  );
  const ivyTrellis = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(0.14, 7.6, 14.2)),
    ivyWallMat,
  );
  ivyTrellis.position.set(6.98, 4.3, -19.0);
  group.add(ivyTrellis);

  addStaticBox(10.5, 6.5, -19.1, 3.55, 6.5, 9.15);

  // =========================================================================
  // 4. THE WOOLWORTH BUILDING (x in [+14, +48], ~195m Ivory Terracotta & Verdigris Spire)
  // =========================================================================
  const woolworthGroup = new THREE.Group();
  woolworthGroup.name = 'Woolworth_Building';
  group.add(woolworthGroup);

  const woolTex = createWoolworthTerracottaTexture(tracker, 6, 16);
  const woolGlowTex = createTowerWindowEmissiveTexture(tracker, 4, 8, 303, 3, 8);
  const woolShaftMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: woolTex,
      emissive: 0xffc675,
      emissiveMap: woolGlowTex,
      emissiveIntensity: 0.68,
      roughness: 0.7,
      metalness: 0.06,
    }),
  );

  const woolIvoryMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: plainLimestoneTex,
      color: 0xf0e7d4,
      roughness: 0.76,
      metalness: 0.05,
      flatShading: true,
    }),
  );

  const woolLowerTower = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(34.0, 112.0, 20.4)),
    woolShaftMat,
  );
  woolLowerTower.position.set(31.0, 56.0, -20.2);
  woolLowerTower.castShadow = true;
  woolLowerTower.receiveShadow = true;
  woolworthGroup.add(woolLowerTower);

  const archPierGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.5, 10.6, 1.1));
  for (const pxPos of [15.4, 25.8, 36.2, 46.6]) {
    const pier = new THREE.Mesh(archPierGeom, woolIvoryMat);
    pier.position.set(pxPos, 5.45, -9.85);
    woolworthGroup.add(pier);
  }

  const archPeakGeom = tracker.trackGeometry(new THREE.ConeGeometry(4.2, 3.6, 4));
  const arcadeSillGeom = tracker.trackGeometry(new THREE.BoxGeometry(7.2, 6.2, 0.3));
  for (const ax of [20.6, 31.0, 41.4]) {
    const alcove = new THREE.Mesh(arcadeSillGeom, lobbyWarmBackdropMat);
    alcove.position.set(ax, 3.4, -9.92);
    woolworthGroup.add(alcove);

    const grille = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(6.8, 5.4, 0.14)),
      warmGlassMat,
    );
    grille.position.set(ax, 3.1, -9.82);
    woolworthGroup.add(grille);

    const archHeader = new THREE.Mesh(archPeakGeom, woolIvoryMat);
    archHeader.rotation.y = Math.PI * 0.25;
    archHeader.scale.set(1.3, 1.0, 0.26);
    archHeader.position.set(ax, 8.2, -9.75);
    woolworthGroup.add(archHeader);
  }

  const woolPierGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.15, 102.0, 0.9));
  for (const pxPos of [15.4, 20.6, 25.8, 31.0, 36.2, 41.4, 46.6]) {
    const fin = new THREE.Mesh(woolPierGeom, woolIvoryMat);
    fin.position.set(pxPos, 61.5, -9.85);
    woolworthGroup.add(fin);
  }

  const shoulderTrim = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(34.6, 2.2, 21.0)),
    woolIvoryMat,
  );
  shoulderTrim.position.set(31.0, 112.4, -20.2);
  woolworthGroup.add(shoulderTrim);

  const pinnacleBodyGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.95, 1.25, 14.0, 6));
  const pinnacleTipGeom = tracker.trackGeometry(new THREE.ConeGeometry(1.05, 5.5, 6));
  for (const cx of [21.5, 44.5]) {
    for (const cz of [-11.5, -27.5]) {
      const pBody = new THREE.Mesh(pinnacleBodyGeom, woolIvoryMat);
      pBody.position.set(cx, 119.5, cz);
      woolworthGroup.add(pBody);

      const pTip = new THREE.Mesh(pinnacleTipGeom, woolIvoryMat);
      pTip.position.set(cx, 129.0, cz);
      woolworthGroup.add(pTip);
    }
  }

  const woolUpperTex = createWoolworthTerracottaTexture(tracker, 4, 8);
  const woolUpperGlow = createTowerWindowEmissiveTexture(tracker, 4, 6, 331, 3, 5);
  const woolUpperMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: woolUpperTex,
      emissive: 0xffc675,
      emissiveMap: woolUpperGlow,
      emissiveIntensity: 0.68,
      roughness: 0.7,
      metalness: 0.06,
    }),
  );
  const woolUpperShaft = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(22.0, 44.0, 15.6)),
    woolUpperMat,
  );
  woolUpperShaft.position.set(33.0, 134.0, -19.5);
  woolworthGroup.add(woolUpperShaft);

  // Verdigris Mint-Green Copper Pyramidal Spire Crown with Pixel Patina
  const verdigrisTex = createVerdigrisCopperTexture(tracker, 3, 3);
  const verdigrisCopperMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: verdigrisTex,
      roughness: 0.54,
      metalness: 0.28,
      flatShading: true,
    }),
  );
  const woolCrownBase = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(17.5, 10.0, 13.0)),
    woolIvoryMat,
  );
  woolCrownBase.position.set(33.0, 161.0, -19.5);
  woolworthGroup.add(woolCrownBase);

  const spirePyramid = new THREE.Mesh(
    tracker.trackGeometry(new THREE.ConeGeometry(10.8, 30.0, 4)),
    verdigrisCopperMat,
  );
  spirePyramid.rotation.y = Math.PI * 0.25;
  spirePyramid.position.set(33.0, 181.0, -19.5);
  woolworthGroup.add(spirePyramid);

  const spireLantern = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(1.1, 1.4, 4.5, 6)),
    woolIvoryMat,
  );
  spireLantern.position.set(33.0, 196.8, -19.5);
  woolworthGroup.add(spireLantern);

  addStaticBox(31.0, 12.0, -20.2, 17.0, 12.0, 10.2);

  return {
    plazaWaterMesh,
    colliders,
  };
}
