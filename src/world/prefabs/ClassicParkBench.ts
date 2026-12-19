import { type Blueprint, box, type MeshPartSpec, propCollider } from '@/world/core/Blueprint';

/**
 * Classic 1939 World's Fair NYC Parks bench (cast-iron loop frames with oak seat and back slats).
 * Faces local +Z and spans 2.1m wide along local X, grounded at y = 0.
 */
export function createClassicParkBenchBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];

  for (const fx of [-0.88, 0, 0.88]) {
    parts.push(
      box([0.06, 0.42, 0.08], 'castIron', { pos: [fx, 0.21, 0.22], castShadow: true }),
      box([0.06, 0.42, 0.08], 'castIron', { pos: [fx, 0.21, -0.2], castShadow: true }),
      box([0.05, 0.08, 0.54], 'castIron', { pos: [fx, 0.41, 0.01] }),
      box([0.05, 0.48, 0.06], 'castIron', {
        pos: [fx, 0.64, -0.24],
        rot: [-0.22, 0, 0],
      }),
    );
  }

  for (const fx of [-0.88, 0.88]) {
    parts.push(
      box([0.06, 0.06, 0.48], 'castIron', { pos: [fx, 0.6, 0.02] }),
      box([0.05, 0.2, 0.06], 'castIron', { pos: [fx, 0.5, 0.22] }),
    );
  }

  for (const [sz, sy] of [
    [0.18, 0.44],
    [0.04, 0.43],
    [-0.1, 0.42],
  ] as const) {
    parts.push(
      box([2.1, 0.04, 0.11], 'plazaBenchWood', {
        pos: [0, sy, sz],
        castShadow: true,
        receiveShadow: true,
      }),
    );
  }

  for (const [by, bz] of [
    [0.58, -0.21],
    [0.7, -0.24],
    [0.82, -0.27],
  ] as const) {
    parts.push(
      box([2.1, 0.09, 0.04], 'plazaBenchWood', {
        pos: [0, by, bz],
        rot: [-0.22, 0, 0],
        castShadow: true,
        receiveShadow: true,
      }),
    );
  }

  return {
    name: 'CityHall_ClassicParkBench',
    parts,
    colliders: [
      propCollider([0, 0.24, 0.02], [1.05, 0.24, 0.25]),
      propCollider([0, 0.65, -0.24], [1.05, 0.21, 0.06]),
    ],
  };
}
