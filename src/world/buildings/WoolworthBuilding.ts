import {
  type Blueprint,
  box,
  collider,
  cone,
  cylinder,
  type MeshPartSpec,
} from '@/world/core/Blueprint';

/**
 * The Woolworth Building (233 Broadway):
 * Gothic terracotta arcade, 112m lower shaft, corner pinnacles, and verdigris copper spire crown.
 */
export function createWoolworthBuildingBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([34.0, 112.0, 20.4], 'woolworthShaftLower', {
      pos: [31.0, 56.0, -20.2],
      castShadow: true,
      receiveShadow: true,
    }),
  ];

  for (const pxPos of [15.4, 25.8, 36.2, 46.6]) {
    parts.push(box([1.5, 10.6, 1.1], 'woolworthIvory', { pos: [pxPos, 5.45, -9.85] }));
  }

  for (const ax of [20.6, 31.0, 41.4]) {
    parts.push(
      box([7.2, 6.2, 0.3], 'fourSeasonsLobbyGlow', { pos: [ax, 3.4, -9.92] }),
      box([6.8, 5.4, 0.14], 'fourSeasonsGlass', { pos: [ax, 3.1, -9.82] }),
      cone(4.2, 3.6, 4, 'woolworthIvory', {
        pos: [ax, 8.2, -9.75],
        rot: [0, Math.PI * 0.25, 0],
        scale: [1.3, 1.0, 0.26],
      }),
    );
  }

  for (const pxPos of [15.4, 20.6, 25.8, 31.0, 36.2, 41.4, 46.6]) {
    parts.push(box([1.15, 102.0, 0.9], 'woolworthIvory', { pos: [pxPos, 61.5, -9.85] }));
  }

  parts.push(box([34.6, 2.2, 21.0], 'woolworthIvory', { pos: [31.0, 112.4, -20.2] }));

  for (const cx of [21.5, 44.5]) {
    for (const cz of [-11.5, -27.5]) {
      parts.push(
        cylinder(0.95, 1.25, 14.0, 6, 'woolworthIvory', { pos: [cx, 119.5, cz] }),
        cone(1.05, 5.5, 6, 'woolworthIvory', { pos: [cx, 129.0, cz] }),
      );
    }
  }

  parts.push(
    box([22.0, 44.0, 15.6], 'woolworthShaftUpper', { pos: [33.0, 134.0, -19.5] }),
    box([17.5, 10.0, 13.0], 'woolworthIvory', { pos: [33.0, 161.0, -19.5] }),
    cone(10.8, 30.0, 4, 'woolworthVerdigris', {
      pos: [33.0, 181.0, -19.5],
      rot: [0, Math.PI * 0.25, 0],
    }),
    cylinder(1.1, 1.4, 4.5, 6, 'woolworthIvory', { pos: [33.0, 196.8, -19.5] }),
  );

  return {
    name: 'Woolworth_Building',
    parts,
    colliders: [collider([31.0, 12.0, -20.2], [17.0, 12.0, 10.2])],
  };
}
