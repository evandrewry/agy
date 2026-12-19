import type { MaterialId } from '@/world/core/MaterialLibrary';

export type { MaterialId };

export type Vec3 = readonly [number, number, number];

export const PART_TAG = {
  water: 'water',
  barclayOcclusion: 'barclay-occlusion',
  woolworthOcclusion: 'woolworth-occlusion',
  fourSeasonsOcclusion: 'four-seasons-occlusion',
  barclayRevolvingRotor: 'barclay-revolving-rotor',
  woolworthRevolvingRotor: 'woolworth-revolving-rotor',
  fourSeasonsDoorLeft: 'four-seasons-door-left',
  fourSeasonsDoorRight: 'four-seasons-door-right',
  stPetersDoorLeft: 'st-peters-door-left',
  stPetersDoorRight: 'st-peters-door-right',
  woolworthGarageOcclusion: 'woolworth-garage-occlusion',
  woolworthGarageGateArm: 'woolworth-garage-gate-arm',
} as const;

export type PartTag = (typeof PART_TAG)[keyof typeof PART_TAG];

export const SIGN_FINISH = {
  standard: 'standard',
  marquee: 'marquee',
} as const;

export type SignFinish = (typeof SIGN_FINISH)[keyof typeof SIGN_FINISH];

export interface SignSpec {
  label: string;
  bg: string;
  fg: string;
  subtitle?: string;
  finish?: SignFinish;
}

export type MaterialRef = MaterialId | { readonly sign: SignSpec };

interface BasePartSpec {
  pos?: Vec3;
  rot?: Vec3;
  scale?: Vec3;
  material: MaterialRef;
  castShadow?: boolean;
  receiveShadow?: boolean;
  tag?: PartTag;
}

export type MeshPartSpec =
  | (BasePartSpec & { kind: 'box'; size: Vec3 })
  | (BasePartSpec & {
      kind: 'cylinder';
      radiusTop: number;
      radiusBottom: number;
      height: number;
      radialSegments?: number;
      openEnded?: boolean;
      thetaStart?: number;
      thetaLength?: number;
    })
  | (BasePartSpec & {
      kind: 'cone';
      radius: number;
      height: number;
      radialSegments?: number;
    })
  | (BasePartSpec & { kind: 'plane'; width: number; height: number })
  | (BasePartSpec & { kind: 'octahedron'; radius: number; detail?: number })
  | (BasePartSpec & { kind: 'dodecahedron'; radius: number; detail?: number })
  | (BasePartSpec & {
      kind: 'trianglePrism';
      width: number;
      height: number;
      depth: number;
    })
  | (BasePartSpec & {
      kind: 'pointedArch';
      width: number;
      height: number;
      depth: number;
      archWidthRatio?: number;
      springRatio?: number;
      apexRatio?: number;
      segments?: number;
    });

export interface ColliderSpec {
  center: Vec3;
  halfExtents: Vec3;
  rot?: Vec3;
  blocksCamera?: boolean;
}

export interface PointLightSpec {
  pos: Vec3;
  color: number;
  intensity: number;
  distance: number;
  decay: number;
}

export interface HaloSpec {
  pos: Vec3;
  scale: readonly [number, number];
  color?: number;
  opacity?: number;
}

export interface BlueprintChild {
  blueprint: Blueprint;
  pos?: Vec3;
  rot?: Vec3;
  scale?: Vec3 | number;
  tag?: PartTag;
}

export interface Blueprint {
  name: string;
  parts?: readonly MeshPartSpec[];
  colliders?: readonly ColliderSpec[];
  lights?: readonly PointLightSpec[];
  halos?: readonly HaloSpec[];
  children?: readonly BlueprintChild[];
}

export type PartOptions = Omit<BasePartSpec, 'material'>;

export function box(size: Vec3, material: MaterialRef, opts: PartOptions = {}): MeshPartSpec {
  return { kind: 'box', size, material, ...opts };
}

export function cylinder(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  radialSegments: number,
  material: MaterialRef,
  opts: PartOptions & {
    openEnded?: boolean;
    thetaStart?: number;
    thetaLength?: number;
  } = {},
): MeshPartSpec {
  return {
    kind: 'cylinder',
    radiusTop,
    radiusBottom,
    height,
    radialSegments,
    material,
    ...opts,
  };
}

export function cone(
  radius: number,
  height: number,
  radialSegments: number,
  material: MaterialRef,
  opts: PartOptions = {},
): MeshPartSpec {
  return { kind: 'cone', radius, height, radialSegments, material, ...opts };
}

export function plane(
  width: number,
  height: number,
  material: MaterialRef,
  opts: PartOptions = {},
): MeshPartSpec {
  return { kind: 'plane', width, height, material, ...opts };
}

export function octahedron(
  radius: number,
  material: MaterialRef,
  opts: PartOptions & { detail?: number } = {},
): MeshPartSpec {
  return { kind: 'octahedron', radius, material, ...opts };
}

export function dodecahedron(
  radius: number,
  material: MaterialRef,
  opts: PartOptions & { detail?: number } = {},
): MeshPartSpec {
  return { kind: 'dodecahedron', radius, material, ...opts };
}

export function trianglePrism(
  width: number,
  height: number,
  depth: number,
  material: MaterialRef,
  opts: PartOptions = {},
): MeshPartSpec {
  return { kind: 'trianglePrism', width, height, depth, material, ...opts };
}

export function pointedArch(
  width: number,
  height: number,
  depth: number,
  material: MaterialRef,
  opts: PartOptions & {
    archWidthRatio?: number;
    springRatio?: number;
    apexRatio?: number;
    segments?: number;
  } = {},
): MeshPartSpec {
  return { kind: 'pointedArch', width, height, depth, material, ...opts };
}

export function collider(center: Vec3, halfExtents: Vec3, rot?: Vec3): ColliderSpec {
  return rot ? { center, halfExtents, rot } : { center, halfExtents };
}

export function propCollider(center: Vec3, halfExtents: Vec3, rot?: Vec3): ColliderSpec {
  return rot
    ? { center, halfExtents, rot, blocksCamera: false }
    : { center, halfExtents, blocksCamera: false };
}

export function pointLight(
  pos: Vec3,
  color: number,
  intensity: number,
  distance: number,
  decay = 1.4,
): PointLightSpec {
  return { pos, color, intensity, distance, decay };
}

export function halo(
  pos: Vec3,
  scale: readonly [number, number],
  color = 0xffca7a,
  opacity = 0.58,
): HaloSpec {
  return { pos, scale, color, opacity };
}

export function child(
  blueprint: Blueprint,
  pos?: Vec3,
  rot?: Vec3,
  scale?: Vec3 | number,
  tag?: PartTag,
): BlueprintChild {
  return tag ? { blueprint, pos, rot, scale, tag } : { blueprint, pos, rot, scale };
}
