import type { EventBus } from '@/engine/EventBus';
import type { GameEvents } from '@/types/events';
import type { Vector3Like } from '@/types/game';
import type { Vec3 } from '@/world/core/Blueprint';

import type { BuildingId, LevelId } from '@/world/core/LevelDefinition';

export interface InteractableDefinition {
  id: string;
  buildingId: BuildingId;
  label: string;
  prompt: string;
  position: Vec3;
  radius: number;
  targetLevel?: LevelId;
  targetSpawn?: string;
}

export class InteractableSystem {
  private readonly items: readonly InteractableDefinition[];
  private readonly eventBus: EventBus<GameEvents>;
  private readonly emitPrompts: boolean;

  private activeId: string | null = null;
  private activePromptText: string | null = null;
  private cooldown = 0;

  constructor(
    items: readonly InteractableDefinition[],
    eventBus: EventBus<GameEvents>,
    emitPrompts = true,
  ) {
    this.items = items;
    this.eventBus = eventBus;
    this.emitPrompts = emitPrompts;
  }

  get currentTarget(): InteractableDefinition | null {
    if (!this.activeId) return null;
    return this.items.find((item) => item.id === this.activeId) ?? null;
  }

  get activePrompt(): string | null {
    return this.activePromptText;
  }

  findClosest(playerPos: Vector3Like): { item: InteractableDefinition; distance: number } | null {
    let closest: InteractableDefinition | null = null;
    let closestDistSq = Infinity;

    for (const item of this.items) {
      const dx = playerPos.x - item.position[0];
      const dy = playerPos.y - item.position[1];
      const dz = playerPos.z - item.position[2];
      // Vertical tolerance 2.5m so ground/step heights match easily while multi-floor portals stay distinct
      if (Math.abs(dy) > 2.5) continue;
      const distSq = dx * dx + dz * dz;
      if (distSq <= item.radius * item.radius && distSq < closestDistSq) {
        closest = item;
        closestDistSq = distSq;
      }
    }

    return closest ? { item: closest, distance: Math.sqrt(closestDistSq) } : null;
  }

  clearPrompt(): void {
    if (this.activeId !== null || this.activePromptText !== null) {
      this.activeId = null;
      this.activePromptText = null;
      if (this.emitPrompts) {
        this.eventBus.emit('interact:prompt', { text: null });
      }
    }
  }

  update(dt: number, playerPos: Vector3Like, interactPressed: boolean): void {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }

    const closestMatch = this.findClosest(playerPos);
    const closest = closestMatch?.item ?? null;

    const nextId = closest?.id ?? null;
    if (nextId !== this.activeId) {
      this.activeId = nextId;
      this.activePromptText = closest ? closest.prompt : null;
      if (this.emitPrompts) {
        this.eventBus.emit('interact:prompt', {
          text: this.activePromptText,
        });
      }
    }

    if (closest && interactPressed && this.cooldown <= 0) {
      this.cooldown = 0.6;
      this.eventBus.emit('door:interacted', {
        buildingId: closest.buildingId,
        label: closest.label,
        targetLevel: closest.targetLevel,
        targetSpawn: closest.targetSpawn,
      });
    }
  }
}
