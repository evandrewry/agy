import { type Blueprint, box, collider } from '@/world/core/Blueprint';

/**
 * 30 Park Place East Through-Block Terrace & Boston Ivy Garden Borders (`x in [7.0, 14.0]`):
 * Keeps the corridor between Public Plaza Park and the Woolworth Building's west light court
 * open at pedestrian eye level so the two Woolworth wings and empty courtyard space are visible
 * directly from the plaza.
 */
export function createParkPlaceAnnexBlueprint(): Blueprint {
  return {
    name: 'Park_Place_Annex',
    parts: [
      // Paved granite plaza terrace bridging Public Plaza Park seamlessly to Woolworth's court base
      box([7.0, 0.05, 18.5], 'plazaPavers', {
        pos: [10.5, 0.165, -18.95],
        receiveShadow: true,
      }),
      // Low Boston-ivy draped stone garden planters bordering south Barclay edge & north edge
      box([6.8, 1.1, 1.1], 'fourSeasonsLimestone', {
        pos: [10.5, 0.72, -10.65],
        castShadow: true,
        receiveShadow: true,
      }),
      box([6.4, 0.72, 0.9], 'annexIvy', { pos: [10.5, 1.18, -10.65] }),
      box([6.8, 1.1, 1.1], 'fourSeasonsLimestone', {
        pos: [10.5, 0.72, -27.55],
        castShadow: true,
        receiveShadow: true,
      }),
      box([6.4, 0.72, 0.9], 'annexIvy', { pos: [10.5, 1.18, -27.55] }),
    ],
    colliders: [
      collider([10.5, 0.75, -10.65], [3.4, 0.75, 0.55]),
      collider([10.5, 0.75, -27.55], [3.4, 0.75, 0.55]),
    ],
  };
}
