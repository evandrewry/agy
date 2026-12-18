import {
  chord,
  MUSIC_CUE_ID,
  type MusicNoteEvent,
  type MusicTrackDefinition,
  note,
} from '@/audio/MusicTypes';

const STEPS_PER_BAR = 16;

function padChords(chords: readonly (readonly string[])[], velocity: number): MusicNoteEvent[] {
  const events: MusicNoteEvent[] = [];
  chords.forEach((pitches, bar) => {
    events.push(...chord(bar * STEPS_PER_BAR, pitches, 15.5, velocity, 0));
  });
  return events;
}

function arpeggiateKeys(
  patterns: readonly (readonly string[])[],
  velocity: number,
  steps: readonly number[],
): MusicNoteEvent[] {
  const events: MusicNoteEvent[] = [];
  patterns.forEach((pitches, bar) => {
    const base = bar * STEPS_PER_BAR;
    steps.forEach((offset, idx) => {
      const pitch = pitches[idx % pitches.length];
      events.push({
        step: base + offset,
        midi: note(pitch),
        durationSteps: idx % 2 === 0 ? 4 : 3,
        velocity: velocity * (idx === 0 ? 1 : idx % 2 === 0 ? 0.84 : 0.72),
      });
    });
  });
  return events;
}

function walkingBass(
  bars: readonly (readonly [string, string])[],
  velocity: number,
): MusicNoteEvent[] {
  const events: MusicNoteEvent[] = [];
  bars.forEach(([root, fifthOrLead], bar) => {
    const base = bar * STEPS_PER_BAR;
    events.push({ step: base, midi: note(root), durationSteps: 7.5, velocity });
    events.push({
      step: base + 8,
      midi: note(fifthOrLead),
      durationSteps: 5.5,
      velocity: velocity * 0.78,
    });
    events.push({
      step: base + 14,
      midi: note(root),
      durationSteps: 2,
      velocity: velocity * 0.56,
      chance: 0.65,
    });
  });
  return events;
}

function subtleTwilightPulse(
  bars: number,
  includeRim: boolean,
): {
  kick: MusicNoteEvent[];
  brush: MusicNoteEvent[];
  rim: MusicNoteEvent[];
} {
  const kick: MusicNoteEvent[] = [];
  const brush: MusicNoteEvent[] = [];
  const rim: MusicNoteEvent[] = [];
  for (let bar = 0; bar < bars; bar += 1) {
    const base = bar * STEPS_PER_BAR;
    kick.push({ step: base, midi: 36, durationSteps: 2, velocity: 0.66 });
    kick.push({ step: base + 10, midi: 36, durationSteps: 2, velocity: 0.44, chance: 0.8 });
    if (bar % 2 === 1) {
      kick.push({ step: base + 6, midi: 36, durationSteps: 2, velocity: 0.34, chance: 0.6 });
    }
    brush.push({ step: base + 4, midi: 42, durationSteps: 2, velocity: 0.38 });
    brush.push({ step: base + 12, midi: 42, durationSteps: 2, velocity: 0.46 });
    brush.push({ step: base + 8, midi: 42, durationSteps: 1, velocity: 0.24, chance: 0.65 });
    brush.push({ step: base + 14, midi: 42, durationSteps: 1, velocity: 0.22, chance: 0.55 });
    if (includeRim) {
      rim.push({ step: base + 12, midi: 39, durationSteps: 1, velocity: 0.32 });
      if (bar % 4 === 3) {
        rim.push({ step: base + 15, midi: 39, durationSteps: 1, velocity: 0.22, chance: 0.72 });
      }
    }
  }
  return { kick, brush, rim };
}

// Section A: Opening Walk (Dm9 -> Cmaj7 -> Bbmaj7 -> A7sus4) x2
const A_CHORDS: readonly (readonly string[])[] = [
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['C3', 'E3', 'G3', 'B3', 'D4'],
  ['Bb2', 'D3', 'F3', 'A3', 'C4'],
  ['A2', 'D3', 'E3', 'G3'],
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['C3', 'E3', 'G3', 'B3', 'D4'],
  ['Bb2', 'D3', 'F3', 'A3', 'D4'],
  ['A2', 'C#3', 'E3', 'G3'],
];

