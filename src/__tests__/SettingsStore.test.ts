import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '@/config/constants';
import { EventBus } from '@/engine/EventBus';
import { SettingsStore } from '@/engine/SettingsStore';
import type { GameEvents } from '@/types/events';

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  clear(): void {
    this.map.clear();
  }
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

describe('SettingsStore', () => {
  it('initializes with defaults when storage is empty', () => {
    const store = new SettingsStore(undefined, new MemoryStorage());
    expect(store.get()).toEqual(DEFAULT_SETTINGS);
  });

  it('clamps out-of-range values and persists updates across reloads', () => {
    const storage = new MemoryStorage();
    const bus = new EventBus<GameEvents>();
    const onChanged = vi.fn();
    bus.on('settings:changed', onChanged);

    const store = new SettingsStore(bus, storage);
    const updated = store.update({
      mouseSensitivity: 12,
      gamepadSensitivity: 99,
      masterVolume: -0.5,
      sfxVolume: 2.0,
      invertY: true,
      shadowQuality: 'high',
      retroResolution: false,
      retroDither: false,
    });

    expect(updated.mouseSensitivity).toBe(3.0);
    expect(updated.gamepadSensitivity).toBe(3.0);
    expect(updated.masterVolume).toBe(0);
    expect(updated.sfxVolume).toBe(1);
    expect(updated.invertY).toBe(true);
    expect(updated.shadowQuality).toBe('high');
    expect(updated.retroResolution).toBe(false);
    expect(updated.retroDither).toBe(false);
    expect(onChanged).toHaveBeenCalledTimes(1);

    const reloaded = new SettingsStore(undefined, storage);
    expect(reloaded.get()).toEqual(updated);

    const lowerClamped = store.update({ gamepadSensitivity: -5 });
    expect(lowerClamped.gamepadSensitivity).toBe(0.2);
  });

  it('falls back safely when stored JSON is corrupted', () => {
    const storage = new MemoryStorage();
    storage.setItem('agy_settings_v1', '{invalid-json');

    const store = new SettingsStore(undefined, storage);
    expect(store.get()).toEqual(DEFAULT_SETTINGS);
  });

  it('resets back to default settings', () => {
    const storage = new MemoryStorage();
    const store = new SettingsStore(undefined, storage);
    store.update({
      muted: true,
      mouseSensitivity: 2.5,
      gamepadSensitivity: 2.2,
      retroResolution: false,
      retroDither: false,
    });
    const reset = store.reset();
    expect(reset).toEqual(DEFAULT_SETTINGS);
  });
});
