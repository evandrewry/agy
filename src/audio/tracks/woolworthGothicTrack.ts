import {
  chord,
  MUSIC_CUE_ID,
  type MusicNoteEvent,
  type MusicTrackDefinition,
  note,
} from '@/audio/MusicTypes';

const STEPS_PER_BAR = 16;

// Dark neo-Gothic D Minor / Harmonic Minor progressions
const GOTHIC_A: readonly (readonly string[])[] = [
  ['D3', 'F3', 'A3', 'D4'],
  ['D3', 'F3', 'Bb3', 'D4'],
  ['G2', 'Bb2', 'D3', 'E3'],
  ['A2', 'C#3', 'E3', 'G3', 'Bb3'],
  ['D3', 'F3', 'A3', 'D4'],
  ['C3', 'E3', 'G3', 'C4'],
  ['Bb2', 'D3', 'F3', 'Bb3'],
  ['A2', 'C#3', 'E3', 'A3'],
];

const GOTHIC_B: readonly (readonly string[])[] = [
  ['G2', 'Bb2', 'D3', 'G3'],
  ['D3', 'F3', 'A3', 'D4'],
  ['E3', 'G3', 'Bb3', 'D4'],
  ['A2', 'C#3', 'E3', 'G3'],
  ['Bb2', 'D3', 'F3', 'A3'],
  ['G2', 'Bb2', 'D3', 'E3'],
  ['A2', 'C#3', 'E3', 'G3', 'Bb3'],
  ['D3', 'F3', 'A3', 'D4'],
];

const BASS_A: readonly string[] = ['D2', 'D2', 'G1', 'A1', 'D2', 'C2', 'Bb1', 'A1'];
const BASS_B: readonly string[] = ['G1', 'D2', 'E1', 'A1', 'Bb1', 'G1', 'A1', 'D2'];

function buildSustained(
  chords: readonly (readonly string[])[],
  velocity: number,
): MusicNoteEvent[] {
  const out: MusicNoteEvent[] = [];
  chords.forEach((pitches, bar) => {
    out.push(...chord(bar * STEPS_PER_BAR, pitches, 15.5, velocity, 0));
  });
  return out;
}

function buildBaroqueCounterpoint(
  chords: readonly (readonly string[])[],
  velocity: number,
  steps: readonly number[],
): MusicNoteEvent[] {
  const out: MusicNoteEvent[] = [];
  chords.forEach((pitches, bar) => {
    const base = bar * STEPS_PER_BAR;
    steps.forEach((offset, idx) => {
      const pitch = pitches[idx % pitches.length];
      out.push({
        step: base + offset,
        midi: note(pitch) + (idx === 2 || idx === 5 ? 12 : 0),
        durationSteps: idx % 2 === 0 ? 3 : 2,
        velocity: velocity * (idx === 0 ? 1 : idx % 2 === 0 ? 0.84 : 0.7),
      });
    });
  });
  return out;
}

function buildBassPedal(roots: readonly string[], velocity: number): MusicNoteEvent[] {
  const out: MusicNoteEvent[] = [];
  roots.forEach((root, bar) => {
    const base = bar * STEPS_PER_BAR;
    out.push({ step: base, midi: note(root), durationSteps: 14, velocity });
  });
  return out;
}

const sectionABells: MusicNoteEvent[] = [
  { step: 0, midi: note('D5'), durationSteps: 12, velocity: 0.56 },
  { step: 16, midi: note('Bb4'), durationSteps: 10, velocity: 0.48 },
  { step: 32, midi: note('G4'), durationSteps: 10, velocity: 0.46 },
  { step: 48, midi: note('C#5'), durationSteps: 12, velocity: 0.58 },
  { step: 64, midi: note('D5'), durationSteps: 10, velocity: 0.54 },
  { step: 80, midi: note('E5'), durationSteps: 10, velocity: 0.5 },
  { step: 96, midi: note('F5'), durationSteps: 10, velocity: 0.52 },
  { step: 112, midi: note('E5'), durationSteps: 12, velocity: 0.5 },
  { step: 124, midi: note('C#5'), durationSteps: 4, velocity: 0.4, chance: 0.78 },
];