const A_ARP: readonly (readonly string[])[] = [
  ['D4', 'F4', 'A4', 'C5', 'E5', 'A4'],
  ['C4', 'E4', 'G4', 'B4', 'D5', 'G4'],
  ['Bb3', 'D4', 'F4', 'A4', 'C5', 'F4'],
  ['A3', 'D4', 'E4', 'G4', 'A4', 'E4'],
  ['D4', 'F4', 'A4', 'C5', 'E5', 'C5'],
  ['C4', 'E4', 'G4', 'B4', 'D5', 'B4'],
  ['Bb3', 'D4', 'F4', 'A4', 'D5', 'A4'],
  ['A3', 'E4', 'G4', 'C#5', 'A4', 'E4'],
];

const A_BASS: readonly (readonly [string, string])[] = [
  ['D2', 'A2'],
  ['C2', 'G2'],
  ['Bb1', 'F2'],
  ['A1', 'E2'],
  ['D2', 'A2'],
  ['C2', 'G2'],
  ['Bb1', 'F2'],
  ['A1', 'G2'],
];

const A_HARPSICHORD: MusicNoteEvent[] = [
  { step: 0, midi: note('A4'), durationSteps: 4, velocity: 0.7 },
  { step: 4, midi: note('C5'), durationSteps: 3, velocity: 0.62 },
  { step: 8, midi: note('D5'), durationSteps: 4, velocity: 0.74 },
  { step: 14, midi: note('C5'), durationSteps: 2, velocity: 0.56 },
  { step: 16, midi: note('B4'), durationSteps: 5, velocity: 0.68 },
  { step: 24, midi: note('G4'), durationSteps: 4, velocity: 0.6 },
  { step: 30, midi: note('A4'), durationSteps: 2, velocity: 0.52, chance: 0.78 },
  { step: 32, midi: note('A4'), durationSteps: 4, velocity: 0.66 },
  { step: 36, midi: note('F4'), durationSteps: 4, velocity: 0.58 },
  { step: 42, midi: note('D4'), durationSteps: 4, velocity: 0.54 },
  { step: 48, midi: note('E4'), durationSteps: 6, velocity: 0.64 },
  { step: 58, midi: note('G4'), durationSteps: 4, velocity: 0.52, chance: 0.75 },
  { step: 64, midi: note('A4'), durationSteps: 4, velocity: 0.74 },
  { step: 68, midi: note('E5'), durationSteps: 4, velocity: 0.78 },
  { step: 74, midi: note('D5'), durationSteps: 3, velocity: 0.62 },
  { step: 78, midi: note('C5'), durationSteps: 2, velocity: 0.55 },
  { step: 80, midi: note('D5'), durationSteps: 5, velocity: 0.7 },
  { step: 88, midi: note('B4'), durationSteps: 4, velocity: 0.6 },
  { step: 96, midi: note('A4'), durationSteps: 4, velocity: 0.66 },
  { step: 102, midi: note('C5'), durationSteps: 4, velocity: 0.62 },
  { step: 108, midi: note('D5'), durationSteps: 4, velocity: 0.68 },
  { step: 112, midi: note('C#5'), durationSteps: 6, velocity: 0.62 },
  { step: 120, midi: note('A4'), durationSteps: 6, velocity: 0.58 },
];

const A_BELLS: MusicNoteEvent[] = [
  { step: 0, midi: note('D5'), durationSteps: 8, velocity: 0.48 },
  { step: 20, midi: note('E5'), durationSteps: 7, velocity: 0.42 },
  { step: 38, midi: note('F5'), durationSteps: 8, velocity: 0.44 },
  { step: 54, midi: note('E5'), durationSteps: 6, velocity: 0.36, chance: 0.8 },
  { step: 64, midi: note('A5'), durationSteps: 9, velocity: 0.5 },
  { step: 84, midi: note('G5'), durationSteps: 7, velocity: 0.44 },
  { step: 100, midi: note('F5'), durationSteps: 8, velocity: 0.46 },
  { step: 116, midi: note('E5'), durationSteps: 8, velocity: 0.42 },
];

// Section B: Streetlight Bloom (Gm9 -> C9 -> Fmaj7 -> Dm9 -> Em7b5 -> A7 -> Dm9 -> A7sus4)
const B_CHORDS: readonly (readonly string[])[] = [
  ['G2', 'Bb2', 'D3', 'F3', 'A3'],
  ['C3', 'E3', 'G3', 'Bb3', 'D4'],
  ['F2', 'A2', 'C3', 'E3', 'G3'],
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['E3', 'G3', 'Bb3', 'D4'],
  ['A2', 'C#3', 'E3', 'G3'],
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['A2', 'D3', 'E3', 'G3'],
];

