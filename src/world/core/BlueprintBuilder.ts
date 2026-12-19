import type RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

import { COLLISION_GROUPS, type PhysicsWorld } from '@/physics/PhysicsWorld';
import type {
  Blueprint,
  ColliderSpec,
  HaloSpec,
  MeshPartSpec,
  PartTag,
  PointLightSpec,
} from '@/world/core/Blueprint';
import type { MaterialLibrary } from '@/world/core/MaterialLibrary';
import type { ResourceTracker } from '@/world/core/ResourceTracker';

export interface WorldPointLightSpec {
  pos: [number, number, number];
  color: number;
  intensity: number;
  distance: number;
  decay: number;
}

export interface BlueprintBuildOptions {
  readonly collectLights?: boolean;
}

export interface BlueprintBuildResult {
  root: THREE.Group;
  taggedMeshes: Map<PartTag, THREE.Mesh[]>;
  taggedGroups: Map<PartTag, THREE.Group[]>;
  meshCount: number;
  drawCallCount: number;
  instancedBatchCount: number;
  geometryCacheSize: number;
  colliderCount: number;
  staticBodies: RAPIER.RigidBody[];
  collectedLights: WorldPointLightSpec[];
}

interface PendingCollider {
  node: THREE.Object3D;
  spec: ColliderSpec;
}

interface PendingLight {
  node: THREE.Object3D;
  spec: PointLightSpec;
}

interface PendingStaticPart {
  node: THREE.Object3D;
  part: MeshPartSpec;
  geomKey: string;
  geom: THREE.BufferGeometry;
  material: THREE.Material;
}

interface StaticBatchEntry {
  node: THREE.Object3D;
  part: MeshPartSpec;
  worldMatrix: THREE.Matrix4;
}

interface StaticBatchBucket {
  geom: THREE.BufferGeometry;
  material: THREE.Material;
  castShadow: boolean;
  receiveShadow: boolean;
  entries: StaticBatchEntry[];
}

const _decompPos = new THREE.Vector3();
const _decompQuat = new THREE.Quaternion();
const _decompScale = new THREE.Vector3();
const _worldCenter = new THREE.Vector3();
const _localQuat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _localPos = new THREE.Vector3();
const _localScale = new THREE.Vector3();
const _batchQuat = new THREE.Quaternion();
const _batchEuler = new THREE.Euler();
const _localMatrix = new THREE.Matrix4();

/**
 * Instantiates declarative Blueprint trees into optimized Three.js hierarchies
 * with automatic BufferGeometry deduplication, static InstancedMesh draw-call
 * batching, and world-transformed Rapier colliders.
 */
export class BlueprintBuilder {
  private readonly tracker: ResourceTracker;
  private readonly materials: MaterialLibrary;
  private readonly geometryCache = new Map<string, THREE.BufferGeometry>();
  private readonly haloMaterialCache = new Map<string, THREE.SpriteMaterial>();

  constructor(tracker: ResourceTracker, materials: MaterialLibrary) {
    this.tracker = tracker;
    this.materials = materials;
  }

  get geometryCount(): number {
    return this.geometryCache.size;
  }

