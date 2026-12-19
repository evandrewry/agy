import type { MusicCueId } from '@/audio/MusicTypes';
import { RetroMusicEngine } from '@/audio/RetroMusicEngine';
import { resolveAssetUrl } from '@/config/assets';
import type { SettingsStore } from '@/engine/SettingsStore';
import type { GameSettings } from '@/types/settings';

export type AudioBus = 'sfx' | 'music';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private readonly musicEngine = new RetroMusicEngine();
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly unsubscribeSettings: () => void;
  private currentSettings: GameSettings;
  private disposed = false;

  constructor(settingsStore: SettingsStore) {
    this.currentSettings = settingsStore.get();
    this.unsubscribeSettings = settingsStore.subscribe((next) => {
      this.currentSettings = next;
      this.applyVolumes();
    });
  }

  unlock(): void {
    if (this.disposed) return;
    if (!this.ctx) {
      const AudioCtx = this.getAudioContextConstructor();
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();

        this.sfxGain.connect(this.masterGain);
        this.musicGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        this.musicEngine.attach(this.ctx, this.musicGain);
        this.applyVolumes();
      } catch {
        this.ctx = null;
        return;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx
        .resume()
        .then(() => {
          this.musicEngine.notifyContextResumed();
        })
        .catch(() => {
          // Ignore resume rejection if not called from an active user gesture.
        });
    } else if (this.ctx.state === 'running') {
      this.musicEngine.notifyContextResumed();
    }
  }

  async loadBuffer(id: string, url: string): Promise<AudioBuffer | null> {
    this.unlock();
    if (!this.ctx) return null;

    const existing = this.buffers.get(id);
    if (existing) return existing;

    const response = await fetch(resolveAssetUrl(url));
    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
    this.buffers.set(id, audioBuffer);
    return audioBuffer;
  }

  playBuffer(
    id: string,
    bus: AudioBus = 'sfx',
    options?: { volume?: number; rate?: number; loop?: boolean },
  ): AudioBufferSourceNode | null {
    const buffer = this.buffers.get(id);
    const targetBus = bus === 'music' ? this.musicGain : this.sfxGain;
    if (!buffer || !this.ctx || !targetBus || this.currentSettings.muted) {
      return null;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = options?.loop ?? false;
    if (options?.rate !== undefined) {
      source.playbackRate.value = options.rate;
    }

    const gain = this.ctx.createGain();
    gain.gain.value = options?.volume ?? 1;
    source.connect(gain);
    gain.connect(targetBus);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start();
    return source;
  }

  playJump(): void {
    this.playTone({
      startFreq: 240,
      endFreq: 480,
      duration: 0.13,
      type: 'triangle',
      gain: 0.16,
    });
  }

  playLand(impactSpeed = 6): void {
    const intensity = Math.min(1, Math.max(0.25, impactSpeed / 14));
    this.playTone({
      startFreq: 135,
      endFreq: 55,
      duration: 0.09,
      type: 'sine',
      gain: 0.2 * intensity,
    });
  }

  playFootstep(sprinting: boolean): void {
    const jitter = 0.92 + Math.random() * 0.16;
    this.playTone({
      startFreq: (sprinting ? 145 : 120) * jitter,
      endFreq: 65,
      duration: 0.045,
      type: 'triangle',
      gain: sprinting ? 0.08 : 0.055,
    });
  }

  playCollect(stepIndex = 0): void {
    const base = 523.25 * Math.pow(1.05946, stepIndex * 2);
    this.playTone({
      startFreq: base,
      endFreq: base * 1.498,
      duration: 0.22,
      type: 'sine',
      gain: 0.18,
    });
  }

  playBounce(): void {
    this.playTone({
      startFreq: 220,
      endFreq: 760,
      duration: 0.24,
      type: 'sine',
      gain: 0.22,
    });
  }

  playUiClick(): void {
    this.playTone({
      startFreq: 640,
      endFreq: 420,
      duration: 0.04,
      type: 'sine',
      gain: 0.08,
    });
  }

  playDoorToggle(opening: boolean): void {
    this.playTone({
      startFreq: opening ? 150 : 210,
      endFreq: opening ? 240 : 120,
      duration: 0.14,
      type: 'triangle',
      gain: 0.13,
    });
  }

  playPickup(): void {
    this.playTone({
      startFreq: 140,
      endFreq: 310,
      duration: 0.11,
      type: 'triangle',
      gain: 0.16,
    });
  }

  playThrow(dropped = false): void {
    if (dropped) {
      this.playTone({
        startFreq: 180,
        endFreq: 95,
        duration: 0.09,
        type: 'sine',
        gain: 0.13,
      });
      return;
    }
    this.playTone({
      startFreq: 380,
      endFreq: 130,
      duration: 0.15,
      type: 'triangle',
      gain: 0.18,
    });
  }

  setMusicCue(cue: MusicCueId, fadeSeconds?: number): void {
    this.musicEngine.setCue(cue, fadeSeconds);
  }

  setMusicPaused(paused: boolean): void {
    this.musicEngine.setPaused(paused);
  }

  getActiveMusicCue(): MusicCueId | null {
    return this.musicEngine.getActiveCue();
  }

  getActiveMusicTitle(): string | null {
    return this.musicEngine.getActiveTrackTitle();
  }

  isMusicRunning(): boolean {
    return this.musicEngine.isRunning();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.unsubscribeSettings();
    this.musicEngine.dispose();
    this.buffers.clear();
    if (this.ctx) {
      void this.ctx.close().catch(() => {
        // Ignore close errors during teardown.
      });
      this.ctx = null;
    }
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
  }

  private playTone(params: {
    startFreq: number;
    endFreq: number;
    duration: number;
    type: OscillatorType;
    gain: number;
  }): void {
    if (this.currentSettings.muted) return;
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = params.type;
    osc.frequency.setValueAtTime(params.startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, params.endFreq), now + params.duration);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(params.gain, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + params.duration);

    osc.connect(env);
    env.connect(this.sfxGain);

    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };

    osc.start(now);
    osc.stop(now + params.duration + 0.01);
  }

  private applyVolumes(): void {
    this.musicEngine.setMuted(
      this.currentSettings.muted ||
        this.currentSettings.musicVolume <= 0.001 ||
        this.currentSettings.masterVolume <= 0.001,
    );
    if (!this.ctx || !this.masterGain || !this.sfxGain || !this.musicGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const master = this.currentSettings.muted ? 0 : this.currentSettings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.015);
    this.sfxGain.gain.setTargetAtTime(this.currentSettings.sfxVolume, now, 0.015);
    this.musicGain.gain.setTargetAtTime(this.currentSettings.musicVolume, now, 0.015);
  }

  private getAudioContextConstructor(): typeof AudioContext | null {
    if (typeof window === 'undefined') return null;
    const win = window as Window & { webkitAudioContext?: typeof AudioContext };
    return window.AudioContext ?? win.webkitAudioContext ?? null;
  }
}
