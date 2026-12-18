import {
  type Blueprint,
  type BlueprintChild,
  box,
  child,
  collider,
  cylinder,
  type MeshPartSpec,
} from '@/world/core/Blueprint';
import { createPlazaBistroSetBlueprint } from '@/world/prefabs/BistroSet';
import { createParkBenchBlueprint } from '@/world/prefabs/ParkBench';
import { createPlazaDeskLampBlueprint } from '@/world/prefabs/PlazaDeskLamp';
import { createRetroTreeBlueprint } from '@/world/prefabs/RetroTree';

/**
 * Walkable Through-Block Public Plaza Park (x in [-10, +7], z in [-9.75, -28]):
 * Granite pavers, recessed LED steps, 4 raised Honey Locust planters,
 * Chihuly-style glass-shingle fountain, Bertoia bistro sets, benches, and desk lamps.
 */
export function createPublicPlazaParkBlueprint(): Blueprint {
  const parts: MeshPartSpec[] = [
    box([17.0, 0.05, 18.5], 'plazaPavers', {
      pos: [-1.5, 0.165, -18.95],
      receiveShadow: true,
    }),
    cylinder(2.2, 2.2, 0.02, 12, 'plazaOculus', {
      pos: [-1.5, 0.185, -13.4],
      receiveShadow: true,
    }),
    cylinder(2.2, 2.2, 0.02, 12, 'plazaOculus', {
      pos: [-1.5, 0.185, -23.8],
      receiveShadow: true,
    }),
  ];

  // Park Place rear granite terrace steps with recessed amber LED strips
  for (let s = 0; s < 3; s += 1) {
    parts.push(
      box([16.8, 0.16, 0.6], 'fourSeasonsGranite', {
        pos: [-1.5, 0.24 + s * 0.16, -26.4 - s * 0.6],
        receiveShadow: true,
      }),
      box([16.4, 0.03, 0.05], 'plazaStepLight', {
        pos: [-1.5, 0.31 + s * 0.16, -26.12 - s * 0.6],
      }),
    );
  }

  const colliders = [
    collider([-1.5, 1.5, -28.4], [8.8, 1.5, 0.45]),
    collider([-2.1, 0.65, -18.8], [1.95, 0.65, 1.95]),
  ];

  const oliveTree = createRetroTreeBlueprint('olive');
  const autumnTree = createRetroTreeBlueprint('autumn');
  const children: BlueprintChild[] = [];

  const planters = [
    { x: -8.35, z: -13.2, w: 2.9, d: 4.8 },
    { x: -8.35, z: -21.2, w: 2.9, d: 5.2 },
    { x: 5.25, z: -13.4, w: 2.8, d: 4.8 },
    { x: 5.25, z: -21.2, w: 2.8, d: 5.0 },
  ];

  planters.forEach((pl, idx) => {
    parts.push(
      box([pl.w, 0.56, pl.d], 'plazaCastStone', { pos: [pl.x, 0.44, pl.z], receiveShadow: true }),
      box([pl.w - 0.3, 0.08, pl.d - 0.3], 'plazaSoil', { pos: [pl.x, 0.72, pl.z] }),
      box([pl.w - 0.45, 0.52, pl.d - 0.55], 'annexIvy', { pos: [pl.x, 0.98, pl.z] }),
    );
    children.push(
      child(idx % 2 === 1 ? autumnTree : oliveTree, [pl.x, 0.72, pl.z], undefined, 0.92),
    );
    colliders.push(collider([pl.x, 0.85, pl.z], [pl.w * 0.5, 0.85, pl.d * 0.5]));
  });

  // Signature Glass-Shingle Chihuly Fountain centered at (-2.1, 0.18, -18.8)
  const fx = -2.1;
  const fy = 0.18;
  const fz = -18.8;
  parts.push(
    cylinder(2.15, 2.25, 0.36, 12, 'fourSeasonsGranite', {
      pos: [fx, fy + 0.18, fz],
      receiveShadow: true,
    }),
    cylinder(1.92, 1.92, 0.08, 12, 'barclayBronze', { pos: [fx, fy + 0.24, fz] }),
    cylinder(1.94, 1.94, 0.06, 12, 'plazaWater', { pos: [fx, fy + 0.33, fz], tag: 'water' }),
  );
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    const rad = 0.42 + (i % 3) * 0.34;
    const h = 0.85 + (i % 4) * 0.32;

    if (i % 2 === 0) {
      parts.push(
        cylinder(0.025, 0.025, 2.2, 5, 'plazaSteelRod', {
          pos: [fx + Math.cos(angle) * rad * 0.65, fy + 1.1, fz + Math.sin(angle) * rad * 0.65],
        }),
      );
    }
    parts.push(
      box([0.46, 0.88, 0.04], 'plazaGlassShingle', {
        pos: [fx + Math.cos(angle) * rad, fy + h + 0.32, fz + Math.sin(angle) * rad],
        rot: [0.22 - (i % 3) * 0.14, angle + Math.PI * 0.35, ((i % 2) * 2 - 1) * 0.16],
      }),
    );
  }

  // Bistro table sets, wood benches & desk lamps
  const bistro = createPlazaBistroSetBlueprint();
  for (const spot of [
    [-5.2, 0, -13.0],
    [2.3, 0, -14.8],
    [2.1, 0, -21.6],
  ] as const) {
    children.push(child(bistro, spot));
  }

  const bench = createParkBenchBlueprint();
  for (const bx of [-6.45, 3.45]) {
    children.push(child(bench, [bx, 0, -18.2]));
  }

  const deskLamp = createPlazaDeskLampBlueprint();
  for (const lp of [
    { x: -6.85, z: -11.4, dir: 1 },
    { x: -6.85, z: -23.6, dir: 1 },
    { x: 3.75, z: -11.4, dir: -1 },
    { x: 3.75, z: -23.6, dir: -1 },
  ]) {
    children.push(child(deskLamp, [lp.x, 0, lp.z], lp.dir < 0 ? [0, Math.PI, 0] : undefined));
  }

  return {
    name: 'Public_Plaza_Park',
    parts,
    colliders,
    children,
  };
}
