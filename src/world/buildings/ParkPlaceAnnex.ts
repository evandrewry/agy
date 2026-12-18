import { type Blueprint, box, collider } from '@/world/core/Blueprint';

/**
 * 30 Park Place 3-story limestone & climbing Boston ivy annex flanking the plaza east side.
 */
export function createParkPlaceAnnexBlueprint(): Blueprint {
  return {
    name: 'Park_Place_Annex',
    parts: [
      box([7.0, 12.6, 18.2], 'fourSeasonsLimestone', {
        pos: [10.5, 6.45, -19.1],
        castShadow: true,
        receiveShadow: true,
      }),
      box([4.4, 8.0, 0.22], 'fourSeasonsGlass', { pos: [10.5, 5.1, -9.96] }),
      box([0.14, 7.6, 14.2], 'annexIvy', { pos: [6.98, 4.3, -19.0] }),
    ],
    colliders: [collider([10.5, 6.5, -19.1], [3.55, 6.5, 9.15])],
  };
}
