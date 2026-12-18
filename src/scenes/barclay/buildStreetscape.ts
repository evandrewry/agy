import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import {
  createAsphaltRoadTexture,
  createCarBodyTexture,
  createGlowHaloTexture,
  createSidewalkTexture,
  createStPetersGraniteTexture,
  createStreetSignTexture,
} from '@/scenes/barclay/BarclayTextures';
import { buildRetroTree, createRetroTreeAssets } from '@/scenes/barclay/buildRetroTree';
import type { ResourceTracker } from '@/scenes/barclay/ResourceTracker';

/**
 * Builds the Manhattan streetscape in crisp retro pixel-art aesthetic:
 * - Coarse tarmac roadways, zebra crosswalks, pixel concrete sidewalks & granite curbs
 * - NYC black cast-iron streetlamps with warm additive pixel halo sprites
 * - Low-poly pixel-card Honey Locust street trees
 * - Textured NYC Yellow Cab (checker stripe + headlights/taillights) & town car
 */
export function buildStreetscape(
  parent: THREE.Group,
  physics: PhysicsWorld,
  tracker: ResourceTracker,
): RAPIER.Collider[] {
  const group = new THREE.Group();
  group.name = 'Manhattan_Streetscape';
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

  // 1. Roadway Base Slab (walkable floor at y = 0.0)
  const asphaltTex = createAsphaltRoadTexture(tracker, 16, 12);
  const asphaltMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: 0.9,
      metalness: 0.03,
    }),
  );

  const baseEarth = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(360.0, 0.5, 240.0)),
    asphaltMat,
  );
  baseEarth.position.set(-10.0, -0.25, 0);
  baseEarth.receiveShadow = true;
  group.add(baseEarth);
  addStaticBox(0, -0.5, 0, 140.0, 0.5, 100.0);

  const paintWhiteMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xdedbd2,
      roughness: 0.82,
    }),
  );
  const paintYellowMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xd9a026,
      roughness: 0.78,
    }),
  );

  const zebraBarclayGeom = tracker.trackGeometry(new THREE.BoxGeometry(2.8, 0.015, 0.55));
  for (const cx of [-49.2, 49.2]) {
    for (let z = -4.2; z <= 4.2; z += 1.2) {
      const stripe = new THREE.Mesh(zebraBarclayGeom, paintWhiteMat);
      stripe.position.set(cx, 0.008, z);
      group.add(stripe);
    }
  }

  const zebraCrossAveGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.65, 0.015, 3.0));
  for (const cz of [-7.5, 7.5]) {
    for (let x = 50.0; x <= 66.0; x += 1.4) {
      const s = new THREE.Mesh(zebraCrossAveGeom, paintWhiteMat);
      s.position.set(x, 0.008, cz);
      group.add(s);
    }
    for (let x = -66.0; x <= -50.0; x += 1.4) {
      const s = new THREE.Mesh(zebraCrossAveGeom, paintWhiteMat);
      s.position.set(x, 0.008, cz);
      group.add(s);
    }
  }

  const laneDashGeom = tracker.trackGeometry(new THREE.BoxGeometry(2.6, 0.014, 0.16));
  for (let x = -44; x <= 44; x += 6.5) {
    const dash = new THREE.Mesh(laneDashGeom, paintWhiteMat);
    dash.position.set(x, 0.007, 0);
    group.add(dash);
  }

  const doubleYellowGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.16, 0.014, 96.0));
  for (const dx of [-0.2, 0.2]) {
    const yl = new THREE.Mesh(doubleYellowGeom, paintYellowMat);
    yl.position.set(58.0 + dx, 0.008, 0);
    group.add(yl);
  }

  // 2. Pedestrian Sidewalks
  const sidewalkTex = createSidewalkTexture(tracker, 16, 3);
  const sidewalkMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: sidewalkTex,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );
  const graniteTex = createStPetersGraniteTexture(tracker, 12, 1);
  const graniteCurbMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: graniteTex,
      color: 0x8d9296,
      roughness: 0.68,
      flatShading: true,
    }),
  );

  const southWalk = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(96.0, 0.15, 4.7)),
    sidewalkMat,
  );
  southWalk.position.set(0, 0.075, 7.6);
  southWalk.receiveShadow = true;
  group.add(southWalk);
  addStaticBox(0, 0.075, 7.6, 48.0, 0.075, 2.35);

  const southCurb = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(96.2, 0.16, 0.22)),
    graniteCurbMat,
  );
  southCurb.position.set(0, 0.08, 5.25);
  group.add(southCurb);

  const northWalk = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(96.0, 0.15, 4.7)),
    sidewalkMat,
  );
  northWalk.position.set(0, 0.075, -7.6);
  northWalk.receiveShadow = true;
  group.add(northWalk);
  addStaticBox(0, 0.075, -7.6, 48.0, 0.075, 2.35);

  const northCurb = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(96.2, 0.16, 0.22)),
    graniteCurbMat,
  );
  northCurb.position.set(0, 0.08, -5.25);
  group.add(northCurb);

  const aveSidewalkGeom = tracker.trackGeometry(new THREE.BoxGeometry(2.6, 0.15, 22.0));
  for (const [sx, sz] of [
    [-47.3, -21.0],
    [-47.3, 21.0],
    [47.3, -21.0],
    [47.3, 21.0],
  ] as const) {
    const sw = new THREE.Mesh(aveSidewalkGeom, sidewalkMat);
    sw.position.set(sx, 0.075, sz);
    sw.receiveShadow = true;
    group.add(sw);
    addStaticBox(sx, 0.075, sz, 1.3, 0.075, 11.0);
  }

  const farWalkGeom = tracker.trackGeometry(new THREE.BoxGeometry(4.0, 0.15, 92.0));
  for (const fx of [-70.0, 70.0]) {
    const fw = new THREE.Mesh(farWalkGeom, sidewalkMat);
    fw.position.set(fx, 0.075, 0);
    fw.receiveShadow = true;
    group.add(fw);
  }

  // 3. NYC Black Cast-Iron Pendant Streetlamps + Pixel Halo Sprites
  const castIronMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x1e2226,
      roughness: 0.5,
      metalness: 0.68,
      flatShading: true,
    }),
  );
  const lampBulbMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xfff3d1,
      emissive: 0xffd185,
      emissiveIntensity: 1.45,
      roughness: 0.2,
    }),
  );
  const haloTex = createGlowHaloTexture(tracker);
  const haloSpriteMat = tracker.trackMaterial(
    new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xffcb7a,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    }),
  );

  const lampBaseGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.18, 0.26, 1.0, 6));
  const lampPostGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.08, 0.11, 5.4, 6));
  const lampArmGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.12, 0.12, 1.25));
  const lampShadeGeom = tracker.trackGeometry(new THREE.ConeGeometry(0.3, 0.22, 7));
  const lampGlassGeom = tracker.trackGeometry(new THREE.OctahedronGeometry(0.16, 0));

  const streetLamps = [
    { x: -36.0, z: 5.85, armDir: -1 },
    { x: -15.0, z: 5.85, armDir: -1 },
    { x: 15.0, z: 5.85, armDir: -1 },
    { x: 36.0, z: 5.85, armDir: -1 },
    { x: -38.0, z: -5.85, armDir: 1 },
    { x: -11.5, z: -5.85, armDir: 1 },
    { x: 13.5, z: -5.85, armDir: 1 },
    { x: 36.0, z: -5.85, armDir: 1 },
  ];

  for (const sl of streetLamps) {
    const base = new THREE.Mesh(lampBaseGeom, castIronMat);
    base.position.set(sl.x, 0.65, sl.z);
    group.add(base);

    const post = new THREE.Mesh(lampPostGeom, castIronMat);
    post.position.set(sl.x, 3.8, sl.z);
    group.add(post);

    const arm = new THREE.Mesh(lampArmGeom, castIronMat);
    arm.position.set(sl.x, 6.4, sl.z + sl.armDir * 0.55);
    group.add(arm);

    const shade = new THREE.Mesh(lampShadeGeom, castIronMat);
    shade.position.set(sl.x, 6.26, sl.z + sl.armDir * 1.1);
    group.add(shade);

    const bulb = new THREE.Mesh(lampGlassGeom, lampBulbMat);
    bulb.position.set(sl.x, 6.08, sl.z + sl.armDir * 1.1);
    group.add(bulb);

    const halo = new THREE.Sprite(haloSpriteMat);
    halo.position.set(sl.x, 6.08, sl.z + sl.armDir * 1.1);
    halo.scale.set(1.75, 1.75, 1);
    group.add(halo);
  }

  // 4. Curbed Sidewalk Retro Pixel-Card Street Trees
  const treeAssets = createRetroTreeAssets(tracker);
  const pitRimGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.6, 0.14, 1.4));
  const streetTreePositions = [
    [-21.5, 6.25],
    [22.5, 6.25],
    [-34.5, -6.25],
    [24.5, -6.25],
  ] as const;

  streetTreePositions.forEach(([tx, tz], idx) => {
    const pit = new THREE.Mesh(pitRimGeom, castIronMat);
    pit.position.set(tx, 0.21, tz);
    group.add(pit);

    buildRetroTree(group, treeAssets, tx, 0.2, tz, 0.88, idx % 2 === 1);
  });

  // 5. NYC DOT Pixel Street Signs & "ONE WAY <-"
  const poleSignGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.045, 0.045, 3.4, 6));
  const bladeGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.4, 0.36, 0.04));

  const barclayGreenTex = createStreetSignTexture(tracker, 'BARCLAY ST', '#135c38', '#ffffff');
  const broadwayGreenTex = createStreetSignTexture(tracker, 'BROADWAY', '#135c38', '#ffffff');
  const churchGreenTex = createStreetSignTexture(tracker, 'CHURCH ST', '#135c38', '#ffffff');
  const oneWayTex = createStreetSignTexture(tracker, '<- ONE WAY', '#ffffff', '#15181c');

  const barclaySignMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ map: barclayGreenTex, roughness: 0.45 }),
  );
  const broadwaySignMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ map: broadwayGreenTex, roughness: 0.45 }),
  );
  const churchSignMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ map: churchGreenTex, roughness: 0.45 }),
  );
  const oneWayMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ map: oneWayTex, roughness: 0.45 }),
  );

  for (const corner of [
    { x: 46.8, z: -5.85, aveMat: broadwaySignMat },
    { x: -46.8, z: 5.85, aveMat: churchSignMat },
  ]) {
    const pole = new THREE.Mesh(poleSignGeom, castIronMat);
    pole.position.set(corner.x, 1.85, corner.z);
    group.add(pole);

    const bBlade = new THREE.Mesh(bladeGeom, barclaySignMat);
    bBlade.position.set(corner.x, 3.38, corner.z);
    group.add(bBlade);

    const aBlade = new THREE.Mesh(bladeGeom, corner.aveMat);
    aBlade.rotation.y = Math.PI * 0.5;
    aBlade.position.set(corner.x, 3.02, corner.z);
    group.add(aBlade);

    const oneWay = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(1.15, 0.42, 0.04)),
      oneWayMat,
    );
    oneWay.position.set(corner.x, 2.48, corner.z);
    group.add(oneWay);
  }

  // 6. Hydrants, Citi Bike Dock & Pixel-Textured NYC Yellow Cab + Town Car
  const hydrantMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xa62621,
      roughness: 0.48,
      metalness: 0.4,
      flatShading: true,
    }),
  );
  const hydrantGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.14, 0.16, 0.78, 7));
  for (const [hx, hz] of [
    [29.5, 5.7],
    [-29.5, -5.7],
  ] as const) {
    const hyd = new THREE.Mesh(hydrantGeom, hydrantMat);
    hyd.position.set(hx, 0.54, hz);
    group.add(hyd);
  }

  const citiBlueMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x0f5ba7,
      roughness: 0.48,
      metalness: 0.5,
      flatShading: true,
    }),
  );
  const citiRail = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(6.2, 0.14, 0.36)),
    castIronMat,
  );
  citiRail.position.set(42.0, 0.22, -5.85);
  group.add(citiRail);

  const bikeWheelGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 8));
  const bikeFrameGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.08, 0.52, 0.75));
  for (let bx = 39.6; bx <= 44.4; bx += 1.2) {
    const wf = new THREE.Mesh(bikeWheelGeom, castIronMat);
    wf.rotation.z = Math.PI * 0.5;
    wf.position.set(bx, 0.48, -6.1);
    group.add(wf);

    const frame = new THREE.Mesh(bikeFrameGeom, citiBlueMat);
    frame.position.set(bx, 0.68, -6.3);
    group.add(frame);
  }

  const headlightMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xfff2bd,
      emissive: 0xffe494,
      emissiveIntensity: 1.5,
    }),
  );
  const taillightMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xd9261c,
      emissive: 0xb81a14,
      emissiveIntensity: 1.15,
    }),
  );
  const lightBoxGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.08, 0.18, 0.3));

  const buildVehicle = (vx: number, vz: number, isTaxi: boolean): void => {
    const carGroup = new THREE.Group();
    carGroup.position.set(vx, 0, vz);
    group.add(carGroup);

    const bodyTex = createCarBodyTexture(tracker, isTaxi);
    const carPaintMat = tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        map: bodyTex,
        roughness: 0.38,
        metalness: 0.52,
        flatShading: true,
      }),
    );
    const tireMat = tracker.trackMaterial(
      new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.9, flatShading: true }),
    );
    const cabinGlassMat = tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x1f2833,
        roughness: 0.24,
        metalness: 0.45,
        flatShading: true,
      }),
    );

    const chassis = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(4.45, 0.74, 1.88)),
      carPaintMat,
    );
    chassis.position.y = 0.62;
    chassis.castShadow = true;
    carGroup.add(chassis);

    const cabin = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(2.35, 0.62, 1.62)),
      cabinGlassMat,
    );
    cabin.position.set(0.15, 1.24, 0);
    carGroup.add(cabin);

    const roof = new THREE.Mesh(
      tracker.trackGeometry(new THREE.BoxGeometry(2.05, 0.08, 1.56)),
      carPaintMat,
    );
    roof.position.set(0.15, 1.56, 0);
    carGroup.add(roof);

    if (isTaxi) {
      const medallionTop = new THREE.Mesh(
        tracker.trackGeometry(new THREE.BoxGeometry(0.32, 0.2, 0.62)),
        lampBulbMat,
      );
      medallionTop.position.set(0.1, 1.68, 0);
      carGroup.add(medallionTop);
    }

    // Westbound (-X) headlights & east (+X) ruby taillights
    for (const lz of [-0.62, 0.62]) {
      const hl = new THREE.Mesh(lightBoxGeom, headlightMat);
      hl.position.set(-2.24, 0.64, lz);
      carGroup.add(hl);

      const tl = new THREE.Mesh(lightBoxGeom, taillightMat);
      tl.position.set(2.24, 0.64, lz);
      carGroup.add(tl);
    }

    const wheelGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 8));
    for (const [wx, wz] of [
      [-1.4, -0.88],
      [-1.4, 0.88],
      [1.4, -0.88],
      [1.4, 0.88],
    ] as const) {
      const w = new THREE.Mesh(wheelGeom, tireMat);
      w.rotation.x = Math.PI * 0.5;
      w.position.set(wx, 0.34, wz);
      carGroup.add(w);
    }

    addStaticBox(vx, 0.82, vz, 2.25, 0.82, 0.96);
  };

  buildVehicle(-12.5, 3.0, true);
  buildVehicle(-26.0, -3.1, false);

  // 7. Block Perimeter Boundary Colliders
  addStaticBox(0, 6.0, 42.0, 68.0, 6.0, 1.0);
  addStaticBox(0, 6.0, -42.0, 68.0, 6.0, 1.0);
  addStaticBox(64.0, 6.0, 0, 1.0, 6.0, 44.0);
  addStaticBox(-64.0, 6.0, 0, 1.0, 6.0, 44.0);

  return colliders;
}
