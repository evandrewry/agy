import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  type MeshPartSpec,
} from '@/world/core/Blueprint';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';

/**
 * Manhattan street grid under Barclay Street, Broadway & Church Street:
 * Asphalt roadbed, crosswalks, lane dashes, concrete sidewalks, granite curbs,
 * cast-iron street tree pits, and sidewalk trees.
 */
export function createBarclayRoadwayBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    // Asphalt roadbed split by X around garage ramp pit (x in [8.9, 13.5], z in [-23.4, -10.3])
    box([268.9, 0.5, 920.0], 'asphaltRoad', { pos: [-125.55, -0.25, -50.0], receiveShadow: true }),
    box([486.5, 0.5, 920.0], 'asphaltRoad', { pos: [256.75, -0.25, -50.0], receiveShadow: true }),
    box([4.6, 0.5, 420.3], 'asphaltRoad', { pos: [11.2, -0.25, 199.85], receiveShadow: true }),
    box([4.6, 0.5, 486.6], 'asphaltRoad', { pos: [11.2, -0.25, -266.7], receiveShadow: true }),
    box([96.0, 0.15, 4.7], 'sidewalkConcrete', { pos: [0, 0.075, 7.6], receiveShadow: true }),
    box([96.2, 0.16, 0.22], 'graniteCurb', { pos: [0, 0.08, 5.25] }),
    box([96.0, 0.15, 4.7], 'sidewalkConcrete', { pos: [0, 0.075, -7.6], receiveShadow: true }),
    box([96.2, 0.16, 0.22], 'graniteCurb', { pos: [0, 0.08, -5.25] }),
  ];

  const colliders: ColliderSpec[] = [
    collider([-63.05, -0.5, -45.0], [71.95, 0.5, 185.0]),
    collider([149.25, -0.5, -45.0], [135.75, 0.5, 185.0]),
    collider([11.2, -0.5, 64.85], [2.3, 0.5, 75.15]),
    collider([11.2, -0.5, -126.7], [2.3, 0.5, 103.3]),
    collider([0, 0.075, 7.6], [48.0, 0.075, 2.35]),
    collider([0, 0.075, -7.6], [48.0, 0.075, 2.35]),
  ];

  // Crosswalks across Barclay St at Church St (-49.2) & Broadway (+49.2)
  for (const cx of [-49.2, 49.2]) {
    for (let z = -4.2; z <= 4.2; z += 1.2) {
      parts.push(box([2.8, 0.015, 0.55], 'roadPaintWhite', { pos: [cx, 0.008, z] }));
    }
  }

  // Avenue crosswalks at N/S corners of Broadway and Church St
  for (const cz of [-7.5, 7.5]) {
    for (let x = 50.0; x <= 66.0; x += 1.4) {
      parts.push(box([0.65, 0.015, 3.0], 'roadPaintWhite', { pos: [x, 0.008, cz] }));
    }
    for (let x = -66.0; x <= -50.0; x += 1.4) {
      parts.push(box([0.65, 0.015, 3.0], 'roadPaintWhite', { pos: [x, 0.008, cz] }));
    }
  }

  for (let x = -44; x <= 44; x += 6.5) {
    parts.push(box([2.6, 0.014, 0.16], 'roadPaintWhite', { pos: [x, 0.007, 0] }));
  }

  for (const dx of [-0.2, 0.2]) {
    parts.push(box([0.16, 0.014, 510.0], 'roadPaintYellow', { pos: [58.0 + dx, 0.008, -205.0] }));
  }

  // Cross-avenue corner sidewalks (Church St & Broadway)
  const cornerSidewalks: readonly [number, number, number, number][] = [
    [-47.3, -23.6, 2.6, 27.2],
    [-47.3, 28.0, 2.6, 36.0],
    [48.7, -24.5, 2.2, 29.0],
    [47.9, 28.0, 3.8, 36.0],
  ];
  for (const [sx, sz, width, depth] of cornerSidewalks) {
    parts.push(
      box([width, 0.15, depth], 'sidewalkConcrete', { pos: [sx, 0.075, sz], receiveShadow: true }),
    );
    colliders.push(collider([sx, 0.075, sz], [width * 0.5, 0.075, depth * 0.5]));
  }
  parts.push(
    box([0.22, 0.16, 27.2], 'graniteCurb', { pos: [-48.6, 0.08, -23.6] }),
    box([0.22, 0.16, 36.0], 'graniteCurb', { pos: [-48.6, 0.08, 28.0] }),
    box([0.22, 0.16, 29.0], 'graniteCurb', { pos: [49.8, 0.08, -24.5] }),
    box([0.22, 0.16, 36.0], 'graniteCurb', { pos: [49.8, 0.08, 28.0] }),
  );

  // West Church St sidewalk & walkable East Broadway sidewalk along City Hall Park
  parts.push(
    box([4.0, 0.15, 92.0], 'sidewalkConcrete', { pos: [-70.0, 0.075, 0], receiveShadow: true }),
    box([4.0, 0.15, 88.0], 'sidewalkConcrete', { pos: [70.0, 0.075, -12.0], receiveShadow: true }),
    box([0.22, 0.16, 88.0], 'graniteCurb', { pos: [68.0, 0.08, -12.0] }),
  );
  colliders.push(
    collider([-70.0, 0.075, 0], [2.0, 0.075, 46.0]),
    collider([70.0, 0.075, -12.0], [2.0, 0.075, 44.0]),
  );

  // Sidewalk tree pits & Honey Locust trees
  const oliveTree = createRetroTreeBlueprint('olive');
  const autumnTree = createRetroTreeBlueprint('autumn');
  const children: BlueprintChild[] = [];
  const streetTreePositions: readonly [number, number][] = [
    [-21.5, 6.25],
    [22.5, 6.25],
    [-34.5, -6.25],
    [24.5, -6.25],
  ];

  streetTreePositions.forEach(([tx, tz], idx) => {
    parts.push(box([1.6, 0.14, 1.4], 'castIron', { pos: [tx, 0.21, tz] }));
    children.push(child(idx % 2 === 1 ? autumnTree : oliveTree, [tx, 0.2, tz], undefined, 0.88));
  });

  return {
    name: 'Manhattan_Roadway_And_Sidewalks',
    parts,
    colliders,
    children,
  };
}
