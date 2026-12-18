import type * as THREE from 'three';

import { PART_TAG } from '@/world/core/Blueprint';
import type { WorldSystem, WorldSystemContext } from '@/world/core/WorldSystem';

export class WaterShimmerSystem implements WorldSystem {
  readonly id = 'water-shimmer';

  private waterMeshes: THREE.Mesh[] = [];
  private elapsed = 0;

  init(ctx: WorldSystemContext): void {
    this.waterMeshes = ctx.taggedMeshes.get(PART_TAG.water) ?? [];
    this.elapsed = 0;
  }

  update(dt: number): void {
    this.elapsed += dt;
    const shimmer = 1 + Math.sin(this.elapsed * 2.6) * 0.015;
    for (const waterMesh of this.waterMeshes) {
      waterMesh.scale.set(shimmer, 1, shimmer);
    }
  }

  dispose(): void {
    this.waterMeshes = [];
  }
}