const B_ARP: readonly (readonly string[])[] = [
  ['G3', 'Bb3', 'D4', 'F4', 'A4', 'D4'],
  ['C4', 'E4', 'G4', 'Bb4', 'D5', 'G4'],
  ['F3', 'A3', 'C4', 'E4', 'G4', 'C4'],
  ['D4', 'F4', 'A4', 'C5', 'E5', 'A4'],
  ['E4', 'G4', 'Bb4', 'D5', 'G4', 'Bb4'],
  ['A3', 'C#4', 'E4', 'G4', 'Bb4', 'E4'],
  ['D4', 'F4', 'A4', 'C5', 'F5', 'C5'],
  ['A3', 'D4', 'E4', 'G4', 'A4', 'D4'],
];

const B_BASS: readonly (readonly [string, string])[] = [
  ['G1', 'D2'],
  ['C2', 'G2'],
  ['F1', 'C2'],
  ['D2', 'A2'],
  ['E1', 'Bb1'],
  ['A1', 'E2'],
  ['D2', 'A2'],
  ['A1', 'G2'],
];

const B_BELLS: MusicNoteEvent[] = [
  { step: 0, midi: note('Bb5'), durationSteps: 6, velocity: 0.62 },
  { step: 8, midi: note('A5'), durationSteps: 5, velocity: 0.54 },
  { step: 16, midi: note('G5'), durationSteps: 6, velocity: 0.6 },
  { step: 24, midi: note('E5'), durationSteps: 5, velocity: 0.5 },
  { step: 32, midi: note('A5'), durationSteps: 8, velocity: 0.64 },
  { step: 42, midi: note('G5'), durationSteps: 4, velocity: 0.48, chance: 0.85 },
  { step: 48, midi: note('F5'), durationSteps: 6, velocity: 0.6 },
  { step: 56, midi: note('E5'), durationSteps: 5, velocity: 0.52 },
  { step: 64, midi: note('G5'), durationSteps: 6, velocity: 0.58 },
  { step: 72, midi: note('F5'), durationSteps: 5, velocity: 0.52 },
  { step: 80, midi: note('E5'), durationSteps: 6, velocity: 0.62 },
  { step: 88, midi: note('C#5'), durationSteps: 5, velocity: 0.54 },
  { step: 96, midi: note('D5'), durationSteps: 8, velocity: 0.66 },
  { step: 106, midi: note('A5'), durationSteps: 5, velocity: 0.48, chance: 0.78 },
  { step: 112, midi: note('G5'), durationSteps: 6, velocity: 0.58 },
  { step: 120, midi: note('E5'), durationSteps: 6, velocity: 0.5 },
];

const B_PULSE = subtleTwilightPulse(8, true);

// Section C: Skyline Lift (Bbmaj7 -> C6 -> Dm9 -> Am7 -> Bbmaj7 -> C -> Asus4 -> A7)
const C_CHORDS: readonly (readonly string[])[] = [
  ['Bb2', 'D3', 'F3', 'A3', 'C4'],
  ['C3', 'E3', 'G3', 'A3', 'D4'],
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['A2', 'C3', 'E3', 'G3', 'B3'],
  ['Bb2', 'D3', 'F3', 'A3', 'D4'],
  ['C3', 'E3', 'G3', 'C4', 'E4'],
  ['A2', 'D3', 'E3', 'A3'],
  ['A2', 'C#3', 'E3', 'G3'],
];

const C_BASS: readonly (readonly [string, string])[] = [
  ['Bb1', 'F2'],
  ['C2', 'G2'],
  ['D2', 'A2'],
  ['A1', 'E2'],
  ['Bb1', 'F2'],
  ['C2', 'G2'],
  ['A1', 'D2'],
  ['A1', 'G2'],
];

const C_HARPSICHORD: MusicNoteEvent[] = arpeggiateKeys(
  [
    ['D4', 'F4', 'A4', 'C5', 'A4', 'F4'],
    ['E4', 'G4', 'A4', 'C5', 'G4', 'E4'],
    ['F4', 'A4', 'C5', 'E5', 'C5', 'A4'],
    ['E4', 'G4', 'B4', 'C5', 'G4', 'E4'],
    ['D4', 'F4', 'A4', 'D5', 'A4', 'F4'],
    ['E4', 'G4', 'C5', 'E5', 'C5', 'G4'],
    ['E4', 'A4', 'D5', 'E5', 'A4', 'E4'],
    ['E4', 'G4', 'C#5', 'E5', 'C#5', 'A4'],
  ],
  0.54,
  [0, 2, 4, 8, 10, 12],
);

