import { type Blueprint, box, collider, cone, plane, propCollider } from '@/world/core/Blueprint';

/**
 * NYPD painted wood sawhorse police barricade ("POLICE LINE · DO NOT CROSS · NYPD").
 * Grounded at y = 0, spanning 2.4m along X with built-in physical collider.
 */
export function createPoliceBarrierBlueprint(): Blueprint {
  return {
    name: 'NYPD_Police_Barrier',
    parts: [
      // Left & right A-frame weathered white wooden sawhorse legs
      box([0.08, 1.04, 0.08], 'policeBarrierWood', { pos: [-0.92, 0.5, 0.14], rot: [0.24, 0, 0] }),
      box([0.08, 1.04, 0.08], 'policeBarrierWood', {
        pos: [-0.92, 0.5, -0.14],
        rot: [-0.24, 0, 0],
      }),
      box([0.08, 1.04, 0.08], 'policeBarrierWood', { pos: [0.92, 0.5, 0.14], rot: [0.24, 0, 0] }),
      box([0.08, 1.04, 0.08], 'policeBarrierWood', { pos: [0.92, 0.5, -0.14], rot: [-0.24, 0, 0] }),
      // Dark steel A-frame apex hinge caps & lower A-frame cross braces
      box([0.14, 0.12, 0.16], 'darkMetal', { pos: [-0.92, 1.01, 0] }),
      box([0.14, 0.12, 0.16], 'darkMetal', { pos: [0.92, 1.01, 0] }),
      box([0.07, 0.07, 0.48], 'policeBarrierWood', { pos: [-0.92, 0.34, 0] }),
      box([0.07, 0.07, 0.48], 'policeBarrierWood', { pos: [0.92, 0.34, 0] }),
      // Lower painted wood horizontal tie rail
      box([2.1, 0.14, 0.05], 'policeBarrierWood', { pos: [0, 0.42, 0], castShadow: true }),
      // Primary horizontal NYPD royal-blue top plank + dual printed faces
      box([2.4, 0.36, 0.06], 'policeBarrierBlue', {
        pos: [0, 0.84, 0],
        castShadow: true,
        receiveShadow: true,
      }),
      plane(
        2.26,
        0.32,
        {
          sign: {
            label: 'POLICE LINE',
            subtitle: 'DO NOT CROSS · NYPD',
            bg: '#133a7c',
            fg: '#f4f6fa',
          },
        },
        { pos: [0, 0.84, 0.034] },
      ),
      plane(
        2.26,
        0.32,
        {
          sign: {
            label: 'POLICE LINE',
            subtitle: 'DO NOT CROSS · NYPD',
            bg: '#133a7c',
            fg: '#f4f6fa',
          },
        },
        { pos: [0, 0.84, -0.034], rot: [0, Math.PI, 0] },
      ),
    ],
    colliders: [collider([0, 0.55, 0], [1.22, 0.55, 0.34])],
  };
}

/**
 * Retro NYC safety orange traffic cone with reflective white collar bands.
 */
export function createTrafficConeBlueprint(): Blueprint {
  return {
    name: 'NYC_Traffic_Cone',
    parts: [
      box([0.38, 0.06, 0.38], 'carTire', { pos: [0, 0.03, 0], receiveShadow: true }),
      cone(0.14, 0.68, 6, 'trafficConeOrange', { pos: [0, 0.4, 0], castShadow: true }),
    ],
    colliders: [propCollider([0, 0.37, 0], [0.19, 0.37, 0.19])],
  };
}
