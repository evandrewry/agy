import {
  midiToFreq,
  type MusicCueId,
  type MusicNoteEvent,
  type MusicSection,
  type MusicTrackDefinition,
} from '@/audio/MusicTypes';
import {
  createBitcrushCurve,
  createImpulseResponseBuffer,
  createLoFiNoiseBuffer,
  triggerRetroVoice,
  type VoiceDestinations,
} from '@/audio/RetroInstruments';
import { getMusicTrack } from '@/audio/tracks';

const SCHEDULER_INTERVAL_MS = 50;
const LOOKAHEAD_SEC = 0.14;
const CATCHUP_THRESHOLD_SEC = 0.3;
const PLAYING_LOWPASS_HZ = 4400;
const PAUSED_LOWPASS_HZ = 780;
const PLAYING_PAUSE_DUCK = 1.0;
const PAUSED_PAUSE_DUCK = 0.58;
const ENV_FLOOR = 0.0001;

interface CueBus {
  readonly cueId: MusicCueId;
  readonly dry: GainNode;
  readonly reverbSend: GainNode;
  readonly delaySend: GainNode;
  cleanupTimer: ReturnType<typeof setTimeout> | null;
}

interface IndexedLayer {
  readonly layerIndex: number;
  readonly instrument: MusicSection['layers'][number]['instrument'];
  readonly gain: number;
  readonly pan: number;
  readonly reverbSend: number;
  readonly delaySend: number;
  readonly byStep: Map<number, { event: MusicNoteEvent; eventIndex: number }[]>;
}

interface IndexedSection {
  readonly sectionIndex: number;
  readonly totalSteps: number;
  readonly layers: readonly IndexedLayer[];
}

