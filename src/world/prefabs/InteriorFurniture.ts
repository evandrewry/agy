import {
  type Blueprint,
  box,
  collider,
  cylinder,
  halo,
  type MaterialId,
  type MeshPartSpec,
  pointLight,
} from '@/world/core/Blueprint';

export function createLobbyArmchairBlueprint(
  fabricMat: MaterialId,
  woodMat: MaterialId,
): Blueprint {
  const parts: MeshPartSpec[] = [
    // Legs
    box([0.08, 0.22, 0.08], woodMat, { pos: [-0.34, 0.11, -0.32] }),
    box([0.08, 0.22, 0.08], woodMat, { pos: [0.34, 0.11, -0.32] }),
    box([0.08, 0.22, 0.08], woodMat, { pos: [-0.34, 0.11, 0.32] }),
    box([0.08, 0.22, 0.08], woodMat, { pos: [0.34, 0.11, 0.32] }),
    // Seat frame & cushion
    box([0.84, 0.14, 0.82], woodMat, { pos: [0, 0.26, 0] }),
    box([0.74, 0.18, 0.72], fabricMat, { pos: [0, 0.4, 0.03] }),
    // Backrest & arms
    box([0.84, 0.62, 0.16], fabricMat, { pos: [0, 0.68, -0.32] }),
    box([0.14, 0.4, 0.78], fabricMat, { pos: [-0.38, 0.52, -0.01] }),
    box([0.14, 0.4, 0.78], fabricMat, { pos: [0.38, 0.52, -0.01] }),
  ];

  return {
    name: `LobbyArmchair_${fabricMat}`,
    parts,
    colliders: [collider([0, 0.46, 0], [0.46, 0.46, 0.44])],
  };
}

export function createConciergeDeskBlueprint(
  bodyMat: MaterialId,
  topMat: MaterialId,
  trimMat: MaterialId,
): Blueprint {
  const parts: MeshPartSpec[] = [
    box([4.2, 0.96, 1.15], bodyMat, { pos: [0, 0.48, 0], castShadow: true, receiveShadow: true }),
    box([4.42, 0.14, 1.38], topMat, { pos: [0, 1.03, 0], receiveShadow: true }),
    box([4.26, 0.08, 1.2], trimMat, { pos: [0, 0.14, 0] }),
    box([4.26, 0.06, 0.06], trimMat, { pos: [0, 0.86, 0.58] }),
    // Front decorative brass flutes
    box([0.08, 0.68, 0.04], trimMat, { pos: [-1.4, 0.5, 0.58] }),
    box([0.08, 0.68, 0.04], trimMat, { pos: [-0.46, 0.5, 0.58] }),
    box([0.08, 0.68, 0.04], trimMat, { pos: [0.46, 0.5, 0.58] }),
    box([0.08, 0.68, 0.04], trimMat, { pos: [1.4, 0.5, 0.58] }),
    // Twin banker/concierge desk lamps
    cylinder(0.06, 0.1, 0.06, 6, trimMat, { pos: [-1.55, 1.13, 0.1] }),
    cylinder(0.025, 0.025, 0.28, 6, trimMat, { pos: [-1.55, 1.28, 0.1] }),
    box([0.26, 0.12, 0.14], 'lampBulb', { pos: [-1.55, 1.44, 0.1] }),
    cylinder(0.06, 0.1, 0.06, 6, trimMat, { pos: [1.55, 1.13, 0.1] }),
    cylinder(0.025, 0.025, 0.28, 6, trimMat, { pos: [1.55, 1.28, 0.1] }),
    box([0.26, 0.12, 0.14], 'lampBulb', { pos: [1.55, 1.44, 0.1] }),
  ];

  return {
    name: `ConciergeDesk_${bodyMat}`,
    parts,
    colliders: [collider([0, 0.56, 0], [2.21, 0.56, 0.69])],
    halos: [
      halo([-1.55, 1.48, 0.1], [1.4, 1.1], 0xffd280, 0.45),
      halo([1.55, 1.48, 0.1], [1.4, 1.1], 0xffd280, 0.45),
    ],
  };
}

export function createElevatorDoorBayBlueprint(
  doorMat: MaterialId,
  frameMat: MaterialId,
): Blueprint {
  return {
    name: `ElevatorDoorBay_${doorMat}`,
    parts: [
      // Recessed door panel
      box([1.85, 2.75, 0.12], doorMat, { pos: [0, 1.38, 0] }),
      // Surround frame jambs & lintel
      box([0.22, 2.92, 0.24], frameMat, { pos: [-1.02, 1.46, 0.06] }),
      box([0.22, 2.92, 0.24], frameMat, { pos: [1.02, 1.46, 0.06] }),
      box([2.26, 0.24, 0.26], frameMat, { pos: [0, 2.92, 0.06] }),
      // Glowing dial indicator above door
      cylinder(0.32, 0.32, 0.08, 8, frameMat, {
        pos: [0, 3.24, 0.1],
        rot: [Math.PI * 0.5, 0, 0],
      }),
      cylinder(0.22, 0.22, 0.1, 8, 'lampBulb', {
        pos: [0, 3.24, 0.12],
        rot: [Math.PI * 0.5, 0, 0],
      }),
    ],
  };
}

