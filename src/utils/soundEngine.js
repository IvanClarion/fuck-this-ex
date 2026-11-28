// Procedural Web Audio API foley engine for dry vintage paper turns,
// fibrous paper tearing, and hardcover closing/sealing.
// Zero external audio assets required; respects user mute preference.

class VintageSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem('vintage_book_muted') === '1';
    } catch {
      this.muted = false;
    }
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      localStorage.setItem('vintage_book_muted', this.muted ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    return this.muted;
  }

  createNoiseBuffer(ctx, durationSeconds) {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSeconds);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish warm noise for organic paper texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
    }
    return buffer;
  }

  // Soft dry cotton-paper turn rustle
  playPageTurn(direction = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.28;
    const source = ctx.createBufferSource();
    source.buffer = this.createNoiseBuffer(ctx, duration);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(1.1, now);
    const startFreq = direction >= 0 ? 680 : 1120;
    const endFreq = direction >= 0 ? 1240 : 620;
    bandpass.frequency.setValueAtTime(startFreq, now);
    bandpass.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(320, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.055);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(bandpass);
    bandpass.connect(highpass);
    highpass.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration);
  }

  // Heavy linen cover opening
  playBookOpen() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Gentle low board resonance
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
    oscGain.gain.setValueAtTime(0.08, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    // Followed by soft paper fan
    setTimeout(() => this.playPageTurn(1), 70);
  }

  // Crisp fibrous paper-ripping sound with micro-fiber snaps
  playPaperTear() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.42;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Modulate white noise with jagged fiber-snap bursts
    for (let i = 0; i < length; i++) {
      const progress = i / length;
      const fiberGrain =
        0.35 +
        0.65 * Math.pow(Math.abs(Math.sin(progress * 95 + Math.sin(progress * 23) * 3)), 2.4);
      const crackle = Math.random() > 0.94 ? 1.65 : 0.7;
      data[i] = (Math.random() * 2 - 1) * fiberGrain * crackle * 0.35;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(1150, now);

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.setValueAtTime(0.85, now);
    bandpass.frequency.setValueAtTime(2100, now);
    bandpass.frequency.linearRampToValueAtTime(3400, now + duration * 0.75);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.035);
    gain.gain.setValueAtTime(0.24, now + duration * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration);
  }

  // Warm book-closing thud + wax seal press
  playBookCloseAndSeal() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.playPageTurn(-1);

    // Hardcover close thud
    const thudStart = now + 0.22;
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(108, thudStart);
    osc.frequency.exponentialRampToValueAtTime(36, thudStart + 0.26);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.setValueAtTime(0.24, thudStart);
    oscGain.gain.exponentialRampToValueAtTime(0.001, thudStart + 0.28);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(thudStart);
    osc.stop(thudStart + 0.3);
  }

  // Warm paper ignition swell + delicate dry-ember crackle pops
  playPaperBurn() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.5;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.992 * b0 + white * 0.12;
      b1 = 0.94 * b1 + white * 0.28;
      // Sparse crisp ember micro-pops
      const emberPop = Math.random() > 0.9965 ? (Math.random() * 2 - 1) * 1.9 : 0;
      data[i] = (b0 + b1) * 0.16 + emberPop * 0.32;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(260, now);
    lowpass.frequency.exponentialRampToValueAtTime(720, now + 0.14);
    lowpass.frequency.exponentialRampToValueAtTime(210, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration);
  }
}

export const soundEngine = new VintageSoundEngine();
