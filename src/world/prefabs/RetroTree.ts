import {
  type Blueprint,
  cylinder,
  dodecahedron,
  type MeshPartSpec,
  plane,
  propCollider,
} from '@/world/core/Blueprint';

/**
 * Modular pixel-card street/park tree prefab (Honey Locust / Oak variants).
 */
export function createRetroTreeBlueprint(variant: 'olive' | 'autumn' = 'olive'): Blueprint {
  const cardMat = variant === 'autumn' ? 'treeFoliageAutumn' : 'treeFoliageOlive';
  const tuftMat = variant === 'autumn' ? 'treeTuftAutumn' : 'treeTuftOlive';

  const cardSpecs: readonly [number, number, number, number, number][] = [
    [0, 4.35, 0, 0.18, 0.25],
    [0, 4.35, 0, -0.18, 1.35],
    [0.45, 3.9, -0.3, 0.35, 0.85],
    [-0.45, 3.95, 0.35, -0.3, -0.65],
    [0, 4.95, 0, Math.PI * 0.46, 0.0],
  ];

  const parts: MeshPartSpec[] = [
    cylinder(0.11, 0.22, 3.6, 6, 'treeBark', { pos: [0, 1.8, 0], castShadow: true }),
    cylinder(0.05, 0.09, 1.35, 5, 'treeBark', {
      pos: [-0.42, 3.0, 0.15],
      rot: [0, 0, 0.65],
    }),
    cylinder(0.05, 0.09, 1.35, 5, 'treeBark', {
      pos: [0.45, 3.25, -0.2],
      rot: [0, 0, -0.58],
    }),
    dodecahedron(1.1, tuftMat, { pos: [0, 4.1, 0], scale: [1.25, 0.85, 1.25] }),
    ...cardSpecs.map(([px, py, pz, rx, ry]) =>
      plane(3.3, 3.3, cardMat, { pos: [px, py, pz], rot: [rx, ry, 0] }),
    ),
  ];

  return {
    name: `RetroTree_${variant}`,
    parts,
    colliders: [propCollider([0, 1.6, 0], [0.24, 1.6, 0.24])],
  };
}
