import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

import type { PhysicsWorld } from '@/physics/PhysicsWorld';
import {
  createAsphaltRoadTexture,
  createSidewalkTexture,
  createStreetSignTexture,
} from '@/scenes/barclay/BarclayTextures';
import type { ResourceTracker } from '@/scenes/barclay/ResourceTracker';

/**
 * Builds the Manhattan streetscape for Barclay Street between Broadway and Church Street:
 * - Barclay St westbound one-way roadway + Broadway & Church St intersections + zebra crosswalks
 * - Pedestrian sidewalks + granite curbs (leaving North plaza entrance at z=-9.75 wide open)
 * - NYC black cast-iron pendant streetlamps, curbed trees, DOT green signs, ONE WAY <- signs
 * - Fire hydrants, Citi Bike dock, curbside NYC Yellow Cab & town car, boundary colliders
 */
export function buildStreetscape(
  parent: THREE.Group,
  physics: PhysicsWorld,
  tracker: ResourceTracker,
  anisotropy: number,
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
  const asphaltTex = createAsphaltRoadTexture(tracker, anisotropy, 16, 12);
  const asphaltMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: 0.84,
      metalness: 0.04,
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

  // Road Markings (crosswalks, lane dashes, Broadway double yellow)
  const paintWhiteMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xe6e4de,
      roughness: 0.72,
    }),
  );
  const paintYellowMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xe0aa2b,
      roughness: 0.68,
    }),
  );

  // Zebra crosswalk stripes on Broadway (x = +48.5) & Church St (x = -48.5) across Barclay
  const zebraBarclayGeom = tracker.trackGeometry(new THREE.BoxGeometry(2.8, 0.015, 0.55));
  for (const cx of [-49.2, 49.2]) {
    for (let z = -4.2; z <= 4.2; z += 1.2) {
      const stripe = new THREE.Mesh(zebraBarclayGeom, paintWhiteMat);
      stripe.position.set(cx, 0.008, z);
      group.add(stripe);
    }
  }

  // Zebra crosswalks across Broadway & Church St aligned to North & South sidewalks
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

  // Barclay St westbound center dashed white lane line
  const laneDashGeom = tracker.trackGeometry(new THREE.BoxGeometry(2.6, 0.014, 0.16));
  for (let x = -44; x <= 44; x += 6.5) {
    const dash = new THREE.Mesh(laneDashGeom, paintWhiteMat);
    dash.position.set(x, 0.007, 0);
    group.add(dash);
  }

  // Broadway double-yellow centerline (x = 58.0) & Church St dashed lines (x = -58.0)
  const doubleYellowGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.16, 0.014, 96.0));
  for (const dx of [-0.2, 0.2]) {
    const yl = new THREE.Mesh(doubleYellowGeom, paintYellowMat);
    yl.position.set(58.0 + dx, 0.008, 0);
    group.add(yl);
  }

  // 2. Pedestrian Sidewalks (y = 0.14m so capsules smoothly step up curbs from street!)
  const sidewalkTex = createSidewalkTexture(tracker, anisotropy, 16, 3);
  const sidewalkMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      map: sidewalkTex,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );
  const graniteCurbMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x878b8f,
      roughness: 0.56,
    }),
  );

  // South Sidewalk (x in [-48, +48], z in [+5.25, +9.95], top y = 0.15m)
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

  // North Sidewalk (x in [-48, +48], z in [-9.95, -5.25], top y = 0.15m)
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

  // Wrapping East (Broadway) & West (Church St) block return sidewalks along corners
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

  // Far sidewalks across Broadway & Church Street
  const farWalkGeom = tracker.trackGeometry(new THREE.BoxGeometry(4.0, 0.15, 92.0));
  for (const fx of [-70.0, 70.0]) {
    const fw = new THREE.Mesh(farWalkGeom, sidewalkMat);
    fw.position.set(fx, 0.075, 0);
    fw.receiveShadow = true;
    group.add(fw);
  }

  // 3. NYC Black Cast-Iron Pendant Streetlamps (castShadow = false)
  const castIronMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0x1e2226,
      roughness: 0.42,
      metalness: 0.72,
    }),
  );
  const lampBulbMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xfff3d1,
      emissive: 0xffd58f,
      emissiveIntensity: 1.15,
      roughness: 0.2,
    }),
  );

  const lampBaseGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.18, 0.26, 1.0, 8));
  const lampPostGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.08, 0.11, 5.4, 8));
  const lampArmGeom = tracker.trackGeometry(new THREE.BoxGeometry(0.12, 0.12, 1.25));
  const lampShadeGeom = tracker.trackGeometry(new THREE.ConeGeometry(0.3, 0.22, 10));
  const lampGlassGeom = tracker.trackGeometry(new THREE.SphereGeometry(0.16, 10, 8));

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
  }

  // 4. Curbed Sidewalk Street Trees
  const streetTrunkMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ color: 0x5c4c3d, roughness: 0.92 }),
  );
  const streetLeafMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ color: 0x548540, roughness: 0.84 }),
  );
  const pitRimGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.6, 0.14, 1.4));
  const streetTrunkGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.14, 0.2, 3.6, 8));
  const streetCrownGeom = tracker.trackGeometry(new THREE.DodecahedronGeometry(2.05, 1));

  for (const [tx, tz] of [
    [-21.5, 6.25],
    [22.5, 6.25],
    [-34.5, -6.25],
    [24.5, -6.25],
  ] as const) {
    const pit = new THREE.Mesh(pitRimGeom, castIronMat);
    pit.position.set(tx, 0.21, tz);
    group.add(pit);

    const trunk = new THREE.Mesh(streetTrunkGeom, streetTrunkMat);
    trunk.position.set(tx, 1.95, tz);
    group.add(trunk);

    const crown = new THREE.Mesh(streetCrownGeom, streetLeafMat);
    crown.scale.set(1.15, 0.82, 1.15);
    crown.position.set(tx, 4.45, tz);
    group.add(crown);
  }

  // 5. NYC DOT Street Signs & "ONE WAY <-" (westbound toward Church St)
  const poleSignGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.045, 0.045, 3.4, 8));
  const bladeGeom = tracker.trackGeometry(new THREE.BoxGeometry(1.4, 0.36, 0.04));

  const barclayGreenTex = createStreetSignTexture(
    tracker,
    'BARCLAY ST',
    '#135c38',
    '#ffffff',
    anisotropy,
  );
  const broadwayGreenTex = createStreetSignTexture(
    tracker,
    'BROADWAY',
    '#135c38',
    '#ffffff',
    anisotropy,
  );
  const churchGreenTex = createStreetSignTexture(
    tracker,
    'CHURCH ST',
    '#135c38',
    '#ffffff',
    anisotropy,
  );
  const oneWayTex = createStreetSignTexture(
    tracker,
    '<- ONE WAY',
    '#ffffff',
    '#15181c',
    anisotropy,
  );

  const barclaySignMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ map: barclayGreenTex, roughness: 0.4 }),
  );
  const broadwaySignMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ map: broadwayGreenTex, roughness: 0.4 }),
  );
  const churchSignMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ map: churchGreenTex, roughness: 0.4 }),
  );
  const oneWayMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ map: oneWayTex, roughness: 0.4 }),
  );

  // Corner Sign Assemblies (Broadway & Barclay at x=+46.8; Church & Barclay at x=-46.8)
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

  // 6. NYC Red Fire Hydrants, Citi Bike Dock & Curbside NYC Yellow Cab + Town Car
  const hydrantMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ color: 0xb82924, roughness: 0.36, metalness: 0.45 }),
  );
  const hydrantGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.14, 0.16, 0.78, 10));
  for (const [hx, hz] of [
    [29.5, 5.7],
    [-29.5, -5.7],
  ] as const) {
    const hyd = new THREE.Mesh(hydrantGeom, hydrantMat);
    hyd.position.set(hx, 0.54, hz);
    group.add(hyd);
  }

  // Citi Bike Dock along North Curb near Broadway (x = +39..+45, z = -5.85)
  const citiBlueMat = tracker.trackMaterial(
    new THREE.MeshStandardMaterial({ color: 0x0f5ba7, roughness: 0.38, metalness: 0.55 }),
  );
  const citiRail = new THREE.Mesh(
    tracker.trackGeometry(new THREE.BoxGeometry(6.2, 0.14, 0.36)),
    castIronMat,
  );
  citiRail.position.set(42.0, 0.22, -5.85);
  group.add(citiRail);

  const bikeWheelGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 12));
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

  // Parked NYC Yellow Cab on South Curbside Barclay St (x = -12, z = 2.8, facing west -X)
  const buildVehicle = (vx: number, vz: number, bodyColor: number, isTaxi: boolean): void => {
    const carGroup = new THREE.Group();
    carGroup.position.set(vx, 0, vz);
    group.add(carGroup);

    const carPaintMat = tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: 0.24,
        metalness: 0.65,
      }),
    );
    const tireMat = tracker.trackMaterial(
      new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.88 }),
    );
    const cabinGlassMat = tracker.trackMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x1f2833,
        roughness: 0.14,
        metalness: 0.45,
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

    const wheelGeom = tracker.trackGeometry(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 12));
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

  buildVehicle(-12.5, 3.0, 0xf2b705, true);
  buildVehicle(-26.0, -3.1, 0x1e2228, false);

  // 7. Invisible Block Perimeter Boundary Colliders (keep player inside Broadway-Church St corridor)
  addStaticBox(0, 6.0, 42.0, 68.0, 6.0, 1.0);
  addStaticBox(0, 6.0, -42.0, 68.0, 6.0, 1.0);
  addStaticBox(64.0, 6.0, 0, 1.0, 6.0, 44.0);
  addStaticBox(-64.0, 6.0, 0, 1.0, 6.0, 44.0);

  return colliders;
}