const sectionBBells: MusicNoteEvent[] = [
  { step: 0, midi: note('G5'), durationSteps: 10, velocity: 0.54 },
  { step: 16, midi: note('F5'), durationSteps: 10, velocity: 0.5 },
  { step: 32, midi: note('E5'), durationSteps: 10, velocity: 0.48 },
  { step: 48, midi: note('C#5'), durationSteps: 10, velocity: 0.52 },
  { step: 64, midi: note('D5'), durationSteps: 10, velocity: 0.54 },
  { step: 80, midi: note('Bb4'), durationSteps: 10, velocity: 0.48 },
  { step: 96, midi: note('A4'), durationSteps: 10, velocity: 0.52 },
  { step: 112, midi: note('D5'), durationSteps: 14, velocity: 0.6 },
];

const sectionCHarpsichord: MusicNoteEvent[] = [
  ...buildBaroqueCounterpoint(GOTHIC_A, 0.72, [0, 2, 4, 6, 8, 10, 12, 14]),
  { step: 62, midi: note('C#5'), durationSteps: 2, velocity: 0.58, chance: 0.85 },
  { step: 126, midi: note('C#5'), durationSteps: 2, velocity: 0.56, chance: 0.85 },
];

export const woolworthGothicTrack: MusicTrackDefinition = {
  id: MUSIC_CUE_ID.woolworthGothic,
  title: 'Cathedral of Commerce',
  bpm: 66,
  stepsPerBeat: 4,
  reverbMix: 0.54,
  delayMix: 0.18,
  airNoiseGain: 0.01,
  sections: [
    {
      name: 'Gothic Arcade',
      bars: 8,
      layers: [
        {
          instrument: 'cathedralOrgan',
          gain: 0.24,
          reverbSend: 0.76,
          delaySend: 0.08,
          events: buildSustained(GOTHIC_A, 0.66),
        },
        {
          instrument: 'harpsichord',
          gain: 0.2,
          pan: -0.22,
          reverbSend: 0.62,
          delaySend: 0.28,
          events: buildBaroqueCounterpoint(GOTHIC_A, 0.68, [0, 4, 6, 8, 12, 14]),
        },
        {
          instrument: 'bellChime',
          gain: 0.22,
          pan: 0.24,
          reverbSend: 0.82,
          delaySend: 0.42,
          events: sectionABells,
        },
        {
          instrument: 'subBass',
          gain: 0.3,
          reverbSend: 0.14,
          delaySend: 0,
          events: buildBassPedal(BASS_A, 0.78),
        },
      ],
    },
    {
      name: 'Gargoyle Spires',
      bars: 8,
      layers: [
        {
          instrument: 'cathedralOrgan',
          gain: 0.28,
          reverbSend: 0.78,
          delaySend: 0.1,
          events: buildSustained(GOTHIC_B, 0.74),
        },
        {
          instrument: 'ps1Pad',
          gain: 0.2,
          reverbSend: 0.74,
          delaySend: 0.12,
          events: buildSustained(GOTHIC_B, 0.62),
        },
        {
          instrument: 'harpsichord',
          gain: 0.22,
          pan: 0.18,
          reverbSend: 0.6,
          delaySend: 0.26,
          events: buildBaroqueCounterpoint(GOTHIC_B, 0.7, [0, 3, 6, 8, 11, 14]),
        },
        {
          instrument: 'bellChime',
          gain: 0.2,
          pan: -0.22,
          reverbSend: 0.84,
          delaySend: 0.44,
          events: sectionBBells,
        },
        {
          instrument: 'subBass',
          gain: 0.32,
          reverbSend: 0.16,
          delaySend: 0,
          events: buildBassPedal(BASS_B, 0.82),
        },
      ],
    },
    {
      name: 'Vaulted Echoes',
      bars: 8,
      layers: [
        {
          instrument: 'ps1Pad',
          gain: 0.26,
          reverbSend: 0.82,
          delaySend: 0.16,
          events: buildSustained(GOTHIC_A, 0.68),
        },
        {
          instrument: 'harpsichord',
          gain: 0.21,
          pan: -0.16,
          reverbSend: 0.66,
          delaySend: 0.32,
          events: sectionCHarpsichord,
        },
        {
          instrument: 'bellChime',
          gain: 0.18,
          pan: 0.2,
          reverbSend: 0.84,
          delaySend: 0.46,
          events: sectionABells.map((ev) => ({
            ...ev,
            midi: ev.midi + 12,
            velocity: (ev.velocity ?? 0.5) * 0.72,
          })),
        },
        {
          instrument: 'subBass',
          gain: 0.28,
          reverbSend: 0.14,
          delaySend: 0,
          events: buildBassPedal(BASS_A, 0.74),
        },
      ],
    },
  ],
};
