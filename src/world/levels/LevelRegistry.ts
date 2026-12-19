import { LEVEL_ID, type LevelId, type LevelModule } from '@/world/core/LevelDefinition';

export const LEVEL_LOADERS: Record<LevelId, () => Promise<LevelModule>> = {
  [LEVEL_ID.barclayExterior]: async () =>
    (await import('@/world/packs/barclayExterior.pack')).barclayExteriorModule,
  [LEVEL_ID.barclayLobby]: async () =>
    (await import('@/world/packs/barclayLobby.pack')).barclayLobbyModule,
  [LEVEL_ID.woolworthLobby]: async () =>
    (await import('@/world/packs/woolworthLobby.pack')).woolworthLobbyModule,
  [LEVEL_ID.fourSeasonsLobby]: async () =>
    (await import('@/world/packs/fourSeasonsLobby.pack')).fourSeasonsLobbyModule,
  [LEVEL_ID.stPetersInterior]: async () =>
    (await import('@/world/packs/stPetersInterior.pack')).stPetersInteriorModule,
  [LEVEL_ID.woolworthGarage]: async () =>
    (await import('@/world/packs/woolworthGarage.pack')).woolworthGarageModule,
};

export function loadLevelModule(id: LevelId): Promise<LevelModule> {
  return LEVEL_LOADERS[id]();
}
