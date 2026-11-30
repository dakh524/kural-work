/**
 * KURAL WORK — Unified Multi-Provider Speech Recognition Service
 * Orchestrates:
 * 1. Sarvam AI STT (saaras:v3)
 * 2. Groq Whisper Multilingual STT (whisper-large-v3-turbo)
 * 3. Browser Web Speech API (webkitSpeechRecognition)
 * 4. Manual Text Input Fallback
 */

import { AudioRecorder, RecordedAudioResult } from './AudioRecorder';

export type SpeechProviderType =
  | 'sarvam-ai'
  | 'groq-whisper'
  | 'web-speech-api'
  | 'manual-text';

export interface SupportedVoiceLanguage {
  code: string;
  label: string;
  nativeLabel: string;
}

export const SUPPORTED_VOICE_LANGUAGES: SupportedVoiceLanguage[] = [
  { code: 'auto', label: 'Auto Detect', nativeLabel: 'தானியங்கி (Auto)' },
  { code: 'ta-IN', label: 'Tamil', nativeLabel: 'தமிழ் (Tamil)' },
  { code: 'en-IN', label: 'English', nativeLabel: 'English (India)' },
  { code: 'hi-IN', label: 'Hindi', nativeLabel: 'हिन्दी (Hindi)' },
  { code: 'te-IN', label: 'Telugu', nativeLabel: 'తెలుగు (Telugu)' },
  { code: 'ml-IN', label: 'Malayalam', nativeLabel: 'മലയാളം (Malayalam)' },
  { code: 'kn-IN', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ (Kannada)' },
  { code: 'bn-IN', label: 'Bengali', nativeLabel: 'বাংলা (Bengali)' },
  { code: 'mr-IN', label: 'Marathi', nativeLabel: 'मराठी (Marathi)' },
  { code: 'gu-IN', label: 'Gujarati', nativeLabel: 'ગુજરાતી (Gujarati)' },
  { code: 'pa-IN', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ (Punjabi)' },
  { code: 'od-IN', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ (Odia)' },
];

export interface TranscriptionResponse {
  success: boolean;
  transcript: string;
  detectedLanguageCode: string;
  provider: string;
  latencyMs: number;
  audioResult?: RecordedAudioResult;
  error?: string;
  fallbackTriggered?: boolean;
}

export class SpeechRecognitionService {
  private recorder: AudioRecorder;
  private webRecognition: any = null;
  private activeProvider: SpeechProviderType = 'sarvam-ai';

  constructor() {
    this.recorder = new AudioRecorder();
  }

  public getRecorder(): AudioRecorder {
    return this.recorder;
  }

  public setActiveProvider(provider: SpeechProviderType) {
    this.activeProvider = provider;
  }

  public getActiveProvider(): SpeechProviderType {
    return this.activeProvider;
  }

  /**
   * Start microphone audio recording with real visualizer callbacks
   */
  public async startRecording(options?: {
    onVolume?: (volume: number) => void;
    onWaveform?: (data: Uint8Array) => void;
  }): Promise<void> {
    await this.recorder.start(options);
  }

  /**
   * Stop microphone recording and immediately transcribe via multi-provider STT
   */
  public async stopAndTranscribe(
    languageCode: string = 'ta-IN',
    forcedProvider?: SpeechProviderType
  ): Promise<TranscriptionResponse> {
    const audioResult = await this.recorder.stop();

    if (!audioResult || audioResult.sizeBytes < 500) {
      return {
        success: false,
        transcript: '',
        detectedLanguageCode: languageCode,
        provider: 'None',
        latencyMs: 0,
        error: 'No speech detected or recording was too quiet/empty. Please speak clearly.',
      };
    }

    const providerToUse = forcedProvider || this.activeProvider;

    // Send audio blob to /api/voice/stt (handles Sarvam AI -> Groq Whisper fallback)
    const formData = new FormData();
    formData.append('file', audioResult.blob, 'speech.wav');
    formData.append('language_code', languageCode);
    formData.append('provider', providerToUse);

    const startFetch = Date.now();
    try {
      const res = await fetch('/api/voice/stt', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      const latencyMs = Date.now() - startFetch;

      if (json.success && json.transcript) {
        return {
          success: true,
          transcript: json.transcript,
          detectedLanguageCode: json.detected_language_code || languageCode,
          provider: json.provider || providerToUse,
          latencyMs: json.latency_ms || latencyMs,
          audioResult,
          fallbackTriggered: json.fallback_triggered,
        };
      }

      return {
        success: false,
        transcript: '',
        detectedLanguageCode: languageCode,
        provider: json.provider || providerToUse,
        latencyMs,
        audioResult,
        error: json.error || 'Transcription failed',
      };
    } catch (err: any) {
      return {
        success: false,
        transcript: '',
        detectedLanguageCode: languageCode,
        provider: providerToUse,
        latencyMs: Date.now() - startFetch,
        audioResult,
        error: err.message || 'Network error communicating with speech service',
      };
    }
  }

  /**
   * Re-transcribe an already recorded audio result (for retry or provider switch)
   */
  public async retranscribe(
    audioBlob: Blob,
    languageCode: string = 'ta-IN',
    provider: SpeechProviderType = 'groq-whisper'
  ): Promise<TranscriptionResponse> {
    const formData = new FormData();
    formData.append('file', audioBlob, 'retry.wav');
    formData.append('language_code', languageCode);
    formData.append('provider', provider);

    const startFetch = Date.now();
    try {
      const res = await fetch('/api/voice/stt', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      return {
        success: Boolean(json.success),
        transcript: json.transcript || '',
        detectedLanguageCode: json.detected_language_code || languageCode,
        provider: json.provider || provider,
        latencyMs: Date.now() - startFetch,
        error: json.error,
      };
    } catch (err: any) {
      return {
        success: false,
        transcript: '',
        detectedLanguageCode: languageCode,
        provider,
        latencyMs: Date.now() - startFetch,
        error: err.message,
      };
    }
  }

  /**
   * Clean up all hardware resources
   */
  public cleanup() {
    this.recorder.cleanup();
  }
}
