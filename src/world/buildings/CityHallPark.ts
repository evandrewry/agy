import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  cylinder,
  type MeshPartSpec,
} from '@/world/core/Blueprint';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';

/**
 * City Hall Park and City Hall silhouette east across Broadway (x in [+68, +118]).
 */
export function createCityHallParkBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([48.0, 0.2, 72.0], 'cityHallLawn', { pos: [92.0, 0.16, 0], receiveShadow: true }),
    box([0.65, 0.55, 72.0], 'stPetersSmoothGranite', { pos: [68.6, 0.42, 0] }),
    box([0.14, 1.15, 72.0], 'darkMetal', { pos: [68.6, 1.2, 0] }),
    box([16.0, 18.0, 44.0], 'cityHallLimestone', { pos: [106.0, 9.0, 0] }),
    cylinder(2.6, 3.4, 12.0, 8, 'cityHallLimestone', { pos: [104.0, 23.0, 0] }),
  ];

  for (let pz = -32; pz <= 32; pz += 16) {
    parts.push(box([0.85, 1.9, 0.85], 'stPetersSmoothGranite', { pos: [68.6, 1.0, pz] }));
  }

  const oliveTree = createRetroTreeBlueprint('olive');
  const autumnTree = createRetroTreeBlueprint('autumn');
  const parkTreeCoords: readonly [number, number][] = [
    [74, -22],
    [76, -8],
    [75, 10],
    [74, 24],
    [86, -15],
    [87, 15],
    [90, 0],
  ];

  const children: BlueprintChild[] = parkTreeCoords.map(([tx, tz], idx) =>
    child(idx % 3 === 0 ? autumnTree : oliveTree, [tx, 0.2, tz], undefined, 1.35),
  );

  return {
    name: 'City_Hall_Park',
    parts,
    children,
  };
}
