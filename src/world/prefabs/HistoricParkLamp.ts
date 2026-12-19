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
 * Historic NYC Parks cast-iron pedestrian post lamp with amber octagon lantern and warm pixel halo.
 * Grounded cleanly at local y = 0.
 */
export function createHistoricParkLampBlueprint(): Blueprint {
  return {
    name: 'CityHall_HistoricParkLamp',
    parts: [
      cylinder(0.18, 0.24, 0.5, 8, 'castIron', { pos: [0, 0.25, 0], castShadow: true }),
      cylinder(0.08, 0.12, 2.25, 8, 'castIron', { pos: [0, 1.62, 0], castShadow: true }),
      cylinder(0.16, 0.1, 0.16, 8, 'cityHallBronze', { pos: [0, 2.82, 0] }),
      box([0.32, 0.06, 0.08], 'cityHallBronze', { pos: [0, 2.95, 0] }),
      box([0.08, 0.06, 0.32], 'cityHallBronze', { pos: [0, 2.95, 0] }),
      octahedron(0.2, 'lampBulb', { pos: [0, 3.22, 0] }),
      cone(0.28, 0.24, 6, 'castIron', { pos: [0, 3.48, 0] }),
    ],
    colliders: [propCollider([0, 1.75, 0], [0.22, 1.75, 0.22])],
    halos: [halo([0, 3.22, 0], [1.65, 1.65], 0xffcc7a, 0.56)],
  };
}
