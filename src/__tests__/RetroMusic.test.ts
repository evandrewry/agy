import { afterEach, describe, expect, it, vi } from 'vitest';

import { midiToFreq, MUSIC_CUE_ID, note, type RetroInstrumentId } from '@/audio/MusicTypes';
import { RetroMusicEngine } from '@/audio/RetroMusicEngine';
import { ALL_MUSIC_TRACKS, MUSIC_TRACKS } from '@/audio/tracks';
import { EventBus } from '@/engine/EventBus';
import { MusicZoneSystem, resolveMusicZone } from '@/systems/MusicZoneSystem';
import type { GameEvents } from '@/types/events';
import type { Vector3Like } from '@/types/game';
import type { WorldSystemContext } from '@/world/core/WorldSystem';
import { barclayExteriorLevel } from '@/world/levels/barclayExterior.level';

const VALID_INSTRUMENTS = new Set<RetroInstrumentId>([
  'harpsichord',
  'bellChime',
  'ps1Pad',
  'twilightKeys',
  'cathedralOrgan',
  'subBass',
  'softKick',
  'dustBrush',
  'rimTick',
]);

function createMockAudioParam(initial = 0): AudioParam {
  const param = {
    value: initial,
    setValueAtTime: vi.fn((val: number) => {
      param.value = val;
      return param;
    }),
    linearRampToValueAtTime: vi.fn((val: number) => {
      param.value = val;
      return param;
    }),
    exponentialRampToValueAtTime: vi.fn((val: number) => {
      if (val <= 0) {
        throw new Error(`exponentialRampToValueAtTime received non-positive value ${val}`);
      }
      param.value = val;
      return param;
    }),
    setTargetAtTime: vi.fn((val: number) => {
      param.value = val;
      return param;
    }),
    cancelScheduledValues: vi.fn(() => param),
  };
  return param as unknown as AudioParam;
}

function createMockNode<T extends Record<string, unknown>>(extra: T): T & AudioNode {
  return {
    ...extra,
    connect: vi.fn(),
    disconnect: vi.fn(),
  } as unknown as T & AudioNode;
}

function createMockAudioContext() {
  const filters: Array<{ type: string; frequency: AudioParam; Q: AudioParam }> = [];
  const gains: Array<{ gain: AudioParam }> = [];
  const startedSources: Array<{ start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }> =
    [];
  const listeners = new Map<string, Set<() => void>>();

  const ctx = {
    state: 'running' as AudioContextState,
    sampleRate: 44100,
    currentTime: 0,
    createGain: vi.fn(() => {
      const node = createMockNode({ gain: createMockAudioParam(1) });
      gains.push(node as unknown as { gain: AudioParam });
      return node;
    }),
    createOscillator: vi.fn(() => {
      const start = vi.fn();
      const stop = vi.fn();
      startedSources.push({ start, stop });
      return createMockNode({
        type: 'sine',
        frequency: createMockAudioParam(440),
        detune: createMockAudioParam(0),
        start,
        stop,
        onended: null as (() => void) | null,
      });
    }),
    createBiquadFilter: vi.fn(() => {
      const node = createMockNode({
        type: 'lowpass',
        frequency: createMockAudioParam(1000),
        Q: createMockAudioParam(1),
      });
      filters.push(node as unknown as { type: string; frequency: AudioParam; Q: AudioParam });
      return node;
    }),
    createWaveShaper: vi.fn(() =>
      createMockNode({
        curve: null as Float32Array | null,
        oversample: 'none',
      }),
    ),
    createDynamicsCompressor: vi.fn(() =>
      createMockNode({
        threshold: createMockAudioParam(-16),
        knee: createMockAudioParam(18),
        ratio: createMockAudioParam(3),
        attack: createMockAudioParam(0.015),
        release: createMockAudioParam(0.22),
      }),
    ),
    createConvolver: vi.fn(() =>
      createMockNode({
        buffer: null as AudioBuffer | null,
      }),
    ),
    createDelay: vi.fn(() =>
      createMockNode({
        delayTime: createMockAudioParam(0.375),
      }),
    ),
    createStereoPanner: vi.fn(() =>
      createMockNode({
        pan: createMockAudioParam(0),
      }),
    ),
    createBuffer: vi.fn((channels: number, length: number, sampleRate: number) => {
      const channelData = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        duration: length / sampleRate,
        getChannelData: (ch: number) => channelData[ch],
      } as unknown as AudioBuffer;
    }),
    createBufferSource: vi.fn(() => {
      const start = vi.fn();
      const stop = vi.fn();
      startedSources.push({ start, stop });
      return createMockNode({
        buffer: null as AudioBuffer | null,
        loop: false,
        start,
        stop,
        onended: null as (() => void) | null,
      });
    }),
    addEventListener: vi.fn((name: string, fn: () => void) => {
      const set = listeners.get(name) ?? new Set<() => void>();
      set.add(fn);
      listeners.set(name, set);
    }),
    removeEventListener: vi.fn((name: string, fn: () => void) => {
      listeners.get(name)?.delete(fn);
    }),
  };

  return {
    ctx: ctx as unknown as AudioContext,
    raw: ctx,
    filters,
    gains,
    startedSources,
  };
}

