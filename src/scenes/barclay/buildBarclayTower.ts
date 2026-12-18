import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import {
  createAddressTenTexture,
  createBarclayLimestoneTexture,
  createBarclayShaftTexture,
  createBronzeLatticeTexture,
  createColonnadeFloorTexture,
  createTealMosaicTexture,
} from '@/scenes/barclay/BarclayTextures';
import type { ResourceTracker } from '@/scenes/barclay/ResourceTracker';

export interface BarclayTowerBuildResult {
  lobbyDoorCenter: THREE.Vector3;
  waterMesh: THREE.Mesh;
  colliders: RAPIER.Collider[];
}

/**
 * Builds 10 Barclay Street (Barclay Tower):
 * - 3-story walkable limestone colonnade with 6 fluted piers on granite plinths
 * - Bronze lattice frieze, 3 amber hexagonal lantern chandeliers, brushed-gold "10" plaque
 * - Bronze revolving door + flanking swing doors + glowing interior lobby vestibule preview
 * - West wall teal mosaic water fountain alcove
 * - 56-story pale warm cream precast limestone + bay-window + mitered-corner tower with setbacks
 */
export function buildBarclayTower(
  parent: THREE.Group,
  physics: PhysicsWorld,
  tracker: ResourceTracker,
  anisotropy: number,
): BarclayTowerBuildResult {
  const group = new THREE.Group();
  group.name = '10_Barclay_Tower';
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

  // Materials & Textures
  const limestoneTex = createBarclayLimestoneTexture(tracker, anisotropy, 3, 2);
  const limestoneMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: limestoneTex,
      roughness: 0.78,
      metalness: 0.04,
    }),
  );

  const darkPlinthMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x5c4f44,
      roughness: 0.34,
      metalness: 0.14,
    }),
  );

  const bronzeMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x433322,
      roughness: 0.35,
      metalness: 0.78,
    }),
  );

  const brassHighlightMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xc29c52,
      roughness: 0.28,
      metalness: 0.86,
    }),
  );

  const glassDoorMat = tracker.trackMaterial(
    new THREE.MeshPhysicalMaterial({
      color: 0x89aec9,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.42,
    }),
  );

  const cofferCeilingMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xd9cfbe,
      roughness: 0.85,
      metalness: 0.02,
    }),
  );

  const lanternGlowMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xffd58f,
      emissive: 0xffb347,
      emissiveIntensity: 1.55,
      roughness: 0.25,
    }),
  );

  const latticeTex = createBronzeLatticeTexture(tracker, anisotropy, 5, 1);
  const latticeMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: latticeTex,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.4,
      metalness: 0.75,
      side: THREE.DoubleSide,
    }),
  );

  const colonnadeFloorTex = createColonnadeFloorTexture(tracker, anisotropy, 6, 2);
  const colonnadeFloorMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: colonnadeFloorTex,
      roughness: 0.32,
      metalness: 0.08,
    }),
  );

  // 1. Walkable Colonnade Granite Floor (flush above z=9.75 sidewalk to z=14.1)
  const floorGeom = tracker.trackGeometry(new THREE.BoxGeometry(26.8, 0.04, 4.4));
  const floorMesh = new THREE.Mesh(floorGeom, colonnadeFloorMat);
  floorMesh.position.set(0, 0.165, 11.9);
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // 2. Six Fluted Colonnade Piers on Polished Granite Plinths (z = 10.35)
  const pierXs = [-12.6, -8.2, -3.8, 3.8, 8.2, 12.6];
  const plinthGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.48, 1.24, 1.38));
  const pierShaftGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.26, 7.42, 1.16));
  const pierCapGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.44, 0.4, 1.32));
  const fluteStripGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.11, 7.1, 0.08));

  for (const px of pierXs) {
    const plinth = new THREE.Mesh(plinthGeom, darkPlinthMat);
    plinth.position.set(px, 0.78, 10.35);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    group.add(plinth);

    const shaft = new THREE.Mesh(pierShaftGeom, limestoneMat);
    shaft.position.set(px, 5.11, 10.35);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);

    const cap = new THREE.Mesh(pierCapGeom, limestoneMat);
    cap.position.set(px, 8.66, 10.35);
    group.add(cap);

    // Fluting strips on front (-Z) & back (+Z) faces
    for (const fx of [-0.36, -0.12, 0.12, 0.36]) {
      const fluteFront = new THREE.Mesh(fluteStripGeom, limestoneMat);
      fluteFront.position.set(px + fx, 5.05, 9.75);
      group.add(fluteFront);
    }

    addStaticBox(px, 4.4, 10.35, 0.74, 4.4, 0.69);
  }

  // 3. Cast-Bronze Lattice Transom Frieze & Upper Limestone Entablature
  const latticePlaneGeom = tracker.trackGeometry(new THREE.PlaneGeometry(25.6, 1.9));
  const latticeMesh = new THREE.Mesh(latticePlaneGeom, latticeMat);
  latticeMesh.position.set(0, 7.85, 10.65);
  group.add(latticeMesh);

  const entablatureGeom = tracker.trackGeometry(new THREE.BoxGeometry(38.0, 1.85, 20.6));
  const entablatureMesh = new THREE.Mesh(entablatureGeom, limestoneMat);
  entablatureMesh.position.set(0, 9.72, 20.0);
  entablatureMesh.castShadow = true;
  entablatureMesh.receiveShadow = true;
  group.add(entablatureMesh);

  const corniceLipGeom = tracker.trackGeometry(new THREE.BoxGeometry(38.5, 0.36, 1.1));
  const corniceLip = new THREE.Mesh(corniceLipGeom, limestoneMat);
  corniceLip.position.set(0, 10.48, 9.65);
  group.add(corniceLip);

  // Coffered colonnade soffit & beams
  const soffitGeom = tracker.trackGeometry(new THREE.BoxGeometry(26.6, 0.2, 4.3));
  const soffitMesh = new THREE.Mesh(soffitGeom, cofferCeilingMat);
  soffitMesh.position.set(0, 8.75, 12.15);
  group.add(soffitMesh);

  const cofferBeamGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.45, 0.24, 4.2));
  const downlightGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 12));
  const downlightMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x1e2024,
      emissive: 0xffe4b8,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    }),
  );
  for (const bx of [-10.4, -6.0, -1.9, 1.9, 6.0, 10.4]) {
    const beam = new THREE.Mesh(cofferBeamGeom, limestoneMat);
    beam.position.set(bx, 8.62, 12.15);
    group.add(beam);
  }

  // 4. Three Glowing Amber Hexagonal Lantern Chandeliers
  const rodGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 8));
  const capGeom = tracker.trackGeometry(new THREE.ConeGeometry(0.42, 0.34, 6));
  const lanternBodyGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.36, 0.28, 0.72, 6));
  const bottomFinialGeom = tracker.trackGeometry(new THREE.ConeGeometry(0.28, 0.24, 6));

  for (const lx of [-6.0, 0, 6.0]) {
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(lx, 0, 12.1);

    const rod = new THREE.Mesh(rodGeom, bronzeMat);
    rod.position.y = 7.35;
    lanternGroup.add(rod);

    const topCap = new THREE.Mesh(capGeom, bronzeMat);
    topCap.position.y = 5.9;
    lanternGroup.add(topCap);

    const glowCore = new THREE.Mesh(lanternBodyGeom, lanternGlowMat);
    glowCore.position.y = 5.38;
    lanternGroup.add(glowCore);

    const bottomCap = new THREE.Mesh(bottomFinialGeom, bronzeMat);
    bottomCap.rotation.x = Math.PI;
    bottomCap.position.y = 4.92;
    lanternGroup.add(bottomCap);

    const downlight = new THREE.Mesh(downlightGeom, downlightMat);
    downlight.position.set(lx, 8.64, 12.1);
    group.add(downlight);
    group.add(lanternGroup);
  }

  // Warm welcoming colonnade fill light on entrance
  const colonnadeLight = new THREE.PointLight(0xffcf88, 12, 20, 1.4);
  colonnadeLight.position.set(0, 5.1, 12.2);
  group.add(colonnadeLight);

  // 5. Colonnade Back Storefront Wall (z = 14.0), Bronze Revolving Door & Gold "10"
  const backHeaderGeom = tracker.trackGeometry(new THREE.BoxGeometry(26.8, 1.6, 0.5));
  const backHeader = new THREE.Mesh(backHeaderGeom, bronzeMat);
  backHeader.position.set(0, 4.1, 14.05);
  group.add(backHeader);

  // Upper 2nd/3rd story glass wall inside colonnade with sheer drapery feel
  const backWindowBandGeom = tracker.trackGeometry(new THREE.BoxGeometry(26.4, 3.8, 0.25));
  const sheerDraperyMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xe6dccb,
      roughness: 0.72,
      metalness: 0.05,
    }),
  );
  const backUpperWall = new THREE.Mesh(backWindowBandGeom, sheerDraperyMat);
  backUpperWall.position.set(0, 6.8, 14.18);
  group.add(backUpperWall);

  // Bronze window mullions across the upper colonnade glazing
  const mullionVGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.14, 3.8, 0.3));
  for (let mx = -12.0; mx <= 12.0; mx += 2.4) {
    const m = new THREE.Mesh(mullionVGeom, bronzeMat);
    m.position.set(mx, 6.8, 14.12);
    group.add(m);
  }

  // Warm backlit interior lobby vestibule visible behind entrance glass
  const lobbyGlowWallMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x3b2e22,
      emissive: 0xdca45a,
      emissiveIntensity: 0.48,
      roughness: 0.5,
    }),
  );
  const vestibuleGeom = tracker.trackGeometry(new THREE.BoxGeometry(25.8, 3.6, 0.4));
  const vestibuleBackdrop = new THREE.Mesh(vestibuleGeom, lobbyGlowWallMat);
  vestibuleBackdrop.position.set(0, 1.96, 15.8);
  group.add(vestibuleBackdrop);

  // Lobby marble wall trim + warm reception desk glow visible through revolving doors
  const deskMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x735238,
      emissive: 0x452b16,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    }),
  );
  const deskMesh = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(4.2, 1.15, 0.9)),
    deskMat,
  );
  deskMesh.position.set(0, 0.74, 15.15);
  group.add(deskMesh);

  // Revolving Door Drum at (0, 0.16, 13.75)
  const drumGroup = new THREE.Group();
  drumGroup.position.set(0, 0.16, 13.75);
  group.add(drumGroup);

  const drumCap = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(1.42, 1.42, 0.34, 24)),
    bronzeMat,
  );
  drumCap.position.y = 2.88;
  drumGroup.add(drumCap);

  const drumShell = new THREE.Mesh(
    tracker.trackGeometry(
      new THREE.CylinderGeometry(1.36, 1.36, 2.7, 24, 1, true, Math.PI * 0.18, Math.PI * 0.64),
    ),
    glassDoorMat,
  );
  drumShell.position.y = 1.36;
  drumGroup.add(drumShell);

  const wingGeom = tracker.trackGeometry(new THREE.BoxGeometry(2.4, 2.55, 0.08));
  const wingA = new THREE.Mesh(wingGeom, bronzeMat);
  wingA.position.y = 1.34;
  wingA.rotation.y = Math.PI * 0.25;
  drumGroup.add(wingA);

  const wingB = new THREE.Mesh(wingGeom, bronzeMat);
  wingB.position.y = 1.34;
  wingB.rotation.y = -Math.PI * 0.25;
  drumGroup.add(wingB);

  const drumStileGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.14, 2.8, 0.14));
  for (const sx of [-1.34, 1.34]) {
    const stile = new THREE.Mesh(drumStileGeom, bronzeMat);
    stile.position.set(sx, 1.4, -0.2);
    drumGroup.add(stile);
  }

  // Brushed Gold "10" plaque centered above revolving door
  const tenTex = createAddressTenTexture(tracker, anisotropy);
  const tenMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: tenTex,
      transparent: true,
      alphaTest: 0.12,
      roughness: 0.28,
      metalness: 0.8,
      emissive: 0x5c4618,
      emissiveIntensity: 0.25,
    }),
  );
  const tenMesh = new THREE.Mesh(
    tracker.trackGeometry(new THREE.PlaneGeometry(1.25, 1.25)),
    tenMat,
  );
  tenMesh.position.set(0, 3.88, 13.72);
  tenMesh.rotation.y = Math.PI;
  group.add(tenMesh);

  // Flanking bronze-and-glass swing doors & storefronts
  const swingDoorFrameGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.55, 2.85, 0.16));
  const pushBarGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.95, 0.08, 0.12));
  for (const dx of [-2.45, 2.45]) {
    const glassPane = new THREE.Mesh(swingDoorFrameGeom, glassDoorMat);
    glassPane.position.set(dx, 1.6, 13.98);
    group.add(glassPane);

    const framePost = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(0.14, 3.0, 0.22)),
      bronzeMat,
    );
    framePost.position.set(dx + (dx < 0 ? -0.82 : 0.82), 1.65, 13.96);
    group.add(framePost);

    const pushBar = new THREE.Mesh(pushBarGeom, brassHighlightMat);
    pushBar.position.set(dx, 1.25, 13.86);
    group.add(pushBar);
  }

  // Side colonnade ground-floor window bays (with mullions)
  const sideGlassGeom = tracker.trackGeometry(new THREE.BoxGeometry(8.8, 3.2, 0.12));
  for (const sx of [-8.2, 8.2]) {
    const sg = new THREE.Mesh(sideGlassGeom, glassDoorMat);
    sg.position.set(sx, 1.8, 14.0);
    group.add(sg);
  }

  // Colliders along entrance line so player stops cleanly at revolving door and wall
  addStaticBox(0, 3.5, 14.35, 13.4, 3.5, 0.45);
  addStaticBox(0, 1.5, 13.65, 1.4, 1.5, 1.0);

  // 6. West Colonnade Wall & Teal Mosaic Water Fountain Niche (x = -13.2)
  const westWallGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.8, 8.8, 4.4));
  const westWall = new THREE.Mesh(westWallGeom, limestoneMat);
  westWall.position.set(-13.3, 4.4, 12.1);
  westWall.castShadow = true;
  westWall.receiveShadow = true;
  group.add(westWall);

  const mosaicTex = createTealMosaicTexture(tracker, anisotropy, 2, 2);
  const mosaicMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: mosaicTex,
      roughness: 0.26,
      metalness: 0.14,
    }),
  );
  const nichePanel = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(0.16, 2.35, 1.8)),
    mosaicMat,
  );
  nichePanel.position.set(-12.86, 1.88, 12.1);
  group.add(nichePanel);

  // Patinated bronze tiered fountain basin + water sheen
  const lowerBasin = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(0.68, 0.48, 0.56, 12)),
    bronzeMat,
  );
  lowerBasin.position.set(-12.48, 0.52, 12.1);
  group.add(lowerBasin);

  const upperBasin = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(0.38, 0.22, 0.22, 12)),
    bronzeMat,
  );
  upperBasin.position.set(-12.64, 1.55, 12.1);
  group.add(upperBasin);

  const waterMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x5cc4c0,
      emissive: 0x1e5c5a,
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.25,
    }),
  );
  const waterMesh = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(0.58, 0.58, 0.06, 16)),
    waterMat,
  );
  waterMesh.position.set(-12.48, 0.79, 12.1);
  group.add(waterMesh);

  addStaticBox(-13.3, 4.4, 12.1, 0.55, 4.4, 2.2);

  // East Colonnade End Wall (x = +13.3)
  const eastWall = new THREE.Mesh(westWallGeom, limestoneMat);
  eastWall.position.set(13.3, 4.4, 12.1);
  eastWall.castShadow = true;
  eastWall.receiveShadow = true;
  group.add(eastWall);
  addStaticBox(13.3, 4.4, 12.1, 0.55, 4.4, 2.2);

  // 7. Podium Side Wings (x in [-19, -13.2] and [+13.2, +19])
  const sideWingGeom = tracker.trackGeometry(new THREE.BoxGeometry(5.8, 8.8, 20.0));
  for (const sx of [-16.1, 16.1]) {
    const wing = new THREE.Mesh(sideWingGeom, limestoneMat);
    wing.position.set(sx, 4.4, 20.2);
    wing.castShadow = true;
    wing.receiveShadow = true;
    group.add(wing);

    const wingPlinth = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(5.9, 1.24, 20.1)),
      darkPlinthMat,
    );
    wingPlinth.position.set(sx, 0.78, 20.2);
    group.add(wingPlinth);

    // Side ground-floor bronze retail display bay facing Barclay St (-Z)
    const retailDisplay = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(3.8, 6.2, 0.25)),
      glassDoorMat,
    );
    retailDisplay.position.set(sx, 3.8, 10.16);
    group.add(retailDisplay);

    addStaticBox(sx, 4.4, 20.2, 2.95, 4.4, 10.05);
  }

  // Solid podium rear collider behind colonnade (z = 14.5..30)
  addStaticBox(0, 5.4, 22.3, 13.2, 5.4, 7.8);

  // 8. 56-Story Tower Shaft & Setbacks (y = 10.6 to 185m, pale warm cream precast limestone)
  const lowerShaftTex = createBarclayShaftTexture(tracker, anisotropy, 6, 16);
  const lowerShaftMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: lowerShaftTex,
      roughness: 0.62,
      metalness: 0.14,
    }),
  );

  const lowerShaft = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(37.4, 108.0, 19.8)),
    lowerShaftMat,
  );
  lowerShaft.position.set(0, 64.6, 20.3);
  lowerShaft.castShadow = true;
  lowerShaft.receiveShadow = true;
  group.add(lowerShaft);

  // Projecting 3-sided bay window columns up the main Barclay Street facade
  const bayTex = createBarclayShaftTexture(tracker, anisotropy, 1, 16);
  const bayMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: bayTex,
      roughness: 0.56,
      metalness: 0.18,
    }),
  );
  const bayGeom = tracker.trackGeometry(new THREE.CylinderGeometry(1.5, 1.5, 107.0, 4));
  for (const bx of [-13.6, -6.8, 0, 6.8, 13.6]) {
    const bay = new THREE.Mesh(bayGeom, bayMat);
    bay.rotation.y = Math.PI * 0.25;
    bay.position.set(bx, 64.2, 10.2);
    group.add(bay);
  }

  // Vertical limestone pilasters separating bay rhythms
  const pilasterGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.95, 108.0, 0.7));
  for (const px of [-17.2, -10.2, -3.4, 3.4, 10.2, 17.2]) {
    const pil = new THREE.Mesh(pilasterGeom, limestoneMat);
    pil.position.set(px, 64.6, 10.25);
    group.add(pil);
  }

  // Mitered corner sky-glass accent ribbons on NW and NE edges
  const miterGlassMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x5c80a1,
      roughness: 0.18,
      metalness: 0.45,
    }),
  );
  const cornerRibbonGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.3, 107.5, 1.3));
  for (const cx of [-18.4, 18.4]) {
    const corner = new THREE.Mesh(cornerRibbonGeom, miterGlassMat);
    corner.position.set(cx, 64.4, 10.65);
    group.add(corner);
  }

  // First Setback Tier (y = 118.6..154.6m)
  const setback1Tex = createBarclayShaftTexture(tracker, anisotropy, 5, 6);
  const setback1Mat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: setback1Tex,
      roughness: 0.62,
      metalness: 0.14,
    }),
  );
  const setback1 = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(30.0, 36.0, 15.6)),
    setback1Mat,
  );
  setback1.position.set(0, 136.6, 20.6);
  group.add(setback1);

  const setback1Coping = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(38.0, 1.1, 20.4)),
    limestoneMat,
  );
  setback1Coping.position.set(0, 118.9, 20.3);
  group.add(setback1Coping);

  // Second Setback Crown Tier (y = 154.6..176.6m)
  const setback2Tex = createBarclayShaftTexture(tracker, anisotropy, 3, 4);
  const setback2Mat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: setback2Tex,
      roughness: 0.62,
      metalness: 0.14,
    }),
  );
  const setback2 = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(22.0, 22.0, 12.6)),
    setback2Mat,
  );
  setback2.position.set(0, 165.6, 20.8);
  group.add(setback2);

  // Crown vertical limestone fins
  const crownFinGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.75, 22.8, 0.8));
  for (const fx of [-8.0, -4.0, 0, 4.0, 8.0]) {
    const fin = new THREE.Mesh(crownFinGeom, limestoneMat);
    fin.position.set(fx, 166.0, 14.35);
    group.add(fin);
  }

  // Louvered Mechanical Penthouse Crown (y = 176.6..185.6m)
  const penthouseMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xb7ab98,
      roughness: 0.72,
      metalness: 0.2,
    }),
  );
  const penthouse = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(14.5, 9.0, 9.5)),
    penthouseMat,
  );
  penthouse.position.set(0, 181.1, 20.8);
  group.add(penthouse);

  return {
    lobbyDoorCenter: new THREE.Vector3(0, 0.16, 12.45),
    waterMesh,
    colliders,
  };
}
