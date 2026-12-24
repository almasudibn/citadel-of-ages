import Phaser from 'phaser';
import { createAudio, type AudioManager } from './lib/pillowfortAudioShim';
import type { PlayerFactionId } from './types';

export type SfxKey =
  | 'select'
  | 'move'
  | 'sword_clash'
  | 'arrow_shot'
  | 'catapult_explosion'
  | 'tower_build'
  | 'enemy_defeated'
  | 'era_fanfare'
  | 'boss_horn'
  | 'wave_horn'
  | 'barrel_smash'
  | 'gold_pickup'
  | 'buff'
  | 'recruit'
  | 'end_turn'
  | 'victory'
  | 'defeat'
  | 'heal'
  | 'trap_set'
  | 'trap_snap'
  | 'knockback'
  | 'rally_cry'
  | 'capture'
  | 'ruin_discover'
  | 'cannon'
  | 'lightning'
  | 'ice'
  | 'poison'
  | 'hooves';

export type BgmMood = 'title' | 'bronze' | 'classical' | 'iron' | 'boss';

const MUSIC_PREF_KEY = 'citadel_of_ages_music_enabled_v1';
const SFX_PREF_KEY = 'citadel_of_ages_sfx_enabled_v1';

function readBoolPref(key: string, fallback: boolean): boolean {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const v = window.localStorage.getItem(key);
      if (v === '0' || v === 'false') return false;
      if (v === '1' || v === 'true') return true;
    }
  } catch {
    // Ignore SecurityError
  }
  return fallback;
}

function writeBoolPref(key: string, val: boolean): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, val ? '1' : '0');
    }
  } catch {
    // Ignore SecurityError
  }
}

export class GameAudio {
  private mgr: AudioManager;
  private phaserGame: Phaser.Game | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastPlayedAt = new Map<SfxKey, number>();
  private muteListeners: Array<(muted: boolean) => void> = [];

