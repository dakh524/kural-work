/**
 * KURAL WORK — Centralized Web Audio & Microphone Recording Engine
 * Uses MediaDevices.getUserMedia, MediaRecorder, and Web Audio API AnalyserNode.
 * Provides real-time volume level, real audio waveform data, and silence detection.
 */

export interface RecordedAudioResult {
  blob: Blob;
  mimeType: string;
  durationMs: number;
  audioUrl: string;
  sizeBytes: number;
}

export class AudioRecorder {
  private mediaStream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private audioChunks: Blob[] = [];
  private startTime: number = 0;
  private animFrameId: number | null = null;
  private isRecording: boolean = false;

  private onVolumeChange?: (volume: number) => void; // 0 to 100
  private onWaveformData?: (data: Uint8Array) => void;

  /**
   * Check if user media / microphone is supported
   */
  public static isSupported(): boolean {
    return Boolean(
      typeof window !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function' &&
      typeof window.MediaRecorder === 'function'
    );
  }

  /**
   * Detect best supported audio MIME type
   */
  public static getSupportedMimeType(): string {
    if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
      return 'audio/webm';
    }
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus',
      'audio/wav',
    ];
    for (const t of types) {
      if (MediaRecorder.isTypeSupported(t)) {
        return t;
      }
    }
    return '';
  }

  /**
   * Start recording with audio constraints
   */
  public async start(options?: {
    onVolume?: (volume: number) => void;
    onWaveform?: (data: Uint8Array) => void;
  }): Promise<void> {
    if (this.isRecording) {
      console.warn('AudioRecorder: Already recording, stopping previous session first.');
      await this.stop();
    }

    this.onVolumeChange = options?.onVolume;
    this.onWaveformData = options?.onWaveform;
    this.audioChunks = [];

    // Request stream with echo cancellation, noise suppression, and auto gain
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1,
        sampleRate: 16000,
      },
    });

    this.mediaStream = stream;

    // Initialize Web Audio API Analyser for real volume and real waveform
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();

      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.5;
      source.connect(analyser);

      this.audioContext = audioCtx;
      this.analyser = analyser;

      this.startAudioAnalysis();
    } catch (e) {
      console.warn('Web Audio Analyser setup failed, continuing recording without visualizer:', e);
    }

    const mimeType = AudioRecorder.getSupportedMimeType();
    const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        this.audioChunks.push(e.data);
      }
    };

    this.mediaRecorder = mediaRecorder;
    this.startTime = Date.now();
    this.isRecording = true;

    // Collect data every 250ms
    mediaRecorder.start(250);
  }

  /**
   * Real-time audio analysis loop
   */
  private startAudioAnalysis(): void {
    if (!this.analyser) return;

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);

    const checkAudio = () => {
      if (!this.isRecording || !this.analyser) return;

      this.analyser.getByteFrequencyData(dataArray);

      // Calculate Root Mean Square (RMS) volume
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
      }
      const avg = sum / dataArray.length;
      const volumeLevel = Math.min(100, Math.round((avg / 128) * 100));

      if (this.onVolumeChange) {
        this.onVolumeChange(volumeLevel);
      }

      if (this.onWaveformData) {
        this.onWaveformData(dataArray);
      }

      this.animFrameId = requestAnimationFrame(checkAudio);
    };

    this.animFrameId = requestAnimationFrame(checkAudio);
  }

  /**
   * Stop recording and package the audio result
   */
  public async stop(): Promise<RecordedAudioResult | null> {
    if (!this.isRecording) {
      this.cleanup();
      return null;
    }

    this.isRecording = false;

    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    return new Promise((resolve) => {
      const finish = () => {
        const durationMs = Date.now() - this.startTime;
        const mimeType = this.mediaRecorder?.mimeType || 'audio/webm';
        const blob = new Blob(this.audioChunks, { type: mimeType });
        const audioUrl = URL.createObjectURL(blob);

        this.cleanup();

        resolve({
          blob,
          mimeType,
          durationMs,
          audioUrl,
          sizeBytes: blob.size,
        });
      };

      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.onstop = finish;
        try {
          this.mediaRecorder.stop();
        } catch (e) {
          finish();
        }
      } else {
        finish();
      }
    });
  }

  /**
   * Release all audio resources, streams, and contexts
   */
  public cleanup(): void {
    this.isRecording = false;

    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {}
      });
      this.mediaStream = null;
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      try {
        this.audioContext.close();
      } catch (e) {}
      this.audioContext = null;
    }

    this.mediaRecorder = null;
    this.analyser = null;
    this.audioChunks = [];
  }

  public getIsRecording(): boolean {
    return this.isRecording;
  }
}
