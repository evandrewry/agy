import { type Blueprint, box, cylinder, halo, propCollider } from '@/world/core/Blueprint';

/**
 * Distinctive angled counterweight boom-arm dark-grey plaza lighting standard
 * matching 30 Park Place / 99 Church Street Public Plaza (extends along +X).
 * Rotate PI around Y when placing on the east edge of Public Plaza Park.
 */
export function createPlazaDeskLampBlueprint(): Blueprint {
  return {
    name: 'Plaza_DeskLamp',
    parts: [
      // Tapered vertical stanchion + cylindrical counterweight drum at pivot
      cylinder(0.08, 0.11, 3.6, 7, 'darkMetal', { pos: [0, 1.8, 0] }),
      cylinder(0.18, 0.18, 0.22, 8, 'plazaSteelRod', {
        pos: [-0.12, 3.55, 0],
        rot: [Math.PI * 0.5, 0, 0],
      }),
      // Tilted boom arm rising out toward center walkway
      box([1.85, 0.11, 0.12], 'darkMetal', { pos: [0.68, 4.18, 0], rot: [0, 0, 0.62] }),
      // Slatted louvered circular lamp hood + glowing diffuser drum
      cylinder(0.42, 0.42, 0.08, 10, 'darkMetal', { pos: [1.42, 4.78, 0] }),
      cylinder(0.28, 0.28, 0.05, 10, 'plazaSteelRod', { pos: [1.42, 4.71, 0] }),
      cylinder(0.14, 0.12, 0.34, 8, 'plazaStepLight', { pos: [1.42, 4.54, 0] }),
    ],
    colliders: [propCollider([0, 1.8, 0], [0.14, 1.8, 0.14])],
    halos: [halo([1.42, 4.46, 0], [1.9, 1.6], 0xffd188, 0.58)],
  };
}
