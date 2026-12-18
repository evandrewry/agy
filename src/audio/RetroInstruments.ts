import type { RetroInstrumentId } from '@/audio/MusicTypes';

export interface VoiceDestinations {
  readonly dry: AudioNode;
  readonly reverbSend: AudioNode;
  readonly delaySend: AudioNode;
  readonly noiseBuffer: AudioBuffer;
}

export interface RetroVoiceParams {
  readonly instrument: RetroInstrumentId;
  readonly frequency: number;
  readonly startTime: number;
  readonly duration: number;
  readonly gain: number;
  readonly pan?: number;
  readonly reverbSend?: number;
  readonly delaySend?: number;
}

const MIN_FREQ = 20;
const MIN_DURATION = 0.015;
const ENV_FLOOR = 0.0001;

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampPositive(value: number, min: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, value);
}

/**
 * Generates a deterministic stereo impulse response simulating a warm late-90s
 * PS1 SPU stone/canyon reverb with distinct early reflections and damped tail.
 */
export function createImpulseResponseBuffer(
  ctx: AudioContext,
  durationSec = 2.6,
  decay = 2.8,
): AudioBuffer {
  const sampleRate = clampPositive(ctx.sampleRate, 22050);
  const length = Math.max(128, Math.floor(sampleRate * clampPositive(durationSec, 0.25)));
  const buffer = ctx.createBuffer(2, length, sampleRate);
  const rng = mulberry32(0x10ba2c1a);

  const earlyTapsMs = [18, 37, 61, 93] as const;
  const earlyGains = [0.42, 0.31, 0.24, 0.17] as const;

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    let lpState = 0;

    for (let i = 0; i < length; i += 1) {
      const progress = i / length;
      const white = rng() * 2 - 1;
      const dampingAlpha = 0.26 - progress * 0.16;
      lpState += dampingAlpha * (white - lpState);
      const env = Math.pow(1 - progress, decay);
      data[i] = lpState * env * 0.58;
    }

    const offsetMs = ch === 0 ? 0 : 4;
    for (let t = 0; t < earlyTapsMs.length; t += 1) {
      const tapIndex = Math.floor(((earlyTapsMs[t] + offsetMs) / 1000) * sampleRate);
      if (tapIndex >= 0 && tapIndex < length) {
        data[tapIndex] += earlyGains[t] * (ch === 0 ? 1 : -0.92);
      }
    }
  }

  return buffer;
}

/**
 * Generates a deterministic warm pink-filtered noise buffer for pluck clicks,
 * brushed twilight percussion, and subtle ambient vinyl/air floor.
 */
export function createLoFiNoiseBuffer(ctx: AudioContext, durationSec = 3.0): AudioBuffer {
  const sampleRate = clampPositive(ctx.sampleRate, 22050);
  const length = Math.max(128, Math.floor(sampleRate * clampPositive(durationSec, 0.25)));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  const rng = mulberry32(0x50113d07);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = rng() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    const pink = (b0 + b1 + b2 + white * 0.08) * 1.45;
    data[i] = Math.max(-1, Math.min(1, pink));
  }

  return buffer;
}

/**
 * Generates a subtle PS1 DAC quantization + warm soft-clip transfer curve.
 */
export function createBitcrushCurve(bits = 10.5, samples = 2048): Float32Array<ArrayBuffer> {
  const count = Math.max(16, Math.floor(samples));
  const curve = new Float32Array(new ArrayBuffer(count * Float32Array.BYTES_PER_ELEMENT));
  const levels = Math.pow(2, Math.max(4, bits) - 1);

  for (let i = 0; i < count; i += 1) {
    const x = (i * 2) / (count - 1) - 1;
    const soft = Math.tanh(x * 1.15) / Math.tanh(1.15);
    const quantized = Math.round(soft * levels) / levels;
    curve[i] = soft * 0.45 + quantized * 0.55;
  }

  return curve;
}