describe('RetroMusic', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('converts note names and MIDI numbers accurately', () => {
    expect(note('A4')).toBe(69);
    expect(note('C4')).toBe(60);
    expect(note('Bb3')).toBe(58);
    expect(note('F#5')).toBe(78);
    expect(midiToFreq(69)).toBeCloseTo(440, 6);
    expect(() => note('H9')).toThrow(/Invalid musical pitch/);
    expect(() => note('bad')).toThrow(/Invalid musical pitch/);
  });

  it('validates all four original compositions and section bounds', () => {
    expect(ALL_MUSIC_TRACKS).toHaveLength(4);

    const minBarsByCue: Record<string, number> = {
      [MUSIC_CUE_ID.title]: 16,
      [MUSIC_CUE_ID.barclayDusk]: 32,
      [MUSIC_CUE_ID.parkSanctuary]: 24,
      [MUSIC_CUE_ID.woolworthGothic]: 24,
    };

    for (const track of ALL_MUSIC_TRACKS) {
      expect(MUSIC_TRACKS[track.id]).toBe(track);
      expect(track.bpm).toBeGreaterThanOrEqual(50);
      expect(track.bpm).toBeLessThanOrEqual(140);
      expect(track.stepsPerBeat).toBeGreaterThanOrEqual(1);

      const totalBars = track.sections.reduce((acc, s) => acc + s.bars, 0);
      expect(totalBars).toBeGreaterThanOrEqual(minBarsByCue[track.id]);
      const stepsPerBar = track.stepsPerBeat * 4;

      for (const section of track.sections) {
        const maxSteps = section.bars * stepsPerBar;
        expect(section.layers.length).toBeGreaterThan(0);

        for (const layer of section.layers) {
          expect(VALID_INSTRUMENTS.has(layer.instrument)).toBe(true);
          expect(layer.gain).toBeGreaterThan(0);
          expect(layer.gain).toBeLessThanOrEqual(1);
          expect(layer.events.length).toBeGreaterThan(0);

          for (const ev of layer.events) {
            expect(ev.step).toBeGreaterThanOrEqual(0);
            expect(ev.step).toBeLessThan(maxSteps);
            expect(ev.midi).toBeGreaterThanOrEqual(24);
            expect(ev.midi).toBeLessThanOrEqual(108);
            expect(ev.durationSteps).toBeGreaterThan(0);
            if (ev.velocity !== undefined) {
              expect(ev.velocity).toBeGreaterThan(0);
              expect(ev.velocity).toBeLessThanOrEqual(1);
            }
            if (ev.chance !== undefined) {
              expect(ev.chance).toBeGreaterThan(0);
              expect(ev.chance).toBeLessThanOrEqual(1);
            }
          }
        }
      }
    }
  });

  it('resolves Barclay exterior music zones by priority accurately', () => {
    const music = barclayExteriorLevel.music;
    expect(music).toBeDefined();
    if (!music) return;

    expect(resolveMusicZone(0, 2, music).cue).toBe(MUSIC_CUE_ID.barclayDusk);
    expect(resolveMusicZone(0, 11.4, music).cue).toBe(MUSIC_CUE_ID.barclayDusk);
    expect(resolveMusicZone(-1.5, -10.6, music).cue).toBe(MUSIC_CUE_ID.parkSanctuary);
    expect(resolveMusicZone(37.4, -8.8, music).cue).toBe(MUSIC_CUE_ID.woolworthGothic);
    expect(resolveMusicZone(81.5, -4.0, music).cue).toBe(MUSIC_CUE_ID.parkSanctuary);
  });

  it('debounces gradual music zone crossings and switches immediately on teleports', () => {
    const bus = new EventBus<GameEvents>();
    const emitted: Array<{ cue: string; zoneId: string | null }> = [];
    bus.on('music:zoneChanged', (ev) => emitted.push(ev));

    let playerPos: Vector3Like = { x: 0, y: 1.2, z: 2.0 };
    const ctx = {
      level: barclayExteriorLevel,
      eventBus: bus,
      getPlayerPosition: () => playerPos,
    } as unknown as WorldSystemContext;

    const system = new MusicZoneSystem();
    system.init(ctx);
    expect(emitted).toEqual([{ cue: MUSIC_CUE_ID.barclayDusk, zoneId: null }]);

    // Move gradually across Public Plaza Park south boundary (z = -9.5)
    playerPos = { x: 0, y: 1.2, z: -7.0 };
    system.fixedUpdate(0.2, ctx);
    playerPos = { x: 0, y: 1.2, z: -10.2 };
    system.fixedUpdate(0.3, ctx);
    expect(emitted).toHaveLength(1);

    system.fixedUpdate(0.3, ctx);
    expect(emitted).toHaveLength(2);
    expect(emitted[1]).toEqual({ cue: MUSIC_CUE_ID.parkSanctuary, zoneId: 'public-plaza-park' });

    // Teleport (> 4m) straight to Woolworth Gothic Arcade switches immediately
    playerPos = { x: 37.4, y: 1.2, z: -8.8 };
    system.fixedUpdate(0.016, ctx);
    expect(emitted).toHaveLength(3);
    expect(emitted[2]).toEqual({
      cue: MUSIC_CUE_ID.woolworthGothic,
      zoneId: 'woolworth-gothic-shadow',
    });

    system.dispose();
  });

  it('attaches, schedules, crossfades, muffles on pause, mutes, and disposes cleanly', () => {
    vi.useFakeTimers();
    const mock = createMockAudioContext();
    const destination = mock.ctx.createGain();
    const engine = new RetroMusicEngine();

    engine.setCue(MUSIC_CUE_ID.title, 0.4);
    expect(engine.getActiveCue()).toBe(MUSIC_CUE_ID.title);
    expect(engine.getActiveTrackTitle()).toBe('Dusk Over Barclay');

    engine.attach(mock.ctx, destination);
    expect(engine.isRunning()).toBe(true);

    // First filter created after dryBus is masterHighpass, second is masterLowpass
    const masterLowpass = mock.filters[1];
    expect(masterLowpass).toBeDefined();
    expect(masterLowpass.frequency.value).toBeGreaterThanOrEqual(3000);

    // Advance mock time across multiple steps to confirm scheduler fires voices without errors
    const sourcesBefore = mock.startedSources.length;
    mock.raw.currentTime = 0.0;
    engine.tickScheduler();
    mock.raw.currentTime = 0.8;
    engine.tickScheduler();
    expect(mock.startedSources.length).toBeGreaterThan(sourcesBefore);

    // Pause muffles master lowpass
    engine.setPaused(true);
    expect(masterLowpass.frequency.value).toBeLessThanOrEqual(1000);
    engine.setPaused(false);
    expect(masterLowpass.frequency.value).toBeGreaterThanOrEqual(3000);

    // Crossfade to Woolworth Gothic cue
    engine.setCue(MUSIC_CUE_ID.woolworthGothic, 0.25);
    expect(engine.getActiveCue()).toBe(MUSIC_CUE_ID.woolworthGothic);
    expect(engine.getActiveTrackTitle()).toBe('Cathedral of Commerce');
    mock.raw.currentTime = 1.6;
    engine.tickScheduler();
    vi.advanceTimersByTime(500);

    // Mute suppresses running flag and stops scheduling new voices
    engine.setMuted(true);
    expect(engine.isRunning()).toBe(false);
    const countWhileMuted = mock.startedSources.length;
    mock.raw.currentTime = 3.0;
    engine.tickScheduler();
    expect(mock.startedSources.length).toBe(countWhileMuted);

    engine.dispose();
    expect(engine.isRunning()).toBe(false);
    expect(mock.raw.removeEventListener).toHaveBeenCalled();
  });
});
