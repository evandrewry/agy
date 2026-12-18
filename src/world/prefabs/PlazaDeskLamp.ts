import { type Blueprint, box, cylinder, halo } from '@/world/core/Blueprint';

/**
 * Brushed-steel cantilevered "desk-lamp" plaza standard extending along +X.
 * Rotate 180° around Y when placing on the east edge of Public Plaza Park.
 */
export function createPlazaDeskLampBlueprint(): Blueprint {
  return {
    name: 'Plaza_DeskLamp',
    parts: [
      cylinder(0.09, 0.11, 4.7, 6, 'plazaSteelRod', { pos: [0, 2.52, 0] }),
      box([1.5, 0.14, 0.38], 'plazaSteelRod', { pos: [0.65, 4.86, 0] }),
      box([1.15, 0.04, 0.28], 'plazaStepLight', { pos: [0.72, 4.77, 0] }),
    ],
    halos: [halo([0.72, 4.65, 0], [2.0, 1.5], 0xffd188, 0.58)],
  };
}
