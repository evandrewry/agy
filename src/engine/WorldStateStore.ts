import type { LevelId } from '@/world/core/LevelDefinition';

export type WorldFlagValue = boolean | number | string;

export interface WorldStateSnapshot {
  visitedLandmarks: Record<string, string[]>;
  flags: Record<string, WorldFlagValue>;
  inventory: Record<string, number>;
}

/**
 * Persistent game-world state surviving level/interior/underground transitions
 * and serialized cleanly for save/load support.
 */
export class WorldStateStore {
  private readonly visitedLandmarks = new Map<string, Set<string>>();
  private readonly flags = new Map<string, WorldFlagValue>();
  private readonly inventory = new Map<string, number>();

  markLandmarkVisited(levelId: LevelId, landmarkId: string): boolean {
    let set = this.visitedLandmarks.get(levelId);
    if (!set) {
      set = new Set<string>();
      this.visitedLandmarks.set(levelId, set);
    }
    if (set.has(landmarkId)) return false;
    set.add(landmarkId);
    return true;
  }

  isLandmarkVisited(levelId: LevelId, landmarkId: string): boolean {
    return this.visitedLandmarks.get(levelId)?.has(landmarkId) ?? false;
  }

  getVisitedLandmarkCount(levelId: LevelId): number {
    return this.visitedLandmarks.get(levelId)?.size ?? 0;
  }

  resetLevelLandmarks(levelId: LevelId): void {
    this.visitedLandmarks.delete(levelId);
  }

  setFlag(key: string, value: WorldFlagValue): void {
    this.flags.set(key, value);
  }

  getFlag(key: string): WorldFlagValue | undefined {
    return this.flags.get(key);
  }

  hasFlag(key: string): boolean {
    return this.flags.has(key);
  }

  addItem(itemId: string, amount = 1): number {
    if (amount <= 0) return this.getItemCount(itemId);
    const next = this.getItemCount(itemId) + amount;
    this.inventory.set(itemId, next);
    return next;
  }

  removeItem(itemId: string, amount = 1): boolean {
    if (amount <= 0) return true;
    const current = this.getItemCount(itemId);
    if (current < amount) return false;
    const next = current - amount;
    if (next === 0) {
      this.inventory.delete(itemId);
    } else {
      this.inventory.set(itemId, next);
    }
    return true;
  }

  getItemCount(itemId: string): number {
    return this.inventory.get(itemId) ?? 0;
  }

  getInventory(): ReadonlyMap<string, number> {
    return this.inventory;
  }

  toSnapshot(): WorldStateSnapshot {
    const visitedLandmarks: Record<string, string[]> = {};
    for (const [levelId, ids] of this.visitedLandmarks.entries()) {
      if (ids.size > 0) {
        visitedLandmarks[levelId] = [...ids];
      }
    }
    return {
      visitedLandmarks,
      flags: Object.fromEntries(this.flags.entries()),
      inventory: Object.fromEntries(this.inventory.entries()),
    };
  }

  loadSnapshot(snapshot: WorldStateSnapshot): void {
    this.clear();
    for (const [levelId, ids] of Object.entries(snapshot.visitedLandmarks)) {
      this.visitedLandmarks.set(levelId, new Set(ids));
    }
    for (const [key, value] of Object.entries(snapshot.flags)) {
      this.flags.set(key, value);
    }
    for (const [itemId, count] of Object.entries(snapshot.inventory)) {
      if (count > 0) {
        this.inventory.set(itemId, count);
      }
    }
  }

  clear(): void {
    this.visitedLandmarks.clear();
    this.flags.clear();
    this.inventory.clear();
  }
}
