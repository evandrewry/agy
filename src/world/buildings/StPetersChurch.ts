import {
  type Blueprint,
  box,
  collider,
  type ColliderSpec,
  cylinder,
  type MeshPartSpec,
  trianglePrism,
} from '@/world/core/Blueprint';

/**
 * St. Peter's Roman Catholic Church (22 Barclay St):
 * Walkable 5-step Quincy granite stair approach, 6 Ionic portico columns,
 * triangular pediment with gilded cross, and wrought-iron courtyard perimeter.
 */
export function createStPetersChurchBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];

  const stepWidth = 16.0;
  for (let i = 0; i < 5; i += 1) {
    const stepTopY = 0.34 + i * 0.18;
    const stepDepth = 0.55;
    const stepCenterZ = 10.02 + i * stepDepth;

    parts.push(
      box([stepWidth, stepTopY, stepDepth + 0.04], 'stPetersSmoothGranite', {
        pos: [-32.5, stepTopY * 0.5, stepCenterZ],
        receiveShadow: true,
      }),
    );
    colliders.push(
      collider(
        [-32.5, stepTopY * 0.5, stepCenterZ],
        [stepWidth * 0.5, stepTopY * 0.5, stepDepth * 0.5],
      ),
    );
  }

  parts.push(
    box([20.8, 1.06, 3.6], 'stPetersSmoothGranite', {
      pos: [-32.5, 0.53, 14.15],
      receiveShadow: true,
    }),
  );
  colliders.push(collider([-32.5, 0.53, 14.15], [10.4, 0.53, 1.8]));

  for (const rx of [-40.1, -32.5, -24.9]) {
    for (const [pz, py] of [
      [10.0, 0.72],
      [12.4, 1.48],
    ] as const) {
      parts.push(cylinder(0.03, 0.03, 0.9, 6, 'darkMetal', { pos: [rx, py, pz] }));
    }
    parts.push(
      box([0.05, 0.05, 2.95], 'darkMetal', {
        pos: [rx, 1.54, 11.2],
        rot: [-0.3, 0, 0],
      }),
    );
  }

  // Six Monumental Faceted Granite Ionic Columns
  for (const cx of [-39.0, -36.4, -33.8, -31.2, -28.6, -26.0]) {
    parts.push(
      box([1.15, 0.42, 1.15], 'stPetersSmoothGranite', { pos: [cx, 1.27, 12.95] }),
      cylinder(0.42, 0.5, 8.6, 8, 'stPetersSmoothGranite', {
        pos: [cx, 5.78, 12.95],
        castShadow: true,
        receiveShadow: true,
      }),
      box([1.22, 0.52, 1.08], 'stPetersSmoothGranite', { pos: [cx, 10.22, 12.95] }),
    );
    colliders.push(collider([cx, 5.5, 12.95], [0.55, 4.5, 0.55]));
  }

  parts.push(
    box([23.5, 14.2, 16.0], 'stPetersGranite', {
      pos: [-31.25, 7.1, 23.6],
      castShadow: true,
      receiveShadow: true,
    }),
  );

  for (const dx of [-36.4, -32.5, -28.6]) {
    parts.push(
      box([2.1, 4.1, 0.28], 'stPetersWoodDoor', { pos: [dx, 3.11, 15.56] }),
      box([2.6, 0.45, 0.42], 'stPetersSmoothGranite', { pos: [dx, 5.36, 15.52] }),
    );
  }

  parts.push(
    box([20.6, 1.5, 4.6], 'stPetersSmoothGranite', {
      pos: [-32.5, 11.2, 14.3],
      castShadow: true,
    }),
    trianglePrism(20.8, 3.9, 4.5, 'stPetersSmoothGranite', {
      pos: [-32.5, 11.95, 12.1],
      castShadow: true,
    }),
    cylinder(0.85, 0.85, 0.25, 10, 'stPetersGranite', {
      pos: [-32.5, 13.45, 12.15],
      rot: [Math.PI * 0.5, 0, 0],
    }),
    box([0.18, 1.7, 0.18], 'goldAccent', { pos: [-32.5, 16.55, 12.5] }),
    box([0.95, 0.18, 0.18], 'goldAccent', { pos: [-32.5, 16.85, 12.5] }),
    box([5.6, 0.45, 20.5], 'stPetersSmoothGranite', { pos: [-43.6, 0.35, 20.2] }),
    box([5.4, 1.15, 0.12], 'darkMetal', { pos: [-43.6, 1.05, 10.1] }),
    box([0.12, 1.15, 20.2], 'darkMetal', { pos: [-46.3, 1.05, 20.2] }),
  );

  colliders.push(
    collider([-31.25, 7.5, 23.6], [11.8, 7.5, 8.0]),
    collider([-43.6, 1.5, 20.2], [2.8, 1.5, 10.2]),
  );

  return {
    name: 'St_Peters_Church',
    parts,
    colliders,
  };
}
