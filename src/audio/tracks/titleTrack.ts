import {
  chord,
  MUSIC_CUE_ID,
  type MusicNoteEvent,
  type MusicTrackDefinition,
  note,
} from '@/audio/MusicTypes';

const STEPS_PER_BAR = 16;

// D Dorian twilight progression: Dm9 -> Bbmaj7 -> Gm9 -> Asus4 -> Dm9 -> C6/9 -> Bbmaj7 -> A7sus4
const TITLE_CHORDS: readonly (readonly string[])[] = [
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['Bb2', 'D3', 'F3', 'A3', 'D4'],
  ['G2', 'Bb2', 'D3', 'F3', 'A3'],
  ['A2', 'D3', 'E3', 'A3'],
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['C3', 'E3', 'G3', 'A3', 'D4'],
  ['Bb2', 'D3', 'F3', 'A3', 'C4'],
  ['A2', 'D3', 'E3', 'G3'],
];

const TITLE_BASS: readonly string[] = ['D2', 'Bb1', 'G1', 'A1', 'D2', 'C2', 'Bb1', 'A1'];

function buildPadEvents(
  chords: readonly (readonly string[])[],
  velocity: number,
): MusicNoteEvent[] {
  const out: MusicNoteEvent[] = [];
  chords.forEach((pitches, bar) => {
    out.push(...chord(bar * STEPS_PER_BAR, pitches, 15.5, velocity, 0));
  });
  return out;
}

function buildBassEvents(roots: readonly string[], velocity: number): MusicNoteEvent[] {
  const out: MusicNoteEvent[] = [];
  roots.forEach((root, bar) => {
    const base = bar * STEPS_PER_BAR;
    out.push({ step: base, midi: note(root), durationSteps: 11, velocity });
    out.push({
      step: base + 12,
      midi: note(root) + 12,
      durationSteps: 3.5,
      velocity: velocity * 0.62,
      chance: 0.72,
    });
  });
  return out;
}

const sectionABells: MusicNoteEvent[] = [
  { step: 2, midi: note('A5'), durationSteps: 8, velocity: 0.56 },
  { step: 10, midi: note('E5'), durationSteps: 6, velocity: 0.44 },
  { step: 20, midi: note('F5'), durationSteps: 8, velocity: 0.54 },
  { step: 28, midi: note('D5'), durationSteps: 5, velocity: 0.4, chance: 0.8 },
  { step: 36, midi: note('A4'), durationSteps: 7, velocity: 0.48 },
  { step: 42, midi: note('Bb4'), durationSteps: 6, velocity: 0.46 },
  { step: 50, midi: note('E5'), durationSteps: 10, velocity: 0.58 },
  { step: 62, midi: note('D5'), durationSteps: 4, velocity: 0.36, chance: 0.68 },
  { step: 66, midi: note('C5'), durationSteps: 8, velocity: 0.52 },
  { step: 74, midi: note('A4'), durationSteps: 6, velocity: 0.44 },
  { step: 82, midi: note('G5'), durationSteps: 8, velocity: 0.55 },
  { step: 92, midi: note('E5'), durationSteps: 6, velocity: 0.42 },
  { step: 98, midi: note('F5'), durationSteps: 8, velocity: 0.52 },
  { step: 106, midi: note('C5'), durationSteps: 6, velocity: 0.4 },
  { step: 114, midi: note('E5'), durationSteps: 10, velocity: 0.5 },
  { step: 124, midi: note('A4'), durationSteps: 4, velocity: 0.34, chance: 0.7 },
];

