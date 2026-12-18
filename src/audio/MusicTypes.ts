export const MUSIC_CUE_ID = {
  title: 'title',
  barclayDusk: 'barclay-dusk',
  parkSanctuary: 'park-sanctuary',
  woolworthGothic: 'woolworth-gothic',
} as const;

export type MusicCueId = (typeof MUSIC_CUE_ID)[keyof typeof MUSIC_CUE_ID];

export type RetroInstrumentId =
  | 'harpsichord'
  | 'bellChime'
  | 'ps1Pad'
  | 'twilightKeys'
  | 'cathedralOrgan'
  | 'subBass'
  | 'softKick'
  | 'dustBrush'
  | 'rimTick';

export interface MusicNoteEvent {
  readonly step: number;
  readonly midi: number;
  readonly durationSteps: number;
  readonly velocity?: number;
  readonly pan?: number;
  readonly chance?: number;
}

export interface MusicTrackLayer {
  readonly instrument: RetroInstrumentId;
  readonly gain: number;
  readonly pan?: number;
  readonly reverbSend?: number;
  readonly delaySend?: number;
  readonly events: readonly MusicNoteEvent[];
}

export interface MusicSection {
  readonly name: string;
  readonly bars: number;
  readonly layers: readonly MusicTrackLayer[];
}

export interface MusicTrackDefinition {
  readonly id: MusicCueId;
  readonly title: string;
  readonly bpm: number;
  readonly stepsPerBeat: number;
  readonly swing?: number;
  readonly reverbMix: number;
  readonly delayMix: number;
  readonly airNoiseGain: number;
  readonly sections: readonly MusicSection[];
}

const SEMITONE_BY_LETTER: Readonly<Record<string, number>> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const PITCH_PATTERN = /^([A-Ga-g])([#b]?)(-?\d)$/;

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function note(pitch: string): number {
  const match = PITCH_PATTERN.exec(pitch.trim());
  if (!match) {
    throw new Error(`Invalid musical pitch "${pitch}". Expected format like "D4", "Bb3", "F#5".`);
  }
  const letter = match[1].toUpperCase();
  const accidental = match[2];
  const octave = Number(match[3]);
  const base = SEMITONE_BY_LETTER[letter];
  if (base === undefined || !Number.isInteger(octave)) {
    throw new Error(`Invalid musical pitch "${pitch}".`);
  }
  const offset = accidental === '#' ? 1 : accidental === 'b' ? -1 : 0;
  return (octave + 1) * 12 + base + offset;
}

export function chord(
  step: number,
  pitches: readonly string[],
  durationSteps: number,
  velocity = 0.72,
  strumSteps = 0,
): MusicNoteEvent[] {
  return pitches.map((pitch, idx) => ({
    step: step + idx * strumSteps,
    midi: note(pitch),
    durationSteps: Math.max(1, durationSteps - idx * strumSteps),
    velocity,
  }));
}