  build(
    blueprint: Blueprint,
    physics?: PhysicsWorld,
    options?: BlueprintBuildOptions,
  ): BlueprintBuildResult {
    const taggedMeshes = new Map<PartTag, THREE.Mesh[]>();
    const taggedGroups = new Map<PartTag, THREE.Group[]>();
    const pendingColliders: PendingCollider[] = [];
    const pendingLights: PendingLight[] = [];
    const pendingStaticParts: PendingStaticPart[] = [];
    const collectLights = Boolean(options?.collectLights);
    const stats = { meshCount: 0, individualMeshCount: 0, instancedBatchCount: 0 };

    const root = this.buildNode(
      blueprint,
      taggedMeshes,
      taggedGroups,
      pendingColliders,
      pendingLights,
      pendingStaticParts,
      collectLights,
      false,
      stats,
    );
    root.updateMatrixWorld(true);

    const staticBodies: RAPIER.RigidBody[] = [];
    if (physics) {
      for (const entry of pendingColliders) {
        staticBodies.push(this.createWorldCollider(entry.node, entry.spec, physics));
      }
    }

    const collectedLights: WorldPointLightSpec[] = [];
    if (collectLights) {
      for (const entry of pendingLights) {
        entry.node.matrixWorld.decompose(_decompPos, _decompQuat, _decompScale);
        _worldCenter
          .set(entry.spec.pos[0], entry.spec.pos[1], entry.spec.pos[2])
          .applyMatrix4(entry.node.matrixWorld);
        const maxScale = Math.max(
          Math.abs(_decompScale.x),
          Math.abs(_decompScale.y),
          Math.abs(_decompScale.z),
        );
        collectedLights.push({
          pos: [_worldCenter.x, _worldCenter.y, _worldCenter.z],
          color: entry.spec.color,
          intensity: entry.spec.intensity,
          distance: entry.spec.distance * maxScale,
          decay: entry.spec.decay,
        });
      }
    }

    const materialIds = new Map<THREE.Material, number>();
    const getMaterialId = (mat: THREE.Material): number => {
      let id = materialIds.get(mat);
      if (id === undefined) {
        id = materialIds.size;
        materialIds.set(mat, id);
      }
      return id;
    };

    const buckets = new Map<string, StaticBatchBucket>();
    for (const entry of pendingStaticParts) {
      const { part, geomKey, geom, material, node } = entry;
      const p = part.pos;
      const r = part.rot;
      const s = part.scale;
      _localPos.set(p ? p[0] : 0, p ? p[1] : 0, p ? p[2] : 0);
      if (r) {
        _batchEuler.set(r[0], r[1], r[2], 'XYZ');
        _batchQuat.setFromEuler(_batchEuler);
      } else {
        _batchQuat.identity();
      }
      _localScale.set(s ? s[0] : 1, s ? s[1] : 1, s ? s[2] : 1);
      _localMatrix.compose(_localPos, _batchQuat, _localScale);

      const worldMatrix = new THREE.Matrix4().multiplyMatrices(node.matrixWorld, _localMatrix);
      if (worldMatrix.determinant() < 0) {
        node.add(this.createStaticMesh(part, geom, material));
        stats.meshCount += 1;
        stats.individualMeshCount += 1;
        continue;
      }

      const castShadow = Boolean(part.castShadow);
      const receiveShadow = Boolean(part.receiveShadow);
      const batchKey = `${geomKey}|${getMaterialId(material)}|${castShadow ? 1 : 0}|${receiveShadow ? 1 : 0}`;
      let bucket = buckets.get(batchKey);
      if (!bucket) {
        bucket = { geom, material, castShadow, receiveShadow, entries: [] };
        buckets.set(batchKey, bucket);
      }
      bucket.entries.push({ node, part, worldMatrix });
    }

    for (const bucket of buckets.values()) {
      if (bucket.entries.length === 1) {
        const only = bucket.entries[0];
        only.node.add(this.createStaticMesh(only.part, bucket.geom, bucket.material));
        stats.meshCount += 1;
        stats.individualMeshCount += 1;
        continue;
      }

      const instanced = this.tracker.trackDisposable(
        new THREE.InstancedMesh(bucket.geom, bucket.material, bucket.entries.length),
      );
      instanced.castShadow = bucket.castShadow;
      instanced.receiveShadow = bucket.receiveShadow;
      for (let i = 0; i < bucket.entries.length; i += 1) {
        instanced.setMatrixAt(i, bucket.entries[i].worldMatrix);
      }
      instanced.instanceMatrix.needsUpdate = true;
      instanced.computeBoundingBox();
      instanced.computeBoundingSphere();
      root.add(instanced);
      stats.meshCount += bucket.entries.length;
      stats.instancedBatchCount += 1;
    }

    return {
      root,
      taggedMeshes,
      taggedGroups,
      meshCount: stats.meshCount,
      drawCallCount: stats.individualMeshCount + stats.instancedBatchCount,
      instancedBatchCount: stats.instancedBatchCount,
      geometryCacheSize: this.geometryCache.size,
      colliderCount: staticBodies.length,
      staticBodies,
      collectedLights,
    };
  }

