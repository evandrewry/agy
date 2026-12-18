import { createWoolworthLobbyInteriorBlueprint } from '@/world/buildings/WoolworthLobbyInterior';
import type { Blueprint } from '@/world/core/Blueprint';
import type { LevelModule } from '@/world/core/LevelDefinition';
import { woolworthLobbyLevel } from '@/world/levels/woolworthLobby.level';
import { createBarclayMaterials } from '@/world/materials/barclayMaterials';
import { createInteriorMaterials } from '@/world/materials/interiorMaterials';
import { createSharedMaterials } from '@/world/materials/sharedMaterials';
import { createWoolworthMaterials } from '@/world/materials/woolworthMaterials';

export const WOOLWORTH_LOBBY_BLUEPRINTS = {
  'woolworth-lobby-interior': createWoolworthLobbyInteriorBlueprint,
} satisfies Record<string, () => Blueprint>;

export const WOOLWORTH_LOBBY_MATERIAL_PACKS = [
  createSharedMaterials,
  createBarclayMaterials,
  createWoolworthMaterials,
  createInteriorMaterials,
] as const;

export const woolworthLobbyModule: LevelModule = {
  level: woolworthLobbyLevel,
  materialPacks: WOOLWORTH_LOBBY_MATERIAL_PACKS,
  blueprintFactories: {
    ...WOOLWORTH_LOBBY_BLUEPRINTS,
  },
};
