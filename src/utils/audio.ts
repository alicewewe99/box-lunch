/**
 * Soft warm marimba / music-box sound synthesizer using Web Audio API.
 * Keeps all sound effect hooks self-contained with zero external files.
 */

class SoundEffects {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  constructor() {
    const saved = localStorage.getItem('bento_sound_enabled');
    if (saved !== null) {
      this.enabled = saved === 'true';
    }
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private playTone(freq: number, startOffset: number, duration: number, peakGain: number, type: OscillatorType = 'triangle') {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public toggleSound(): boolean {
    this.enabled = !this.enabled;
    localStorage.setItem('bento_sound_enabled', String(this.enabled));
    if (this.enabled) {
      this.playCoin();
    }
    return this.enabled;
  }

  /** Soft wooden chime for +1 / selections */
  public playCoin() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      this.playTone(587.33, 0, 0.14, 0.14, 'triangle'); // D5
      this.playTone(880.0, 0.055, 0.22, 0.11, 'sine');   // A5
    } catch {
      // Ignore browser autoplay restrictions
    }
  }

  /** Warm ascending chord for +10 */
  public playSuperCoin() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      this.playTone(523.25, 0, 0.15, 0.12, 'triangle');    // C5
      this.playTone(659.25, 0.05, 0.16, 0.12, 'triangle'); // E5
      this.playTone(783.99, 0.1, 0.18, 0.12, 'triangle');  // G5
      this.playTone(1046.5, 0.15, 0.28, 0.1, 'sine');      // C6
    } catch {
      // Ignore
    }
  }

  /** Gentle soft descending tap for -1 / -10 */
  public playPipe() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      this.playTone(440.0, 0, 0.1, 0.1, 'triangle');   // A4
      this.playTone(329.63, 0.05, 0.16, 0.1, 'sine');  // E4
    } catch {
      // Ignore
    }
  }

  /** Cheerful cozy music-box phrase for copy success */
  public play1Up() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5, 880.0, 1046.5];
      notes.forEach((f, idx) => {
        this.playTone(f, idx * 0.065, idx === notes.length - 1 ? 0.34 : 0.14, 0.11, 'triangle');
      });
    } catch {
      // Ignore
    }
  }

  /** Calm settling note sequence for reset */
  public playReset() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      this.playTone(493.88, 0, 0.12, 0.1, 'sine');     // B4
      this.playTone(392.0, 0.075, 0.14, 0.1, 'sine');  // G4
      this.playTone(329.63, 0.15, 0.26, 0.09, 'sine'); // E4
    } catch {
      // Ignore
    }
  }
}

export const sounds = new SoundEffects();
