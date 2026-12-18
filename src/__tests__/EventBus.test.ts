import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '@/engine/EventBus';

interface TestEvents {
  ping: { count: number };
  message: string;
}

describe('EventBus', () => {
  it('subscribes, emits payloads, and unsubscribes cleanly', () => {
    const bus = new EventBus<TestEvents>();
    const handler = vi.fn();

    const unsubscribe = bus.on('ping', handler);
    bus.emit('ping', { count: 1 });
    bus.emit('ping', { count: 2 });

    expect(handler).toHaveBeenCalledTimes(2);
    expect(handler).toHaveBeenNthCalledWith(1, { count: 1 });
    expect(handler).toHaveBeenNthCalledWith(2, { count: 2 });

    unsubscribe();
    bus.emit('ping', { count: 3 });
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it('supports once listeners that fire only a single time', () => {
    const bus = new EventBus<TestEvents>();
    const handler = vi.fn();

    bus.once('message', handler);
    bus.emit('message', 'first');
    bus.emit('message', 'second');

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith('first');
  });

  it('handles multiple listeners and allows unsubscribing during emit', () => {
    const bus = new EventBus<TestEvents>();
    const calls: string[] = [];

    let unsubA: () => void = () => {};
    unsubA = bus.on('message', (msg) => {
      calls.push(`A:${msg}`);
      unsubA();
    });
    bus.on('message', (msg) => {
      calls.push(`B:${msg}`);
    });

    bus.emit('message', 'hello');
    bus.emit('message', 'world');

    expect(calls).toEqual(['A:hello', 'B:hello', 'B:world']);
  });

  it('clears specific events or all listeners', () => {
    const bus = new EventBus<TestEvents>();
    const pingFn = vi.fn();
    const msgFn = vi.fn();

    bus.on('ping', pingFn);
    bus.on('message', msgFn);

    bus.clear('ping');
    expect(bus.listenerCount('ping')).toBe(0);
    expect(bus.listenerCount('message')).toBe(1);

    bus.clear();
    expect(bus.listenerCount('message')).toBe(0);
  });
});
