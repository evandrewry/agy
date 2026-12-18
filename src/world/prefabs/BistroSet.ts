import { type Blueprint, box, cone, cylinder, type MeshPartSpec } from '@/world/core/Blueprint';

/**
 * White Bertoia wire patio chairs + round bistro table for the Public Plaza Park.
 */
export function createPlazaBistroSetBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    cylinder(0.48, 0.48, 0.05, 8, 'fourSeasonsTableWhite', { pos: [0, 0.92, 0] }),
    cylinder(0.04, 0.04, 0.75, 6, 'fourSeasonsTableWhite', { pos: [0, 0.55, 0] }),
  ];

  for (const cAngle of [0, Math.PI]) {
    const cx = Math.cos(cAngle) * 0.72;
    const cz = Math.sin(cAngle) * 0.72;
    parts.push(
      cylinder(0.28, 0.22, 0.06, 7, 'fourSeasonsTableWhite', { pos: [cx, 0.6, cz] }),
      cylinder(0.28, 0.22, 0.06, 7, 'fourSeasonsTableWhite', {
        pos: [cx + Math.cos(cAngle) * 0.22, 0.85, cz],
        rot: [0, 0, Math.PI * 0.48],
      }),
      box([0.04, 0.45, 0.04], 'fourSeasonsTableWhite', { pos: [cx, 0.38, cz] }),
    );
  }

  return {
    name: 'Plaza_BistroSet',
    parts,
  };
}

/**
 * CUT by Wolfgang Puck sidewalk cafe umbrella + bistro table + bronze hedge planter unit.
 * Origin at table base; planter sits +1.1m south (+Z) toward the curb.
 */
export function createCutCafeUnitBlueprint(): Blueprint {
  return {
    name: 'CUT_CafeUnit',
    parts: [
      //Planter + shrub box at curb offset (+1.1 Z from umbrella)
      box([2.2, 0.62, 0.65], 'barclayBronze', { pos: [0, 0.47, 1.1] }),
      box([2.0, 0.48, 0.52], 'annexIvy', { pos: [0, 0.86, 1.1] }),
      // Umbrella pole, canopy, and round linen table
      cylinder(0.035, 0.035, 2.35, 6, 'barclayBronze', { pos: [0, 1.35, 0] }),
      cone(1.15, 0.45, 7, 'fourSeasonsUmbrella', { pos: [0, 2.55, 0] }),
      cylinder(0.42, 0.42, 0.05, 8, 'fourSeasonsTableWhite', { pos: [0, 0.92, 0] }),
    ],
  };
}