interface VoiceGraphHandle {
  readonly output: GainNode;
  readonly nodes: AudioNode[];
  readonly sources: AudioScheduledSourceNode[];
}

function createVoiceBus(
  ctx: AudioContext,
  destinations: VoiceDestinations,
  pan: number,
  reverbSend: number,
  delaySend: number,
): VoiceGraphHandle {
  const output = ctx.createGain();
  const nodes: AudioNode[] = [output];
  const sources: AudioScheduledSourceNode[] = [];

  let dryTarget: AudioNode = output;
  if (Math.abs(pan) > 0.001 && typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    output.connect(panner);
    panner.connect(destinations.dry);
    nodes.push(panner);
    dryTarget = panner;
  } else {
    output.connect(destinations.dry);
  }

  if (reverbSend > 0.001) {
    const rev = ctx.createGain();
    rev.gain.value = Math.min(1, reverbSend);
    dryTarget.connect(rev);
    rev.connect(destinations.reverbSend);
    nodes.push(rev);
  }

  if (delaySend > 0.001) {
    const del = ctx.createGain();
    del.gain.value = Math.min(1, delaySend);
    dryTarget.connect(del);
    del.connect(destinations.delaySend);
    nodes.push(del);
  }

  return { output, nodes, sources };
}

function attachCleanup(handle: VoiceGraphHandle, primarySource: AudioScheduledSourceNode): void {
  primarySource.onended = () => {
    for (const node of handle.nodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore nodes already disconnected during teardown.
      }
    }
  };
}

function shapeEnvelope(
  gainParam: AudioParam,
  startTime: number,
  peak: number,
  attack: number,
  holdUntil: number,
  release: number,
): number {
  const safePeak = clampPositive(peak, ENV_FLOOR);
  const safeAttack = Math.max(0.003, attack);
  const safeRelease = Math.max(0.012, release);
  const endTime = Math.max(startTime + safeAttack + 0.01, holdUntil) + safeRelease;

  gainParam.setValueAtTime(ENV_FLOOR, startTime);
  gainParam.linearRampToValueAtTime(safePeak, startTime + safeAttack);
  if (holdUntil > startTime + safeAttack) {
    gainParam.exponentialRampToValueAtTime(Math.max(ENV_FLOOR, safePeak * 0.62), holdUntil);
  }
  gainParam.exponentialRampToValueAtTime(
    ENV_FLOOR,
    Math.max(startTime + safeAttack + 0.015, endTime - 0.006),
  );
  gainParam.linearRampToValueAtTime(0, endTime);
  return endTime;
}

function playHarpsichord(
  ctx: AudioContext,
  handle: VoiceGraphHandle,
  noiseBuffer: AudioBuffer,
  freq: number,
  start: number,
  duration: number,
  gain: number,
): void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 1.6;
  filter.frequency.setValueAtTime(3800, start);
  filter.frequency.exponentialRampToValueAtTime(850, start + Math.max(0.08, duration * 0.8));

  const env = ctx.createGain();
  const endTime = shapeEnvelope(
    env.gain,
    start,
    gain,
    0.005,
    start + duration * 0.25,
    duration * 0.72 + 0.16,
  );

  const oscMain = ctx.createOscillator();
  oscMain.type = 'sawtooth';
  oscMain.frequency.setValueAtTime(freq, start);

  const oscOctave = ctx.createOscillator();
  oscOctave.type = 'triangle';
  oscOctave.frequency.setValueAtTime(Math.min(12000, freq * 2), start);
  oscOctave.detune.setValueAtTime(4, start);

  const octaveGain = ctx.createGain();
  octaveGain.gain.value = 0.42;

  const clickSource = ctx.createBufferSource();
  clickSource.buffer = noiseBuffer;
  const clickFilter = ctx.createBiquadFilter();
  clickFilter.type = 'bandpass';
  clickFilter.frequency.setValueAtTime(Math.min(4600, freq * 4), start);
  clickFilter.Q.value = 2.0;
  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(gain * 0.28, start);
  clickGain.gain.exponentialRampToValueAtTime(ENV_FLOOR, start + 0.01);
  clickGain.gain.linearRampToValueAtTime(0, start + 0.014);

  oscMain.connect(filter);
  oscOctave.connect(octaveGain);
  octaveGain.connect(filter);
  clickSource.connect(clickFilter);
  clickFilter.connect(clickGain);
  clickGain.connect(filter);

  filter.connect(env);
  env.connect(handle.output);

  handle.nodes.push(
    oscMain,
    oscOctave,
    octaveGain,
    clickSource,
    clickFilter,
    clickGain,
    filter,
    env,
  );
  handle.sources.push(oscMain, oscOctave, clickSource);

  oscMain.start(start);
  oscOctave.start(start);
  clickSource.start(start);
  oscMain.stop(endTime + 0.02);
  oscOctave.stop(endTime + 0.02);
  clickSource.stop(start + 0.018);

  attachCleanup(handle, oscMain);
}

