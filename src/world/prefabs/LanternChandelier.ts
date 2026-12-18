import { type Blueprint, cone, cylinder, halo } from '@/world/core/Blueprint';

/**
 * Glowing amber hexagonal colonnade lantern chandelier + coffered ceiling downlight.
 */
export function createLanternChandelierBlueprint(): Blueprint {
  return {
    name: 'Barclay_LanternChandelier',
    parts: [
      cylinder(0.035, 0.035, 2.9, 6, 'barclayBronze', { pos: [0, 7.35, 0] }),
      cone(0.42, 0.34, 6, 'barclayBronze', { pos: [0, 5.9, 0] }),
      cylinder(0.36, 0.28, 0.72, 6, 'barclayLanternGlow', { pos: [0, 5.38, 0] }),
      cone(0.28, 0.24, 6, 'barclayBronze', { pos: [0, 4.92, 0], rot: [Math.PI, 0, 0] }),
      cylinder(0.12, 0.12, 0.06, 8, 'downlight', { pos: [0, 8.64, 0] }),
    ],
    halos: [halo([0, 5.38, 0], [2.5, 2.5], 0xffca7a, 0.62)],
  };
}
