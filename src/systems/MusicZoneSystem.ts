import type { MusicCueId } from '@/audio/MusicTypes';
import type { LevelMusicConfig } from '@/world/core/LevelDefinition';
import type { WorldSystem, WorldSystemContext } from '@/world/core/WorldSystem';

export interface ResolvedMusicZone {
  readonly cue: MusicCueId;
  readonly zoneId: string | null;
}

const TELEPORT_DISTANCE_SQ = 4.0 * 4.0;
const DWELL_HYSTERESIS_SEC = 0.55;

export function resolveMusicZone(
  x: number,
  z: number,
  config: LevelMusicConfig,
): ResolvedMusicZone {
  let bestCue: MusicCueId = config.defaultCue;
  let bestZoneId: string | null = null;
  let bestPriority = -Infinity;

  for (const zone of config.zones ?? []) {
    const inside = x >= zone.min[0] && x <= zone.max[0] && z >= zone.min[1] && z <= zone.max[1];
    if (!inside) continue;

    const priority = zone.priority ?? 0;
    if (priority > bestPriority) {
      bestPriority = priority;
      bestCue = zone.cue;
      bestZoneId = zone.id;
    }
  }

  return { cue: bestCue, zoneId: bestZoneId };
}

export class MusicZoneSystem implements WorldSystem {
  readonly id = 'music-zones';

  private activeCue: MusicCueId | null = null;
  private activeZoneId: string | null = null;
  private pendingCue: MusicCueId | null = null;
  private pendingZoneId: string | null = null;
  private pendingDwellSec = 0;
  private lastX: number | null = null;
  private lastZ: number | null = null;

  init(ctx: WorldSystemContext): void {
    this.pendingCue = null;
    this.pendingZoneId = null;
    this.pendingDwellSec = 0;

    if (!ctx.level.music) {
      this.activeCue = null;
      this.activeZoneId = null;
      this.lastX = null;
      this.lastZ = null;
      return;
    }

    const pos = ctx.getPlayerPosition();
    this.lastX = pos.x;
    this.lastZ = pos.z;

    const resolved = resolveMusicZone(pos.x, pos.z, ctx.level.music);
    this.activeCue = resolved.cue;
    this.activeZoneId = resolved.zoneId;
    ctx.eventBus.emit('music:zoneChanged', {
      cue: resolved.cue,
      zoneId: resolved.zoneId,
    });
  }

  fixedUpdate(dt: number, ctx: WorldSystemContext): void {
    const override = ctx.getMusicCueOverride?.() ?? null;
    if (override) {
      if (override.cue !== this.activeCue || override.zoneId !== this.activeZoneId) {
        this.commitZone(override, ctx);
      }
      return;
    }

    if (!ctx.level.music) return;

    const pos = ctx.getPlayerPosition();
    const dx = this.lastX === null ? 0 : pos.x - this.lastX;
    const dz = this.lastZ === null ? 0 : pos.z - this.lastZ;
    const jumped = this.lastX !== null && dx * dx + dz * dz > TELEPORT_DISTANCE_SQ;
    this.lastX = pos.x;
    this.lastZ = pos.z;

    const resolved = resolveMusicZone(pos.x, pos.z, ctx.level.music);
    if (resolved.cue === this.activeCue) {
      this.activeZoneId = resolved.zoneId;
      this.pendingCue = null;
      this.pendingZoneId = null;
      this.pendingDwellSec = 0;
      return;
    }

    if (jumped) {
      this.commitZone(resolved, ctx);
      return;
    }

    if (resolved.cue !== this.pendingCue) {
      this.pendingCue = resolved.cue;
      this.pendingZoneId = resolved.zoneId;
      this.pendingDwellSec = dt;
    } else {
      this.pendingZoneId = resolved.zoneId;
      this.pendingDwellSec += dt;
    }

    if (this.pendingDwellSec >= DWELL_HYSTERESIS_SEC) {
      this.commitZone(
        {
          cue: this.pendingCue,
          zoneId: this.pendingZoneId,
        },
        ctx,
      );
    }
  }

  dispose(): void {
    this.activeCue = null;
    this.activeZoneId = null;
    this.pendingCue = null;
    this.pendingZoneId = null;
    this.pendingDwellSec = 0;
    this.lastX = null;
    this.lastZ = null;
  }

  private commitZone(resolved: ResolvedMusicZone, ctx: WorldSystemContext): void {
    this.activeCue = resolved.cue;
    this.activeZoneId = resolved.zoneId;
    this.pendingCue = null;
    this.pendingZoneId = null;
    this.pendingDwellSec = 0;
    ctx.eventBus.emit('music:zoneChanged', {
      cue: resolved.cue,
      zoneId: resolved.zoneId,
    });
  }

  get currentZoneId(): string | null {
    return this.activeZoneId;
  }
}