function deterministicRoll(
  cycleIndex: number,
  sectionIndex: number,
  layerIndex: number,
  eventIndex: number,
): number {
  let h = (cycleIndex + 1) * 374761393;
  h = (h ^ ((sectionIndex + 1) * 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = (h ^ ((layerIndex + 1) * 2246822519)) >>> 0;
  h = (h ^ ((eventIndex + 1) * 3266489917)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function indexTrackSections(track: MusicTrackDefinition): readonly IndexedSection[] {
  const stepsPerBar = Math.max(1, Math.round(track.stepsPerBeat * 4));
  return track.sections.map((section, sectionIndex) => {
    const totalSteps = Math.max(stepsPerBar, section.bars * stepsPerBar);
    const layers: IndexedLayer[] = section.layers.map((layer, layerIndex) => {
      const byStep = new Map<number, { event: MusicNoteEvent; eventIndex: number }[]>();
      layer.events.forEach((event, eventIndex) => {
        const key = Math.round(event.step);
        const bucket = byStep.get(key);
        if (bucket) {
          bucket.push({ event, eventIndex });
        } else {
          byStep.set(key, [{ event, eventIndex }]);
        }
      });
      return {
        layerIndex,
        instrument: layer.instrument,
        gain: layer.gain,
        pan: layer.pan ?? 0,
        reverbSend: layer.reverbSend ?? 0.35,
        delaySend: layer.delaySend ?? 0,
        byStep,
      };
    });
    return { sectionIndex, totalSteps, layers };
  });
}

export class RetroMusicEngine {
  private ctx: AudioContext | null = null;

  private dryBus: GainNode | null = null;
  private dryBlendGain: GainNode | null = null;
  private loFiShaper: WaveShaperNode | null = null;
  private shaperWetGain: GainNode | null = null;
  private masterHighpass: BiquadFilterNode | null = null;
  private masterLowpass: BiquadFilterNode | null = null;
  private pauseDuckGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  private reverbSendBus: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private reverbWetGain: GainNode | null = null;

  private delaySendBus: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFilter: BiquadFilterNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayWetGain: GainNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private airNoiseSource: AudioBufferSourceNode | null = null;
  private airNoiseFilter: BiquadFilterNode | null = null;
  private airNoiseGain: GainNode | null = null;

  private activeCueBus: CueBus | null = null;
  private readonly fadingBuses = new Set<CueBus>();

  private desiredCueId: MusicCueId | null = null;
  private activeCueId: MusicCueId | null = null;
  private activeTrack: MusicTrackDefinition | null = null;
  private indexedSections: readonly IndexedSection[] = [];

  private cycleIndex = 0;
  private sectionIndex = 0;
  private stepInSection = 0;
  private nextStepTime = 0;

  private paused = false;
  private muted = false;
  private hidden = false;
  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private disposed = false;

  attach(ctx: AudioContext, destination: GainNode): void {
    if (this.disposed || this.ctx === ctx) return;
    this.detachAudioGraph();

    this.ctx = ctx;
    this.buildMasterBus(ctx, destination);

    ctx.addEventListener?.('statechange', this.handleContextStateChange);
    if (typeof document !== 'undefined') {
      this.hidden = document.visibilityState === 'hidden';
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }

    this.applyBusStates(true);

    if (this.desiredCueId) {
      this.activateCue(this.desiredCueId, 0.9);
    }

    this.ensureSchedulerLoop();
  }

  notifyContextResumed(): void {
    if (this.disposed || !this.ctx) return;
    if (this.ctx.state === 'running') {
      if (this.desiredCueId && !this.activeCueBus) {
        this.activateCue(this.desiredCueId, 0.8);
      }
      if (this.nextStepTime < this.ctx.currentTime - CATCHUP_THRESHOLD_SEC) {
        this.nextStepTime = this.ctx.currentTime + 0.05;
      }
      this.applyBusStates(false);
      this.ensureSchedulerLoop();
    }
  }

  setCue(cueId: MusicCueId, fadeSeconds = 1.8): void {
    this.desiredCueId = cueId;
    if (this.disposed || !this.ctx || !this.dryBus) {
      return;
    }
    if (this.activeCueId === cueId && this.activeCueBus) {
      return;
    }
    if (this.ctx.state === 'running') {
      this.activateCue(cueId, fadeSeconds);
    } else if (!this.activeCueBus) {
      this.activateCue(cueId, fadeSeconds);
    }
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.applyBusStates(false);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyBusStates(false);
  }

  getActiveCue(): MusicCueId | null {
    return this.activeCueId ?? this.desiredCueId;
  }

  getActiveTrackTitle(): string | null {
    const id = this.getActiveCue();
    return id ? getMusicTrack(id).title : null;
  }

  isRunning(): boolean {
    return Boolean(
      !this.disposed &&
      this.ctx &&
      this.ctx.state === 'running' &&
      !this.muted &&
      !this.hidden &&
      this.activeTrack,
    );
  }

  tickScheduler(): void {
    if (this.disposed || !this.ctx || this.ctx.state !== 'running') return;
    if (this.hidden || this.muted) return;

    if (!this.activeCueBus && this.desiredCueId) {
      this.activateCue(this.desiredCueId, 0.8);
    }
    if (
      !this.activeTrack ||
      !this.activeCueBus ||
      !this.noiseBuffer ||
      this.indexedSections.length === 0
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    if (this.nextStepTime < now - CATCHUP_THRESHOLD_SEC) {
      this.nextStepTime = now + 0.05;
    }

    const track = this.activeTrack;
    const stepDurationSec = 60 / (Math.max(30, track.bpm) * Math.max(1, track.stepsPerBeat));
    const swingAmount = track.swing ?? 0;

    while (this.nextStepTime < now + LOOKAHEAD_SEC) {
      const section = this.indexedSections[this.sectionIndex];
      if (!section) break;

      const isOddSubStep = this.stepInSection % 2 === 1;
      const scheduledTime = this.nextStepTime + (isOddSubStep ? stepDurationSec * swingAmount : 0);

      const destinations: VoiceDestinations = {
        dry: this.activeCueBus.dry,
        reverbSend: this.activeCueBus.reverbSend,
        delaySend: this.activeCueBus.delaySend,
        noiseBuffer: this.noiseBuffer,
      };

      for (const layer of section.layers) {
        const entries = layer.byStep.get(this.stepInSection);
        if (!entries) continue;

        for (const { event, eventIndex } of entries) {
          if (event.chance !== undefined && event.chance < 1) {
            const roll = deterministicRoll(
              this.cycleIndex,
              section.sectionIndex,
              layer.layerIndex,
              eventIndex,
            );
            if (roll > event.chance) continue;
          }

          const velocity = event.velocity ?? 0.72;
          triggerRetroVoice(this.ctx, destinations, {
            instrument: layer.instrument,
            frequency: midiToFreq(event.midi),
            startTime: scheduledTime,
            duration: Math.max(0.04, event.durationSteps * stepDurationSec),
            gain: layer.gain * velocity,
            pan: event.pan ?? layer.pan,
            reverbSend: layer.reverbSend,
            delaySend: layer.delaySend,
          });
        }
      }

      this.nextStepTime += stepDurationSec;
      this.stepInSection += 1;
      if (this.stepInSection >= section.totalSteps) {
        this.stepInSection = 0;
        this.sectionIndex += 1;
        if (this.sectionIndex >= this.indexedSections.length) {
          this.sectionIndex = 0;
          this.cycleIndex += 1;
        }
      }
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.clearScheduler();
    this.detachAudioGraph();
  }

  private buildMasterBus(ctx: AudioContext, destination: GainNode): void {
    this.dryBus = ctx.createGain();
    this.dryBlendGain = ctx.createGain();
    this.dryBlendGain.gain.value = 0.78;

    this.loFiShaper = ctx.createWaveShaper();
    this.loFiShaper.curve = createBitcrushCurve(10.5, 2048);
    this.loFiShaper.oversample = 'none';
    this.shaperWetGain = ctx.createGain();
    this.shaperWetGain.gain.value = 0.22;

    this.masterHighpass = ctx.createBiquadFilter();
    this.masterHighpass.type = 'highpass';
    this.masterHighpass.frequency.value = 36;
    this.masterHighpass.Q.value = 0.6;

    this.masterLowpass = ctx.createBiquadFilter();
    this.masterLowpass.type = 'lowpass';
    this.masterLowpass.frequency.value = this.paused ? PAUSED_LOWPASS_HZ : PLAYING_LOWPASS_HZ;
    this.masterLowpass.Q.value = 0.7;

    this.pauseDuckGain = ctx.createGain();
    this.pauseDuckGain.gain.value = this.paused ? PAUSED_PAUSE_DUCK : PLAYING_PAUSE_DUCK;

    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -16;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 3;
    this.compressor.attack.value = 0.015;
    this.compressor.release.value = 0.22;

    this.dryBus.connect(this.dryBlendGain);
    this.dryBlendGain.connect(this.masterHighpass);
    this.dryBus.connect(this.loFiShaper);
    this.loFiShaper.connect(this.shaperWetGain);
    this.shaperWetGain.connect(this.masterHighpass);

    this.masterHighpass.connect(this.masterLowpass);
    this.masterLowpass.connect(this.pauseDuckGain);
    this.pauseDuckGain.connect(this.compressor);
    this.compressor.connect(destination);

    this.reverbSendBus = ctx.createGain();
    this.convolver = ctx.createConvolver();
    this.convolver.buffer = createImpulseResponseBuffer(ctx, 2.6, 2.8);
    this.reverbWetGain = ctx.createGain();
    this.reverbWetGain.gain.value = 0.42;

    this.reverbSendBus.connect(this.convolver);
    this.convolver.connect(this.reverbWetGain);
    this.reverbWetGain.connect(this.masterLowpass);

    this.delaySendBus = ctx.createGain();
    this.delayNode = ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.375;
    this.delayFilter = ctx.createBiquadFilter();
    this.delayFilter.type = 'lowpass';
    this.delayFilter.frequency.value = 1600;
    this.delayFeedback = ctx.createGain();
    this.delayFeedback.gain.value = 0.22;
    this.delayWetGain = ctx.createGain();
    this.delayWetGain.gain.value = 0.2;

    this.delaySendBus.connect(this.delayNode);
    this.delayNode.connect(this.delayFilter);
    this.delayFilter.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayFilter.connect(this.delayWetGain);
    this.delayWetGain.connect(this.masterLowpass);

    this.noiseBuffer = createLoFiNoiseBuffer(ctx, 3.0);
    this.airNoiseSource = ctx.createBufferSource();
    this.airNoiseSource.buffer = this.noiseBuffer;
    this.airNoiseSource.loop = true;
    this.airNoiseFilter = ctx.createBiquadFilter();
    this.airNoiseFilter.type = 'lowpass';
    this.airNoiseFilter.frequency.value = 880;
    this.airNoiseGain = ctx.createGain();
    this.airNoiseGain.gain.value = 0;

    this.airNoiseSource.connect(this.airNoiseFilter);
    this.airNoiseFilter.connect(this.airNoiseGain);
    this.airNoiseGain.connect(this.masterLowpass);
    this.airNoiseSource.start();
  }

  private activateCue(cueId: MusicCueId, fadeSeconds: number): void {
    if (!this.ctx || !this.dryBus || !this.reverbSendBus || !this.delaySendBus) {
      return;
    }

    const track = getMusicTrack(cueId);
    const now = this.ctx.currentTime;
    const safeFade = Math.max(0.15, fadeSeconds);

    if (this.activeCueBus) {
      const oldBus = this.activeCueBus;
      this.fadingBuses.add(oldBus);
      for (const gainNode of [oldBus.dry, oldBus.reverbSend, oldBus.delaySend]) {
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(Math.max(ENV_FLOOR, gainNode.gain.value), now);
        gainNode.gain.linearRampToValueAtTime(ENV_FLOOR, now + safeFade);
      }
      oldBus.cleanupTimer = setTimeout(
        () => {
          this.disposeCueBus(oldBus);
          this.fadingBuses.delete(oldBus);
        },
        Math.ceil((safeFade + 0.12) * 1000),
      );
    }

    const nextDry = this.ctx.createGain();
    const nextRev = this.ctx.createGain();
    const nextDel = this.ctx.createGain();
    const fadeInDur = Math.max(0.15, safeFade * 0.85);

    for (const gainNode of [nextDry, nextRev, nextDel]) {
      gainNode.gain.setValueAtTime(ENV_FLOOR, now);
      gainNode.gain.linearRampToValueAtTime(1, now + fadeInDur);
    }

    nextDry.connect(this.dryBus);
    nextRev.connect(this.reverbSendBus);
    nextDel.connect(this.delaySendBus);

    this.activeCueBus = {
      cueId,
      dry: nextDry,
      reverbSend: nextRev,
      delaySend: nextDel,
      cleanupTimer: null,
    };

    this.activeCueId = cueId;
    this.activeTrack = track;
    this.indexedSections = indexTrackSections(track);
    this.sectionIndex = 0;
    this.stepInSection = 0;
    this.nextStepTime = now + 0.06;

    this.applyBusStates(false);
    this.ensureSchedulerLoop();
  }

  private applyBusStates(immediate: boolean): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const timeConstant = immediate ? 0.005 : 0.18;

    const targetCutoff = this.paused ? PAUSED_LOWPASS_HZ : PLAYING_LOWPASS_HZ;
    const targetDuck = this.paused ? PAUSED_PAUSE_DUCK : PLAYING_PAUSE_DUCK;
    const targetReverb = this.activeTrack?.reverbMix ?? 0.42;
    const targetDelay = this.activeTrack?.delayMix ?? 0.2;
    const targetAir =
      this.muted || this.paused || this.hidden ? 0 : (this.activeTrack?.airNoiseGain ?? 0);

    if (immediate) {
      if (this.masterLowpass) this.masterLowpass.frequency.value = targetCutoff;
      if (this.pauseDuckGain) this.pauseDuckGain.gain.value = targetDuck;
      if (this.reverbWetGain) this.reverbWetGain.gain.value = targetReverb;
      if (this.delayWetGain) this.delayWetGain.gain.value = targetDelay;
      if (this.airNoiseGain) this.airNoiseGain.gain.value = targetAir;
    } else {
      this.masterLowpass?.frequency.setTargetAtTime(targetCutoff, now, timeConstant);
      this.pauseDuckGain?.gain.setTargetAtTime(targetDuck, now, timeConstant);
      this.reverbWetGain?.gain.setTargetAtTime(targetReverb, now, 0.35);
      this.delayWetGain?.gain.setTargetAtTime(targetDelay, now, 0.35);
      this.airNoiseGain?.gain.setTargetAtTime(targetAir, now, 0.22);
    }
  }

  private ensureSchedulerLoop(): void {
    if (this.schedulerTimer !== null || this.disposed) return;
    this.schedulerTimer = setInterval(() => {
      this.tickScheduler();
    }, SCHEDULER_INTERVAL_MS);
  }

  private clearScheduler(): void {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private disposeCueBus(bus: CueBus): void {
    if (bus.cleanupTimer !== null) {
      clearTimeout(bus.cleanupTimer);
      bus.cleanupTimer = null;
    }
    try {
      bus.dry.disconnect();
      bus.reverbSend.disconnect();
      bus.delaySend.disconnect();
    } catch {
      // Ignore already disconnected nodes.
    }
  }

  private detachAudioGraph(): void {
    this.clearScheduler();
    if (this.ctx) {
      this.ctx.removeEventListener?.('statechange', this.handleContextStateChange);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }

    if (this.activeCueBus) {
      this.disposeCueBus(this.activeCueBus);
      this.activeCueBus = null;
    }
    for (const bus of this.fadingBuses) {
      this.disposeCueBus(bus);
    }
    this.fadingBuses.clear();

    if (this.airNoiseSource) {
      try {
        this.airNoiseSource.stop();
      } catch {
        // Ignore stop errors if source was never started or already ended.
      }
      this.airNoiseSource.disconnect();
      this.airNoiseSource = null;
    }

    const masterNodes: (AudioNode | null)[] = [
      this.airNoiseFilter,
      this.airNoiseGain,
      this.dryBus,
      this.dryBlendGain,
      this.loFiShaper,
      this.shaperWetGain,
      this.masterHighpass,
      this.masterLowpass,
      this.pauseDuckGain,
      this.compressor,
      this.reverbSendBus,
      this.convolver,
      this.reverbWetGain,
      this.delaySendBus,
      this.delayNode,
      this.delayFilter,
      this.delayFeedback,
      this.delayWetGain,
    ];
    for (const node of masterNodes) {
      if (!node) continue;
      try {
        node.disconnect();
      } catch {
        // Ignore teardown disconnect errors.
      }
    }

    this.airNoiseFilter = null;
    this.airNoiseGain = null;
    this.dryBus = null;
    this.dryBlendGain = null;
    this.loFiShaper = null;
    this.shaperWetGain = null;
    this.masterHighpass = null;
    this.masterLowpass = null;
    this.pauseDuckGain = null;
    this.compressor = null;
    this.reverbSendBus = null;
    this.convolver = null;
    this.reverbWetGain = null;
    this.delaySendBus = null;
    this.delayNode = null;
    this.delayFilter = null;
    this.delayFeedback = null;
    this.delayWetGain = null;
    this.noiseBuffer = null;
    this.ctx = null;
  }

  private readonly handleContextStateChange = (): void => {
    this.notifyContextResumed();
  };

  private readonly handleVisibilityChange = (): void => {
    if (typeof document === 'undefined') return;
    this.hidden = document.visibilityState === 'hidden';
    if (!this.hidden && this.ctx) {
      this.nextStepTime = this.ctx.currentTime + 0.05;
    }
    this.applyBusStates(false);
  };
}
