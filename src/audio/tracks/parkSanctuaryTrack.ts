import {
  chord,
  MUSIC_CUE_ID,
  type MusicNoteEvent,
  type MusicTrackDefinition,
  note,
} from '@/audio/MusicTypes';

const STEPS_PER_BAR = 16;

// F Major7 / D Dorian water-lit sanctuary progressions
const PROG_A: readonly (readonly string[])[] = [
  ['F3', 'A3', 'C4', 'E4', 'G4'],
  ['E3', 'G3', 'B3', 'D4'],
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['C3', 'E3', 'G3', 'B3', 'D4'],
  ['Bb2', 'D3', 'F3', 'A3', 'C4'],
  ['A2', 'C3', 'E3', 'G3'],
  ['G2', 'Bb2', 'D3', 'F3', 'A3'],
  ['C3', 'F3', 'G3', 'Bb3', 'D4'],
];

const PROG_B: readonly (readonly string[])[] = [
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['F3', 'A3', 'C4', 'E4'],
  ['Bb2', 'D3', 'F3', 'A3', 'C4'],
  ['C3', 'E3', 'G3', 'A3', 'D4'],
  ['F3', 'A3', 'C4', 'E4', 'G4'],
  ['G3', 'Bb3', 'D4', 'F4'],
  ['A2', 'C3', 'E3', 'G3', 'B3'],
  ['C3', 'F3', 'G3', 'C4', 'E4'],
];

const BASS_A: readonly string[] = ['F2', 'E2', 'D2', 'C2', 'Bb1', 'A1', 'G1', 'C2'];
const BASS_B: readonly string[] = ['D2', 'F2', 'Bb1', 'C2', 'F2', 'G2', 'A1', 'C2'];

function buildPad(chords: readonly (readonly string[])[], velocity: number): MusicNoteEvent[] {
  const out: MusicNoteEvent[] = [];
  chords.forEach((pitches, bar) => {
    out.push(...chord(bar * STEPS_PER_BAR, pitches, 15.5, velocity, 0));
  });
  return out;
}

function buildWaterArp(
  chords: readonly (readonly string[])[],
  velocity: number,
  patternSteps: readonly number[],
): MusicNoteEvent[] {
  const out: MusicNoteEvent[] = [];
  chords.forEach((pitches, bar) => {
    const base = bar * STEPS_PER_BAR;
    patternSteps.forEach((stepOffset, idx) => {
      const pitch = pitches[(idx + 1) % pitches.length];
      out.push({
        step: base + stepOffset,
        midi: note(pitch) + (idx >= 3 ? 12 : 0),
        durationSteps: 5,
        velocity: velocity * (idx % 3 === 0 ? 0.92 : 0.72),
        chance: idx === patternSteps.length - 1 ? 0.78 : 1,
      });
    });
  });
  return out;
}

function buildSubBass(roots: readonly string[], velocity: number): MusicNoteEvent[] {
  const out: MusicNoteEvent[] = [];
  roots.forEach((root, bar) => {
    const base = bar * STEPS_PER_BAR;
    out.push({ step: base, midi: note(root), durationSteps: 13.5, velocity });
  });
  return out;
}

const sectionABells: MusicNoteEvent[] = [
  { step: 0, midi: note('C6'), durationSteps: 8, velocity: 0.5 },
  { step: 8, midi: note('A5'), durationSteps: 6, velocity: 0.42 },
  { step: 16, midi: note('B5'), durationSteps: 8, velocity: 0.48 },
  { step: 26, midi: note('G5'), durationSteps: 6, velocity: 0.4, chance: 0.85 },
  { step: 32, midi: note('A5'), durationSteps: 8, velocity: 0.52 },
  { step: 42, midi: note('F5'), durationSteps: 6, velocity: 0.42 },
  { step: 48, midi: note('G5'), durationSteps: 9, velocity: 0.5 },
  { step: 64, midi: note('F5'), durationSteps: 8, velocity: 0.48 },
  { step: 74, midi: note('D5'), durationSteps: 6, velocity: 0.4 },
  { step: 80, midi: note('E5'), durationSteps: 8, velocity: 0.46 },
  { step: 96, midi: note('D5'), durationSteps: 8, velocity: 0.44 },
  { step: 106, midi: note('F5'), durationSteps: 6, velocity: 0.4, chance: 0.8 },
  { step: 112, midi: note('G5'), durationSteps: 10, velocity: 0.5 },
  { step: 124, midi: note('A5'), durationSteps: 4, velocity: 0.36, chance: 0.72 },
];