  private musicEnabled = readBoolPref(MUSIC_PREF_KEY, true);
  private sfxEnabled = readBoolPref(SFX_PREF_KEY, true);
  private bgmMood: BgmMood = 'title';
  private activeFaction: PlayerFactionId = 'rome';
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmNextNoteTime = 0;
  private bgmUnlocked = false;
  private bgmElement: HTMLAudioElement | null = null;
  private bgmCustomFailed = false;
  private ambienceMode: 'none' | 'rain' | 'night' = 'none';
  private ambienceTimer: number | null = null;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.72,
      muteStorageKey: 'citadel_of_ages_muted',
      defaultSfxMinGapMs: 35,
    });

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopBgmLoop();
        } else if (this.bgmUnlocked && this.canPlayMusic()) {
          this.startBgmLoop();
        }
      });
    }
  }

  /**
   * Connects to Phaser's global SoundManager so Pillowfort's host Mute control
   * (and any Phaser-level mute toggles) immediately mutes all Web Audio SFX & BGM.
   */
  public bindPhaserGame(game: Phaser.Game): void {
    this.phaserGame = game;
    const sm = game.sound;
    if (sm) {
      if (sm.mute && !this.mgr.isMuted()) {
        this.mgr.setMuted(true);
      }
      sm.on(Phaser.Sound.Events.GLOBAL_MUTE, (_soundManager: unknown, mute: boolean) => {
        if (this.mgr.isMuted() !== mute) {
          this.mgr.setMuted(mute);
        }
        if (mute) {
          this.stopBgmLoop();
        } else if (this.bgmUnlocked && this.canPlayMusic()) {
          this.startBgmLoop();
        }
        this.notifyMuteListeners();
      });
    }
  }

  public onMuteChange(cb: (muted: boolean) => void): void {
    this.muteListeners.push(cb);
  }

  private notifyMuteListeners(): void {
    const muted = this.isMuted();
    for (const cb of this.muteListeners) {
      cb(muted);
    }
  }

  private isHostMuted(): boolean {
    if (this.mgr.isMuted()) return true;
    if (this.phaserGame?.sound?.mute) return true;
    const win = window as unknown as {
      __pillowfortMuted?: boolean;
      pillowfort?: { audio?: { muted?: boolean; isMuted?: () => boolean } };
      game?: { muted?: boolean };
    };
    if (win.__pillowfortMuted) return true;
    if (win.pillowfort?.audio?.muted) return true;
    if (typeof win.pillowfort?.audio?.isMuted === 'function' && win.pillowfort.audio.isMuted()) {
      return true;
    }
    if (win.game?.muted) return true;
    return false;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled && !this.isHostMuted();
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled && !this.isHostMuted();
  }

  private canPlayMusic(): boolean {
    return (
      this.musicEnabled &&
      !this.isHostMuted() &&
      (typeof document === 'undefined' || !document.hidden)
    );
  }

  /**
   * Lazily initialises/resumes the Web Audio context after a user gesture.
   * No external audio files are fetched for SFX or procedural BGM.
   */
  public unlockAudio(): void {
    this.bgmUnlocked = true;
    void Promise.resolve(this.mgr.unlock()).then(() => {
      this.applyBgmGain();
      if (this.canPlayMusic()) {
        this.startBgmLoop();
      }
    });
  }

  public setBgmMood(mood: BgmMood): void {
    if (this.bgmMood === mood) return;
    this.bgmMood = mood;
    if (this.bgmUnlocked && this.canPlayMusic() && this.bgmTimer === null) {
      this.startBgmLoop();
    }
  }

  public setActiveFaction(faction: PlayerFactionId): void {
    if (this.activeFaction === faction) return;
    this.activeFaction = faction;
    const wasPlaying = this.bgmUnlocked && this.canPlayMusic();
    this.stopBgmLoop();
    if (wasPlaying) {
      this.startBgmLoop();
    }
  }

  public playFactionHorn(faction: PlayerFactionId): void {
    if (!this.isSfxEnabled()) return;
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    if (faction === 'nusantara') {
      // Deep Nusantara Bronze Gong + Slendro metallic chime
      this.playTone(ctx, out, 'sine', 98, 92, t, 0.72, 0.36, 0.01);
      this.playTone(ctx, out, 'triangle', 196, 194, t, 0.52, 0.2, 0.01);
      const slendro = [523.25, 587.33, 659.25, 783.99];
      slendro.forEach((f, idx) => {
        this.playTone(ctx, out, 'triangle', f, f, t + 0.06 + idx * 0.07, 0.22, 0.16, 0.004);
      });
    } else if (faction === 'egypt') {
      // Egyptian Sistrum shimmer + Phrygian desert horn
      this.playNoise(ctx, out, 'highpass', 3600, 6200, 2.0, t, 0.14, 0.16);
      const notes = [329.63, 349.23, 440, 493.88];
      notes.forEach((f, idx) => {
        this.playTone(ctx, out, 'sine', f, f * 1.01, t + idx * 0.075, 0.24, 0.18, 0.01);
      });
    } else if (faction === 'persia') {
      // Persian Hijaz brass + darbuka pulse
      this.playTone(ctx, out, 'sine', 165, 70, t, 0.09, 0.28, 0.004);
      this.playTone(ctx, out, 'sine', 210, 95, t + 0.09, 0.07, 0.22, 0.004);
      const hijaz = [293.66, 311.13, 369.99, 440];
      hijaz.forEach((f, idx) => {
        this.playTone(ctx, out, 'sawtooth', f, f, t + 0.05 + idx * 0.07, 0.18, 0.12, 0.008);
      });
    } else if (faction === 'greece') {
      // Greek Spartan War Trumpet (Salpinx)
      const notes = [440, 587.33, 659.25, 880];
      notes.forEach((f, idx) => {
        this.playTone(ctx, out, 'square', f, f, t + idx * 0.065, 0.16, 0.12, 0.006);
        this.playTone(ctx, out, 'triangle', f * 0.5, f * 0.5, t + idx * 0.065, 0.16, 0.15, 0.006);
      });
    } else {
      // Roman Cornu brass fanfare
      this.synthRallyCry(ctx, out, t, 1.0);
    }
  }

  public setAmbience(mode: 'none' | 'rain' | 'night'): void {
    if (this.ambienceMode === mode) return;
    this.ambienceMode = mode;
    if (this.ambienceTimer !== null) {
      window.clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
    if (mode === 'none') return;
    this.ambienceTimer = window.setInterval(() => {
      if (!this.sfxEnabled || this.isHostMuted() || (typeof document !== 'undefined' && document.hidden)) return;
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      if (this.ambienceMode === 'rain') {
        // Soft filtered rain patter burst
        const buf = this.getNoiseBuffer(ctx);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1600 + Math.random() * 600, t);
        filter.Q.setValueAtTime(1.2, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.032, t + 0.18);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
        src.connect(filter);
        filter.connect(g);
        g.connect(out);
        src.start(t);
        src.stop(t + 0.9);
      } else if (this.ambienceMode === 'night') {
        // Gentle night cricket chirp + breeze
        const baseF = 3800 + Math.random() * 400;
        for (let i = 0; i < 3; i++) {
          this.playTone(ctx, out, 'sine', baseF, baseF + 120, t + i * 0.065, 0.04, 0.018, 0.004);
        }
      }
    }, mode === 'rain' ? 750 : 2800);
  }

  public toggleMusic(): boolean {
    this.unlockAudio();
    if (this.isHostMuted()) {
      this.mgr.setMuted(false);
      if (this.phaserGame?.sound) this.phaserGame.sound.mute = false;
      this.musicEnabled = true;
    } else {
      this.musicEnabled = !this.musicEnabled;
    }
    writeBoolPref(MUSIC_PREF_KEY, this.musicEnabled);
    this.applyBgmGain();
    if (this.canPlayMusic()) {
      this.startBgmLoop();
    } else {
      this.stopBgmLoop();
    }
    this.notifyMuteListeners();
    return this.musicEnabled;
  }

  public toggleSfx(): boolean {
    this.unlockAudio();
    if (this.isHostMuted()) {
      this.mgr.setMuted(false);
      if (this.phaserGame?.sound) this.phaserGame.sound.mute = false;
      this.sfxEnabled = true;
    } else {
      this.sfxEnabled = !this.sfxEnabled;
    }
    writeBoolPref(SFX_PREF_KEY, this.sfxEnabled);
    this.notifyMuteListeners();
    return this.sfxEnabled;
  }

  public toggleMute(): boolean {
    this.unlockAudio();
    const nextMuted = !this.isMuted();
    this.mgr.setMuted(nextMuted);
    if (this.phaserGame?.sound) {
      this.phaserGame.sound.mute = nextMuted;
    }
    if (nextMuted) {
      this.stopBgmLoop();
    } else if (this.canPlayMusic()) {
      this.startBgmLoop();
    }
    this.notifyMuteListeners();
    return nextMuted;
  }

  public isMuted(): boolean {
    if (this.isHostMuted()) return true;
    return !this.musicEnabled && !this.sfxEnabled;
  }

  private applyBgmGain(): void {
    const ctx = this.mgr.context;
    const bgmGain = this.mgr.bgmGain;
    if (!ctx || !bgmGain) return;
    const target = this.canPlayMusic() ? 0.24 : 0.0001;
    try {
      bgmGain.gain.cancelScheduledValues(ctx.currentTime);
      bgmGain.gain.setTargetAtTime(target, ctx.currentTime, 0.04);
    } catch {
      // Ignore gain scheduling errors
    }
  }

  private startBgmLoop(): void {
    // Rome & Title use custom colossal BGM track (assets/audio/bgm_tactical.mp3);
    // other factions use their own distinct musical scales & percussion motifs!
    if (
      this.activeFaction === 'rome' &&
      !this.bgmCustomFailed &&
      typeof Audio !== 'undefined'
    ) {
      if (!this.bgmElement) {
        this.bgmElement = new Audio('assets/audio/bgm_tactical.mp3');
        this.bgmElement.loop = true;
        this.bgmElement.volume = 0.34;
        this.bgmElement.addEventListener('error', () => {
          this.bgmCustomFailed = true;
          this.bgmElement = null;
          if (this.canPlayMusic()) this.startBgmLoop();
        });
      }
      if (this.bgmElement.paused) {
        this.bgmElement.play().catch(() => {
          // Will start on next user gesture
        });
      }
      return;
    }
    if (this.bgmElement && !this.bgmElement.paused) {
      this.bgmElement.pause();
    }
    if (this.bgmTimer !== null) return;
    const ctx = this.mgr.context;
    if (!ctx || ctx.state !== 'running') return;
    this.applyBgmGain();
    this.bgmNextNoteTime = ctx.currentTime + 0.06;
    this.bgmTimer = window.setInterval(() => {
      this.scheduleBgmTick();
    }, 110);
  }

  private stopBgmLoop(): void {
    if (this.bgmElement && !this.bgmElement.paused) {
      this.bgmElement.pause();
    }
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.applyBgmGain();
  }

  private scheduleBgmTick(): void {
    if (!this.canPlayMusic()) {
      this.stopBgmLoop();
      return;
    }
    const ctx = this.mgr.context;
    const out = this.mgr.bgmGain;
    if (!ctx || !out || ctx.state !== 'running') return;

    // Catch up cleanly if tab lagged
    if (this.bgmNextNoteTime < ctx.currentTime - 0.3) {
      this.bgmNextNoteTime = ctx.currentTime + 0.05;
    }

    const lookahead = 0.28;
    while (this.bgmNextNoteTime < ctx.currentTime + lookahead) {
      this.scheduleBgmStep(ctx, out, this.bgmStep, this.bgmNextNoteTime);
      const bpm =
        this.bgmMood === 'boss'
          ? 132
          : this.bgmMood === 'iron'
            ? 112
            : this.bgmMood === 'classical'
              ? 104
              : 90;
      const eighthSec = 60 / bpm / 2;
      this.bgmNextNoteTime += eighthSec;
      this.bgmStep = (this.bgmStep + 1) % 32;
    }
  }

  private scheduleBgmStep(ctx: AudioContext, out: AudioNode, step: number, t: number): void {
    // Faction-specific musical motifs for Nusantara, Egypt, Persia, Greece
    if (this.bgmMood !== 'boss' && this.activeFaction === 'nusantara') {
      // Slendro pentatonic bronze gamelan + kendang + deep gong
      const slendro = [
        261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66,
        261.63, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63,
      ];
      const f = slendro[step % 16];
      this.playBgmPluck(ctx, out, f, t, 0.34, 0.13, 'triangle', 1800);
      if (step % 2 === 0) {
        this.playBgmPluck(ctx, out, f * 2, t, 0.18, 0.05, 'sine', 2400);
      }
      if (step % 16 === 0) {
        // Deep bronze gong
        this.playTone(ctx, out, 'sine', 98, 95, t, 0.95, 0.24, 0.015);
      }
      if (step % 4 === 0 || step % 8 === 6) {
        // Kendang drum
        this.playBgmDrum(ctx, out, t, 155, 72, 0.12, 0.18);
      }
      return;
    }

    if (this.bgmMood !== 'boss' && this.activeFaction === 'egypt') {
      // Egyptian Phrygian Dominant harp + sistrum + desert flute
      const egyptScale = [
        293.66, 311.13, 369.99, 392.0, 440.0, 392.0, 369.99, 311.13,
        293.66, 0, 369.99, 440.0, 466.16, 440.0, 369.99, 293.66,
      ];
      const f = egyptScale[step % 16];
      if (f > 0) this.playBgmPluck(ctx, out, f, t, 0.32, 0.12, 'triangle', 1500);
      if (step % 4 === 2) {
        this.playNoise(ctx, out, 'highpass', 3800, 5800, 2.2, t, 0.06, 0.05);
      }
      if (step % 8 === 0) {
        this.playBgmDrum(ctx, out, t, 125, 55, 0.16, 0.18);
      }
      if (step === 0 || step === 8 || step === 16 || step === 24) {
        const flute = [587.33, 622.25, 739.99, 587.33][Math.floor(step / 8) % 4];
        this.playBgmFlute(ctx, out, flute, t, 0.55, 0.09);
      }
      return;
    }

    if (this.bgmMood !== 'boss' && this.activeFaction === 'persia') {
      // Persian Hijaz oud + darbuka rhythm
      const persiaScale = [
        220.0, 233.08, 277.18, 293.66, 329.63, 293.66, 277.18, 233.08,
        220.0, 277.18, 329.63, 349.23, 329.63, 293.66, 277.18, 220.0,
      ];
      const f = persiaScale[step % 16];
      this.playBgmPluck(ctx, out, f, t, 0.24, 0.12, 'sawtooth', 980);
      if (step % 4 === 0 || step % 8 === 3 || step % 8 === 6) {
        this.playBgmDrum(ctx, out, t, step % 4 === 0 ? 130 : 210, 62, 0.11, 0.2);
      }
      if (step % 16 === 0 || step % 16 === 8) {
        this.playBgmHorn(ctx, out, step % 16 === 0 ? 220 : 277.18, t, 0.55, 0.09);
      }
      return;
    }

    if (this.bgmMood !== 'boss' && this.activeFaction === 'greece') {
      // Greek Dorian lyre + Spartan marching drum
      const dorian = [
        293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 440.0, 392.0,
        349.23, 329.63, 293.66, 392.0, 440.0, 349.23, 329.63, 293.66,
      ];
      const f = dorian[step % 16];
      this.playBgmPluck(ctx, out, f, t, 0.34, 0.12, 'triangle', 1600);
      if (step % 4 === 0) {
        this.playBgmDrum(ctx, out, t, 118, 48, 0.16, 0.22);
      }
      if (step === 0 || step === 12 || step === 20) {
        this.playBgmFlute(ctx, out, step === 12 ? 659.25 : 587.33, t, 0.48, 0.1);
      }
      return;
    }

    if (this.bgmMood === 'boss') {
      // Intense Boss Wave: driving war drums, urgent D Phrygian/minor ostinato, brass hits
      const ostinato = [
        146.83, 146.83, 155.56, 146.83, 174.61, 146.83, 220.0, 174.61,
        146.83, 146.83, 155.56, 174.61, 196.0, 174.61, 155.56, 130.81,
      ];
      const bassFreq = ostinato[step % 16];
      this.playBgmPluck(ctx, out, bassFreq, t, 0.17, 0.16, 'sawtooth', 520);

      // Heavy war drums on strong beats + syncopated kicks
      if (step % 4 === 0 || step % 16 === 6 || step % 16 === 14) {
        this.playBgmDrum(ctx, out, t, 108, 40, 0.18, 0.34);
      }
      if (step % 4 === 2) {
        this.playNoise(ctx, out, 'bandpass', 1400, 620, 1.4, t, 0.075, 0.14);
      }

      // Dramatic war-horn motif every 8 steps
      if (step === 0 || step === 8 || step === 16 || step === 24) {
        const hornNotes = [293.66, 311.13, 349.23, 261.63];
        const hf = hornNotes[Math.floor(step / 8) % hornNotes.length];
        this.playBgmHorn(ctx, out, hf, t, 0.65, 0.13);
      }
      return;
    }

    if (this.bgmMood === 'classical' || this.bgmMood === 'iron') {
      // Classical / Iron Age: stronger war drums + marching bass + heroic fifths + harp pulse
      const harpNotes = [
        293.66, 440.0, 349.23, 440.0, 329.63, 440.0, 392.0, 440.0,
        293.66, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63, 293.66,
      ];
      const freq = harpNotes[step % 16];
      if (step % 2 === 0 || this.bgmMood === 'iron') {
        this.playBgmPluck(ctx, out, freq, t, 0.24, 0.11, 'triangle', 1200);
      }

      // Marching war drums
      if (step % 4 === 0 || step % 16 === 10) {
        this.playBgmDrum(ctx, out, t, 118, 46, 0.17, this.bgmMood === 'iron' ? 0.3 : 0.24);
      }
      if (step % 8 === 4 || (this.bgmMood === 'iron' && step % 8 === 6)) {
        this.playNoise(ctx, out, 'bandpass', 1100, 480, 1.6, t, 0.06, 0.1);
      }

      // Deep drone / bass foundation
      if (step % 8 === 0) {
        const bass = step < 16 ? 146.83 : step < 24 ? 130.81 : 110.0;
        this.playBgmPluck(ctx, out, bass, t, 0.72, 0.15, 'triangle', 360);
      }

      // Heroic brass/flute lead on selected beats
      const leadMap: Record<number, number> = {
        0: 587.33,
        6: 659.25,
        8: 698.46,
        12: 587.33,
        16: 523.25,
        22: 587.33,
        24: 659.25,
        28: 440.0,
      };
      const lf = leadMap[step];
      if (lf) {
        this.playBgmFlute(ctx, out, lf, t, 0.42, this.bgmMood === 'iron' ? 0.12 : 0.1);
      }
      return;
    }

    // Bronze Age & Title: calm rhythmic ancient harp/lyre arpeggio + gentle flute motif
    const bronzeHarp = [
      293.66, 0, 349.23, 440.0, 293.66, 0, 523.25, 440.0,
      261.63, 0, 329.63, 392.0, 220.0, 0, 329.63, 440.0,
    ];
    const hFreq = bronzeHarp[step % 16];
    if (hFreq > 0) {
      this.playBgmPluck(ctx, out, hFreq, t, 0.36, 0.12, 'triangle', 1400);
    }

    // Soft frame drum pulse
    if (step % 8 === 0) {
      this.playBgmDrum(ctx, out, t, 128, 56, 0.14, 0.15);
    } else if (step % 8 === 5) {
      this.playBgmDrum(ctx, out, t, 175, 92, 0.08, 0.08);
    }

    // Gentle ancient flute melody
    const fluteMap: Record<number, number> = {
      0: 587.33,
      4: 659.25,
      8: 698.46,
      14: 659.25,
      16: 523.25,
      20: 587.33,
      24: 440.0,
    };
    const fluteFreq = fluteMap[step];
    if (fluteFreq) {
      this.playBgmFlute(ctx, out, fluteFreq, t, 0.52, 0.095);
    }
  }

  private playBgmPluck(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType,
    cutoff: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, cutoff * 0.35), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playBgmFlute(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.frequency.linearRampToValueAtTime(freq * 1.004, startTime + duration * 0.5);
    osc.frequency.linearRampToValueAtTime(freq, startTime + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.06);
    gain.gain.setValueAtTime(peakGain * 0.85, startTime + duration * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playBgmHorn(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, startTime);
    filter.frequency.linearRampToValueAtTime(780, startTime + duration * 0.35);
    filter.frequency.linearRampToValueAtTime(340, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playBgmDrum(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    freqStart: number,
    freqEnd: number,
    duration: number,
    peakGain: number
  ): void {
    this.playTone(ctx, dest, 'sine', freqStart, freqEnd, startTime, duration, peakGain, 0.005);
  }

  public playSfx(key: SfxKey, volume = 1.0): void {
    if (!this.isSfxEnabled()) return;

    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    // Never create or play audio before the first user gesture unlocks the AudioContext
    if (!ctx || !out || ctx.state !== 'running') return;

    const nowMs = performance.now();
    const minGap = key === 'move' ? 50 : 30;
    const prev = this.lastPlayedAt.get(key);
    if (prev !== undefined && nowMs - prev < minGap) return;
    this.lastPlayedAt.set(key, nowMs);

    const vol = Math.max(0, Math.min(1.5, volume));
    const t = ctx.currentTime;

    switch (key) {
      case 'select':
        this.synthSelect(ctx, out, t, vol);
        break;
      case 'move':
        this.synthMove(ctx, out, t, vol);
        break;
      case 'sword_clash':
        this.synthSwordClash(ctx, out, t, vol);
        break;
      case 'arrow_shot':
        this.synthArrowShot(ctx, out, t, vol);
        break;
      case 'catapult_explosion':
        this.synthCatapultExplosion(ctx, out, t, vol);
        break;
      case 'tower_build':
        this.synthTowerBuild(ctx, out, t, vol);
        break;
      case 'enemy_defeated':
        this.synthEnemyDefeated(ctx, out, t, vol);
        break;
      case 'era_fanfare':
        this.synthEraFanfare(ctx, out, t, vol);
        break;
      case 'boss_horn':
        this.synthBossHorn(ctx, out, t, vol);
        break;
      case 'wave_horn':
        this.synthWaveHorn(ctx, out, t, vol);
        break;
      case 'barrel_smash':
        this.synthBarrelSmash(ctx, out, t, vol);
        break;
      case 'gold_pickup':
        this.synthGoldPickup(ctx, out, t, vol);
        break;
      case 'buff':
        this.synthBuff(ctx, out, t, vol);
        break;
      case 'recruit':
        this.synthRecruit(ctx, out, t, vol);
        break;
      case 'end_turn':
        this.synthEndTurn(ctx, out, t, vol);
        break;
      case 'victory':
        this.synthVictory(ctx, out, t, vol);
        break;
      case 'defeat':
        this.synthDefeat(ctx, out, t, vol);
        break;
      case 'heal':
        this.synthHeal(ctx, out, t, vol);
        break;
      case 'trap_set':
        this.synthTrapSet(ctx, out, t, vol);
        break;
      case 'trap_snap':
        this.synthTrapSnap(ctx, out, t, vol);
        break;
      case 'knockback':
        this.synthKnockback(ctx, out, t, vol);
        break;
      case 'rally_cry':
        this.synthRallyCry(ctx, out, t, vol);
        break;
      case 'capture':
        this.synthCapture(ctx, out, t, vol);
        break;
      case 'ruin_discover':
        this.synthRuinDiscover(ctx, out, t, vol);
        break;
      case 'cannon':
        this.playTone(ctx, out, 'sine', 135, 28, t, 0.32, 0.44 * vol, 0.004);
        this.playNoise(ctx, out, 'lowpass', 880, 140, 1.2, t, 0.34, 0.38 * vol);
        break;
      case 'lightning':
        this.playNoise(ctx, out, 'highpass', 2400, 7200, 1.8, t, 0.18, 0.28 * vol);
        this.playTone(ctx, out, 'sawtooth', 980, 220, t, 0.16, 0.16 * vol, 0.003);
        break;
      case 'ice':
        this.playTone(ctx, out, 'sine', 1560, 2120, t, 0.12, 0.16 * vol, 0.002);
        this.playNoise(ctx, out, 'bandpass', 4200, 2800, 3.0, t + 0.02, 0.14, 0.2 * vol);
        break;
      case 'poison':
        this.playNoise(ctx, out, 'bandpass', 1800, 900, 2.5, t, 0.22, 0.18 * vol);
        this.playTone(ctx, out, 'triangle', 320, 190, t, 0.18, 0.12 * vol, 0.01);
        break;
      case 'hooves':
        this.playTone(ctx, out, 'triangle', 220, 110, t, 0.045, 0.2 * vol, 0.003);
        this.playTone(ctx, out, 'triangle', 240, 120, t + 0.06, 0.045, 0.18 * vol, 0.003);
        this.playTone(ctx, out, 'triangle', 210, 105, t + 0.12, 0.045, 0.2 * vol, 0.003);
        break;
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.6);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private playTone(
    ctx: AudioContext,
    dest: AudioNode,
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    startTime: number,
    duration: number,
    peakGain: number,
    attack = 0.005
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, peakGain), startTime + Math.min(attack, duration * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.015);
  }

  private playNoise(
    ctx: AudioContext,
    dest: AudioNode,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, startTime);
    filter.frequency.setValueAtTime(Math.max(40, freqStart), startTime);
    if (freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, peakGain), startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }

  // 1. Unit select / tap — crisp two-step retro chirp
  private synthSelect(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const jitter = 1 + (Math.random() - 0.5) * 0.04;
    this.playTone(ctx, out, 'square', 640 * jitter, 660 * jitter, t, 0.032, 0.14 * vol, 0.003);
    this.playTone(ctx, out, 'triangle', 960 * jitter, 1020 * jitter, t + 0.028, 0.045, 0.18 * vol, 0.003);
  }

  // 2. Unit move — crisp marching double-step thud
  private synthMove(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    this.playTone(ctx, out, 'triangle', 175, 92, t, 0.055, 0.22 * vol, 0.004);
    this.playNoise(ctx, out, 'bandpass', 520, 260, 1.5, t, 0.045, 0.12 * vol);
    this.playTone(ctx, out, 'triangle', 155, 84, t + 0.068, 0.055, 0.19 * vol, 0.004);
    this.playNoise(ctx, out, 'bandpass', 460, 220, 1.5, t + 0.068, 0.045, 0.1 * vol);
  }

  // 3. Sword clash (melee attack) — metallic ring + sharp steel impact
  private synthSwordClash(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const jitter = 1 + (Math.random() - 0.5) * 0.08;
    // Metallic noise scrape
    this.playNoise(ctx, out, 'bandpass', 3200 * jitter, 1400 * jitter, 2.8, t, 0.13, 0.34 * vol);
    // Ringing steel partials
    this.playTone(ctx, out, 'square', 1240 * jitter, 820 * jitter, t, 0.11, 0.16 * vol, 0.002);
    this.playTone(ctx, out, 'sawtooth', 1860 * jitter, 1180 * jitter, t + 0.006, 0.13, 0.13 * vol, 0.002);
    // Low punch
    this.playTone(ctx, out, 'triangle', 220, 75, t, 0.075, 0.24 * vol, 0.003);
  }

  // 4. Arrow shot (Archer / Watchtower / Ballista) — bowstring twang + high air zip
  private synthArrowShot(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const jitter = 1 + (Math.random() - 0.5) * 0.08;
    // Bowstring twang
    this.playTone(ctx, out, 'triangle', 540 * jitter, 185 * jitter, t, 0.075, 0.22 * vol, 0.003);
    // Crisp arrow whoosh
    this.playNoise(ctx, out, 'highpass', 1800 * jitter, 4600 * jitter, 1.2, t + 0.01, 0.11, 0.2 * vol);
  }

  // 5. Catapult explosion — heavy retro low-end boom + debris rumble
  private synthCatapultExplosion(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    // Sub-bass impact drop
    this.playTone(ctx, out, 'sine', 145, 32, t, 0.34, 0.42 * vol, 0.005);
    this.playTone(ctx, out, 'square', 98, 28, t, 0.24, 0.18 * vol, 0.004);
    // Explosive low-passed noise burst
    this.playNoise(ctx, out, 'lowpass', 950, 110, 1.4, t, 0.38, 0.4 * vol);
    // Crackle tail
    this.playNoise(ctx, out, 'bandpass', 1600, 420, 1.8, t + 0.03, 0.2, 0.16 * vol);
  }

  // 6. Tower build / repair — woody hammer double-knock + bright build chime
  private synthTowerBuild(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    // Two crisp hammer taps
    this.playTone(ctx, out, 'triangle', 260, 130, t, 0.055, 0.24 * vol, 0.003);
    this.playNoise(ctx, out, 'bandpass', 1100, 600, 2.0, t, 0.04, 0.16 * vol);
    this.playTone(ctx, out, 'triangle', 320, 160, t + 0.085, 0.055, 0.24 * vol, 0.003);
    this.playNoise(ctx, out, 'bandpass', 1300, 700, 2.0, t + 0.085, 0.04, 0.16 * vol);
    // Rising completion chime
    this.playTone(ctx, out, 'square', 523.25, 523.25, t + 0.16, 0.075, 0.14 * vol, 0.004);
    this.playTone(ctx, out, 'square', 659.25, 659.25, t + 0.22, 0.12, 0.15 * vol, 0.004);
  }

  // 7. Enemy defeated — retro falling KO sweep + reward ping
  private synthEnemyDefeated(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    this.playTone(ctx, out, 'sawtooth', 420, 115, t, 0.17, 0.18 * vol, 0.004);
    this.playNoise(ctx, out, 'lowpass', 720, 180, 1.0, t, 0.12, 0.14 * vol);
    // Crisp coin/bounty sparkle
    this.playTone(ctx, out, 'square', 880, 880, t + 0.12, 0.055, 0.12 * vol, 0.003);
    this.playTone(ctx, out, 'triangle', 1174.66, 1174.66, t + 0.17, 0.1, 0.16 * vol, 0.003);
  }

  // 8. Era upgrade fanfare — triumphant 4-note retro brass arpeggio
  private synthEraFanfare(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    const times = [0, 0.11, 0.22, 0.34];
    const durs = [0.12, 0.12, 0.14, 0.38];

    for (let i = 0; i < notes.length; i++) {
      const st = t + times[i];
      const dur = durs[i];
      this.playTone(ctx, out, 'square', notes[i], notes[i], st, dur, 0.16 * vol, 0.008);
      this.playTone(ctx, out, 'triangle', notes[i] * 0.5, notes[i] * 0.5, st, dur, 0.18 * vol, 0.008);
    }
  }

  // 9. Boss wave horn — deep ominous war horn swell
  private synthBossHorn(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, t);
    filter.frequency.linearRampToValueAtTime(760, t + 0.26);
    filter.frequency.linearRampToValueAtTime(340, t + 0.85);
    filter.Q.setValueAtTime(2.6, t);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, t);
    master.gain.linearRampToValueAtTime(0.32 * vol, t + 0.14);
    master.gain.setValueAtTime(0.3 * vol, t + 0.55);
    master.gain.exponentialRampToValueAtTime(0.0001, t + 0.88);

    filter.connect(master);
    master.connect(out);

    const freqs = [110, 110.8, 164.81]; // Deep A2 + detuned unison + fifth
    for (let i = 0; i < freqs.length; i++) {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freqs[i], t);
      osc.frequency.linearRampToValueAtTime(freqs[i] * 0.94, t + 0.86);
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + 0.9);
    }
  }

  // Regular wave horn — shorter, brighter fifth call
  private synthWaveHorn(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    this.playTone(ctx, out, 'sawtooth', 196, 196, t, 0.16, 0.14 * vol, 0.015);
    this.playTone(ctx, out, 'triangle', 196, 196, t, 0.16, 0.18 * vol, 0.015);
    this.playTone(ctx, out, 'sawtooth', 293.66, 290, t + 0.15, 0.28, 0.15 * vol, 0.015);
    this.playTone(ctx, out, 'triangle', 293.66, 290, t + 0.15, 0.28, 0.2 * vol, 0.015);
  }

  // Barrel smash — woody crunch
  private synthBarrelSmash(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    this.playTone(ctx, out, 'triangle', 210, 68, t, 0.11, 0.28 * vol, 0.003);
    this.playNoise(ctx, out, 'bandpass', 1400, 380, 1.4, t, 0.14, 0.3 * vol);
  }

  // Gold pickup — crisp classic 2-tone coin chime
  private synthGoldPickup(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    this.playTone(ctx, out, 'square', 987.77, 987.77, t, 0.06, 0.13 * vol, 0.003);
    this.playTone(ctx, out, 'square', 1318.51, 1318.51, t + 0.055, 0.14, 0.14 * vol, 0.003);
  }

  // Buff / Level up — bright ascending shimmer
  private synthBuff(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const notes = [587.33, 739.99, 880, 1174.66];
    for (let i = 0; i < notes.length; i++) {
      this.playTone(ctx, out, 'triangle', notes[i], notes[i], t + i * 0.055, 0.12, 0.18 * vol, 0.004);
    }
  }

  // Recruit unit — snappy military bugle triad
  private synthRecruit(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    this.playTone(ctx, out, 'triangle', 392, 392, t, 0.08, 0.2 * vol, 0.005);
    this.playTone(ctx, out, 'square', 523.25, 523.25, t + 0.075, 0.08, 0.14 * vol, 0.005);
    this.playTone(ctx, out, 'square', 659.25, 659.25, t + 0.15, 0.14, 0.16 * vol, 0.005);
  }

  // End turn — soft tactile click
  private synthEndTurn(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    this.playTone(ctx, out, 'triangle', 440, 330, t, 0.075, 0.18 * vol, 0.004);
    this.playTone(ctx, out, 'square', 220, 196, t + 0.05, 0.07, 0.1 * vol, 0.004);
  }

  // Victory fanfare
  private synthVictory(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.1, 0.2, 0.3, 0.44, 0.56];
    const durs = [0.1, 0.1, 0.1, 0.14, 0.11, 0.42];
    for (let i = 0; i < notes.length; i++) {
      this.playTone(ctx, out, 'square', notes[i], notes[i], t + times[i], durs[i], 0.16 * vol, 0.006);
      this.playTone(ctx, out, 'triangle', notes[i] * 0.5, notes[i] * 0.5, t + times[i], durs[i], 0.16 * vol, 0.006);
    }
  }

  // Defeat cadence
  private synthDefeat(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const notes = [392, 349.23, 311.13, 261.63];
    for (let i = 0; i < notes.length; i++) {
      this.playTone(ctx, out, 'sawtooth', notes[i], notes[i] * 0.96, t + i * 0.18, 0.22, 0.14 * vol, 0.01);
      this.playTone(ctx, out, 'triangle', notes[i] * 0.5, notes[i] * 0.48, t + i * 0.18, 0.22, 0.18 * vol, 0.01);
    }
  }

  // Priestess / Shaman heal — gentle shimmering harp arpeggio
  private synthHeal(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    for (let i = 0; i < notes.length; i++) {
      this.playTone(ctx, out, 'sine', notes[i], notes[i] * 1.02, t + i * 0.045, 0.16, 0.18 * vol, 0.008);
    }
  }

  // Sapper sets spike trap — crisp wood-and-iron mechanical latch
  private synthTrapSet(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    this.playTone(ctx, out, 'triangle', 280, 140, t, 0.06, 0.22 * vol, 0.003);
    this.playNoise(ctx, out, 'bandpass', 1800, 900, 2.2, t + 0.04, 0.06, 0.2 * vol);
    this.playTone(ctx, out, 'square', 520, 740, t + 0.07, 0.05, 0.12 * vol, 0.003);
  }

  // Spike trap springs — sharp metallic snap & crunch
  private synthTrapSnap(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    this.playNoise(ctx, out, 'bandpass', 3600, 1100, 2.5, t, 0.12, 0.36 * vol);
    this.playTone(ctx, out, 'sawtooth', 880, 240, t, 0.1, 0.2 * vol, 0.002);
    this.playTone(ctx, out, 'triangle', 190, 62, t + 0.02, 0.11, 0.26 * vol, 0.003);
  }

  // War Elephant knockback — heavy seismic thud + brassy bellow
  private synthKnockback(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    this.playTone(ctx, out, 'sine', 130, 38, t, 0.26, 0.4 * vol, 0.004);
    this.playNoise(ctx, out, 'lowpass', 720, 120, 1.4, t, 0.22, 0.34 * vol);
    this.playTone(ctx, out, 'sawtooth', 260, 180, t + 0.03, 0.15, 0.14 * vol, 0.005);
  }

  // Commander Rally Cry — heroic brass horn fanfare
  private synthRallyCry(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const notes = [392, 523.25, 659.25, 783.99];
    const times = [0, 0.075, 0.15, 0.23];
    for (let i = 0; i < notes.length; i++) {
      this.playTone(ctx, out, 'sawtooth', notes[i], notes[i], t + times[i], 0.18, 0.15 * vol, 0.008);
      this.playTone(ctx, out, 'triangle', notes[i] * 0.5, notes[i] * 0.5, t + times[i], 0.18, 0.18 * vol, 0.008);
    }
  }

  // Village / Gold Mine captured — bright rising chime
  private synthCapture(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const notes = [587.33, 739.99, 880];
    for (let i = 0; i < notes.length; i++) {
      this.playTone(ctx, out, 'square', notes[i], notes[i], t + i * 0.07, 0.12, 0.14 * vol, 0.004);
      this.playTone(ctx, out, 'triangle', notes[i], notes[i], t + i * 0.07, 0.14, 0.16 * vol, 0.004);
    }
  }

  // Ancient Ruin discovery — mysterious resonant chord
  private synthRuinDiscover(ctx: AudioContext, out: AudioNode, t: number, vol: number): void {
    const notes = [440, 554.37, 659.25, 880];
    for (let i = 0; i < notes.length; i++) {
      this.playTone(ctx, out, 'triangle', notes[i], notes[i] * 1.01, t + i * 0.065, 0.26, 0.16 * vol, 0.01);
    }
  }
}

export const gameAudio = new GameAudio();
