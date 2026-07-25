/**
 * Aakash Lingam Portfolio UI Sound Synthesizer
 * Synthesizes sounds dynamically in the browser using the Web Audio API.
 * Lazily initialized on first user interaction to bypass browser autoplay blocks.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.audioInitiated = false;
  }

  init() {
    if (this.audioInitiated) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();
      this.audioInitiated = true;
      console.log("Web Audio API Initialized successfully.");
    } catch (e) {
      console.warn("Web Audio API not supported in this browser:", e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem("sfx-muted", this.muted ? "true" : "false");
    return this.muted;
  }

  setMute(state) {
    this.muted = state;
    localStorage.setItem("sfx-muted", this.muted ? "true" : "false");
  }

  play(type, arg = 440) {
    this.init();
    this.resume();
    if (this.muted || !this.ctx) return;

    switch (type) {
      case "hover":
        this.playHoverTick();
        break;
      case "click":
        this.playClickBlip();
        break;
      case "pluck":
        this.playPluckTone(arg); // arg is frequency
        break;
      case "swoosh":
        this.playSwooshSweep();
        break;
      case "load":
        this.playLoadingBeep(arg); // arg is pitch multiplier (0.5 to 2.0)
        break;
    }
  }

  // Synthesize a very short, organic tick sound (5ms) for hovers
  playHoverTick() {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.008);

    gain.gain.setValueAtTime(0.015, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.008);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.008);
  }

  // Synthesize a crisp select blip (25ms) for button clicks
  playClickBlip() {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.setValueAtTime(950, this.ctx.currentTime + 0.005);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.045);
  }

  // Synthesize a springy pluck string tone (Karplus-Strong approximation)
  playPluckTone(freq = 150) {
    const osc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    // Add micro-wobble for realistic string vibration
    osc.frequency.linearRampToValueAtTime(freq * 0.98, this.ctx.currentTime + 0.4);

    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(freq * 0.5, this.ctx.currentTime);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 3, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(freq * 0.5, this.ctx.currentTime + 0.35);

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    subOsc.start();
    osc.stop(this.ctx.currentTime + 0.4);
    subOsc.stop(this.ctx.currentTime + 0.4);
  }

  // Synthesize a wind-like swoosh sound using filtered white noise
  playSwooshSweep() {
    const bufferSize = this.ctx.sampleRate * 0.25; // 0.25 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Fill buffer with white noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(4, this.ctx.currentTime);
    filter.frequency.setValueAtTime(200, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1400, this.ctx.currentTime + 0.1);
    filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.25);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.25);

    noiseNode.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noiseNode.start();
    noiseNode.stop(this.ctx.currentTime + 0.25);
  }

  // Synthesize soft, melodic loading progress beeps
  playLoadingBeep(multiplier = 1.0) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    const baseFreq = 440 * multiplier;
    osc.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.09);
  }
}

// Global Sound Instance
const sfx = new SoundEngine();
window.sfx = sfx;

// Auto load mute state from storage
if (localStorage.getItem("sfx-muted") === "true") {
  sfx.setMute(true);
}
