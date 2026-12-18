import { DEFAULT_SETTINGS, GAME_CONFIG } from '@/config/constants';
import type { GameEvents } from '@/types/events';
import type { ShadowQuality } from '@/types/game';
import type { GameSettings } from '@/types/settings';
import type { EventBus } from './EventBus';

const VALID_SHADOW_QUALITIES = new Set<ShadowQuality>(['off', 'low', 'medium', 'high']);

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function sanitizeSettings(raw: Partial<GameSettings> | null | undefined): GameSettings {
  const src = raw ?? {};
  const shadowQuality =
    typeof src.shadowQuality === 'string' &&
    VALID_SHADOW_QUALITIES.has(src.shadowQuality as ShadowQuality)
      ? (src.shadowQuality as ShadowQuality)
      : DEFAULT_SETTINGS.shadowQuality;

  return {
    mouseSensitivity:
      typeof src.mouseSensitivity === 'number' && Number.isFinite(src.mouseSensitivity)
        ? clamp(src.mouseSensitivity, 0.2, 3.0)
        : DEFAULT_SETTINGS.mouseSensitivity,
    gamepadSensitivity:
      typeof src.gamepadSensitivity === 'number' && Number.isFinite(src.gamepadSensitivity)
        ? clamp(src.gamepadSensitivity, 0.2, 3.0)
        : DEFAULT_SETTINGS.gamepadSensitivity,
    invertY: typeof src.invertY === 'boolean' ? src.invertY : DEFAULT_SETTINGS.invertY,
    masterVolume:
      typeof src.masterVolume === 'number' && Number.isFinite(src.masterVolume)
        ? clamp(src.masterVolume, 0, 1)
        : DEFAULT_SETTINGS.masterVolume,
    sfxVolume:
      typeof src.sfxVolume === 'number' && Number.isFinite(src.sfxVolume)
        ? clamp(src.sfxVolume, 0, 1)
        : DEFAULT_SETTINGS.sfxVolume,
    musicVolume:
      typeof src.musicVolume === 'number' && Number.isFinite(src.musicVolume)
        ? clamp(src.musicVolume, 0, 1)
        : DEFAULT_SETTINGS.musicVolume,
    muted: typeof src.muted === 'boolean' ? src.muted : DEFAULT_SETTINGS.muted,
    shadowQuality,
    showControlsHint:
      typeof src.showControlsHint === 'boolean'
        ? src.showControlsHint
        : DEFAULT_SETTINGS.showControlsHint,
    retroResolution:
      typeof src.retroResolution === 'boolean'
        ? src.retroResolution
        : DEFAULT_SETTINGS.retroResolution,
    retroDither:
      typeof src.retroDither === 'boolean' ? src.retroDither : DEFAULT_SETTINGS.retroDither,
  };
}

export class SettingsStore {
  private settings: GameSettings;
  private readonly storageKey: string;
  private readonly storage: Storage | null;
  private readonly eventBus?: EventBus<GameEvents>;
  private readonly subscribers = new Set<(settings: GameSettings) => void>();

  constructor(
    eventBus?: EventBus<GameEvents>,
    storage?: Storage | null,
    storageKey: string = GAME_CONFIG.settingsStorageKey,
  ) {
    this.eventBus = eventBus;
    this.storageKey = storageKey;
    this.storage = storage === undefined ? this.resolveDefaultStorage() : storage;
    this.settings = this.load();
  }

  get(): GameSettings {
    return { ...this.settings };
  }

  update(patch: Partial<GameSettings>): GameSettings {
    this.settings = sanitizeSettings({ ...this.settings, ...patch });
    this.persist();
    this.notify();
    return this.get();
  }

  reset(): GameSettings {
    this.settings = { ...DEFAULT_SETTINGS };
    this.persist();
    this.notify();
    return this.get();
  }

  subscribe(listener: (settings: GameSettings) => void): () => void {
    this.subscribers.add(listener);
    return () => {
      this.subscribers.delete(listener);
    };
  }

  private resolveDefaultStorage(): Storage | null {
    try {
      return typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null;
    } catch {
      return null;
    }
  }

  private load(): GameSettings {
    if (!this.storage) {
      return { ...DEFAULT_SETTINGS };
    }
    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) {
        return { ...DEFAULT_SETTINGS };
      }
      const parsed = JSON.parse(raw) as Partial<GameSettings>;
      return sanitizeSettings(parsed);
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  private persist(): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(this.storageKey, JSON.stringify(this.settings));
    } catch {
      // Ignore quota or private-browsing storage restrictions.
    }
  }

  private notify(): void {
    const snapshot = this.get();
    for (const listener of [...this.subscribers]) {
      listener(snapshot);
    }
    this.eventBus?.emit('settings:changed', { settings: snapshot });
  }
}
