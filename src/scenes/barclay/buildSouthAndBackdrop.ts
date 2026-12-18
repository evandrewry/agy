import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import {
  createFederalLimestoneTexture,
  createSevenWtcGlassTexture,
  createStPetersGraniteTexture,
  createTransportationFacadeTexture,
} from '@/scenes/barclay/BarclayTextures';
import type { ResourceTracker } from '@/scenes/barclay/ResourceTracker';

/**
 * Builds the remaining South-side neighbors flanking 10 Barclay Street and the
 * cross-street urban bookends across Broadway (East) and Church Street (West):
 * - 225 Broadway (Transportation Building) at x in [+19, +48]
 * - 22 Barclay Street (St. Peter's Roman Catholic Church) at x in [-46, -19] with 5 climbable steps & 6 Ionic columns
 * - East across Broadway: City Hall Park lawn, fence, trees, and City Hall silhouette
 * - West across Church Street: 90 Church St, 100 Church St, 7 WTC, and One WTC spire
 */
export function buildSouthAndBackdrop(
  parent: THREE.Group,
  physics: PhysicsWorld,
  tracker: ResourceTracker,
  anisotropy: number,
): RAPIER.Collider[] {
  const group = new THREE.Group();
  group.name = 'South_Flanks_And_Backdrop';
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

  // =========================================================================
  // 1. 225 BROADWAY (Transportation Building, x in [+19, +48], ~156m)
  // =========================================================================
  const transGroup = new THREE.Group();
  transGroup.name = '225_Broadway_Transportation';
  group.add(transGroup);

  const transLimestoneMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xddd0bc,
      roughness: 0.74,
      metalness: 0.04,
    }),
  );
  const transShaftTex = createTransportationFacadeTexture(tracker, anisotropy, 5, 13);
  const transShaftMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: transShaftTex,
      roughness: 0.68,
      metalness: 0.06,
    }),
  );
  const darkMetalMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x2a2f36,
      roughness: 0.42,
      metalness: 0.72,
    }),
  );

  // Ground arched podium (y = 0..10m)
  const transPodium = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(29.0, 10.0, 20.4)),
    transLimestoneMat,
  );
  transPodium.position.set(33.5, 5.0, 20.2);
  transPodium.castShadow = true;
  transPodium.receiveShadow = true;
  transGroup.add(transPodium);

  // Ground storefront window bays facing Barclay St (-Z)
  const transStoreGlassMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x2f3b47,
      emissive: 0x7a5c32,
      emissiveIntensity: 0.28,
      roughness: 0.22,
      metalness: 0.3,
    }),
  );
  const storefrontGeom = tracker.trackGeometry(new THREE.BoxGeometry(4.4, 6.4, 0.24));
  for (const sx of [23.5, 30.2, 36.8, 43.5]) {
    const sf = new THREE.Mesh(storefrontGeom, transStoreGlassMat);
    sf.position.set(sx, 3.6, 9.95);
    transGroup.add(sf);
  }

  // Main Renaissance Revival shaft (y = 10..96m) & setbacks (y = 96..156m)
  const transShaft = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(28.4, 86.0, 19.6)),
    transShaftMat,
  );
  transShaft.position.set(33.5, 53.0, 20.2);
  transShaft.castShadow = true;
  transShaft.receiveShadow = true;
  transGroup.add(transShaft);

  const transTier2 = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(21.5, 36.0, 15.2)),
    transShaftMat,
  );
  transTier2.position.set(34.5, 114.0, 20.4);
  transGroup.add(transTier2);

  const transCrown = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(15.0, 24.0, 11.5)),
    transLimestoneMat,
  );
  transCrown.position.set(35.0, 144.0, 20.5);
  transGroup.add(transCrown);

  addStaticBox(33.5, 12.0, 20.2, 14.55, 12.0, 10.25);

  // =========================================================================
  // 2. ST. PETER'S ROMAN CATHOLIC CHURCH (22 Barclay St, x in [-46, -19])
  //    1836 Greek Revival granite temple-front, 5 climbable steps, 6 Ionic columns
  // =========================================================================
  const churchGroup = new THREE.Group();
  churchGroup.name = 'St_Peters_Church';
  group.add(churchGroup);

  const graniteTex = createStPetersGraniteTexture(tracker, anisotropy, 4, 2);
  const churchGraniteMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: graniteTex,
      roughness: 0.72,
      metalness: 0.05,
    }),
  );
  const smoothGraniteMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xa5a9ad,
      roughness: 0.56,
      metalness: 0.06,
    }),
  );
  const darkWoodMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x3b2618,
      roughness: 0.64,
      metalness: 0.08,
    }),
  );
  const goldMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xd9b359,
      emissive: 0x6b5119,
      emissiveIntensity: 0.3,
      roughness: 0.28,
      metalness: 0.85,
    }),
  );

  // Five Climbable Granite Steps (z = 9.75..12.50, y = 0.16..1.06m, width x in [-40.5, -24.5])
  const stepWidth = 16.0;
  for (let i = 0; i < 5; i += 1) {
    const stepTopY = 0.34 + i * 0.18;
    const stepDepth = 0.55;
    const stepCenterZ = 10.02 + i * stepDepth;

    const stepMesh = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(stepWidth, stepTopY, stepDepth + 0.04)),
      smoothGraniteMat,
    );
    stepMesh.position.set(-32.5, stepTopY * 0.5, stepCenterZ);
    stepMesh.receiveShadow = true;
    churchGroup.add(stepMesh);

    addStaticBox(
      -32.5,
      stepTopY * 0.5,
      stepCenterZ,
      stepWidth * 0.5,
      stepTopY * 0.5,
      stepDepth * 0.5,
    );
  }

  // Portico Upper Granite Platform (z = 12.50..15.8, y = 1.06m)
  const porticoDeck = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(20.8, 1.06, 3.6)),
    smoothGraniteMat,
  );
  porticoDeck.position.set(-32.5, 0.53, 14.15);
  porticoDeck.receiveShadow = true;
  churchGroup.add(porticoDeck);
  addStaticBox(-32.5, 0.53, 14.15, 10.4, 0.53, 1.8);

  // Black Wrought-Iron Stair Handrails (center + flanking)
  const railPostGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6));
  const railBarGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.05, 0.05, 2.95));
  for (const rx of [-40.1, -32.5, -24.9]) {
    for (const [pz, py] of [
      [10.0, 0.72],
      [12.4, 1.48],
    ] as const) {
      const post = new THREE.Mesh(railPostGeom, darkMetalMat);
      post.position.set(rx, py, pz);
      churchGroup.add(post);
    }
    const bar = new THREE.Mesh(railBarGeom, darkMetalMat);
    bar.position.set(rx, 1.54, 11.2);
    bar.rotation.x = -0.3;
    churchGroup.add(bar);
  }

  // Six Monumental Smooth Pale-Gray Granite Ionic Columns (z = 12.95)
  const colBaseGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.15, 0.42, 1.15));
  const colShaftGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.42, 0.5, 8.6, 16));
  const colCapitalGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.22, 0.52, 1.08));
  const columnXs = [-39.0, -36.4, -33.8, -31.2, -28.6, -26.0];

  for (const cx of columnXs) {
    const base = new THREE.Mesh(colBaseGeom, smoothGraniteMat);
    base.position.set(cx, 1.27, 12.95);
    churchGroup.add(base);

    const shaft = new THREE.Mesh(colShaftGeom, smoothGraniteMat);
    shaft.position.set(cx, 5.78, 12.95);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    churchGroup.add(shaft);

    const cap = new THREE.Mesh(colCapitalGeom, smoothGraniteMat);
    cap.position.set(cx, 10.22, 12.95);
    churchGroup.add(cap);

    addStaticBox(cx, 5.5, 12.95, 0.55, 4.5, 0.55);
  }

  // Main Sanctuary Granite Nave Building (z = 15.6..31.0, width x in [-43, -19.5], height ~16.5m)
  const naveBody = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(23.5, 14.2, 16.0)),
    churchGraniteMat,
  );
  naveBody.position.set(-31.25, 7.1, 23.6);
  naveBody.castShadow = true;
  naveBody.receiveShadow = true;
  churchGroup.add(naveBody);

  // Three Dark-Wood Sanctuary Double Doors inside the Portico
  const doorGeom = tracker.trackGeometry(new THREE.BoxGeometry(2.1, 4.1, 0.28));
  const lintelGeom = tracker.trackGeometry(new THREE.BoxGeometry(2.6, 0.45, 0.42));
  for (const dx of [-36.4, -32.5, -28.6]) {
    const door = new THREE.Mesh(doorGeom, darkWoodMat);
    door.position.set(dx, 3.11, 15.56);
    churchGroup.add(door);

    const lintel = new THREE.Mesh(lintelGeom, smoothGraniteMat);
    lintel.position.set(dx, 5.36, 15.52);
    churchGroup.add(lintel);
  }

  // Classical Portico Entablature & Broad Triangular Pediment + Gold Cross
  const churchArchitrave = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(20.6, 1.5, 4.6)),
    smoothGraniteMat,
  );
  churchArchitrave.position.set(-32.5, 11.2, 14.3);
  churchArchitrave.castShadow = true;
  churchGroup.add(churchArchitrave);

  const pedimentShape = new THREE.Shape();
  pedimentShape.moveTo(-10.4, 0);
  pedimentShape.lineTo(10.4, 0);
  pedimentShape.lineTo(0, 3.9);
  pedimentShape.closePath();

  const pedimentGeom = tracker.trackGeometry(
    new THREE.ExtrudeGeometry(pedimentShape, {
      depth: 4.5,
      bevelEnabled: false,
    }),
  );
  const pedimentMesh = new THREE.Mesh(pedimentGeom, smoothGraniteMat);
  pedimentMesh.position.set(-32.5, 11.95, 12.1);
  pedimentMesh.castShadow = true;
  churchGroup.add(pedimentMesh);

  // Niche Plaque & Gold Cross on Apex
  const nicheOval = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(0.85, 0.85, 0.25, 16)),
    churchGraniteMat,
  );
  nicheOval.rotation.x = Math.PI * 0.5;
  nicheOval.position.set(-32.5, 13.45, 12.15);
  churchGroup.add(nicheOval);

  const crossV = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(0.18, 1.7, 0.18)),
    goldMat,
  );
  crossV.position.set(-32.5, 16.55, 12.5);
  churchGroup.add(crossV);

  const crossH = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(0.95, 0.18, 0.18)),
    goldMat,
  );
  crossH.position.set(-32.5, 16.85, 12.5);
  churchGroup.add(crossH);

  // Low Granite Curb + Black Wrought-Iron Perimeter Fence along West Church St Yard (x in [-46, -42.5])
  const yardCurb = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(5.6, 0.45, 20.5)),
    smoothGraniteMat,
  );
  yardCurb.position.set(-43.6, 0.35, 20.2);
  churchGroup.add(yardCurb);

  const ironFenceFront = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(5.4, 1.15, 0.12)),
    darkMetalMat,
  );
  ironFenceFront.position.set(-43.6, 1.05, 10.1);
  churchGroup.add(ironFenceFront);

  const ironFenceWest = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(0.12, 1.15, 20.2)),
    darkMetalMat,
  );
  ironFenceWest.position.set(-46.3, 1.05, 20.2);
  churchGroup.add(ironFenceWest);

  addStaticBox(-31.25, 7.5, 23.6, 11.8, 7.5, 8.0);
  addStaticBox(-43.6, 1.5, 20.2, 2.8, 1.5, 10.2);

  // =========================================================================
  // 3. EAST ACROSS BROADWAY: CITY HALL PARK (x in [+68, +118], castShadow = false)
  // =========================================================================
  const chpGroup = new THREE.Group();
  chpGroup.name = 'City_Hall_Park';
  group.add(chpGroup);

  const lawnMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x4b7741,
      roughness: 0.92,
    }),
  );
  const parkLawn = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(48.0, 0.2, 72.0)),
    lawnMat,
  );
  parkLawn.position.set(92.0, 0.16, 0);
  parkLawn.receiveShadow = true;
  chpGroup.add(parkLawn);

  // Park Perimeter Granite Wall & Black Iron Fence + Stone Piers facing Broadway (x = 68.5)
  const parkCurb = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(0.65, 0.55, 72.0)),
    smoothGraniteMat,
  );
  parkCurb.position.set(68.6, 0.42, 0);
  chpGroup.add(parkCurb);

  const parkFence = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(0.14, 1.15, 72.0)),
    darkMetalMat,
  );
  parkFence.position.set(68.6, 1.2, 0);
  chpGroup.add(parkFence);

  const stonePierGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.85, 1.9, 0.85));
  for (let pz = -32; pz <= 32; pz += 16) {
    const pier = new THREE.Mesh(stonePierGeom, smoothGraniteMat);
    pier.position.set(68.6, 1.0, pz);
    chpGroup.add(pier);
  }

  // Park Trees (no shadows on foliage)
  const parkTrunkMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ color: 0x56473a, roughness: 0.92 }),
  );
  const parkLeafMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ color: 0x4d7e3c, roughness: 0.85 }),
  );
  const pTrunkGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.24, 0.34, 5.2, 8));
  const pCrownGeom = tracker.trackGeometry(new THREE.DodecahedronGeometry(3.6, 1));
  for (const [tx, tz] of [
    [74, -22],
    [76, -8],
    [75, 10],
    [74, 24],
    [86, -15],
    [87, 15],
    [90, 0],
  ] as const) {
    const t = new THREE.Mesh(pTrunkGeom, parkTrunkMat);
    t.position.set(tx, 2.7, tz);
    chpGroup.add(t);

    const c = new THREE.Mesh(pCrownGeom, parkLeafMat);
    c.scale.set(1.15, 0.85, 1.15);
    c.position.set(tx, 7.1, tz);
    chpGroup.add(c);
  }

  // Historic City Hall Classical Building Silhouette across Park (x = +106)
  const cityHallMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ color: 0xe3ddcf, roughness: 0.72 }),
  );
  const chBody = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(16.0, 18.0, 44.0)),
    cityHallMat,
  );
  chBody.position.set(106.0, 9.0, 0);
  chpGroup.add(chBody);

  const chCupola = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(2.6, 3.4, 12.0, 12)),
    cityHallMat,
  );
  chCupola.position.set(104.0, 23.0, 0);
  chpGroup.add(chCupola);

  // =========================================================================
  // 4. WEST ACROSS CHURCH STREET: 90 CHURCH, 100 CHURCH, 7 WTC & ONE WTC
  //    (castShadow = false)
  // =========================================================================
  const westGroup = new THREE.Group();
  westGroup.name = 'West_Church_Street_Backdrop';
  group.add(westGroup);

  // 90 Church Street (Federal Office Building, x in [-94, -68], z in [-44, -8])
  const fedTex = createFederalLimestoneTexture(tracker, anisotropy, 6, 8);
  const fedMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: fedTex,
      roughness: 0.72,
      metalness: 0.06,
    }),
  );
  const fedMain = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(26.0, 74.0, 36.0)),
    fedMat,
  );
  fedMain.position.set(-81.0, 37.0, -26.0);
  westGroup.add(fedMain);

  const fedPenthouse = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(16.0, 8.0, 24.0)),
    fedMat,
  );
  fedPenthouse.position.set(-81.0, 78.0, -26.0);
  westGroup.add(fedPenthouse);

  // 100 Church Street / Southwest Corner Office Building (x in [-96, -68], z in [+10, +46])
  const office100Mat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x3b444f,
      roughness: 0.34,
      metalness: 0.45,
    }),
  );
  const office100 = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(28.0, 86.0, 36.0)),
    office100Mat,
  );
  office100.position.set(-82.0, 43.0, 28.0);
  westGroup.add(office100);

  // 7 World Trade Center (52 stories, silver-blue reflective glass behind 90 Church)
  const sevenTex = createSevenWtcGlassTexture(tracker, anisotropy, 6, 16);
  const sevenMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: sevenTex,
      roughness: 0.18,
      metalness: 0.58,
    }),
  );
  const sevenWtc = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(36.0, 192.0, 24.0)),
    sevenMat,
  );
  sevenWtc.position.set(-122.0, 96.0, -28.0);
  westGroup.add(sevenWtc);

  // One World Trade Center Spire Silhouette on Southwest Skyline (within 560m farPlane!)
  const oneWtcMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x7ba4ca,
      roughness: 0.18,
      metalness: 0.65,
    }),
  );
  const oneWtcBody = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(13.5, 22.0, 290.0, 8)),
    oneWtcMat,
  );
  oneWtcBody.rotation.y = Math.PI * 0.125;
  oneWtcBody.position.set(-148.0, 145.0, 42.0);
  westGroup.add(oneWtcBody);

  const oneWtcSpire = new THREE.Mesh(
    tracker.trackGeometry(new THREE.CylinderGeometry(0.45, 1.8, 72.0, 8)),
    smoothGraniteMat,
  );
  oneWtcSpire.position.set(-148.0, 326.0, 42.0);
  westGroup.add(oneWtcSpire);

  return colliders;
}
