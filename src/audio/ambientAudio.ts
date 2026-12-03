/**
 * Minimal procedural Web Audio API soundscape.
 * Starts muted by default; synthesizes a warm, low-volume ambient chord pad
 * and subtle UI hover ticks with zero external audio assets.
 */
export class AmbientAudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private enabled = false;

  isEnabled(): boolean {
    return this.enabled;
  }

  toggle(): boolean {
    if (this.enabled) {
      this.disable();
    } else {
      this.enable();
    }
    return this.enabled;
  }

  enable(): void {
    if (this.enabled) return;
    if (typeof window === 'undefined') return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, this.ctx.currentTime);

        this.masterGain.connect(filter);
        filter.connect(this.ctx.destination);

        // Warm ambient D-minor9 harmonic bed
        const freqs = [146.83, 220.0, 261.63, 329.63];
        this.oscillators = freqs.map((freq, i) => {
          const osc = this.ctx!.createOscillator();
          const oscGain = this.ctx!.createGain();
          osc.type = i % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);
          oscGain.gain.setValueAtTime(0.02 / freqs.length, this.ctx!.currentTime);
          osc.connect(oscGain);
          oscGain.connect(this.masterGain!);
          osc.start();
          return osc;
        });
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.masterGain?.gain.exponentialRampToValueAtTime(
        0.55,
        this.ctx.currentTime + 0.65
      );
      this.enabled = true;
    } catch {
      this.enabled = false;
    }
  }

  disable(): void {
    if (!this.enabled) return;
    this.enabled = false;
    if (this.ctx && this.masterGain) {
      try {
        this.masterGain.gain.exponentialRampToValueAtTime(
          0.0001,
          this.ctx.currentTime + 0.3
        );
      } catch {
        // Ignore ramp errors on closing contexts
      }
    }
  }

  playHoverTick(): void {
    if (!this.enabled || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(760, this.ctx.currentTime + 0.045);
      gain.gain.setValueAtTime(0.018, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.065);
    } catch {
      // Safe no-op
    }
  }

  dispose(): void {
    this.disable();
    for (const osc of this.oscillators) {
      try {
        osc.stop();
      } catch {
        // Already stopped
      }
    }
    this.oscillators = [];
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