  buildStaticColliderBodies(
    colliders: readonly ColliderSpec[],
    physics: PhysicsWorld,
  ): RAPIER.RigidBody[] {
    const bodies: RAPIER.RigidBody[] = [];
    for (const col of colliders) {
      bodies.push(
        physics.createStaticBox(
          { x: col.center[0], y: col.center[1], z: col.center[2] },
          { x: col.halfExtents[0], y: col.halfExtents[1], z: col.halfExtents[2] },
          col.rot ? { x: col.rot[0], y: col.rot[1], z: col.rot[2] } : undefined,
          col.blocksCamera === false ? COLLISION_GROUPS.prop : COLLISION_GROUPS.world,
        ).body,
      );
    }
    return bodies;
  }

  buildStaticColliders(colliders: readonly ColliderSpec[], physics: PhysicsWorld): number {
    return this.buildStaticColliderBodies(colliders, physics).length;
  }

  private createStaticMesh(
    part: MeshPartSpec,
    geom: THREE.BufferGeometry,
    mat: THREE.Material,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(geom, mat);
    if (part.pos) mesh.position.set(part.pos[0], part.pos[1], part.pos[2]);
    if (part.rot) mesh.rotation.set(part.rot[0], part.rot[1], part.rot[2]);
    if (part.scale) mesh.scale.set(part.scale[0], part.scale[1], part.scale[2]);
    if (part.castShadow) mesh.castShadow = true;
    if (part.receiveShadow) mesh.receiveShadow = true;
    return mesh;
  }

  private buildNode(
    blueprint: Blueprint,
    taggedMeshes: Map<PartTag, THREE.Mesh[]>,
    taggedGroups: Map<PartTag, THREE.Group[]>,
    pendingColliders: PendingCollider[],
    pendingLights: PendingLight[],
    pendingStaticParts: PendingStaticPart[],
    collectLights: boolean,
    insideDynamicSubtree: boolean,
    stats: { meshCount: number; individualMeshCount: number },
  ): THREE.Group {
    const group = new THREE.Group();
    group.name = blueprint.name;

    if (blueprint.parts) {
      for (const part of blueprint.parts) {
        const { key: geomKey, geometry: geom } = this.getOrCreateGeometry(part);
        const mat = this.materials.get(part.material);

        if (part.tag || insideDynamicSubtree) {
          const mesh = this.createStaticMesh(part, geom, mat);
          if (part.tag) {
            let list = taggedMeshes.get(part.tag);
            if (!list) {
              list = [];
              taggedMeshes.set(part.tag, list);
            }
            list.push(mesh);
          }
          group.add(mesh);
          stats.meshCount += 1;
          stats.individualMeshCount += 1;
        } else {
          pendingStaticParts.push({ node: group, part, geomKey, geom, material: mat });
        }
      }
    }

    if (blueprint.lights) {
      for (const lightSpec of blueprint.lights) {
        if (collectLights) {
          pendingLights.push({ node: group, spec: lightSpec });
        } else {
          const light = new THREE.PointLight(
            lightSpec.color,
            lightSpec.intensity,
            lightSpec.distance,
            lightSpec.decay,
          );
          light.position.set(lightSpec.pos[0], lightSpec.pos[1], lightSpec.pos[2]);
          group.add(light);
        }
      }
    }

    if (blueprint.halos) {
      for (const haloSpec of blueprint.halos) {
        const sprite = new THREE.Sprite(this.getHaloMaterial(haloSpec));
        sprite.position.set(haloSpec.pos[0], haloSpec.pos[1], haloSpec.pos[2]);
        sprite.scale.set(haloSpec.scale[0], haloSpec.scale[1], 1);
        group.add(sprite);
      }
    }

    if (blueprint.colliders) {
      for (const spec of blueprint.colliders) {
        pendingColliders.push({ node: group, spec });
      }
    }

    if (blueprint.children) {
      for (const childSpec of blueprint.children) {
        const childDynamic = insideDynamicSubtree || Boolean(childSpec.tag);
        const childGroup = this.buildNode(
          childSpec.blueprint,
          taggedMeshes,
          taggedGroups,
          pendingColliders,
          pendingLights,
          pendingStaticParts,
          collectLights,
          childDynamic,
          stats,
        );
        if (childSpec.pos) {
          childGroup.position.set(childSpec.pos[0], childSpec.pos[1], childSpec.pos[2]);
        }
        if (childSpec.rot) {
          childGroup.rotation.set(childSpec.rot[0], childSpec.rot[1], childSpec.rot[2]);
        }
        if (childSpec.scale !== undefined) {
          if (typeof childSpec.scale === 'number') {
            childGroup.scale.setScalar(childSpec.scale);
          } else {
            childGroup.scale.set(childSpec.scale[0], childSpec.scale[1], childSpec.scale[2]);
          }
        }
        if (childSpec.tag) {
          let groups = taggedGroups.get(childSpec.tag);
          if (!groups) {
            groups = [];
            taggedGroups.set(childSpec.tag, groups);
          }
          groups.push(childGroup);
        }
        group.add(childGroup);
      }
    }

    return group;
  }

