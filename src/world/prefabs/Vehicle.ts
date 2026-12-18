import { type Blueprint, box, collider, cylinder, type MeshPartSpec } from '@/world/core/Blueprint';

/**
 * Parked NYC Yellow Cab or dark sedan prefab facing westbound (-X) with physics collider.
 */
export function createVehicleBlueprint(kind: 'taxi' | 'townCar'): Blueprint {
  const isTaxi = kind === 'taxi';
  const bodyMat = isTaxi ? 'carTaxiBody' : 'carTownBody';

  const parts: MeshPartSpec[] = [
    box([4.45, 0.74, 1.88], bodyMat, { pos: [0, 0.62, 0], castShadow: true }),
    box([2.35, 0.62, 1.62], 'carCabinGlass', { pos: [0.15, 1.24, 0] }),
    box([2.05, 0.08, 1.56], bodyMat, { pos: [0.15, 1.56, 0] }),
  ];

  if (isTaxi) {
    parts.push(box([0.32, 0.2, 0.62], 'lampBulb', { pos: [0.1, 1.68, 0] }));
  }

  for (const lz of [-0.62, 0.62]) {
    parts.push(box([0.08, 0.18, 0.3], 'carHeadlight', { pos: [-2.24, 0.64, lz] }));
    parts.push(box([0.08, 0.18, 0.3], 'carTaillight', { pos: [2.24, 0.64, lz] }));
  }

  for (const [wx, wz] of [
    [-1.4, -0.88],
    [-1.4, 0.88],
    [1.4, -0.88],
    [1.4, 0.88],
  ] as const) {
    parts.push(
      cylinder(0.34, 0.34, 0.24, 8, 'carTire', {
        pos: [wx, 0.34, wz],
        rot: [Math.PI * 0.5, 0, 0],
      }),
    );
  }

  return {
    name: isTaxi ? 'NYC_YellowCab' : 'NYC_TownCar',
    parts,
    colliders: [collider([0, 0.82, 0], [2.25, 0.82, 0.96])],
  };
}
