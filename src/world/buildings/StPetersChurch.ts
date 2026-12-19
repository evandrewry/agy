import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cylinder,
  type MeshPartSpec,
  PART_TAG,
  propCollider,
  trianglePrism,
} from '@/world/core/Blueprint';

/**
 * St. Peter's Roman Catholic Church (22 Barclay St):
 * Walkable 5-step Quincy granite stair approach, 6 Ionic portico columns,
 * hinged mahogany double doors opening into the full hollow granite nave (z = 15.6..45.6),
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
    colliders.push(propCollider([rx, 1.15, 11.2], [0.06, 0.55, 1.38], [-0.3, 0, 0]));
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

  // Hollow extended granite nave reaching Vesey St (x in [-43.2, -19.8], z in [15.6, 45.6], y in [0, 14.2])
  parts.push(
    // West, East & South perimeter walls
    box([0.6, 14.2, 30.0], 'stPetersGranite', {
      pos: [-42.9, 7.1, 30.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.6, 14.2, 30.0], 'stPetersGranite', {
      pos: [-20.1, 7.1, 30.6],
      castShadow: true,
      receiveShadow: true,
    }),
    box([23.4, 14.2, 0.6], 'stPetersGranite', {
      pos: [-31.5, 7.1, 45.3],
      castShadow: true,
      receiveShadow: true,
    }),
    // North portico wall split around center doorway (x in [-33.58, -31.42], y in [1.06, 5.0])
    box([9.62, 14.2, 0.6], 'stPetersGranite', {
      pos: [-38.39, 7.1, 15.9],
      castShadow: true,
      receiveShadow: true,
    }),
    box([11.62, 14.2, 0.6], 'stPetersGranite', {
      pos: [-25.61, 7.1, 15.9],
      castShadow: true,
      receiveShadow: true,
    }),
    box([2.16, 9.2, 0.6], 'stPetersGranite', {
      pos: [-32.5, 9.6, 15.9],
      castShadow: true,
      receiveShadow: true,
    }),
    // Foundation plinth under sanctuary floor + roof slab capping nave
    box([23.4, 1.06, 30.0], 'stPetersSmoothGranite', {
      pos: [-31.5, 0.53, 30.6],
      receiveShadow: true,
    }),
    box([23.4, 0.6, 30.0], 'stPetersGranite', {
      pos: [-31.5, 13.9, 30.6],
      castShadow: true,
      receiveShadow: true,
    }),
  );

  // Flanking closed wooden doors + lintels (center door x = -32.5 uses hinged leaves below)
  for (const dx of [-36.4, -28.6]) {
    parts.push(box([2.1, 4.1, 0.28], 'stPetersWoodDoor', { pos: [dx, 3.11, 15.56] }));
  }
  for (const dx of [-36.4, -32.5, -28.6]) {
    parts.push(box([2.6, 0.45, 0.42], 'stPetersSmoothGranite', { pos: [dx, 5.36, 15.52] }));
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

  // Hinged mahogany double doors pivoted at their outer jambs
  const leftDoorLeaf: Blueprint = {
    name: 'StPeters_Door_Left',
    parts: [
      box([1.07, 3.94, 0.18], 'stPetersWoodDoor', { pos: [0.535, 1.97, 0] }),
      box([0.07, 0.65, 0.08], 'goldAccent', { pos: [0.92, 1.32, -0.11] }),
      box([0.07, 0.65, 0.08], 'goldAccent', { pos: [0.92, 1.32, 0.11] }),
    ],
  };
  const rightDoorLeaf: Blueprint = {
    name: 'StPeters_Door_Right',
    parts: [
      box([1.07, 3.94, 0.18], 'stPetersWoodDoor', { pos: [-0.535, 1.97, 0] }),
      box([0.07, 0.65, 0.08], 'goldAccent', { pos: [-0.92, 1.32, -0.11] }),
      box([0.07, 0.65, 0.08], 'goldAccent', { pos: [-0.92, 1.32, 0.11] }),
    ],
  };
  const children: BlueprintChild[] = [
    child(leftDoorLeaf, [-33.58, 1.06, 15.58], undefined, undefined, PART_TAG.stPetersDoorLeft),
    child(rightDoorLeaf, [-31.42, 1.06, 15.58], undefined, undefined, PART_TAG.stPetersDoorRight),
  ];

  colliders.push(
    collider([-42.9, 7.1, 30.6], [0.35, 7.1, 15.0]),
    collider([-20.1, 7.1, 30.6], [0.35, 7.1, 15.0]),
    collider([-31.5, 7.1, 45.3], [11.7, 7.1, 0.35]),
    collider([-38.39, 7.1, 15.9], [4.81, 7.1, 0.35]),
    collider([-25.61, 7.1, 15.9], [5.81, 7.1, 0.35]),
    collider([-32.5, 9.6, 15.9], [1.15, 4.6, 0.35]),
    collider([-31.5, 0.53, 30.6], [11.7, 0.53, 15.0]),
    collider([-43.6, 1.5, 20.2], [2.8, 1.5, 10.2]),
  );

  return {
    name: 'St_Peters_Church',
    parts,
    colliders,
    children,
  };
}