  private createWorldCollider(
    node: THREE.Object3D,
    spec: ColliderSpec,
    physics: PhysicsWorld,
  ): RAPIER.RigidBody {
    node.matrixWorld.decompose(_decompPos, _decompQuat, _decompScale);
    _worldCenter.set(spec.center[0], spec.center[1], spec.center[2]).applyMatrix4(node.matrixWorld);

    const halfExtents = {
      x: spec.halfExtents[0] * Math.abs(_decompScale.x),
      y: spec.halfExtents[1] * Math.abs(_decompScale.y),
      z: spec.halfExtents[2] * Math.abs(_decompScale.z),
    };

    if (spec.rot) {
      _euler.set(spec.rot[0], spec.rot[1], spec.rot[2], 'XYZ');
      _localQuat.setFromEuler(_euler);
      _decompQuat.multiply(_localQuat);
    }

    const hasRotation = Math.abs(_decompQuat.w) < 0.999999;
    let rotationEuler: { x: number; y: number; z: number } | undefined;
    if (hasRotation) {
      _euler.setFromQuaternion(_decompQuat, 'XYZ');
      rotationEuler = { x: _euler.x, y: _euler.y, z: _euler.z };
    }

    return physics.createStaticBox(
      { x: _worldCenter.x, y: _worldCenter.y, z: _worldCenter.z },
      halfExtents,
      rotationEuler,
      spec.blocksCamera === false ? COLLISION_GROUPS.prop : COLLISION_GROUPS.world,
    ).body;
  }

  private getHaloMaterial(haloSpec: HaloSpec): THREE.SpriteMaterial {
    const color = haloSpec.color ?? 0xffd084;
    const opacity = haloSpec.opacity ?? 0.6;
    const key = `${color}|${opacity.toFixed(3)}`;

    let mat = this.haloMaterialCache.get(key);
    if (!mat) {
      const base = this.materials.getHaloSpriteMaterial();
      if (color === 0xffd084 && Math.abs(opacity - 0.6) < 0.001) {
        mat = base;
      } else {
        mat = this.tracker.trackMaterial(base.clone());
        mat.color.setHex(color);
        mat.opacity = opacity;
      }
      this.haloMaterialCache.set(key, mat);
    }
    return mat;
  }