const C_BELLS: MusicNoteEvent[] = [
  { step: 0, midi: note('F6'), durationSteps: 8, velocity: 0.56 },
  { step: 10, midi: note('E6'), durationSteps: 4, velocity: 0.46 },
  { step: 16, midi: note('D6'), durationSteps: 8, velocity: 0.58 },
  { step: 28, midi: note('C6'), durationSteps: 4, velocity: 0.44, chance: 0.85 },
  { step: 32, midi: note('E6'), durationSteps: 8, velocity: 0.62 },
  { step: 42, midi: note('D6'), durationSteps: 4, velocity: 0.48 },
  { step: 48, midi: note('C6'), durationSteps: 8, velocity: 0.56 },
  { step: 60, midi: note('B5'), durationSteps: 4, velocity: 0.42 },
  { step: 64, midi: note('D6'), durationSteps: 8, velocity: 0.6 },
  { step: 74, midi: note('C6'), durationSteps: 4, velocity: 0.48 },
  { step: 80, midi: note('E6'), durationSteps: 8, velocity: 0.64 },
  { step: 92, midi: note('G6'), durationSteps: 4, velocity: 0.4, chance: 0.68 },
  { step: 96, midi: note('E6'), durationSteps: 6, velocity: 0.58 },
  { step: 104, midi: note('D6'), durationSteps: 6, velocity: 0.52 },
  { step: 112, midi: note('C#6'), durationSteps: 10, velocity: 0.56 },
  { step: 124, midi: note('A5'), durationSteps: 4, velocity: 0.42 },
];

const C_PULSE = subtleTwilightPulse(8, false);

// Section D: Alleyway Mist Breather (Dm9 -> Gm7/D -> C/D -> Dm9) x2, no drums
const D_CHORDS: readonly (readonly string[])[] = [
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['D3', 'G3', 'Bb3', 'F4'],
  ['D3', 'G3', 'C4', 'E4'],
  ['D3', 'F3', 'A3', 'C4'],
  ['D3', 'F3', 'A3', 'C4', 'E4'],
  ['D3', 'G3', 'Bb3', 'D4'],
  ['D3', 'G3', 'C4', 'E4'],
  ['A2', 'D3', 'E3', 'G3'],
];

const D_KEYS: MusicNoteEvent[] = [
  { step: 0, midi: note('A4'), durationSteps: 6, velocity: 0.48 },
  { step: 8, midi: note('E4'), durationSteps: 6, velocity: 0.4 },
  { step: 20, midi: note('Bb4'), durationSteps: 6, velocity: 0.46 },
  { step: 34, midi: note('G4'), durationSteps: 7, velocity: 0.44 },
  { step: 48, midi: note('F4'), durationSteps: 8, velocity: 0.46 },
  { step: 64, midi: note('C5'), durationSteps: 6, velocity: 0.48 },
  { step: 74, midi: note('A4'), durationSteps: 5, velocity: 0.38, chance: 0.78 },
  { step: 84, midi: note('G4'), durationSteps: 6, velocity: 0.44 },
  { step: 98, midi: note('E4'), durationSteps: 7, velocity: 0.42 },
  { step: 112, midi: note('D4'), durationSteps: 10, velocity: 0.46 },
  { step: 124, midi: note('E4'), durationSteps: 4, velocity: 0.32, chance: 0.7 },
];

const D_BELLS: MusicNoteEvent[] = [
  { step: 4, midi: note('D5'), durationSteps: 10, velocity: 0.4 },
  { step: 28, midi: note('F5'), durationSteps: 8, velocity: 0.36, chance: 0.75 },
  { step: 52, midi: note('A5'), durationSteps: 9, velocity: 0.42 },
  { step: 80, midi: note('G5'), durationSteps: 10, velocity: 0.38 },
  { step: 108, midi: note('E5'), durationSteps: 10, velocity: 0.4 },
];

const D_BASS: readonly (readonly [string, string])[] = [
  ['D2', 'D2'],
  ['D2', 'G2'],
  ['D2', 'C2'],
  ['D2', 'A1'],
  ['D2', 'D2'],
  ['D2', 'Bb1'],
  ['D2', 'C2'],
  ['A1', 'E2'],
];

