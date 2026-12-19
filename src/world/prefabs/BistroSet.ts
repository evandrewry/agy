import {
  type Blueprint,
  box,
  cone,
  cylinder,
  type MeshPartSpec,
  propCollider,
} from '@/world/core/Blueprint';

/**
 * White 8-petal flower-style round cafe table + Bertoia wire patio chairs for Public Plaza Park.
 */
export function createPlazaBistroSetBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Slender table pedestal + flower-shaped white round table top
    cylinder(0.035, 0.04, 0.72, 6, 'fourSeasonsTableWhite', { pos: [0, 0.36, 0] }),
    cylinder(0.24, 0.26, 0.025, 8, 'fourSeasonsTableWhite', { pos: [0, 0.015, 0] }),
    cylinder(0.42, 0.42, 0.04, 8, 'fourSeasonsTableWhite', { pos: [0, 0.74, 0] }),
  ];

  // Subtle 8-petal notch ribs around white table perimeter
  for (let p = 0; p < 4; p += 1) {
    parts.push(
      box([0.86, 0.015, 0.025], 'plazaSteelRod', {
        pos: [0, 0.755, 0],
        rot: [0, (p * Math.PI) / 4, 0],
      }),
    );
  }

  for (const cAngle of [0, Math.PI]) {
    const cx = Math.cos(cAngle) * 0.72;
    const cz = Math.sin(cAngle) * 0.72;
    parts.push(
      // Wire-mesh seat & curved backrest with sleigh runners
      cylinder(0.27, 0.22, 0.04, 7, 'fourSeasonsTableWhite', { pos: [cx, 0.46, cz] }),
      cylinder(0.26, 0.22, 0.04, 7, 'fourSeasonsTableWhite', {
        pos: [cx + Math.cos(cAngle) * 0.21, 0.68, cz],
        rot: [0, 0, Math.PI * 0.46],
      }),
      box([0.04, 0.45, 0.04], 'fourSeasonsTableWhite', { pos: [cx - 0.14, 0.23, cz - 0.14] }),
      box([0.04, 0.45, 0.04], 'fourSeasonsTableWhite', { pos: [cx - 0.14, 0.23, cz + 0.14] }),
      box([0.36, 0.03, 0.36], 'fourSeasonsTableWhite', { pos: [cx, 0.015, cz] }),
    );
  }

  return {
    name: 'Plaza_BistroSet',
    parts,
    colliders: [
      propCollider([0, 0.38, 0], [0.42, 0.38, 0.42]),
      propCollider([0.74, 0.42, 0], [0.28, 0.42, 0.26]),
      propCollider([-0.74, 0.42, 0], [0.28, 0.42, 0.26]),
    ],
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
      // Planter + shrub box at curb offset (+1.1 Z from umbrella)
      box([2.2, 0.62, 0.65], 'barclayBronze', { pos: [0, 0.47, 1.1] }),
      box([2.0, 0.48, 0.52], 'annexIvy', { pos: [0, 0.86, 1.1] }),
      // Umbrella pole, canopy, and round linen table
      cylinder(0.035, 0.035, 2.35, 6, 'barclayBronze', { pos: [0, 1.35, 0] }),
      cone(1.15, 0.45, 7, 'fourSeasonsUmbrella', { pos: [0, 2.55, 0] }),
      cylinder(0.42, 0.42, 0.05, 8, 'fourSeasonsTableWhite', { pos: [0, 0.92, 0] }),
    ],
    colliders: [
      propCollider([0, 0.55, 1.1], [1.1, 0.55, 0.33]),
      propCollider([0, 0.5, 0], [0.42, 0.5, 0.42]),
    ],
  };
}
