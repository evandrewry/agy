import { type Blueprint, cylinder } from '@/world/core/Blueprint';

/**
 * NYC crimson cast-iron sidewalk fire hydrant.
 */
export function createFireHydrantBlueprint(): Blueprint {
  return {
    name: 'NYC_FireHydrant',
    parts: [cylinder(0.14, 0.16, 0.78, 7, 'fireHydrant', { pos: [0, 0.54, 0] })],
  };
}
