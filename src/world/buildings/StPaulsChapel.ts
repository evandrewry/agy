import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  type ColliderSpec,
  cone,
  cylinder,
  type MeshPartSpec,
  plane,
  propCollider,
  trianglePrism,
} from '@/world/core/Blueprint';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';

/**
 * St. Paul's Chapel (Trinity Parish, 1766) at uniform 0.70x scale:
 * Occupies Vesey St (z = 58.0) -> Fulton St (z = 91.0), center z = 74.5, depth 32.0m.
 */
export function createStPaulsChapelBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [];
  const colliders: ColliderSpec[] = [];
  const children: BlueprintChild[] = [];
  const zCenter = 74.5;

  // 1. Historic churchyard, granite coping, wrought-iron fence & graves (z in [58.5, 90.5])
  parts.push(
    box([91.5, 0.32, 32.0], 'cityHallLawn', { pos: [-0.25, 0.16, zCenter], receiveShadow: true }),
    box([91.0, 0.05, 3.0], 'cityHallBluestone', { pos: [-0.25, 0.34, zCenter] }),
    box([4.2, 0.05, 31.6], 'cityHallBluestone', { pos: [41.5, 0.34, zCenter] }),
    box([3.8, 0.05, 31.6], 'cityHallBluestone', { pos: [-43.0, 0.34, zCenter] }),
    box([91.8, 0.55, 0.48], 'stPetersSmoothGranite', { pos: [-0.25, 0.275, 58.5] }),
    box([91.8, 0.55, 0.48], 'stPetersSmoothGranite', { pos: [-0.25, 0.275, 90.5] }),
    // West & East perimeter coping split around open gate passages (z in [72.2, 76.8])
    box([0.48, 0.55, 13.7], 'stPetersSmoothGranite', { pos: [-46.0, 0.275, 65.35] }),
    box([0.48, 0.55, 13.7], 'stPetersSmoothGranite', { pos: [-46.0, 0.275, 83.65] }),
    box([0.48, 0.55, 13.7], 'stPetersSmoothGranite', { pos: [45.5, 0.275, 65.35] }),
    box([0.48, 0.55, 13.7], 'stPetersSmoothGranite', { pos: [45.5, 0.275, 83.65] }),
    box([91.8, 0.08, 0.08], 'castIron', { pos: [-0.25, 1.55, 58.5] }),
    box([91.8, 0.08, 0.08], 'castIron', { pos: [-0.25, 1.55, 90.5] }),
    box([0.08, 0.08, 13.7], 'castIron', { pos: [-46.0, 1.55, 65.35] }),
    box([0.08, 0.08, 13.7], 'castIron', { pos: [-46.0, 1.55, 83.65] }),
    box([0.08, 0.08, 13.7], 'castIron', { pos: [45.5, 1.55, 65.35] }),
    box([0.08, 0.08, 13.7], 'castIron', { pos: [45.5, 1.55, 83.65] }),
  );
  colliders.push(
    collider([-0.25, 0.16, zCenter], [45.75, 0.16, 16.0]),
    collider([-0.25, 1.0, 58.5], [46.0, 1.0, 0.35]),
    collider([-0.25, 1.0, 90.5], [46.0, 1.0, 0.35]),
    collider([-46.0, 1.0, 65.35], [0.35, 1.0, 6.85]),
    collider([-46.0, 1.0, 83.65], [0.35, 1.0, 6.85]),
    collider([45.5, 1.0, 65.35], [0.35, 1.0, 6.85]),
    collider([45.5, 1.0, 83.65], [0.35, 1.0, 6.85]),
  );

  for (let fx = -46.0; fx <= 45.5; fx += 9.15) {
    for (const fz of [58.5, 90.5]) {
      parts.push(
        box([0.55, 1.75, 0.55], 'stPetersSmoothGranite', { pos: [fx, 0.875, fz] }),
        box([0.66, 0.16, 0.66], 'stPetersSmoothGranite', { pos: [fx, 1.82, fz] }),
      );
    }
  }
  for (const fx of [-46.0, 45.5]) {
    for (let fz = 61.5; fz <= 88.0; fz += 4.4) {
      parts.push(box([0.52, 1.75, 0.52], 'stPetersSmoothGranite', { pos: [fx, 0.875, fz] }));
    }
    for (const gz of [zCenter - 2.3, zCenter + 2.3]) {
      parts.push(
        box([0.85, 2.75, 0.85], 'stPetersSmoothGranite', { pos: [fx, 1.375, gz] }),
        box([0.98, 0.24, 0.98], 'stPaulsBrownstone', { pos: [fx, 2.86, gz] }),
      );
      colliders.push(collider([fx, 1.4, gz], [0.46, 1.4, 0.46]));
    }
  }

  parts.push(
    plane(
      3.8,
      1.15,
      {
        sign: {
          label: "ST. PAUL'S CHAPEL",
          bg: '#1c1814',
          fg: '#ebd09a',
          subtitle: 'TRINITY PARISH · 1766',
        },
      },
      { pos: [45.65, 2.2, 70.0], rot: [0, Math.PI * 0.5, 0] },
    ),
    plane(
      3.8,
      1.15,
      {
        sign: {
          label: "ST. PAUL'S CHAPEL",
          bg: '#1c1814',
          fg: '#ebd09a',
          subtitle: 'TRINITY PARISH · 1766',
        },
      },
      { pos: [-46.15, 2.2, 70.0], rot: [0, -Math.PI * 0.5, 0] },
    ),
  );

  const stoneMats = ['cityHallMarble', 'stPaulsBrownstone', 'stPetersSmoothGranite'] as const;
  for (let row = 0; row < 4; row += 1) {
    const gz = 64.0 + row * 6.8;
    if (Math.abs(gz - zCenter) < 2.2) continue;
    for (let col = 0; col < 5; col += 1) {
      const gx = -38.5 + col * 5.8 + (row % 2) * 1.1;
      const mat = stoneMats[(row + col) % stoneMats.length];
      const h = 0.85 + ((row * 3 + col) % 3) * 0.28;
      parts.push(box([0.16, h, 0.62], mat, { pos: [gx, 0.32 + h * 0.5, gz] }));
      colliders.push(propCollider([gx, 0.32 + h * 0.5, gz], [0.16, h * 0.5, 0.34]));
    }
  }
  parts.push(
    box([1.4, 0.85, 1.4], 'stPetersSmoothGranite', { pos: [-26.0, 0.72, 69.0] }),
    box([0.92, 2.4, 0.92], 'cityHallMarble', { pos: [-26.0, 2.34, 69.0] }),
    cone(0.55, 1.15, 4, 'cityHallMarble', {
      pos: [-26.0, 4.1, 69.0],
      rot: [0, Math.PI * 0.25, 0],
    }),
  );
  colliders.push(propCollider([-26.0, 2.0, 69.0], [0.72, 2.0, 0.72]));

  const oliveTree = createRetroTreeBlueprint('olive');
  const autumnTree = createRetroTreeBlueprint('autumn');
  const treeCoords: readonly [number, number, boolean][] = [
    [-38, 63, false],
    [-38, 86, true],
    [-22, 62, true],
    [-22, 87, false],
    [8, 62, false],
    [8, 87, true],
    [36, 62, true],
    [36, 87, false],
  ];
  for (const [tx, tz, isAutumn] of treeCoords) {
    children.push(child(isAutumn ? autumnTree : oliveTree, [tx, 0.32, tz], undefined, 1.0));
  }

  // 2. 1766 Georgian Chapel Nave (zCenter = 74.5)
  parts.push(
    box([35.0, 11.4, 16.0], 'stPaulsSchist', {
      pos: [15.5, 5.7, zCenter],
      receiveShadow: true,
    }),
    box([35.6, 1.2, 16.6], 'stPaulsBrownstone', { pos: [15.5, 0.6, zCenter] }),
    box([35.8, 0.65, 16.8], 'stPaulsBrownstone', { pos: [15.5, 11.2, zCenter] }),
    trianglePrism(17.0, 4.6, 35.6, 'emigrantMansardRoof', {
      pos: [-2.3, 11.4, zCenter],
      rot: [0, Math.PI * 0.5, 0],
    }),
  );
  for (const qx of [-2.0, 33.0]) {
    for (const qz of [zCenter - 8.0, zCenter + 8.0]) {
      parts.push(box([0.95, 11.4, 0.95], 'stPaulsBrownstone', { pos: [qx, 5.7, qz] }));
    }
  }
  for (let i = 0; i < 6; i += 1) {
    const wx = 1.6 + i * 5.55;
    for (const side of [-1, 1] as const) {
      const wz = zCenter + side * 8.06;
      parts.push(
        box([2.2, 2.8, 0.24], 'stPaulsWindowGlow', { pos: [wx, 3.6, wz] }),
        box([2.2, 3.3, 0.24], 'stPaulsWindowGlow', { pos: [wx, 8.0, wz] }),
        box([0.45, 9.2, 0.35], 'stPaulsBrownstone', { pos: [wx + 2.75, 5.8, wz] }),
      );
    }
  }

  // 3. East Portico facing Broadway
  parts.push(
    box([6.8, 0.9, 14.2], 'stPaulsBrownstone', { pos: [36.3, 0.45, zCenter] }),
    box([1.2, 0.45, 13.8], 'stPaulsBrownstone', { pos: [40.2, 0.225, zCenter] }),
    box([5.8, 1.15, 14.0], 'stPaulsBrownstone', { pos: [36.4, 10.65, zCenter] }),
    trianglePrism(14.0, 3.6, 5.2, 'stPaulsBrownstone', {
      pos: [33.8, 11.2, zCenter],
      rot: [0, Math.PI * 0.5, 0],
    }),
    box([0.35, 2.1, 1.1], 'cityHallMarble', { pos: [39.02, 12.6, zCenter] }),
    box([0.28, 1.45, 0.52], 'stPaulsSteepleWhite', { pos: [39.2, 12.35, zCenter] }),
    box([0.3, 6.2, 4.4], 'stPaulsWindowGlow', { pos: [33.1, 5.8, zCenter] }),
    box([1.6, 2.2, 2.2], 'cityHallMarble', { pos: [34.4, 2.0, zCenter] }),
    cylinder(0.42, 0.28, 0.95, 8, 'cityHallMarble', { pos: [34.4, 3.55, zCenter] }),
  );
  for (const cz of [zCenter - 5.6, zCenter - 1.9, zCenter + 1.9, zCenter + 5.6]) {
    parts.push(
      box([1.25, 0.48, 1.25], 'stPaulsBrownstone', { pos: [39.0, 1.14, cz] }),
      cylinder(0.42, 0.48, 8.3, 10, 'stPaulsBrownstone', { pos: [39.0, 5.55, cz] }),
      box([1.28, 0.52, 1.28], 'stPaulsBrownstone', { pos: [39.0, 9.85, cz] }),
    );
  }

  // 4. 1794 Tiered Georgian Steeple & Clock Tower (x = -5.5, z = 74.5)
  const sx = -5.5;
  parts.push(
    box([2.2, 0.75, 6.2], 'stPaulsBrownstone', { pos: [-9.8, 0.375, zCenter] }),
    box([0.32, 3.4, 2.4], 'stPetersWoodDoor', { pos: [-9.12, 2.1, zCenter] }),
    box([7.2, 16.8, 7.2], 'stPaulsSchist', { pos: [sx, 8.4, zCenter], receiveShadow: true }),
    box([7.6, 0.7, 7.6], 'stPaulsBrownstone', { pos: [sx, 16.65, zCenter] }),
    box([7.6, 0.55, 7.6], 'stPaulsBrownstone', { pos: [sx, 11.4, zCenter] }),
  );
  for (const qx of [-9.1, -1.9]) {
    for (const qz of [zCenter - 3.6, zCenter + 3.6]) {
      parts.push(box([0.75, 16.8, 0.75], 'stPaulsBrownstone', { pos: [qx, 8.4, qz] }));
    }
  }
  for (const [dx, dz, rotY] of [
    [3.66, 0, Math.PI * 0.5],
    [-3.66, 0, -Math.PI * 0.5],
    [0, 3.66, 0],
    [0, -3.66, Math.PI],
  ] as const) {
    parts.push(
      cylinder(1.05, 1.05, 0.16, 12, 'castIron', {
        pos: [sx + dx, 14.4, zCenter + dz],
        rot: [Math.PI * 0.5, 0, rotY],
      }),
      box([0.08, 0.72, 0.08], 'goldAccent', {
        pos: [sx + dx * 1.03, 14.65, zCenter + dz * 1.03],
        rot: [0, rotY, 0],
      }),
      box([0.55, 0.08, 0.08], 'goldAccent', {
        pos: [sx + dx * 1.03, 14.4, zCenter + dz * 1.03],
        rot: [0, rotY, 0],
      }),
    );
  }
  parts.push(
    box([5.4, 7.4, 5.4], 'stPaulsSteepleWhite', { pos: [sx, 20.5, zCenter] }),
    box([6.1, 0.55, 6.1], 'stPaulsSteepleWhite', { pos: [sx, 24.2, zCenter] }),
    box([6.3, 0.7, 6.3], 'stPaulsSteepleWhite', { pos: [sx, 17.2, zCenter] }),
    box([5.54, 3.6, 2.2], 'castIron', { pos: [sx, 20.7, zCenter] }),
    box([2.2, 3.6, 5.54], 'castIron', { pos: [sx, 20.7, zCenter] }),
    cylinder(2.1, 2.25, 6.6, 8, 'stPaulsSteepleWhite', { pos: [sx, 27.5, zCenter] }),
    cylinder(2.4, 2.4, 0.45, 8, 'stPaulsSteepleWhite', { pos: [sx, 30.8, zCenter] }),
    cone(1.85, 11.8, 8, 'stPaulsSteepleWhite', { pos: [sx, 36.7, zCenter] }),
    cylinder(0.32, 0.32, 0.55, 8, 'goldAccent', { pos: [sx, 42.75, zCenter] }),
    box([0.14, 1.55, 0.14], 'goldAccent', { pos: [sx, 43.75, zCenter] }),
    box([0.78, 0.14, 0.14], 'goldAccent', { pos: [sx, 43.95, zCenter] }),
  );

  colliders.push(
    collider([15.5, 6.0, zCenter], [17.7, 6.0, 8.2]),
    collider([36.3, 0.45, zCenter], [3.4, 0.45, 7.1]),
    collider([-5.5, 8.4, zCenter], [3.8, 8.4, 3.8]),
    collider([-9.8, 0.375, zCenter], [1.1, 0.375, 3.1]),
  );
  for (const cz of [zCenter - 5.6, zCenter - 1.9, zCenter + 1.9, zCenter + 5.6]) {
    colliders.push(propCollider([39.0, 5.5, cz], [0.55, 5.0, 0.55]));
  }

  return { name: 'St_Pauls_Chapel_Trinity_Parish', parts, colliders, children };
}
