import {
  type Blueprint,
  box,
  cone,
  cylinder,
  dodecahedron,
  type MeshPartSpec,
  octahedron,
} from '@/world/core/Blueprint';

/**
 * Sculpted Gothic terracotta/limestone gargoyle waterspout projecting outward along +Z.
 * Features stepped corbel bracket, crouched haunches, talon forelegs, horned dragon head
 * with gaping jaw cavity, dorsal spine studs, curled tail, and dramatic flared wings.
 */
export function createGothicGargoyleBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Stepped tapered Gothic corbel plinth
    box([0.92, 0.24, 0.95], 'woolworthCarvedStone', { pos: [0, 0.12, 0.45] }),
    box([0.64, 0.28, 0.56], 'woolworthCarvedStone', { pos: [0, -0.14, 0.26] }),
    cone(0.32, 0.48, 4, 'woolworthCarvedStone', {
      pos: [0, -0.5, 0.18],
      rot: [Math.PI, Math.PI * 0.25, 0],
    }),
    // Crouched torso & spinal ridge
    box([0.62, 0.46, 0.88], 'woolworthCarvedStone', { pos: [0, 0.46, 0.54], rot: [0.36, 0, 0] }),
    octahedron(0.11, 'woolworthCarvedStone', { pos: [0, 0.72, 0.58] }),
    octahedron(0.11, 'woolworthCarvedStone', { pos: [0, 0.62, 0.34] }),
    cylinder(0.05, 0.07, 0.65, 5, 'woolworthCarvedStone', {
      pos: [0, 0.5, 0.12],
      rot: [-0.7, 0, 0],
    }),
    // Horned gargoyle head & open waterspout snout
    box([0.46, 0.36, 0.46], 'woolworthCarvedStone', { pos: [0, 0.72, 1.06], rot: [0.2, 0, 0] }),
    box([0.32, 0.16, 0.38], 'woolworthCarvedStone', { pos: [0, 0.66, 1.38], rot: [0.15, 0, 0] }),
    box([0.26, 0.12, 0.3], 'woolworthCarvedStone', { pos: [0, 0.52, 1.34], rot: [0.38, 0, 0] }),
    box([0.2, 0.08, 0.14], 'woolworthDarkBronze', { pos: [0, 0.59, 1.36] }),
  ];

  for (const sx of [-1, 1] as const) {
    // Muscular hind haunches, taut clawed forelegs & staring eyes
    parts.push(
      box([0.22, 0.42, 0.44], 'woolworthCarvedStone', {
        pos: [sx * 0.26, 0.36, 0.34],
        rot: [-0.25, 0, 0],
      }),
      cylinder(0.08, 0.1, 0.58, 5, 'woolworthCarvedStone', {
        pos: [sx * 0.24, 0.48, 0.84],
        rot: [0.22, 0, 0],
      }),
      box([0.16, 0.1, 0.22], 'woolworthCarvedStone', { pos: [sx * 0.24, 0.26, 0.96] }),
      box([0.08, 0.08, 0.08], 'woolworthDarkBronze', { pos: [sx * 0.15, 0.78, 1.24] }),
      // Swept pointed horns
      cone(0.11, 0.52, 5, 'woolworthCarvedStone', {
        pos: [sx * 0.18, 0.98, 0.96],
        rot: [-0.55, 0, sx * -0.38],
      }),
      // Flared bat/dragon wing blades & pointed wingtips
      box([0.1, 0.95, 0.65], 'woolworthCarvedStone', {
        pos: [sx * 0.48, 0.92, 0.46],
        rot: [-0.42, sx * 0.48, sx * -0.55],
      }),
      cone(0.32, 0.9, 4, 'woolworthCarvedStone', {
        pos: [sx * 0.78, 1.28, 0.25],
        rot: [-0.55, sx * 0.2, sx * -0.65],
      }),
    );
  }

  return {
    name: 'Gothic_Gargoyle',
    parts,
  };
}

/**
 * Carved limestone Gothic owl perched on a corbel bracket (historic Woolworth entrance motif).
 */
export function createGothicOwlBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([0.54, 0.16, 0.48], 'woolworthCarvedStone', { pos: [0, 0.08, 0.2] }),
    cone(0.22, 0.36, 4, 'woolworthCarvedStone', {
      pos: [0, -0.18, 0.16],
      rot: [Math.PI, Math.PI * 0.25, 0],
    }),
    dodecahedron(0.28, 'woolworthCarvedStone', {
      pos: [0, 0.42, 0.26],
      scale: [0.95, 1.32, 0.88],
    }),
    dodecahedron(0.2, 'woolworthCarvedStone', {
      pos: [0, 0.76, 0.3],
      scale: [1.05, 0.9, 0.95],
    }),
    cone(0.06, 0.14, 4, 'woolworthCarvedStone', {
      pos: [0, 0.74, 0.5],
      rot: [Math.PI * 0.5, 0, 0],
    }),
  ];

  for (const sx of [-1, 1] as const) {
    parts.push(
      cone(0.07, 0.18, 4, 'woolworthCarvedStone', {
        pos: [sx * 0.14, 0.96, 0.28],
        rot: [0, 0, sx * -0.25],
      }),
      box([0.07, 0.07, 0.06], 'woolworthDarkBronze', { pos: [sx * 0.1, 0.8, 0.46] }),
      box([0.1, 0.46, 0.26], 'woolworthCarvedStone', {
        pos: [sx * 0.26, 0.42, 0.22],
        rot: [0.12, 0, sx * -0.16],
      }),
    );
  }

  return {
    name: 'Gothic_Owl',
    parts,
  };
}
