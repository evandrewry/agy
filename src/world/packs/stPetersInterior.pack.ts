import { createStPetersChurchInteriorBlueprint } from '@/world/buildings/StPetersChurchInterior';
import type { Blueprint } from '@/world/core/Blueprint';
import type { LevelModule } from '@/world/core/LevelDefinition';
import { stPetersInteriorLevel } from '@/world/levels/stPetersInterior.level';
import { createInteriorMaterials } from '@/world/materials/interiorMaterials';
import { createSharedMaterials } from '@/world/materials/sharedMaterials';

export const ST_PETERS_INTERIOR_BLUEPRINTS = {
  'st-peters-church-interior': createStPetersChurchInteriorBlueprint,
} satisfies Record<string, () => Blueprint>;

export const ST_PETERS_INTERIOR_MATERIAL_PACKS = [
  createSharedMaterials,
  createInteriorMaterials,
] as const;

export const stPetersInteriorModule: LevelModule = {
  level: stPetersInteriorLevel,
  materialPacks: ST_PETERS_INTERIOR_MATERIAL_PACKS,
  blueprintFactories: {
    ...ST_PETERS_INTERIOR_BLUEPRINTS,
  },
};
