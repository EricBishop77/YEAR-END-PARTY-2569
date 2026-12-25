// Procedural Web Audio API Celestial Synthesizer
// Zero external audio files required — works offline & on Vercel seamlessly.

class CelestialAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** Soft crystalline chime when inscribing a participant or clicking */
  public playChime(pitchMultiplier = 1) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(528 * pitchMultiplier, now);
    osc.frequency.exponentialRampToValueAtTime(792 * pitchMultiplier, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  /** Mechanical brass astrolabe tick during spin */
  public playTick(step = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25];
    const freq = scale[step % scale.length];

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.06);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Grand celestial chord fanfare upon revealing a winner or breaking a seal */
  public playGrandReveal() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Lydian celestial chord: C4, E4, G4, B4, D5, F#5
    const frequencies = [261.63, 329.63, 392.0, 493.88, 587.33, 739.99];

    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = now + idx * 0.055;

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.075, startTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 2.2);
    });
  }

  /** Wax seal fracture + shimmer */
  public playSealBreak() {
    const ctx = this.getContext();
    if (!ctx) return;
    this.playChime(1.25);
    setTimeout(() => this.playGrandReveal(), 160);
  }
}

export const celestialAudio = new CelestialAudioEngine();
