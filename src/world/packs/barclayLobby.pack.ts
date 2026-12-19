import { createBarclayTowerLobbyInteriorBlueprint } from '@/world/buildings/BarclayTowerLobbyInterior';
import type { Blueprint } from '@/world/core/Blueprint';
import type { LevelModule } from '@/world/core/LevelDefinition';
import { barclayLobbyLevel } from '@/world/levels/barclayLobby.level';
import { createBarclayMaterials } from '@/world/materials/barclayMaterials';
import { createGarageMaterials } from '@/world/materials/garageMaterials';
import { createInteriorMaterials } from '@/world/materials/interiorMaterials';
import { createSharedMaterials } from '@/world/materials/sharedMaterials';

export const BARCLAY_LOBBY_BLUEPRINTS = {
  'barclay-lobby-interior': createBarclayTowerLobbyInteriorBlueprint,
} satisfies Record<string, () => Blueprint>;

export const BARCLAY_LOBBY_MATERIAL_PACKS = [
  createSharedMaterials,
  createBarclayMaterials,
  createInteriorMaterials,
  createGarageMaterials,
] as const;

export const barclayLobbyModule: LevelModule = {
  level: barclayLobbyLevel,
  materialPacks: BARCLAY_LOBBY_MATERIAL_PACKS,
  blueprintFactories: {
    ...BARCLAY_LOBBY_BLUEPRINTS,
  },
};