function playBellChime(
  ctx: AudioContext,
  handle: VoiceGraphHandle,
  freq: number,
  start: number,
  duration: number,
  gain: number,
): void {
  const carrier = ctx.createOscillator();
  carrier.type = 'sine';
  carrier.frequency.setValueAtTime(freq, start);

  const mod = ctx.createOscillator();
  mod.type = 'sine';
  mod.frequency.setValueAtTime(Math.min(12000, freq * 2), start);

  const modGain = ctx.createGain();
  modGain.gain.setValueAtTime(Math.max(20, freq * 0.85), start);
  modGain.gain.exponentialRampToValueAtTime(ENV_FLOOR, start + Math.max(0.18, duration * 0.55));

  const shimmer = ctx.createOscillator();
  shimmer.type = 'sine';
  shimmer.frequency.setValueAtTime(Math.min(12000, freq * 2), start);
  shimmer.detune.setValueAtTime(5, start);

  const shimmerGain = ctx.createGain();
  shimmerGain.gain.value = 0.24;

  const env = ctx.createGain();
  const tail = Math.max(0.9, duration * 1.15);
  const endTime = start + tail;
  env.gain.setValueAtTime(ENV_FLOOR, start);
  env.gain.linearRampToValueAtTime(clampPositive(gain, ENV_FLOOR), start + 0.012);
  env.gain.exponentialRampToValueAtTime(ENV_FLOOR, endTime - 0.008);
  env.gain.linearRampToValueAtTime(0, endTime);

  mod.connect(modGain);
  modGain.connect(carrier.frequency);
  carrier.connect(env);
  shimmer.connect(shimmerGain);
  shimmerGain.connect(env);
  env.connect(handle.output);

  handle.nodes.push(carrier, mod, modGain, shimmer, shimmerGain, env);
  handle.sources.push(carrier, mod, shimmer);

  carrier.start(start);
  mod.start(start);
  shimmer.start(start);
  carrier.stop(endTime + 0.02);
  mod.stop(endTime + 0.02);
  shimmer.stop(endTime + 0.02);

  attachCleanup(handle, carrier);
}