export function createInteriorChandelierBlueprint(
  metalMat: MaterialId,
  glowMat: MaterialId,
  lightIntensity = 12,
): Blueprint {
  const parts: MeshPartSpec[] = [
    cylinder(0.05, 0.05, 2.2, 6, metalMat, { pos: [0, 1.1, 0] }),
    cylinder(0.38, 0.22, 0.22, 8, metalMat, { pos: [0, 2.1, 0] }),
    cylinder(0.75, 0.75, 0.14, 10, metalMat, { pos: [0, 0, 0] }),
    cylinder(0.45, 0.24, 0.48, 8, glowMat, { pos: [0, -0.26, 0] }),
  ];
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const lx = Math.cos(angle) * 0.72;
    const lz = Math.sin(angle) * 0.72;
    parts.push(cylinder(0.09, 0.07, 0.24, 6, glowMat, { pos: [lx, 0.18, lz] }));
  }

  return {
    name: `InteriorChandelier_${metalMat}`,
    parts,
    lights: [pointLight([0, -0.45, 0], 0xffd18c, lightIntensity, 22, 1.8)],
    halos: [halo([0, -0.1, 0], [2.6, 2.2], 0xffcf7d, 0.28)],
  };
}

export function createChurchPewBlueprint(): Blueprint {
  return {
    name: 'ChurchPew',
    parts: [
      // Seat deck + crimson upholstered cushion
      box([4.4, 0.08, 0.52], 'churchOakPew', { pos: [0, 0.48, 0], receiveShadow: true }),
      box([4.26, 0.07, 0.44], 'churchPewCushion', { pos: [0, 0.55, 0.01] }),
      // Slanted wooden backrest
      box([4.4, 0.56, 0.07], 'churchOakPew', {
        pos: [0, 0.8, -0.24],
        rot: [-0.14, 0, 0],
      }),
      // Ornate end panels & center support
      box([0.1, 0.98, 0.58], 'churchOakPew', { pos: [-2.18, 0.49, -0.02] }),
      box([0.1, 0.98, 0.58], 'churchOakPew', { pos: [2.18, 0.49, -0.02] }),
      box([0.08, 0.44, 0.48], 'churchOakPew', { pos: [0, 0.22, 0] }),
      // Kneeler rail tucked along rear base
      box([4.24, 0.07, 0.16], 'churchPewCushion', { pos: [0, 0.16, -0.34] }),
    ],
    colliders: [collider([0, 0.5, -0.02], [2.23, 0.5, 0.3])],
  };
}

export function createVotiveCandleStandBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([1.7, 0.08, 0.72], 'castIron', { pos: [0, 0.04, 0] }),
    box([0.08, 1.0, 0.08], 'castIron', { pos: [-0.74, 0.5, 0] }),
    box([0.08, 1.0, 0.08], 'castIron', { pos: [0.74, 0.5, 0] }),
    box([1.72, 0.08, 0.28], 'castIron', { pos: [0, 0.72, 0.16] }),
    box([1.72, 0.08, 0.28], 'castIron', { pos: [0, 0.98, -0.04] }),
    box([1.72, 0.08, 0.24], 'castIron', { pos: [0, 1.24, -0.22] }),
  ];

  const rows: readonly [number, number][] = [
    [0.76, 0.16],
    [1.02, -0.04],
    [1.28, -0.22],
  ];
  for (const [ry, rz] of rows) {
    for (let i = 0; i < 6; i += 1) {
      const cx = -0.62 + i * 0.25;
      parts.push(
        cylinder(0.032, 0.032, 0.14, 5, 'churchCandleWax', { pos: [cx, ry + 0.07, rz] }),
        box([0.035, 0.06, 0.035], 'churchCandleFlame', { pos: [cx, ry + 0.17, rz] }),
      );
    }
  }

  return {
    name: 'VotiveCandleStand',
    parts,
    colliders: [collider([0, 0.72, 0], [0.88, 0.72, 0.4])],
    lights: [pointLight([0, 1.4, 0.1], 0xffb85c, 10, 10, 1.5)],
    halos: [halo([0, 1.18, 0.05], [2.2, 1.3], 0xffc66e, 0.55)],
  };
}
