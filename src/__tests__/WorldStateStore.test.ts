import { describe, expect, it } from 'vitest';

import { WorldStateStore } from '@/engine/WorldStateStore';
import { LEVEL_ID } from '@/world/core/LevelDefinition';

describe('WorldStateStore', () => {
  it('tracks visited landmarks per level, flags, inventory items, and JSON snapshot round-trips', () => {
    const store = new WorldStateStore();

    expect(store.isLandmarkVisited(LEVEL_ID.barclayExterior, '10-barclay-colonnade')).toBe(false);
    expect(store.markLandmarkVisited(LEVEL_ID.barclayExterior, '10-barclay-colonnade')).toBe(true);
    expect(store.markLandmarkVisited(LEVEL_ID.barclayExterior, '10-barclay-colonnade')).toBe(false);
    expect(store.getVisitedLandmarkCount(LEVEL_ID.barclayExterior)).toBe(1);

    store.setFlag('barclayLobbyUnlocked', true);
    store.setFlag('npcTalkCount', 3);
    expect(store.hasFlag('barclayLobbyUnlocked')).toBe(true);
    expect(store.getFlag('npcTalkCount')).toBe(3);

    expect(store.addItem('keycard', 2)).toBe(2);
    expect(store.removeItem('keycard', 1)).toBe(true);
    expect(store.removeItem('keycard', 5)).toBe(false);
    expect(store.getItemCount('keycard')).toBe(1);
    expect(store.getInventory().get('keycard')).toBe(1);

    const snapshot = store.toSnapshot();
    const restored = new WorldStateStore();
    restored.loadSnapshot(snapshot);

    expect(restored.isLandmarkVisited(LEVEL_ID.barclayExterior, '10-barclay-colonnade')).toBe(true);
    expect(restored.getFlag('barclayLobbyUnlocked')).toBe(true);
    expect(restored.getFlag('npcTalkCount')).toBe(3);
    expect(restored.getItemCount('keycard')).toBe(1);

    restored.resetLevelLandmarks(LEVEL_ID.barclayExterior);
    expect(restored.getVisitedLandmarkCount(LEVEL_ID.barclayExterior)).toBe(0);

    restored.clear();
    expect(restored.hasFlag('barclayLobbyUnlocked')).toBe(false);
    expect(restored.getItemCount('keycard')).toBe(0);
  });
});
