import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '@/engine/EventBus';
import { GameStateManager } from '@/engine/GameStateManager';
import type { GameEvents } from '@/types/events';

describe('GameStateManager', () => {
  it('transitions states and emits game:stateChanged', () => {
    const bus = new EventBus<GameEvents>();
    const listener = vi.fn();
    bus.on('game:stateChanged', listener);

    const manager = new GameStateManager('boot', bus);
    expect(manager.state).toBe('boot');

    expect(manager.setState('menu')).toBe(true);
    expect(manager.isMenu).toBe(true);
    expect(listener).toHaveBeenCalledWith({ previous: 'boot', current: 'menu' });

    expect(manager.setState('playing')).toBe(true);
    expect(manager.isPlaying).toBe(true);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('ignores transitions to the already active state', () => {
    const bus = new EventBus<GameEvents>();
    const listener = vi.fn();
    bus.on('game:stateChanged', listener);

    const manager = new GameStateManager('menu', bus);
    expect(manager.setState('menu')).toBe(false);
    expect(listener).not.toHaveBeenCalled();
  });

  it('toggles pause only between playing and paused', () => {
    const manager = new GameStateManager('menu');
    expect(manager.togglePause()).toBe(false);
    expect(manager.state).toBe('menu');

    manager.setState('playing');
    expect(manager.togglePause()).toBe(true);
    expect(manager.isPaused).toBe(true);

    expect(manager.togglePause()).toBe(true);
    expect(manager.isPlaying).toBe(true);
  });
});
