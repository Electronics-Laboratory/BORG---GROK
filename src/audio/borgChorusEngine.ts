export interface ChorusPlaybackOptions {
  chorusDepth?: number; // 0 to 1
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: Error) => void;
}

class BorgChorusEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private activeSources: AudioNode[] = [];
  private activeOscillators: OscillatorNode[] = [];
  private activeAudioBuffers: AudioBufferSourceNode[] = [];
  private isCurrentlyPlaying = false;
  private frequencyData: Uint8Array<ArrayBuffer> | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.analyser) {
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.frequencyData = new Uint8Array(this.analyser.frequencyBinCount);
    }
    return this.ctx;
  }

  public stop(): void {
    for (const src of this.activeAudioBuffers) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already stopped sources
      }
    }
    for (const osc of this.activeOscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    }
    for (const node of this.activeSources) {
      try {
        node.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }
    this.activeAudioBuffers = [];
    this.activeOscillators = [];
    this.activeSources = [];
    this.isCurrentlyPlaying = false;
  }

  public getEnergyLevel(): number {
    if (!this.isCurrentlyPlaying || !this.analyser || !this.frequencyData) {
      return 0;
    }
    this.analyser.getByteFrequencyData(this.frequencyData);
    let sum = 0;
    for (let i = 0; i < this.frequencyData.length; i++) {
      sum += this.frequencyData[i];
    }
    return sum / (this.frequencyData.length * 255);
  }

  public async playBase64Wav(
    base64Wav: string,
    options: ChorusPlaybackOptions = {}
  ): Promise<void> {
    this.stop();
    const ctx = this.ensureContext();
    const analyser = this.analyser!;

    try {
      const binary = atob(base64Wav);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
      const depth = options.chorusDepth ?? 0.85;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.92;
      masterGain.connect(analyser);
      analyser.connect(ctx.destination);

      // Voice 1: Primary anchor
      const primary = ctx.createBufferSource();
      primary.buffer = audioBuffer;
      primary.playbackRate.value = 0.97;
      const primaryGain = ctx.createGain();
      primaryGain.gain.value = 0.72;
      primary.connect(primaryGain);
      primaryGain.connect(masterGain);

      // Voice 2: Deep sub-harmonic drone layer
      const bass = ctx.createBufferSource();
      bass.buffer = audioBuffer;
      bass.playbackRate.value = 0.84;
      const bassFilter = ctx.createBiquadFilter();
      bassFilter.type = 'lowpass';
      bassFilter.frequency.value = 1150;
      const bassGain = ctx.createGain();
      bassGain.gain.value = 0.58 * depth;
      bass.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(masterGain);

      // Voice 3: Metallic upper unison with subtle combat-alcove delay
      const metallic = ctx.createBufferSource();
      metallic.buffer = audioBuffer;
      metallic.playbackRate.value = 1.035;
      const metallicDelay = ctx.createDelay(0.1);
      metallicDelay.delayTime.value = 0.022;
      const metallicFilter = ctx.createBiquadFilter();
      metallicFilter.type = 'bandpass';
      metallicFilter.frequency.value = 1650;
      metallicFilter.Q.value = 1.3;
      const metallicGain = ctx.createGain();
      metallicGain.gain.value = 0.36 * depth;
      metallic.connect(metallicDelay);
      metallicDelay.connect(metallicFilter);
      metallicFilter.connect(metallicGain);
      metallicGain.connect(masterGain);

      // Subtle Vinculum 58Hz carrier hum under speech
      const carrierOsc = ctx.createOscillator();
      carrierOsc.type = 'triangle';
      carrierOsc.frequency.value = 58;
      const carrierGain = ctx.createGain();
      carrierGain.gain.value = 0.045 * depth;
      carrierOsc.connect(carrierGain);
      carrierGain.connect(masterGain);

      this.activeAudioBuffers = [primary, bass, metallic];
      this.activeOscillators = [carrierOsc];
      this.activeSources = [
        masterGain,
        primaryGain,
        bassFilter,
        bassGain,
        metallicDelay,
        metallicFilter,
        metallicGain,
        carrierGain,
      ];

      this.isCurrentlyPlaying = true;
      options.onStart?.();

      primary.onended = () => {
        this.stop();
        options.onEnd?.();
      };

      const startAt = ctx.currentTime + 0.02;
      primary.start(startAt);
      bass.start(startAt);
      metallic.start(startAt + 0.014);
      carrierOsc.start(startAt);
    } catch (err) {
      this.stop();
      options.onError?.(err instanceof Error ? err : new Error(String(err)));
    }
  }
}

export const borgChorusEngine = new BorgChorusEngine();
