import {
  type Blueprint,
  box,
  type ColliderSpec,
  type MeshPartSpec,
  propCollider,
} from '@/world/core/Blueprint';

/**
 * Honed granite & dark slatted bench with recessed warm under-bench LED strip.
 */
export function createParkBenchBlueprint(): Blueprint {
  return {
    name: 'Plaza_ParkBench',
    parts: [
      box([0.56, 0.36, 2.9], 'fourSeasonsGranite', { pos: [0, 0.18, 0] }),
      box([0.58, 0.05, 2.8], 'plazaStepLight', { pos: [0, 0.36, 0] }),
      box([0.75, 0.14, 3.2], 'plazaBenchWood', { pos: [0, 0.45, 0] }),
    ],
    colliders: [propCollider([0, 0.26, 0], [0.38, 0.26, 1.6])],
  };
}

/**
 * Semi-circular 3-segment dark slatted plaza bench with backrest, armrests,
 * and warm under-bench LED glow matching the 30 Park Place plaza alcoves.
 * Faces local +X; rotate PI around Y when tucking into east plaza walls.
 */
export function createCurvedPlazaBenchBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const angles = [-0.42, 0, 0.42];
  const radius = 1.65;

  for (const ang of angles) {
    const segX = Math.cos(ang) * -radius + radius * 0.88;
    const segZ = Math.sin(ang) * radius;
    parts.push(
      box([0.52, 0.08, 1.15], 'plazaBenchWood', {
        pos: [segX, 0.44, segZ],
        rot: [0, -ang, 0],
        castShadow: true,
        receiveShadow: true,
      }),
      box([0.08, 0.42, 1.15], 'plazaBenchWood', {
        pos: [segX - Math.cos(ang) * 0.24, 0.68, segZ - Math.sin(ang) * 0.24],
        rot: [0, -ang, 0.14],
        castShadow: true,
      }),
      box([0.42, 0.04, 0.95], 'plazaStepLight', {
        pos: [segX, 0.38, segZ],
        rot: [0, -ang, 0],
      }),
      box([0.06, 0.42, 0.06], 'darkMetal', {
        pos: [segX - Math.cos(ang) * 0.18, 0.21, segZ - Math.sin(ang) * 0.18],
      }),
      box([0.06, 0.42, 0.06], 'darkMetal', {
        pos: [segX + Math.cos(ang) * 0.18, 0.21, segZ + Math.sin(ang) * 0.18],
      }),
    );
    colliders.push(
      propCollider(
        [segX - Math.cos(ang) * 0.04, 0.44, segZ - Math.sin(ang) * 0.04],
        [0.3, 0.44, 0.58],
        [0, -ang, 0],
      ),
    );
  }

  // Sculpted end armrests
  for (const sideAngle of [-0.56, 0.56]) {
    const ax = Math.cos(sideAngle) * -radius + radius * 0.88;
    const az = Math.sin(sideAngle) * radius;
    parts.push(
      box([0.5, 0.06, 0.07], 'darkMetal', {
        pos: [ax, 0.64, az],
        rot: [0, -sideAngle, 0],
      }),
      box([0.06, 0.24, 0.06], 'darkMetal', { pos: [ax + 0.18, 0.52, az] }),
    );
  }

  return {
    name: 'Plaza_CurvedBench',
    parts,
    colliders,
  };
}
