import { type Blueprint, box, collider, cylinder } from '@/world/core/Blueprint';

/**
 * Bronze-and-glass architectural revolving door drum with entrance collider.
 */
export function createRevolvingDoorBlueprint(): Blueprint {
  return {
    name: 'Barclay_RevolvingDoor',
    parts: [
      cylinder(1.42, 1.42, 0.34, 12, 'barclayBronze', { pos: [0, 2.88, 0] }),
      cylinder(1.36, 1.36, 2.7, 12, 'barclayGlass', {
        pos: [0, 1.36, 0],
        openEnded: true,
        thetaStart: Math.PI * 0.18,
        thetaLength: Math.PI * 0.64,
      }),
      box([2.4, 2.55, 0.08], 'barclayBronze', {
        pos: [0, 1.34, 0],
        rot: [0, Math.PI * 0.25, 0],
      }),
      box([2.4, 2.55, 0.08], 'barclayBronze', {
        pos: [0, 1.34, 0],
        rot: [0, -Math.PI * 0.25, 0],
      }),
      box([0.14, 2.8, 0.14], 'barclayBronze', { pos: [-1.34, 1.4, -0.2] }),
      box([0.14, 2.8, 0.14], 'barclayBronze', { pos: [1.34, 1.4, -0.2] }),
    ],
    colliders: [collider([0, 1.34, -0.1], [1.4, 1.5, 1.0])],
  };
}