const sectionBHarpsichord: MusicNoteEvent[] = [
  { step: 0, midi: note('D4'), durationSteps: 4, velocity: 0.42 },
  { step: 4, midi: note('A4'), durationSteps: 3, velocity: 0.36 },
  { step: 8, midi: note('F4'), durationSteps: 4, velocity: 0.38 },
  { step: 12, midi: note('E4'), durationSteps: 3, velocity: 0.32, chance: 0.85 },
  { step: 18, midi: note('D4'), durationSteps: 4, velocity: 0.4 },
  { step: 22, midi: note('F4'), durationSteps: 4, velocity: 0.38 },
  { step: 28, midi: note('A4'), durationSteps: 4, velocity: 0.34, chance: 0.7 },
  { step: 34, midi: note('Bb3'), durationSteps: 4, velocity: 0.4 },
  { step: 38, midi: note('D4'), durationSteps: 4, velocity: 0.36 },
  { step: 44, midi: note('G4'), durationSteps: 4, velocity: 0.38 },
  { step: 50, midi: note('E4'), durationSteps: 5, velocity: 0.42 },
  { step: 56, midi: note('D4'), durationSteps: 4, velocity: 0.34 },
  { step: 64, midi: note('F4'), durationSteps: 4, velocity: 0.42 },
  { step: 68, midi: note('C5'), durationSteps: 3, velocity: 0.38 },
  { step: 72, midi: note('A4'), durationSteps: 4, velocity: 0.36 },
  { step: 76, midi: note('E4'), durationSteps: 3, velocity: 0.3, chance: 0.75 },
  { step: 82, midi: note('E4'), durationSteps: 4, velocity: 0.4 },
  { step: 88, midi: note('G4'), durationSteps: 4, velocity: 0.36 },
  { step: 92, midi: note('A4'), durationSteps: 4, velocity: 0.34, chance: 0.8 },
  { step: 98, midi: note('D4'), durationSteps: 4, velocity: 0.38 },
  { step: 104, midi: note('F4'), durationSteps: 4, velocity: 0.4 },
  { step: 112, midi: note('E4'), durationSteps: 6, velocity: 0.42 },
  { step: 120, midi: note('D4'), durationSteps: 4, velocity: 0.34 },
  { step: 124, midi: note('A3'), durationSteps: 4, velocity: 0.3, chance: 0.65 },
];

const sectionBBells: MusicNoteEvent[] = [
  { step: 0, midi: note('D6'), durationSteps: 10, velocity: 0.42 },
  { step: 12, midi: note('A5'), durationSteps: 6, velocity: 0.38, chance: 0.82 },
  { step: 24, midi: note('C6'), durationSteps: 8, velocity: 0.44 },
  { step: 36, midi: note('Bb5'), durationSteps: 8, velocity: 0.46 },
  { step: 48, midi: note('A5'), durationSteps: 10, velocity: 0.48 },
  { step: 60, midi: note('E5'), durationSteps: 6, velocity: 0.36 },
  { step: 68, midi: note('F5'), durationSteps: 9, velocity: 0.46 },
  { step: 80, midi: note('G5'), durationSteps: 8, velocity: 0.5 },
  { step: 92, midi: note('E5'), durationSteps: 6, velocity: 0.38 },
  { step: 100, midi: note('D5'), durationSteps: 8, velocity: 0.44 },
  { step: 112, midi: note('E5'), durationSteps: 10, velocity: 0.48 },
  { step: 122, midi: note('A5'), durationSteps: 6, velocity: 0.34, chance: 0.72 },
];

export const titleTrack: MusicTrackDefinition = {
  id: MUSIC_CUE_ID.title,
  title: 'Dusk Over Barclay',
  bpm: 68,
  stepsPerBeat: 4,
  reverbMix: 0.5,
  delayMix: 0.22,
  airNoiseGain: 0.01,
  sections: [
    {
      name: 'Twilight Breath',
      bars: 8,
      layers: [
        {
          instrument: 'ps1Pad',
          gain: 0.26,
          reverbSend: 0.72,
          delaySend: 0.14,
          events: buildPadEvents(TITLE_CHORDS, 0.72),
        },
        {
          instrument: 'subBass',
          gain: 0.28,
          reverbSend: 0.12,
          delaySend: 0,
          events: buildBassEvents(TITLE_BASS, 0.78),
        },
        {
          instrument: 'bellChime',
          gain: 0.22,
          pan: 0.16,
          reverbSend: 0.78,
          delaySend: 0.46,
          events: sectionABells,
        },
      ],
    },
    {
      name: 'Distant Harpsichord',
      bars: 8,
      layers: [
        {
          instrument: 'ps1Pad',
          gain: 0.29,
          reverbSend: 0.74,
          delaySend: 0.16,
          events: buildPadEvents(TITLE_CHORDS, 0.76),
        },
        {
          instrument: 'subBass',
          gain: 0.3,
          reverbSend: 0.12,
          delaySend: 0,
          events: buildBassEvents(TITLE_BASS, 0.8),
        },
        {
          instrument: 'harpsichord',
          gain: 0.16,
          pan: -0.24,
          reverbSend: 0.68,
          delaySend: 0.38,
          events: sectionBHarpsichord,
        },
        {
          instrument: 'bellChime',
          gain: 0.2,
          pan: 0.22,
          reverbSend: 0.8,
          delaySend: 0.5,
          events: sectionBBells,
        },
      ],
    },
  ],
};