  private getOrCreateGeometry(part: MeshPartSpec): {
    key: string;
    geometry: THREE.BufferGeometry;
  } {
    const key = this.geometryKey(part);
    const cached = this.geometryCache.get(key);
    if (cached) return { key, geometry: cached };

    let geometry: THREE.BufferGeometry;
    switch (part.kind) {
      case 'box':
        geometry = new THREE.BoxGeometry(part.size[0], part.size[1], part.size[2]);
        break;
      case 'cylinder':
        geometry = new THREE.CylinderGeometry(
          part.radiusTop,
          part.radiusBottom,
          part.height,
          part.radialSegments ?? 8,
          1,
          part.openEnded ?? false,
          part.thetaStart ?? 0,
          part.thetaLength ?? Math.PI * 2,
        );
        break;
      case 'cone':
        geometry = new THREE.ConeGeometry(part.radius, part.height, part.radialSegments ?? 8);
        break;
      case 'plane':
        geometry = new THREE.PlaneGeometry(part.width, part.height);
        break;
      case 'octahedron':
        geometry = new THREE.OctahedronGeometry(part.radius, part.detail ?? 0);
        break;
      case 'dodecahedron':
        geometry = new THREE.DodecahedronGeometry(part.radius, part.detail ?? 0);
        break;
      case 'trianglePrism': {
        const shape = new THREE.Shape();
        const halfW = part.width * 0.5;
        shape.moveTo(-halfW, 0);
        shape.lineTo(halfW, 0);
        shape.lineTo(0, part.height);
        shape.closePath();
        geometry = new THREE.ExtrudeGeometry(shape, {
          depth: part.depth,
          bevelEnabled: false,
        });
        break;
      }
      case 'pointedArch': {
        const halfW = part.width * 0.5;
        const innerHalfW = halfW * Math.min(0.92, Math.max(0.25, part.archWidthRatio ?? 0.72));
        const springRatio = Math.min(0.8, Math.max(0.15, part.springRatio ?? 0.54));
        const springY = part.height * springRatio;
        const apexY =
          part.height * Math.min(0.96, Math.max(springRatio + 0.08, part.apexRatio ?? 0.9));
        const segs = Math.max(3, Math.round(part.segments ?? 5));
        const p1Y = springY + 0.65 * (apexY - springY);

        const shape = new THREE.Shape();
        shape.moveTo(-halfW, 0);
        shape.lineTo(-halfW, part.height);
        shape.lineTo(halfW, part.height);
        shape.lineTo(halfW, 0);
        shape.lineTo(innerHalfW, 0);
        shape.lineTo(innerHalfW, springY);

        for (let i = 1; i <= segs; i += 1) {
          const t = i / segs;
          const u = 1 - t;
          const x = (u * u + 2 * u * t) * innerHalfW;
          const y = u * u * springY + 2 * u * t * p1Y + t * t * apexY;
          shape.lineTo(x, y);
        }

        for (let i = segs - 1; i >= 0; i -= 1) {
          const t = i / segs;
          const u = 1 - t;
          const x = -(u * u + 2 * u * t) * innerHalfW;
          const y = u * u * springY + 2 * u * t * p1Y + t * t * apexY;
          shape.lineTo(x, y);
        }

        shape.lineTo(-innerHalfW, 0);
        shape.closePath();

        geometry = new THREE.ExtrudeGeometry(shape, {
          depth: part.depth,
          bevelEnabled: false,
        });
        geometry.translate(0, 0, -part.depth * 0.5);

        const uv = geometry.attributes.uv;
        if (uv) {
          for (let i = 0; i < uv.count; i += 1) {
            uv.setXY(i, uv.getX(i) * 0.25, uv.getY(i) * 0.25);
          }
          uv.needsUpdate = true;
        }
        break;
      }
    }

    const tracked = this.tracker.trackGeometry(geometry);
    this.geometryCache.set(key, tracked);
    return { key, geometry: tracked };
  }

  private geometryKey(part: MeshPartSpec): string {
    switch (part.kind) {
      case 'box':
        return `box:${part.size[0]}:${part.size[1]}:${part.size[2]}`;
      case 'cylinder':
        return `cyl:${part.radiusTop}:${part.radiusBottom}:${part.height}:${part.radialSegments ?? 8}:${part.openEnded ? 1 : 0}:${part.thetaStart ?? 0}:${part.thetaLength ?? Math.PI * 2}`;
      case 'cone':
        return `cone:${part.radius}:${part.height}:${part.radialSegments ?? 8}`;
      case 'plane':
        return `plane:${part.width}:${part.height}`;
      case 'octahedron':
        return `oct:${part.radius}:${part.detail ?? 0}`;
      case 'dodecahedron':
        return `dod:${part.radius}:${part.detail ?? 0}`;
      case 'trianglePrism':
        return `tri:${part.width}:${part.height}:${part.depth}`;
      case 'pointedArch':
        return `parch:${part.width}:${part.height}:${part.depth}:${part.archWidthRatio ?? 0.72}:${part.springRatio ?? 0.54}:${part.apexRatio ?? 0.9}:${part.segments ?? 5}`;
    }
  }
}
