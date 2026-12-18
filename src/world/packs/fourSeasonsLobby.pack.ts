import { createFourSeasonsLobbyInteriorBlueprint } from '@/world/buildings/FourSeasonsLobbyInterior';
import type { Blueprint } from '@/world/core/Blueprint';
import type { LevelModule } from '@/world/core/LevelDefinition';
import { fourSeasonsLobbyLevel } from '@/world/levels/fourSeasonsLobby.level';
import { createBarclayMaterials } from '@/world/materials/barclayMaterials';
import { createInteriorMaterials } from '@/world/materials/interiorMaterials';
import { createSharedMaterials } from '@/world/materials/sharedMaterials';

export const FOUR_SEASONS_LOBBY_BLUEPRINTS = {
  'four-seasons-lobby-interior': createFourSeasonsLobbyInteriorBlueprint,
} satisfies Record<string, () => Blueprint>;

export const FOUR_SEASONS_LOBBY_MATERIAL_PACKS = [
  createSharedMaterials,
  createBarclayMaterials,
  createInteriorMaterials,
] as const;

export const fourSeasonsLobbyModule: LevelModule = {
  level: fourSeasonsLobbyLevel,
  materialPacks: FOUR_SEASONS_LOBBY_MATERIAL_PACKS,
  blueprintFactories: {
    ...FOUR_SEASONS_LOBBY_BLUEPRINTS,
  },
};
