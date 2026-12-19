import {
  type Blueprint,
  box,
  cylinder,
  type MeshPartSpec,
  propCollider,
} from '@/world/core/Blueprint';

/**
 * NYC Citi Bike docking rail with 5 docked blue bicycles.
 */
export function createCitiBikeDockBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [box([6.2, 0.14, 0.36], 'castIron', { pos: [0, 0.22, 0] })];

  for (const bx of [-2.4, -1.2, 0, 1.2, 2.4]) {
    parts.push(
      cylinder(0.32, 0.32, 0.06, 8, 'castIron', {
        pos: [bx, 0.48, -0.25],
        rot: [0, 0, Math.PI * 0.5],
      }),
      box([0.08, 0.52, 0.75], 'citiBikeBlue', { pos: [bx, 0.68, -0.45] }),
    );
  }

  return {
    name: 'NYC_CitiBikeDock',
    parts,
    colliders: [propCollider([0, 0.48, -0.32], [3.1, 0.48, 0.5])],
  };
}