const sectionBBells: MusicNoteEvent[] = [
  { step: 0, midi: note('E6'), durationSteps: 8, velocity: 0.54 },
  { step: 10, midi: note('C6'), durationSteps: 6, velocity: 0.44 },
  { step: 16, midi: note('A5'), durationSteps: 8, velocity: 0.48 },
  { step: 26, midi: note('G5'), durationSteps: 6, velocity: 0.42 },
  { step: 32, midi: note('F5'), durationSteps: 8, velocity: 0.52 },
  { step: 40, midi: note('A5'), durationSteps: 8, velocity: 0.46 },
  { step: 48, midi: note('G5'), durationSteps: 8, velocity: 0.5 },
  { step: 60, midi: note('D5'), durationSteps: 4, velocity: 0.36, chance: 0.75 },
  { step: 64, midi: note('C6'), durationSteps: 10, velocity: 0.54 },
  { step: 78, midi: note('Bb5'), durationSteps: 6, velocity: 0.44 },
  { step: 84, midi: note('A5'), durationSteps: 8, velocity: 0.5 },
  { step: 96, midi: note('G5'), durationSteps: 8, velocity: 0.48 },
  { step: 106, midi: note('E5'), durationSteps: 6, velocity: 0.4 },
  { step: 112, midi: note('F5'), durationSteps: 8, velocity: 0.46 },
  { step: 122, midi: note('G5'), durationSteps: 6, velocity: 0.42 },
];

const sectionCKeys: MusicNoteEvent[] = buildWaterArp(PROG_A, 0.58, [0, 3, 6, 10, 13]);

export const parkSanctuaryTrack: MusicTrackDefinition = {
  id: MUSIC_CUE_ID.parkSanctuary,
  title: 'Fountain Court & City Hall',
  bpm: 72,
  stepsPerBeat: 4,
  reverbMix: 0.46,
  delayMix: 0.24,
  airNoiseGain: 0.009,
  sections: [
    {
      name: 'Fountain Ripples',
      bars: 8,
      layers: [
        {
          instrument: 'ps1Pad',
          gain: 0.25,
          reverbSend: 0.74,
          delaySend: 0.16,
          events: buildPad(PROG_A, 0.68),
        },
        {
          instrument: 'twilightKeys',
          gain: 0.22,
          pan: -0.22,
          reverbSend: 0.62,
          delaySend: 0.38,
          events: buildWaterArp(PROG_A, 0.62, [0, 4, 8, 12]),
        },
        {
          instrument: 'bellChime',
          gain: 0.2,
          pan: 0.24,
          reverbSend: 0.78,
          delaySend: 0.48,
          events: sectionABells,
        },
        {
          instrument: 'subBass',
          gain: 0.26,
          reverbSend: 0.12,
          delaySend: 0,
          events: buildSubBass(BASS_A, 0.72),
        },
      ],
    },
    {
      name: 'Lantern Reflection',
      bars: 8,
      layers: [
        {
          instrument: 'ps1Pad',
          gain: 0.27,
          reverbSend: 0.76,
          delaySend: 0.18,
          events: buildPad(PROG_B, 0.72),
        },
        {
          instrument: 'twilightKeys',
          gain: 0.24,
          pan: -0.18,
          reverbSend: 0.64,
          delaySend: 0.4,
          events: buildWaterArp(PROG_B, 0.64, [0, 3, 6, 8, 12, 14]),
        },
        {
          instrument: 'bellChime',
          gain: 0.22,
          pan: 0.2,
          reverbSend: 0.8,
          delaySend: 0.5,
          events: sectionBBells,
        },
        {
          instrument: 'subBass',
          gain: 0.28,
          reverbSend: 0.12,
          delaySend: 0,
          events: buildSubBass(BASS_B, 0.75),
        },
      ],
    },
    {
      name: 'Quiet Benches',
      bars: 8,
      layers: [
        {
          instrument: 'ps1Pad',
          gain: 0.26,
          reverbSend: 0.8,
          delaySend: 0.18,
          events: buildPad(PROG_A, 0.64),
        },
        {
          instrument: 'twilightKeys',
          gain: 0.18,
          pan: 0.16,
          reverbSend: 0.72,
          delaySend: 0.44,
          events: sectionCKeys,
        },
        {
          instrument: 'harpsichord',
          gain: 0.13,
          pan: -0.24,
          reverbSend: 0.68,
          delaySend: 0.4,
          events: buildWaterArp(PROG_A, 0.5, [2, 10]),
        },
        {
          instrument: 'subBass',
          gain: 0.24,
          reverbSend: 0.14,
          delaySend: 0,
          events: buildSubBass(BASS_A, 0.66),
        },
      ],
    },
  ],
};
