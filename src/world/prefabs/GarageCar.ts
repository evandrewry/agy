import {
  type Blueprint,
  box,
  collider,
  cylinder,
  type MaterialId,
  type MeshPartSpec,
} from '@/world/core/Blueprint';

export type GarageCarVariant = 'silverSedan' | 'navySuv' | 'burgundySedan' | 'slateSuv';

const VARIANT_CONFIG: Record<
  GarageCarVariant,
  { name: string; bodyMat: MaterialId; isSuv: boolean }
> = {
  silverSedan: { name: 'Garage_SilverSedan', bodyMat: 'garageCarSilver', isSuv: false },
  navySuv: { name: 'Garage_NavySuv', bodyMat: 'garageCarNavy', isSuv: true },
  burgundySedan: { name: 'Garage_BurgundySedan', bodyMat: 'garageCarBurgundy', isSuv: false },
  slateSuv: { name: 'Garage_SlateSuv', bodyMat: 'garageCarSlate', isSuv: true },
};

/**
 * Parked underground garage sedan or SUV prefab facing -X with retro pixel-art
 * body paint, bumpers, cabin glazing, lights, tires, and static collision box.
 */
export function createGarageCarBlueprint(variant: GarageCarVariant): Blueprint {
  const { name, bodyMat, isSuv } = VARIANT_CONFIG[variant];
  const roofH = isSuv ? 1.78 : 1.54;
  const cabinLen = isSuv ? 2.95 : 2.35;
  const cabinX = isSuv ? 0.35 : 0.12;
  const cabinH = isSuv ? 0.78 : 0.58;
  const bodyTop = 0.98;
  const cabinCenterY = bodyTop + cabinH * 0.5 - 0.04;

  const parts: MeshPartSpec[] = [
    // Lower chassis & front/rear chrome-dark bumpers
    box([4.42, 0.72, 1.88], bodyMat, { pos: [0, 0.62, 0], castShadow: true, receiveShadow: true }),
    box([0.16, 0.24, 1.94], 'darkMetal', { pos: [-2.22, 0.42, 0] }),
    box([0.16, 0.24, 1.94], 'darkMetal', { pos: [2.22, 0.42, 0] }),
    // Cabin glazing & roof cap
    box([cabinLen, cabinH, 1.62], 'carCabinGlass', { pos: [cabinX, cabinCenterY, 0] }),
    box([cabinLen - 0.18, 0.1, 1.58], bodyMat, { pos: [cabinX, roofH - 0.05, 0] }),
    // Side mirror housings
    box([0.18, 0.12, 0.16], bodyMat, { pos: [-0.82, 1.04, -0.96] }),
    box([0.18, 0.12, 0.16], bodyMat, { pos: [-0.82, 1.04, 0.96] }),
    // Front grille
    box([0.08, 0.22, 0.86], 'darkMetal', { pos: [-2.23, 0.62, 0] }),
  ];

  // Roof rails for SUVs
  if (isSuv) {
    parts.push(
      box([2.25, 0.05, 0.06], 'darkMetal', { pos: [0.42, roofH + 0.03, -0.62] }),
      box([2.25, 0.05, 0.06], 'darkMetal', { pos: [0.42, roofH + 0.03, 0.62] }),
    );
  }

  // Headlights & taillights
  for (const lz of [-0.66, 0.66]) {
    parts.push(
      box([0.08, 0.16, 0.28], 'carHeadlight', { pos: [-2.23, 0.68, lz] }),
      box([0.08, 0.16, 0.3], 'carTaillight', { pos: [2.23, 0.68, lz] }),
    );
  }

  // 4 tires with metallic hub caps
  for (const [wx, wz] of [
    [-1.4, -0.9],
    [-1.4, 0.9],
    [1.4, -0.9],
    [1.4, 0.9],
  ] as const) {
    parts.push(
      cylinder(0.35, 0.35, 0.24, 8, 'carTire', {
        pos: [wx, 0.35, wz],
        rot: [Math.PI * 0.5, 0, 0],
      }),
      cylinder(0.18, 0.18, 0.26, 6, 'garagePipeSteel', {
        pos: [wx, 0.35, wz],
        rot: [Math.PI * 0.5, 0, 0],
      }),
    );
  }

  return {
    name,
    parts,
    colliders: [collider([0, 0.85, 0], [2.25, 0.85, 0.96])],
  };
}
