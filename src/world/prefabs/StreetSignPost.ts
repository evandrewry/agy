import { type Blueprint, box, cylinder, propCollider } from '@/world/core/Blueprint';

/**
 * NYC DOT corner green street sign blade tree ("BARCLAY ST" + cross avenue + "<- ONE WAY").
 */
export function createStreetSignPostBlueprint(avenueLabel: 'BROADWAY' | 'CHURCH ST'): Blueprint {
  return {
    name: `StreetSign_${avenueLabel.replace(/\s+/g, '_')}`,
    parts: [
      cylinder(0.045, 0.045, 3.4, 6, 'castIron', { pos: [0, 1.85, 0] }),
      box(
        [1.4, 0.36, 0.04],
        { sign: { label: 'BARCLAY ST', bg: '#135c38', fg: '#ffffff' } },
        {
          pos: [0, 3.38, 0],
        },
      ),
      box(
        [1.4, 0.36, 0.04],
        { sign: { label: avenueLabel, bg: '#135c38', fg: '#ffffff' } },
        {
          pos: [0, 3.02, 0],
          rot: [0, Math.PI * 0.5, 0],
        },
      ),
      box(
        [1.15, 0.42, 0.04],
        { sign: { label: '<- ONE WAY', bg: '#ffffff', fg: '#15181c' } },
        {
          pos: [0, 2.48, 0],
        },
      ),
    ],
    colliders: [propCollider([0, 1.75, 0], [0.1, 1.75, 0.1])],
  };
}

/**
 * Reusable NYC DOT green corner street blade pair for backdrop intersections.
 */
export function createCornerStreetSignBlueprint(
  streetLabel: string,
  avenueLabel: string,
  showOneWay = false,
): Blueprint {
  const parts = [
    cylinder(0.045, 0.045, 3.4, 6, 'castIron', { pos: [0, 1.85, 0] }),
    box(
      [1.48, 0.36, 0.04],
      { sign: { label: streetLabel, bg: '#135c38', fg: '#ffffff' } },
      { pos: [0, 3.38, 0] },
    ),
    box(
      [1.48, 0.36, 0.04],
      { sign: { label: avenueLabel, bg: '#135c38', fg: '#ffffff' } },
      { pos: [0, 3.02, 0], rot: [0, Math.PI * 0.5, 0] },
    ),
  ];

  if (showOneWay) {
    parts.push(
      box(
        [1.15, 0.42, 0.04],
        { sign: { label: '<- ONE WAY', bg: '#ffffff', fg: '#15181c' } },
        { pos: [0, 2.48, 0] },
      ),
    );
  }

  return {
    name: `CornerSign_${streetLabel.replace(/\s+/g, '_')}_${avenueLabel.replace(/\s+/g, '_')}`,
    parts,
    colliders: [propCollider([0, 1.75, 0], [0.1, 1.75, 0.1])],
  };
}