function playPs1Pad(
  ctx: AudioContext,
  handle: VoiceGraphHandle,
  freq: number,
  start: number,
  duration: number,
  gain: number,
): void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 0.7;
  const swellPeak = start + Math.min(duration * 0.45, 1.4);
  const endTime = start + Math.max(duration, 0.8) + 1.2;

  filter.frequency.setValueAtTime(950, start);
  filter.frequency.linearRampToValueAtTime(1450, swellPeak);
  filter.frequency.linearRampToValueAtTime(780, endTime);

  const env = ctx.createGain();
  const attack = Math.min(0.45, Math.max(0.08, duration * 0.25));
  const releaseStart = Math.max(start + attack + 0.05, start + duration);
  env.gain.setValueAtTime(ENV_FLOOR, start);
  env.gain.linearRampToValueAtTime(clampPositive(gain, ENV_FLOOR), start + attack);
  env.gain.setValueAtTime(clampPositive(gain * 0.94, ENV_FLOOR), releaseStart);
  env.gain.exponentialRampToValueAtTime(ENV_FLOOR, endTime - 0.01);
  env.gain.linearRampToValueAtTime(0, endTime);

  const oscA = ctx.createOscillator();
  oscA.type = 'sawtooth';
  oscA.frequency.setValueAtTime(freq, start);
  oscA.detune.setValueAtTime(-9, start);

  const oscB = ctx.createOscillator();
  oscB.type = 'sawtooth';
  oscB.frequency.setValueAtTime(freq, start);
  oscB.detune.setValueAtTime(9, start);

  const oscSub = ctx.createOscillator();
  oscSub.type = 'triangle';
  oscSub.frequency.setValueAtTime(Math.max(MIN_FREQ, freq * 0.5), start);
  const subGain = ctx.createGain();
  subGain.gain.value = 0.34;

  const mixGain = ctx.createGain();
  mixGain.gain.value = 0.38;

  oscA.connect(mixGain);
  oscB.connect(mixGain);
  oscSub.connect(subGain);
  subGain.connect(mixGain);
  mixGain.connect(filter);
  filter.connect(env);
  env.connect(handle.output);

  handle.nodes.push(oscA, oscB, oscSub, subGain, mixGain, filter, env);
  handle.sources.push(oscA, oscB, oscSub);

  oscA.start(start);
  oscB.start(start);
  oscSub.start(start);
  oscA.stop(endTime + 0.03);
  oscB.stop(endTime + 0.03);
  oscSub.stop(endTime + 0.03);

  attachCleanup(handle, oscA);
}

function playTwilightKeys(
  ctx: AudioContext,
  handle: VoiceGraphHandle,
  freq: number,
  start: number,
  duration: number,
  gain: number,
): void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1800, start);
  filter.Q.value = 0.5;

  const env = ctx.createGain();
  const endTime = shapeEnvelope(
    env.gain,
    start,
    gain,
    0.008,
    start + duration * 0.32,
    Math.max(0.28, duration * 0.65),
  );

  const oscFund = ctx.createOscillator();
  oscFund.type = 'sine';
  oscFund.frequency.setValueAtTime(freq, start);

  const oscTine = ctx.createOscillator();
  oscTine.type = 'triangle';
  oscTine.frequency.setValueAtTime(Math.min(12000, freq * 2), start);
  const tineGain = ctx.createGain();
  tineGain.gain.setValueAtTime(0.32, start);
  tineGain.gain.exponentialRampToValueAtTime(ENV_FLOOR, start + Math.max(0.14, duration * 0.45));

  oscFund.connect(filter);
  oscTine.connect(tineGain);
  tineGain.connect(filter);
  filter.connect(env);
  env.connect(handle.output);

  handle.nodes.push(oscFund, oscTine, tineGain, filter, env);
  handle.sources.push(oscFund, oscTine);

  oscFund.start(start);
  oscTine.start(start);
  oscFund.stop(endTime + 0.02);
  oscTine.stop(endTime + 0.02);

  attachCleanup(handle, oscFund);
}

