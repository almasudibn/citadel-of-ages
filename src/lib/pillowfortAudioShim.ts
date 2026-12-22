export interface CreateAudioOptions {
  bgmVolume?: number;
  sfxVolume?: number;
  muteStorageKey?: string;
  defaultSfxMinGapMs?: number;
}

export interface AudioManager {
  readonly context: AudioContext | null;
  readonly bgmGain: GainNode | null;
  readonly sfxGain: GainNode | null;
  isMuted(): boolean;
  setMuted(muted: boolean): void;
  unlock(): Promise<void>;
}

export function createAudio(options: CreateAudioOptions = {}): AudioManager {
  const bgmVol = options.bgmVolume ?? 0.25;
  const sfxVol = options.sfxVolume ?? 0.7;
  const storageKey = options.muteStorageKey;

  let muted = false;
  if (storageKey) {
    try {
      const saved = window.localStorage?.getItem(storageKey);
      if (saved === '1' || saved === 'true') muted = true;
    } catch {
      // Ignore storage access errors
    }
  }

  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let bgmGain: GainNode | null = null;
  let sfxGain: GainNode | null = null;

  function ensureContext(): AudioContext | null {
    if (ctx) return ctx;
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 1;
    masterGain.connect(ctx.destination);

    bgmGain = ctx.createGain();
    bgmGain.gain.value = bgmVol;
    bgmGain.connect(masterGain);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = sfxVol;
    sfxGain.connect(masterGain);

    return ctx;
  }

  return {
    get context() {
      return ensureContext();
    },
    get bgmGain() {
      ensureContext();
      return bgmGain;
    },
    get sfxGain() {
      ensureContext();
      return sfxGain;
    },
    isMuted() {
      return muted;
    },
    setMuted(next: boolean) {
      muted = Boolean(next);
      if (masterGain && ctx) {
        masterGain.gain.setValueAtTime(muted ? 0 : 1, ctx.currentTime);
      }
      if (storageKey) {
        try {
          window.localStorage?.setItem(storageKey, muted ? '1' : '0');
        } catch {
          // Ignore storage access errors
        }
      }
    },
    async unlock() {
      const c = ensureContext();
      if (c && c.state === 'suspended') {
        try {
          await c.resume();
        } catch {
          // Ignore autoplay restriction errors until next user gesture
        }
      }
    },
  };
}
