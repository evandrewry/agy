import {
  type Blueprint,
  box,
  type ColliderSpec,
  cylinder,
  halo,
  type HaloSpec,
  type MeshPartSpec,
  octahedron,
  plane,
  propCollider,
} from '@/world/core/Blueprint';

/**
 * Reusable classic NYC Subway street stairwell entrance grounded at y = 0.
 * Compact footprint: 1.85m wide (X) x 4.8m long (Z), open stair throat facing local +Z.
 * Uses MTA Hunter Green cast-iron railings, granite curb, descending steps, signage gantry,
 * and twin globe lamp standards with warm-green additive halos.
 */
export function createSubwayEntranceBlueprint(
  stationLabel: string,
  linesSubtitle: string,
): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const halos: HaloSpec[] = [];

  const halfW = 0.925;
  const halfL = 2.4;

  // Low granite curb wrapping -X, +X, and -Z edges around the stairwell opening
  parts.push(
    box([0.18, 0.24, 4.8], 'stPetersSmoothGranite', {
      pos: [-halfW + 0.09, 0.12, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([0.18, 0.24, 4.8], 'stPetersSmoothGranite', {
      pos: [halfW - 0.09, 0.12, 0],
      castShadow: true,
      receiveShadow: true,
    }),
    box([1.85, 0.24, 0.2], 'stPetersSmoothGranite', {
      pos: [0, 0.12, -halfL + 0.1],
      castShadow: true,
      receiveShadow: true,
    }),
    // Dark stairwell pit floor & descending granite steps from +Z throat into -Z underpass
    box([1.5, 0.06, 4.4], 'darkMetal', { pos: [0, 0.03, -0.05] }),
    box([1.5, 0.12, 0.7], 'stPetersSmoothGranite', { pos: [0, 0.08, 2.05], receiveShadow: true }),
  );
  for (let step = 0; step < 5; step += 1) {
    const sy = 0.06 + step * 0.01;
    parts.push(
      box([1.48, 0.08, 0.36], step % 2 === 0 ? 'stPetersSmoothGranite' : 'darkMetal', {
        pos: [0, sy - 0.02, 1.55 - step * 0.56],
      }),
    );
  }
  // Darkened hood/shadow recess at rear end of stairwell
  parts.push(box([1.48, 0.6, 0.8], 'darkMetal', { pos: [0, 0.32, -1.9] }));

  // MTA Hunter Green cast-iron railings (top & bottom rails + vertical pickets)
  for (const sx of [-halfW + 0.09, halfW - 0.09]) {
    parts.push(
      box([0.07, 0.07, 4.65], 'nycSubwayGreen', { pos: [sx, 0.36, 0] }),
      box([0.08, 0.08, 4.65], 'nycSubwayGreen', { pos: [sx, 1.12, 0] }),
      box([0.12, 1.0, 0.12], 'nycSubwayGreen', { pos: [sx, 0.68, -halfL + 0.1] }),
    );
    for (let z = -2.0; z <= 2.05; z += 0.34) {
      parts.push(box([0.04, 0.74, 0.04], 'nycSubwayGreen', { pos: [sx, 0.74, z] }));
    }
  }
  parts.push(
    box([1.68, 0.07, 0.07], 'nycSubwayGreen', { pos: [0, 0.36, -halfL + 0.1] }),
    box([1.68, 0.08, 0.08], 'nycSubwayGreen', { pos: [0, 1.12, -halfL + 0.1] }),
  );
  for (let x = -0.68; x <= 0.68; x += 0.34) {
    parts.push(box([0.04, 0.74, 0.04], 'nycSubwayGreen', { pos: [x, 0.74, -halfL + 0.1] }));
  }

  // Front throat overhead sign gantry & twin classic NYC subway globe lamp standards
  const frontZ = halfL - 0.12;
  for (const sx of [-halfW + 0.09, halfW - 0.09]) {
    parts.push(
      cylinder(0.055, 0.075, 2.72, 8, 'nycSubwayGreen', { pos: [sx, 1.36, frontZ] }),
      cylinder(0.09, 0.07, 0.14, 8, 'nycSubwayGreen', { pos: [sx, 2.76, frontZ] }),
      octahedron(0.18, 'lampBulb', { pos: [sx, 3.0, frontZ] }),
    );
    halos.push(halo([sx, 3.0, frontZ], [1.6, 1.6], 0xc9f2d8, 0.52));
  }
  parts.push(
    box([1.92, 0.56, 0.16], 'nycSubwayGreen', { pos: [0, 2.38, frontZ], castShadow: true }),
    plane(
      1.76,
      0.46,
      {
        sign: {
          label: stationLabel,
          subtitle: linesSubtitle,
          bg: '#14171a',
          fg: '#f4f4f0',
        },
      },
      { pos: [0, 2.38, frontZ + 0.086] },
    ),
    plane(
      1.76,
      0.46,
      {
        sign: {
          label: stationLabel,
          subtitle: linesSubtitle,
          bg: '#14171a',
          fg: '#f4f4f0',
        },
      },
      { pos: [0, 2.38, frontZ - 0.086], rot: [0, Math.PI, 0] },
    ),
  );

  // Static colliders wrapping the 3 railing walls & stairwell drop so players don't fall in
  colliders.push(
    propCollider([-halfW + 0.09, 0.72, 0], [0.12, 0.72, 2.4]),
    propCollider([halfW - 0.09, 0.72, 0], [0.12, 0.72, 2.4]),
    propCollider([0, 0.72, -halfL + 0.1], [0.92, 0.72, 0.14]),
    propCollider([0, 0.55, -0.05], [0.78, 0.55, 2.2]),
  );

  return {
    name: `SubwayEntrance_${stationLabel.replace(/[^A-Za-z0-9]+/g, '_')}`,
    parts,
    colliders,
    halos,
  };
}