function playCathedralOrgan(
  ctx: AudioContext,
  handle: VoiceGraphHandle,
  freq: number,
  start: number,
  duration: number,
  gain: number,
): void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1150, start);
  filter.Q.value = 0.8;

  const env = ctx.createGain();
  const attack = 0.14;
  const release = 0.65;
  const releaseStart = Math.max(start + attack + 0.05, start + duration);
  const endTime = releaseStart + release;
  env.gain.setValueAtTime(ENV_FLOOR, start);
  env.gain.linearRampToValueAtTime(clampPositive(gain, ENV_FLOOR), start + attack);
  env.gain.setValueAtTime(clampPositive(gain * 0.92, ENV_FLOOR), releaseStart);
  env.gain.exponentialRampToValueAtTime(ENV_FLOOR, endTime - 0.01);
  env.gain.linearRampToValueAtTime(0, endTime);

  const osc8 = ctx.createOscillator();
  osc8.type = 'triangle';
  osc8.frequency.setValueAtTime(freq, start);

  const osc4 = ctx.createOscillator();
  osc4.type = 'sine';
  osc4.frequency.setValueAtTime(Math.min(10000, freq * 2), start);
  const g4 = ctx.createGain();
  g4.gain.value = 0.36;

  const osc223 = ctx.createOscillator();
  osc223.type = 'sine';
  osc223.frequency.setValueAtTime(Math.min(10000, freq * 3), start);
  const g223 = ctx.createGain();
  g223.gain.value = 0.18;

  const oscReed = ctx.createOscillator();
  oscReed.type = 'sawtooth';
  oscReed.frequency.setValueAtTime(freq, start);
  oscReed.detune.setValueAtTime(-3, start);
  const gReed = ctx.createGain();
  gReed.gain.value = 0.16;

  const sumGain = ctx.createGain();
  sumGain.gain.value = 0.56;

  osc8.connect(sumGain);
  osc4.connect(g4);
  g4.connect(sumGain);
  osc223.connect(g223);
  g223.connect(sumGain);
  oscReed.connect(gReed);
  gReed.connect(sumGain);
  sumGain.connect(filter);
  filter.connect(env);
  env.connect(handle.output);

  handle.nodes.push(osc8, osc4, g4, osc223, g223, oscReed, gReed, sumGain, filter, env);
  handle.sources.push(osc8, osc4, osc223, oscReed);

  osc8.start(start);
  osc4.start(start);
  osc223.start(start);
  oscReed.start(start);
  osc8.stop(endTime + 0.02);
  osc4.stop(endTime + 0.02);
  osc223.stop(endTime + 0.02);
  oscReed.stop(endTime + 0.02);

  attachCleanup(handle, osc8);
}

function playSubBass(
  ctx: AudioContext,
  handle: VoiceGraphHandle,
  freq: number,
  start: number,
  duration: number,
  gain: number,
): void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(520, start);
  filter.frequency.exponentialRampToValueAtTime(260, start + Math.max(0.18, duration * 0.8));

  const env = ctx.createGain();
  const endTime = shapeEnvelope(
    env.gain,
    start,
    gain,
    0.024,
    start + duration * 0.72,
    Math.max(0.16, duration * 0.25),
  );

  const oscTri = ctx.createOscillator();
  oscTri.type = 'triangle';
  oscTri.frequency.setValueAtTime(freq, start);

  const oscSaw = ctx.createOscillator();
  oscSaw.type = 'sawtooth';
  oscSaw.frequency.setValueAtTime(freq, start);
  const sawGain = ctx.createGain();
  sawGain.gain.value = 0.22;

  oscTri.connect(filter);
  oscSaw.connect(sawGain);
  sawGain.connect(filter);
  filter.connect(env);
  env.connect(handle.output);

  handle.nodes.push(oscTri, oscSaw, sawGain, filter, env);
  handle.sources.push(oscTri, oscSaw);

  oscTri.start(start);
  oscSaw.start(start);
  oscTri.stop(endTime + 0.02);
  oscSaw.stop(endTime + 0.02);

  attachCleanup(handle, oscTri);
}

function playSoftKick(
  ctx: AudioContext,
  handle: VoiceGraphHandle,
  start: number,
  gain: number,
): void {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(112, start);
  osc.frequency.exponentialRampToValueAtTime(42, start + 0.14);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(240, start);

  const env = ctx.createGain();
  const endTime = start + 0.24;
  env.gain.setValueAtTime(ENV_FLOOR, start);
  env.gain.linearRampToValueAtTime(clampPositive(gain, ENV_FLOOR), start + 0.008);
  env.gain.exponentialRampToValueAtTime(ENV_FLOOR, endTime - 0.006);
  env.gain.linearRampToValueAtTime(0, endTime);

  osc.connect(filter);
  filter.connect(env);
  env.connect(handle.output);

  handle.nodes.push(osc, filter, env);
  handle.sources.push(osc);

  osc.start(start);
  osc.stop(endTime + 0.015);
  attachCleanup(handle, osc);
}

