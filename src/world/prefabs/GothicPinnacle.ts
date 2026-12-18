import { type Blueprint, box, cone, type MeshPartSpec, octahedron } from '@/world/core/Blueprint';

/**
 * Multi-tiered Neo-Gothic crocket pinnacle turret for Woolworth pier caps, gables, and corner tourelles.
 */
export function createGothicPinnacleBlueprint(variant: 'tall' | 'compact' = 'tall'): Blueprint {
  if (variant === 'compact') {
    const parts: MeshPartSpec[] = [
      box([1.15, 0.5, 1.15], 'woolworthCarvedStone', { pos: [0, 0.25, 0] }),
      box([0.88, 1.8, 0.88], 'woolworthIvory', { pos: [0, 1.4, 0] }),
      box([0.92, 1.1, 0.44], 'woolworthCobaltGold', { pos: [0, 1.4, 0] }),
      box([0.44, 1.1, 0.92], 'woolworthCobaltGold', { pos: [0, 1.4, 0] }),
      box([1.05, 0.28, 1.05], 'woolworthCarvedStone', { pos: [0, 2.4, 0] }),
      cone(0.62, 2.7, 4, 'woolworthCarvedStone', {
        pos: [0, 3.85, 0],
        rot: [0, Math.PI * 0.25, 0],
      }),
      octahedron(0.2, 'woolworthCarvedStone', { pos: [0, 5.35, 0] }),
    ];

    for (const [yPos, offset] of [
      [3.35, 0.36],
      [4.2, 0.2],
    ] as const) {
      for (const sx of [-1, 1] as const) {
        for (const sz of [-1, 1] as const) {
          parts.push(
            octahedron(0.12, 'woolworthIvory', {
              pos: [sx * offset, yPos, sz * offset],
            }),
          );
        }
      }
    }

    return {
      name: 'Gothic_Pinnacle_Compact',
      parts,
    };
  }

  const parts: MeshPartSpec[] = [
    box([2.8, 1.4, 2.8], 'woolworthCarvedStone', { pos: [0, 0.7, 0] }),
    box([2.2, 6.2, 2.2], 'woolworthIvory', { pos: [0, 4.5, 0] }),
    box([2.3, 4.4, 1.1], 'woolworthCobaltGold', { pos: [0, 4.5, 0] }),
    box([1.1, 4.4, 2.3], 'woolworthCobaltGold', { pos: [0, 4.5, 0] }),
    box([2.6, 0.8, 2.6], 'woolworthCarvedStone', { pos: [0, 7.9, 0] }),
    cone(1.55, 8.6, 4, 'woolworthCarvedStone', {
      pos: [0, 12.6, 0],
      rot: [0, Math.PI * 0.25, 0],
    }),
    octahedron(0.42, 'goldAccent', { pos: [0, 17.3, 0] }),
  ];

  // Three crocket bud courses along the 4 spirelet ridges
  for (const [yPos, offset] of [
    [10.2, 0.82],
    [12.4, 0.56],
    [14.6, 0.32],
  ] as const) {
    for (const sx of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        parts.push(
          octahedron(0.26, 'woolworthIvory', {
            pos: [sx * offset, yPos, sz * offset],
          }),
        );
      }
    }
  }

  return {
    name: 'Gothic_Pinnacle_Tall',
    parts,
  };
}
