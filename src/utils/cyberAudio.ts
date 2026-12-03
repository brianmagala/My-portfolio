const STORAGE_KEY = 'cyber_sfx_enabled';

type Listener = (enabled: boolean) => void;

class CyberSoundBank {
  private ctx: AudioContext | null = null;
  private enabled: boolean = false;
  private lastHoverAt: number = 0;
  private listeners = new Set<Listener>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored !== null) {
          this.enabled = stored === 'true';
        }
      } catch {
        // Ignore storage errors
      }
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  public unlock(): void {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
    if (next) {
      this.unlock();
      this.click();
    }
    this.listeners.forEach((cb) => cb(this.enabled));
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private playTone(options: {
    freqStart: number;
    freqEnd?: number;
    duration: number;
    gain: number;
    type?: OscillatorType;
    cutoff?: number;
    delay?: number;
  }): void {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const {
      freqStart,
      freqEnd = freqStart,
      duration,
      gain,
      type = 'square',
      cutoff = 2200,
      delay = 0,
    } = options;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const amp = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(40, freqEnd),
          now + duration
        );
      }

      // Low-pass filter produces warm, low-fidelity cyber terminal character
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, now);
      filter.Q.setValueAtTime(1.8, now);

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.004);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(amp);
      amp.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {
      // Fail silently on audio node scheduling errors
    }
  }

  /** Subtle short low-fi hover blip */
  public hover(): void {
    if (!this.enabled) return;
    const now = performance.now();
    if (now - this.lastHoverAt < 65) return;
    this.lastHoverAt = now;

    this.playTone({
      freqStart: 880,
      freqEnd: 1180,
      duration: 0.032,
      gain: 0.018,
      type: 'triangle',
      cutoff: 2000,
    });
  }

  /** Crisp low-fi cyber button confirm chirp */
  public click(): void {
    if (!this.enabled) return;
    this.unlock();

    this.playTone({
      freqStart: 620,
      freqEnd: 540,
      duration: 0.028,
      gain: 0.032,
      type: 'square',
      cutoff: 1900,
      delay: 0,
    });
    this.playTone({
      freqStart: 980,
      freqEnd: 1120,
      duration: 0.036,
      gain: 0.026,
      type: 'triangle',
      cutoff: 2400,
      delay: 0.022,
    });
  }

  /** Stuttered data-processing burst for section breaches & signal jitter */
  public glitch(): void {
    if (!this.enabled) return;
    this.unlock();

    const steps = [340, 1140, 260, 860, 420];
    steps.forEach((freq, idx) => {
      this.playTone({
        freqStart: freq,
        freqEnd: freq * 0.82,
        duration: 0.032,
        gain: 0.026,
        type: idx % 2 === 0 ? 'sawtooth' : 'square',
        cutoff: 1650,
        delay: idx * 0.038,
      });
    });
  }

  /** Clean dual-tone unlock chime for access granted */
  public grant(): void {
    if (!this.enabled) return;
    this.playTone({
      freqStart: 587.33,
      duration: 0.055,
      gain: 0.03,
      type: 'triangle',
      cutoff: 2600,
      delay: 0,
    });
    this.playTone({
      freqStart: 880,
      duration: 0.095,
      gain: 0.032,
      type: 'triangle',
      cutoff: 2800,
      delay: 0.052,
    });
  }

  /** Subtle low data tick for terminal / network micro-stutter */
  public dataTick(): void {
    if (!this.enabled) return;
    this.playTone({
      freqStart: 420,
      freqEnd: 280,
      duration: 0.026,
      gain: 0.016,
      type: 'square',
      cutoff: 1400,
    });
  }
}

export const cyberAudio = new CyberSoundBank();