function playDustBrush(
  ctx: AudioContext,
  handle: VoiceGraphHandle,
  noiseBuffer: AudioBuffer,
  start: number,
  duration: number,
  gain: number,
): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2100, start);
  filter.Q.value = 0.8;

  const env = ctx.createGain();
  const endTime = start + Math.min(0.24, Math.max(0.08, duration * 0.55));
  env.gain.setValueAtTime(ENV_FLOOR, start);
  env.gain.linearRampToValueAtTime(clampPositive(gain, ENV_FLOOR), start + 0.012);
  env.gain.exponentialRampToValueAtTime(ENV_FLOOR, endTime - 0.006);
  env.gain.linearRampToValueAtTime(0, endTime);

  src.connect(filter);
  filter.connect(env);
  env.connect(handle.output);

  handle.nodes.push(src, filter, env);
  handle.sources.push(src);

  src.start(start);
  src.stop(endTime + 0.015);
  attachCleanup(handle, src);
}

function playRimTick(
  ctx: AudioContext,
  handle: VoiceGraphHandle,
  noiseBuffer: AudioBuffer,
  start: number,
  gain: number,
): void {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(620, start);
  osc.frequency.exponentialRampToValueAtTime(260, start + 0.045);

  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1750, start);
  filter.Q.value = 3.2;

  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.4;

  const env = ctx.createGain();
  const endTime = start + 0.09;
  env.gain.setValueAtTime(ENV_FLOOR, start);
  env.gain.linearRampToValueAtTime(clampPositive(gain, ENV_FLOOR), start + 0.004);
  env.gain.exponentialRampToValueAtTime(ENV_FLOOR, endTime - 0.006);
  env.gain.linearRampToValueAtTime(0, endTime);

  osc.connect(env);
  src.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(env);
  env.connect(handle.output);

  handle.nodes.push(osc, src, filter, noiseGain, env);
  handle.sources.push(osc, src);

  osc.start(start);
  src.start(start);
  osc.stop(endTime + 0.015);
  src.stop(endTime + 0.015);
  attachCleanup(handle, osc);
}

export function triggerRetroVoice(
  ctx: AudioContext,
  destinations: VoiceDestinations,
  params: RetroVoiceParams,
): void {
  const freq = clampPositive(params.frequency, MIN_FREQ);
  const start = clampPositive(params.startTime, 0);
  const duration = clampPositive(params.duration, MIN_DURATION);
  const gain = clampPositive(params.gain, ENV_FLOOR);

  const handle = createVoiceBus(
    ctx,
    destinations,
    params.pan ?? 0,
    params.reverbSend ?? 0.35,
    params.delaySend ?? 0,
  );

  switch (params.instrument) {
    case 'harpsichord':
      playHarpsichord(ctx, handle, destinations.noiseBuffer, freq, start, duration, gain);
      break;
    case 'bellChime':
      playBellChime(ctx, handle, freq, start, duration, gain);
      break;
    case 'ps1Pad':
      playPs1Pad(ctx, handle, freq, start, duration, gain);
      break;
    case 'twilightKeys':
      playTwilightKeys(ctx, handle, freq, start, duration, gain);
      break;
    case 'cathedralOrgan':
      playCathedralOrgan(ctx, handle, freq, start, duration, gain);
      break;
    case 'subBass':
      playSubBass(ctx, handle, freq, start, duration, gain);
      break;
    case 'softKick':
      playSoftKick(ctx, handle, start, gain);
      break;
    case 'dustBrush':
      playDustBrush(ctx, handle, destinations.noiseBuffer, start, duration, gain);
      break;
    case 'rimTick':
      playRimTick(ctx, handle, destinations.noiseBuffer, start, gain);
      break;
  }
}