export const barclayDuskTrack: MusicTrackDefinition = {
  id: MUSIC_CUE_ID.barclayDusk,
  title: 'Ten Barclay Twilight',
  bpm: 78,
  stepsPerBeat: 4,
  swing: 0.06,
  reverbMix: 0.42,
  delayMix: 0.2,
  airNoiseGain: 0.011,
  sections: [
    {
      name: 'Opening Walk',
      bars: 8,
      layers: [
        {
          instrument: 'ps1Pad',
          gain: 0.22,
          reverbSend: 0.65,
          delaySend: 0.12,
          events: padChords(A_CHORDS, 0.66),
        },
        {
          instrument: 'twilightKeys',
          gain: 0.24,
          pan: -0.18,
          reverbSend: 0.42,
          delaySend: 0.24,
          events: arpeggiateKeys(A_ARP, 0.64, [0, 3, 6, 8, 11, 14]),
        },
        {
          instrument: 'subBass',
          gain: 0.32,
          reverbSend: 0.08,
          delaySend: 0,
          events: walkingBass(A_BASS, 0.8),
        },
        {
          instrument: 'harpsichord',
          gain: 0.18,
          pan: 0.2,
          reverbSend: 0.56,
          delaySend: 0.32,
          events: A_HARPSICHORD,
        },
        {
          instrument: 'bellChime',
          gain: 0.16,
          pan: -0.26,
          reverbSend: 0.72,
          delaySend: 0.44,
          events: A_BELLS,
        },
      ],
    },
    {
      name: 'Streetlight Bloom',
      bars: 8,
      layers: [
        {
          instrument: 'ps1Pad',
          gain: 0.24,
          reverbSend: 0.66,
          delaySend: 0.14,
          events: padChords(B_CHORDS, 0.72),
        },
        {
          instrument: 'twilightKeys',
          gain: 0.26,
          pan: -0.16,
          reverbSend: 0.45,
          delaySend: 0.26,
          events: arpeggiateKeys(B_ARP, 0.68, [0, 2, 4, 8, 10, 12]),
        },
        {
          instrument: 'subBass',
          gain: 0.34,
          reverbSend: 0.08,
          delaySend: 0,
          events: walkingBass(B_BASS, 0.84),
        },
        {
          instrument: 'bellChime',
          gain: 0.21,
          pan: 0.22,
          reverbSend: 0.68,
          delaySend: 0.42,
          events: B_BELLS,
        },
        {
          instrument: 'softKick',
          gain: 0.26,
          reverbSend: 0.12,
          delaySend: 0,
          events: B_PULSE.kick,
        },
        {
          instrument: 'dustBrush',
          gain: 0.14,
          pan: 0.12,
          reverbSend: 0.34,
          delaySend: 0.08,
          events: B_PULSE.brush,
        },
        {
          instrument: 'rimTick',
          gain: 0.1,
          pan: -0.14,
          reverbSend: 0.42,
          delaySend: 0.26,
          events: B_PULSE.rim,
        },
      ],
    },
    {
      name: 'Skyline Lift',
      bars: 8,
      layers: [
        {
          instrument: 'ps1Pad',
          gain: 0.28,
          reverbSend: 0.72,
          delaySend: 0.16,
          events: padChords(C_CHORDS, 0.78),
        },
        {
          instrument: 'harpsichord',
          gain: 0.17,
          pan: -0.22,
          reverbSend: 0.54,
          delaySend: 0.34,
          events: C_HARPSICHORD,
        },
        {
          instrument: 'subBass',
          gain: 0.34,
          reverbSend: 0.08,
          delaySend: 0,
          events: walkingBass(C_BASS, 0.82),
        },
        {
          instrument: 'bellChime',
          gain: 0.22,
          pan: 0.26,
          reverbSend: 0.76,
          delaySend: 0.46,
          events: C_BELLS,
        },
        {
          instrument: 'softKick',
          gain: 0.24,
          reverbSend: 0.12,
          delaySend: 0,
          events: C_PULSE.kick,
        },
        {
          instrument: 'dustBrush',
          gain: 0.12,
          pan: -0.1,
          reverbSend: 0.34,
          delaySend: 0.08,
          events: C_PULSE.brush,
        },
      ],
    },
    {
      name: 'Alleyway Mist',
      bars: 8,
      layers: [
        {
          instrument: 'ps1Pad',
          gain: 0.27,
          reverbSend: 0.78,
          delaySend: 0.18,
          events: padChords(D_CHORDS, 0.7),
        },
        {
          instrument: 'twilightKeys',
          gain: 0.22,
          pan: 0.12,
          reverbSend: 0.62,
          delaySend: 0.36,
          events: D_KEYS,
        },
        {
          instrument: 'bellChime',
          gain: 0.17,
          pan: -0.24,
          reverbSend: 0.82,
          delaySend: 0.5,
          events: D_BELLS,
        },
        {
          instrument: 'subBass',
          gain: 0.26,
          reverbSend: 0.1,
          delaySend: 0,
          events: walkingBass(D_BASS, 0.7),
        },
      ],
    },
  ],
};
