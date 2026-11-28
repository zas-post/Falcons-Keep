class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    }
  }

  public startMusic(urgent = false): void {
    if (!this.musicEnabled) return;
    this.stopMusic();
    const tempoMs = urgent ? 135 : 195;
    // Minor pentatonic / tense stealth arpeggio inspired by 8-bit covert games
    const bassPattern = urgent
      ? [110, 110, 146.83, 130.81, 110, 164.81, 146.83, 123.47]
      : [82.41, 82.41, 98.0, 110.0, 82.41, 82.41, 123.47, 98.0];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const freq = bassPattern[this.stepIndex % bassPattern.length];
      this.stepIndex++;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = urgent ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(urgent ? 0.045 : 0.035, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }, tempoMs);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number
  ): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  private playNoise(duration: number, volume: number, lowpassFreq = 1200): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpassFreq;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playShoot(): void {
    this.playNoise(0.075, 0.14, 2400);
    this.playTone(320, 90, 0.08, 'square', 0.08);
  }

  public playEnemyShoot(): void {
    this.playNoise(0.06, 0.09, 1600);
    this.playTone(210, 75, 0.07, 'sawtooth', 0.05);
  }

  public playHit(): void {
    this.playTone(170, 60, 0.07, 'triangle', 0.09);
  }

  public playPlayerHurt(): void {
    this.playTone(150, 55, 0.16, 'sawtooth', 0.14);
  }

  public playPickup(): void {
    this.playTone(520, 880, 0.09, 'square', 0.07);
  }

  public playKeyPickup(): void {
    this.playTone(660, 880, 0.08, 'triangle', 0.09);
    setTimeout(() => this.playTone(880, 1320, 0.12, 'triangle', 0.09), 70);
  }

  public playDoorOpen(): void {
    this.playTone(180, 340, 0.12, 'triangle', 0.08);
  }

  public playLockedDoor(): void {
    this.playTone(130, 100, 0.1, 'square', 0.07);
  }

  public playExplosion(): void {
    this.playNoise(0.45, 0.25, 650);
    this.playTone(95, 28, 0.4, 'sawtooth', 0.16);
  }

  public playRescue(): void {
    this.playTone(523.25, 659.25, 0.09, 'triangle', 0.1);
    setTimeout(() => this.playTone(659.25, 783.99, 0.11, 'triangle', 0.1), 85);
    setTimeout(() => this.playTone(783.99, 1046.5, 0.16, 'triangle', 0.1), 170);
  }

  public playElevator(): void {
    this.playTone(220, 440, 0.22, 'sine', 0.09);
  }

  public playArmCharge(): void {
    this.playTone(440, 660, 0.08, 'square', 0.1);
    setTimeout(() => this.playTone(660, 990, 0.12, 'square', 0.1), 90);
    setTimeout(() => this.playTone(990, 1320, 0.18, 'square', 0.1), 190);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, n * 1.02, 0.2, 'triangle', 0.11), idx * 110);
    });
  }

  public playGameOver(): void {
    const notes = [330, 293.66, 246.94, 196];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, n * 0.94, 0.25, 'sawtooth', 0.09), idx * 140);
    });
  }
}

export const retroAudio = new RetroAudioEngine();
