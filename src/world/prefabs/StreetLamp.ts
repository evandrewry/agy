import {
  type Blueprint,
  box,
  cone,
  cylinder,
  halo,
  octahedron,
  propCollider,
} from '@/world/core/Blueprint';

/**
 * NYC black cast-iron Bishop Crook pendant streetlamp extending along +Z.
 * Rotate 180° around Y when placing on the south sidewalk so the arm overhangs Barclay St.
 */
export function createStreetLampBlueprint(): Blueprint {
  return {
    name: 'NYC_StreetLamp',
    parts: [
      cylinder(0.18, 0.26, 1.0, 6, 'castIron', { pos: [0, 0.65, 0] }),
      cylinder(0.08, 0.11, 5.4, 6, 'castIron', { pos: [0, 3.8, 0] }),
      box([0.12, 0.12, 1.25], 'castIron', { pos: [0, 6.4, 0.55] }),
      cone(0.3, 0.22, 7, 'castIron', { pos: [0, 6.26, 1.1] }),
      octahedron(0.16, 'lampBulb', { pos: [0, 6.08, 1.1] }),
    ],
    colliders: [propCollider([0, 1.8, 0], [0.22, 1.8, 0.22])],
    halos: [halo([0, 6.08, 1.1], [1.75, 1.75], 0xffcb7a, 0.56)],
  };
}
