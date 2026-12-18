import { LEVEL_ID, type LevelId, type LevelModule } from '@/world/core/LevelDefinition';

export const LEVEL_LOADERS: Record<LevelId, () => Promise<LevelModule>> = {
  [LEVEL_ID.barclayExterior]: async () =>
    (await import('@/world/packs/barclayExterior.pack')).barclayExteriorModule,
};

export function loadLevelModule(id: LevelId): Promise<LevelModule> {
  return LEVEL_LOADERS[id]();
}
