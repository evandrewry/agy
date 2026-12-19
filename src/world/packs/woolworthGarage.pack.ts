import { createWoolworthParkingGarageBlueprint } from '@/world/buildings/WoolworthParkingGarage';
import type { Blueprint } from '@/world/core/Blueprint';
import type { LevelModule } from '@/world/core/LevelDefinition';
import { woolworthGarageLevel } from '@/world/levels/woolworthGarage.level';
import { createBarclayMaterials } from '@/world/materials/barclayMaterials';
import { createGarageMaterials } from '@/world/materials/garageMaterials';
import { createSharedMaterials } from '@/world/materials/sharedMaterials';
import { createWoolworthMaterials } from '@/world/materials/woolworthMaterials';

export const WOOLWORTH_GARAGE_BLUEPRINTS = {
  'woolworth-parking-garage': createWoolworthParkingGarageBlueprint,
} satisfies Record<string, () => Blueprint>;

export const WOOLWORTH_GARAGE_MATERIAL_PACKS = [
  createSharedMaterials,
  createBarclayMaterials,
  createWoolworthMaterials,
  createGarageMaterials,
] as const;

export const woolworthGarageModule: LevelModule = {
  level: woolworthGarageLevel,
  materialPacks: WOOLWORTH_GARAGE_MATERIAL_PACKS,
  blueprintFactories: {
    ...WOOLWORTH_GARAGE_BLUEPRINTS,
  },
};
