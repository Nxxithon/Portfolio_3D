/**
 * Layered Procedural Workstation Foley & Ambient Sound Engine.
 * Mirrors henryheffernan.com's audio layers (startup chime, subtle office/PC hum,
 * separate mouse_down / mouse_up micro-clicks, and 6 distinct mechanical keystroke
 * pitches) using 100% self-contained Web Audio synthesis.
 */
export class FoleyAudioEngine {
  private ctx: AudioContext | null = null;
  private bedGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private chordStep = 0;
  private bedOscs: OscillatorNode[] = [];
  private muted = false;
  private started = false;
  private keyVariantCounter = 0;

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;

    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return null;

    try {
      this.ctx = new AudioCtor();
      return this.ctx;
    } catch {
      return null;
    }
  }

  unlockAndPlayStartup(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      if (!this.started) {
        this.started = true;
        // Subtle warm workstation fan / room presence bed
        this.bedGain = ctx.createGain();
        this.bedGain.gain.setValueAtTime(
          this.muted ? 0.0001 : 0.025,
          ctx.currentTime
        );
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(240, ctx.currentTime);
        this.bedGain.connect(lp);
        lp.connect(ctx.destination);

        const freqs = [110, 164.81, 220];
        this.bedOscs = freqs.map((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(f, ctx.currentTime);
          g.gain.setValueAtTime(0.14 / freqs.length, ctx.currentTime);
          osc.connect(g);
          g.connect(this.bedGain!);
          osc.start();
          return osc;
        });

        // Warm, chill, low-volume Lo-Fi Rhodes studio music bus
        this.musicGain = ctx.createGain();
        this.musicGain.gain.setValueAtTime(
          this.muted ? 0.0001 : 0.034,
          ctx.currentTime
        );
        const musicLp = ctx.createBiquadFilter();
        musicLp.type = 'lowpass';
        musicLp.frequency.setValueAtTime(920, ctx.currentTime);
        musicLp.Q.setValueAtTime(0.7, ctx.currentTime);
        this.musicGain.connect(musicLp);
        musicLp.connect(ctx.destination);

        this.startChillLoop();
      }

      if (this.muted) return;

      // Crisp 3-note modern workstation boot chord
      const chord = [329.63, 440.0, 659.25];
      chord.forEach((freq, idx) => {
        const startAt = ctx.currentTime + idx * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startAt);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.045, startAt + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.75);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startAt);
        osc.stop(startAt + 0.8);
      });
    } catch {
      // Ignore browser autoplay restrictions safely
    }
  }

  private startChillLoop(): void {
    // 4-bar chill lo-fi progression (Cmaj9 -> Am9 -> Fmaj9 -> G6/9)
    const chords: number[][] = [
      [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
      [110.0, 196.0, 246.94, 261.63, 329.63], // Am9
      [87.31, 164.81, 220.0, 261.63, 329.63], // Fmaj9
      [98.0, 164.81, 196.0, 246.94, 293.66], // G6/9
    ];

    const triggerBar = () => {
      if (!this.ctx || !this.musicGain || this.muted) return;
      if (this.ctx.state !== 'running') return;

      const notes = chords[this.chordStep % chords.length];
      this.chordStep++;
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.musicGain) return;
        const startAt = now + idx * 0.065;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        // Warm Rhodes-like sine/triangle blend
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, startAt);
        // Subtle detune warmth
        osc.detune.setValueAtTime((idx - 2) * 2.5, startAt);

        env.gain.setValueAtTime(0.0001, startAt);
        env.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.14, startAt + 0.18);
        env.gain.exponentialRampToValueAtTime(0.05, startAt + 1.6);
        env.gain.exponentialRampToValueAtTime(0.0001, startAt + 3.4);

        osc.connect(env);
        env.connect(this.musicGain);
        osc.start(startAt);
        osc.stop(startAt + 3.5);
      });
    };

    // Start first chill chord softly right after boot chime settles
    if (typeof window !== 'undefined') {
      window.setTimeout(triggerBar, 650);
      this.musicTimer = window.setInterval(triggerBar, 3400);
    }
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (this.ctx && this.bedGain) {
      try {
        this.bedGain.gain.exponentialRampToValueAtTime(
          this.muted ? 0.0001 : 0.025,
          this.ctx.currentTime + 0.15
        );
      } catch {
        // Safe no-op
      }
    }
    if (this.ctx && this.musicGain) {
      try {
        this.musicGain.gain.exponentialRampToValueAtTime(
          this.muted ? 0.0001 : 0.034,
          this.ctx.currentTime + 0.2
        );
      } catch {
        // Safe no-op
      }
    }
  }

  playMouseDown(): void {
    if (this.muted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1150, t);
      osc.frequency.exponentialRampToValueAtTime(380, t + 0.018);
      gain.gain.setValueAtTime(0.032, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.025);
    } catch {
      // Safe no-op
    }
  }

  playMouseUp(): void {
    if (this.muted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(760, t);
      osc.frequency.exponentialRampToValueAtTime(310, t + 0.014);
      gain.gain.setValueAtTime(0.018, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.02);
    } catch {
      // Safe no-op
    }
  }

  playKeystroke(): void {
    if (this.muted || !this.ctx) return;
    try {
      const pitches = [420, 455, 490, 525, 470, 550];
      const baseFreq = pitches[this.keyVariantCounter % pitches.length];
      this.keyVariantCounter++;

      const t = this.ctx.currentTime;
      // Tactile top click + deep PBT keycap bottom-out thock
      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(baseFreq * 1.8, t);
      clickOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, t + 0.026);
      clickGain.gain.setValueAtTime(0.028, t);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
      clickOsc.connect(clickGain);
      clickGain.connect(this.ctx.destination);
      clickOsc.start(t);
      clickOsc.stop(t + 0.035);
    } catch {
      // Safe no-op
    }
  }

  dispose(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    for (const osc of this.bedOscs) {
      try {
        osc.stop();
      } catch {
        // Already stopped
      }
    }
    this.bedOscs = [];
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
