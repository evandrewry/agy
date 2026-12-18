import { type Blueprint, box, collider, type MeshPartSpec } from '@/world/core/Blueprint';

/**
 * 225 Broadway (The Transportation Building):
 * Neo-Renaissance limestone podium, storefront bays, weathered brick shaft, and setbacks.
 */
export function createTransportationBuildingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([29.0, 10.0, 20.4], 'transportationLimestone', {
      pos: [33.5, 5.0, 20.2],
      castShadow: true,
      receiveShadow: true,
    }),
  ];

  for (const sx of [23.5, 30.2, 36.8, 43.5]) {
    parts.push(box([4.4, 6.4, 0.24], 'transportationStorefront', { pos: [sx, 3.6, 9.95] }));
  }

  parts.push(
    box([28.4, 86.0, 19.6], 'transportationShaft', {
      pos: [33.5, 53.0, 20.2],
      castShadow: true,
      receiveShadow: true,
    }),
    box([21.5, 36.0, 15.2], 'transportationShaft', { pos: [34.5, 114.0, 20.4] }),
    box([15.0, 24.0, 11.5], 'transportationLimestone', { pos: [35.0, 144.0, 20.5] }),
  );

  return {
    name: '225_Broadway_Transportation',
    parts,
    colliders: [collider([33.5, 12.0, 20.2], [14.55, 12.0, 10.25])],
  };
}
