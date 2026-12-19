import type { Blueprint } from '@/world/core/Blueprint';
import type { BARCLAY_EXTERIOR_BLUEPRINTS } from '@/world/packs/barclayExterior.pack';
import type { BARCLAY_LOBBY_BLUEPRINTS } from '@/world/packs/barclayLobby.pack';
import type { FOUR_SEASONS_LOBBY_BLUEPRINTS } from '@/world/packs/fourSeasonsLobby.pack';
import type { SHARED_PROP_BLUEPRINTS } from '@/world/packs/sharedProps.pack';
import type { ST_PETERS_INTERIOR_BLUEPRINTS } from '@/world/packs/stPetersInterior.pack';
import type { WOOLWORTH_GARAGE_BLUEPRINTS } from '@/world/packs/woolworthGarage.pack';
import type { WOOLWORTH_LOBBY_BLUEPRINTS } from '@/world/packs/woolworthLobby.pack';

export type BlueprintId =
  | keyof typeof SHARED_PROP_BLUEPRINTS
  | keyof typeof BARCLAY_EXTERIOR_BLUEPRINTS
  | keyof typeof WOOLWORTH_LOBBY_BLUEPRINTS
  | keyof typeof WOOLWORTH_GARAGE_BLUEPRINTS
  | keyof typeof BARCLAY_LOBBY_BLUEPRINTS
  | keyof typeof FOUR_SEASONS_LOBBY_BLUEPRINTS
  | keyof typeof ST_PETERS_INTERIOR_BLUEPRINTS;

export type BlueprintFactoryMap = Partial<Record<BlueprintId, () => Blueprint>>;

/**
 * Per-scene catalog mapping declarative BlueprintIds (for active packs) to cached Blueprint specs.
 * Uses type-only pack references so level bundles stay decoupled and code-split cleanly.
 */
export class PrefabRegistry {
  private readonly factories: BlueprintFactoryMap;
  private readonly cache = new Map<BlueprintId, Blueprint>();

  constructor(factories: BlueprintFactoryMap = {}) {
    this.factories = factories;
  }

  get(id: BlueprintId): Blueprint {
    let bp = this.cache.get(id);
    if (!bp) {
      const factory = this.factories[id];
      if (!factory) {
        throw new Error(`Blueprint "${id}" is not registered in the active level's packs.`);
      }
      bp = factory();
      this.cache.set(id, bp);
    }
    return bp;
  }

  has(id: BlueprintId): boolean {
    return Object.prototype.hasOwnProperty.call(this.factories, id);
  }

  ids(): BlueprintId[] {
    return Object.keys(this.factories) as BlueprintId[];
  }
}
