'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Square,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  X,
  Send,
  Loader2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Edit3,
  Calendar,
  IndianRupee,
  Clock,
  User,
  Building,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useAuth } from './AuthProvider';
import {
  SpeechRecognitionService,
  SUPPORTED_VOICE_LANGUAGES,
  SpeechProviderType,
} from '@/lib/voice/SpeechRecognitionService';
import { RecordedAudioResult } from '@/lib/voice/AudioRecorder';
import { parseVoiceIntent, ParsedVoiceResult, SingleParsedAction } from '@/lib/voice/intentParser';
import { playTone, speakVoiceReply, stopVoiceReply } from '@/lib/voice/audioFeedback';
import { VoiceDiagnosticsPanel, VoiceDiagnosticsData } from './VoiceDiagnosticsPanel';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActionConfirmed?: (result: ParsedVoiceResult) => Promise<void>;
  defaultLanguage?: string;
}

export function VoiceAssistantModal({
  isOpen,
  onClose,
  onActionConfirmed,
  defaultLanguage = 'ta-IN',
}: VoiceAssistantModalProps) {
  const { language, t } = useLanguage();
  const vmT = (t as any)?.voiceModal || {};
  const { userId, workerId: authWorkerId, userName: authUserName, userPhone: authUserPhone, isDemoMode } = useAuth();

  const effectiveWorkerId = authWorkerId || userId || (typeof window !== 'undefined' ? localStorage.getItem('kural_worker_id') || localStorage.getItem('kural_clerk_id') : '') || (isDemoMode ? 'wkr_ravi_001' : '');
  const effectiveWorkerName = authUserName || (typeof window !== 'undefined' ? localStorage.getItem('kural_user_name') : '') || (isDemoMode ? 'Ravi Kumar' : 'Worker');
  const effectiveWorkerPhone = authUserPhone || '';

  // Core Stages: 'ready' | 'recording' | 'processing' | 'review' | 'executing' | 'success'
  const [stage, setStage] = useState<'ready' | 'recording' | 'processing' | 'review' | 'executing' | 'success'>('ready');

  // Language & Provider Settings
  const [selectedLang, setSelectedLang] = useState<string>(
    language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'ta-IN'
  );
  const [preferredProvider, setPreferredProvider] = useState<SpeechProviderType>('sarvam-ai');

  // Audio & Mic States
  const [micVolume, setMicVolume] = useState<number>(0);
  const [waveformBars, setWaveformBars] = useState<number[]>(new Array(16).fill(10));
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [recordedAudio, setRecordedAudio] = useState<RecordedAudioResult | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  // Transcript & Action Review States
  const [transcript, setTranscript] = useState<string>('');
  const [isEditingTranscript, setIsEditingTranscript] = useState<boolean>(false);
  const [parsedResult, setParsedResult] = useState<ParsedVoiceResult | null>(null);
  const [executionResult, setExecutionResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Manual typed command state
  const [manualText, setManualText] = useState<string>('');
  const [autoSpeakReply, setAutoSpeakReply] = useState<boolean>(true);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState<boolean>(false);

  // Diagnostics State
  const [diagData, setDiagData] = useState<VoiceDiagnosticsData>({
    micPermission: 'unknown',
    micVolume: 0,
    recordingDurationMs: 0,
    audioSizeBytes: 0,
    audioMimeType: 'audio/webm;codecs=opus',
    activeProvider: 'Sarvam AI (saaras:v3)',
    transcriptionLatencyMs: 0,
    rawTranscript: '',
    detectedLanguage: 'ta-IN',
    extractedActions: [],
    executionStatus: 'idle',
  });

  const speechServiceRef = useRef<SpeechRecognitionService | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Initialize service
  useEffect(() => {
    speechServiceRef.current = new SpeechRecognitionService();
    return () => {
      speechServiceRef.current?.cleanup();
    };
  }, []);

  // Check microphone permissions
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.permissions) {
      navigator.permissions
        .query({ name: 'microphone' as any })
        .then((perm) => {
          setDiagData((prev) => ({ ...prev, micPermission: perm.state as any }));
          perm.onchange = () => {
            setDiagData((prev) => ({ ...prev, micPermission: perm.state as any }));
          };
        })
        .catch(() => {});
    }
  }, []);

  // Reset modal on open/close
  useEffect(() => {
    if (isOpen) {
      setStage('ready');
      setTranscript('');
      setParsedResult(null);
      setErrorMsg(null);
      setExecutionResult(null);
      setRecordedAudio(null);
      setRecordingSeconds(0);
      setMicVolume(0);
    } else {
      stopRecording();
      stopVoiceReply();
      setIsAssistantSpeaking(false);
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
    }
  }, [isOpen]);

  // Clean timer and ongoing voice on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopVoiceReply();
    };
  }, []);

  // START RECORDING
  const startRecording = async () => {
    if (!speechServiceRef.current) return;

    stopVoiceReply();
    setIsAssistantSpeaking(false);
    setErrorMsg(null);
    setTranscript('');
    setParsedResult(null);
    setRecordedAudio(null);
    setRecordingSeconds(0);

    try {
      await speechServiceRef.current.startRecording({
        onVolume: (vol) => {
          setMicVolume(vol);
          setDiagData((prev) => ({ ...prev, micVolume: vol }));
        },
        onWaveform: (data) => {
          // Take 16 representative frequency bars
          const step = Math.floor(data.length / 16);
          const bars: number[] = [];
          for (let i = 0; i < 16; i++) {
            bars.push(Math.max(10, Math.min(100, Math.round((data[i * step] / 255) * 100))));
          }
          setWaveformBars(bars);
        },
      });

      playTone('start');
      setStage('recording');
      setDiagData((prev) => ({ ...prev, micPermission: 'granted' }));

      // Duration counter
      const start = Date.now();
      timerRef.current = setInterval(() => {
        setRecordingSeconds(Math.floor((Date.now() - start) / 1000));
      }, 1000);
    } catch (err: any) {
      console.error('Failed to start microphone recording:', err);
      setErrorMsg('Microphone access blocked or unavailable. Please grant permission or type below.');
      setDiagData((prev) => ({ ...prev, micPermission: 'denied', errorMessage: err.message }));
      setStage('ready');
    }
  };

  // STOP RECORDING & SEND TO STT PIPELINE
  const stopRecording = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (!speechServiceRef.current) return;
    playTone('stop');
    setStage('processing');

    const result = await speechServiceRef.current.stopAndTranscribe(selectedLang, preferredProvider);

    if (result.audioResult) {
      setRecordedAudio(result.audioResult);
      setDiagData((prev) => ({
        ...prev,
        audioSizeBytes: result.audioResult!.sizeBytes,
        audioMimeType: result.audioResult!.mimeType,
        recordingDurationMs: result.audioResult!.durationMs,
      }));
    }

    if (result.success && result.transcript) {
      setTranscript(result.transcript);
      setDiagData((prev) => ({
        ...prev,
        activeProvider: result.provider,
        transcriptionLatencyMs: result.latencyMs,
        rawTranscript: result.transcript,
        detectedLanguage: result.detectedLanguageCode,
      }));

      // Analyze intent with Groq / Deterministic Parser and automatically give chime + voice reply
      const parsed = await analyzeIntent(result.transcript);
      setStage('review');

      playTone('reply');
      if (autoSpeakReply && parsed?.readBackText) {
        const replyText =
          language === 'ta'
            ? parsed.readBackText.ta
            : language === 'hi'
            ? parsed.readBackText.hi
            : parsed.readBackText.en;
        handleSpeakText(replyText);
      }
    } else {
      playTone('error');
      setErrorMsg(result.error || 'Could not transcribe speech clearly. Try speaking again or type your command.');
      setDiagData((prev) => ({ ...prev, errorMessage: result.error }));
      setStage('ready');
    }
  };

  // ANALYZE INTENT VIA GROQ OR DETERMINISTIC ENGINE
  const analyzeIntent = async (textToAnalyze: string): Promise<ParsedVoiceResult | null> => {
    try {
      const res = await fetch('/api/ai/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: textToAnalyze,
          language: selectedLang,
          todayDate: new Date().toISOString().split('T')[0],
        }),
      });

      const json = await res.json();
      if (json.success && json.result) {
        setParsedResult(json.result);
        setDiagData((prev) => ({
          ...prev,
          extractedActions: json.result.actions,
        }));
        return json.result as ParsedVoiceResult;
      }
    } catch (e: any) {
      console.warn('Intent API error, using local fallback parser:', e);
    }

    const fallback = parseVoiceIntent(textToAnalyze);
    setParsedResult(fallback);
    setDiagData((prev) => ({
      ...prev,
      extractedActions: fallback.actions,
    }));
    return fallback;
  };

  // MANUAL TEXT SUBMISSION
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim()) return;

    const cleanText = manualText.trim();
    setStage('processing');
    setTranscript(cleanText);
    setDiagData((prev) => ({
      ...prev,
      activeProvider: 'Manual Text Input',
      rawTranscript: cleanText,
    }));

    const parsed = await analyzeIntent(cleanText);
    setManualText('');
    setStage('review');

    playTone('reply');
    if (autoSpeakReply && parsed?.readBackText) {
      const replyText =
        language === 'ta'
          ? parsed.readBackText.ta
          : language === 'hi'
          ? parsed.readBackText.hi
          : parsed.readBackText.en;
      handleSpeakText(replyText);
    }
  };

  // REPLAY RECORDED AUDIO
  const handleTogglePlayAudio = () => {
    if (!recordedAudio) return;

    if (!audioPlayerRef.current) {
      audioPlayerRef.current = new Audio(recordedAudio.audioUrl);
      audioPlayerRef.current.onended = () => setIsPlayingAudio(false);
    }

    if (isPlayingAudio) {
      audioPlayerRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioPlayerRef.current.play();
      setIsPlayingAudio(true);
    }
  };

  // SPEAK TEXT CONFIRMATION (Sarvam AI / Web Speech API resilient fallback)
  const handleSpeakText = (text: string, overrideLang?: string) => {
    if (!text) return;
    const langTag =
      overrideLang ||
      (selectedLang && selectedLang !== 'auto'
        ? selectedLang
        : language === 'ta'
        ? 'ta-IN'
        : language === 'hi'
        ? 'hi-IN'
        : 'en-IN');

    speakVoiceReply(text, langTag, {
      onStart: () => setIsAssistantSpeaking(true),
      onEnd: () => setIsAssistantSpeaking(false),
    });
  };

  // CONFIRM AND EXECUTE ALL ACTIONS TO DATABASE
  const handleConfirmAndExecute = async () => {
    if (!parsedResult) return;

    setStage('executing');
    setDiagData((prev) => ({ ...prev, executionStatus: 'executing' }));

    try {
      const executedTypes: string[] = [];

      for (const action of parsedResult.actions) {
        const workerIdToUse = (action.workerId && !action.workerId.startsWith('wkr_ravi')) ? action.workerId : (effectiveWorkerId || 'wkr_ravi_001');

        if (action.type === 'RECORD_ATTENDANCE') {
          const res = await fetch('/api/db/attendance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              worker_id: workerIdToUse,
              date: action.date || new Date().toISOString().split('T')[0],
              status: action.status || 'full',
              hours_worked: action.status === 'half' ? 4 : 8,
              reporter_role: 'worker',
              confirmation_status: 'self_reported',
              notes: action.description || 'Voice Attendance Entry',
            }),
          });
          if (res.ok) executedTypes.push('Attendance');
        } else if (action.type === 'RECORD_ADVANCE') {
          const res = await fetch('/api/db/advances', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              worker_id: workerIdToUse,
              date: action.date || new Date().toISOString().split('T')[0],
              amount_paise: action.amountPaise || 50000,
              reporter_role: 'worker',
              confirmation_status: 'self_reported',
              notes: action.description || 'Voice Advance Entry',
            }),
          });
          if (res.ok) executedTypes.push(`Advance ₹${(action.amountPaise || 50000) / 100}`);
        } else if (action.type === 'JOIN_WORKSITE') {
          const res = await fetch('/api/worker/join-worksite', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              join_code: action.joinCode || 'METRO4',
              worker_id: workerIdToUse,
              worker_name: effectiveWorkerName,
              worker_phone: effectiveWorkerPhone,
              occupation: 'General Worker',
              method: 'voice',
            }),
          });
          if (res.ok) executedTypes.push(`Worksite Join Request (${action.joinCode})`);
        }
      }

      // Broadcast database updated event
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('kural:db-updated'));
      }

      // Trigger caller callback if present
      if (onActionConfirmed) {
        await onActionConfirmed(parsedResult);
      }

      const receiptMsg = `Executed: ${executedTypes.join(', ')} persisted to persistent ledger.`;
      setExecutionResult(receiptMsg);
      setDiagData((prev) => ({
        ...prev,
        executionStatus: 'persisted',
        persistenceResult: receiptMsg,
      }));

      setStage('success');
      playTone('success');

      // Spoken readout
      if (autoSpeakReply) {
        const readText =
          language === 'ta'
            ? 'வெற்றிகரமாக பதிவு செய்யப்பட்டது.'
            : language === 'hi'
            ? 'सफलतापूर्वक दर्ज किया गया।'
            : 'Saved successfully.';
        handleSpeakText(readText);
      }
    } catch (err: any) {
      console.error('Execution failure:', err);
      playTone('error');
      setErrorMsg('Failed to persist action to database. Please try again.');
      setDiagData((prev) => ({
        ...prev,
        executionStatus: 'failed',
        errorMessage: err.message,
      }));
      setStage('review');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl border border-gray-200 overflow-hidden">
        
        {/* Top Header */}
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#05603A] text-white flex items-center justify-center">
              <Mic className="w-4 h-4 text-emerald-100" />
            </div>
            <div>
              <h3 className="font-sans font-black text-sm text-[#0F2942]">
                KURAL Voice Assistant
              </h3>
              <span className="text-[10px] text-gray-500 block">
                Multilingual AI Engine • Sarvam AI & Groq Whisper
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setAutoSpeakReply((prev) => {
                  const next = !prev;
                  if (!next) {
                    stopVoiceReply();
                    setIsAssistantSpeaking(false);
                  }
                  return next;
                });
              }}
              title={autoSpeakReply ? 'Auto Voice Reply: ON' : 'Auto Voice Reply: OFF'}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
                autoSpeakReply
                  ? 'bg-emerald-50 text-[#05603A] border-emerald-200 hover:bg-emerald-100'
                  : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
              }`}
            >
              {autoSpeakReply ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{autoSpeakReply ? 'Voice Reply ON' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          
          {/* Controls: Language Selector & STT Provider Badge */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-gray-50 rounded-2xl border border-gray-200 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-700 text-[11px]">Language:</span>
              <select
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#05603A]"
              >
                {SUPPORTED_VOICE_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-gray-400 font-bold uppercase">STT:</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Sarvam AI & Groq
              </span>
            </div>
          </div>

          {/* =========================================================================
              STAGE 1: READY / IDLE
              ========================================================================= */}
          {stage === 'ready' && (
            <div className="py-6 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-[#EBF6EE] animate-pulse" />
                <button
                  type="button"
                  onClick={startRecording}
                  className="relative z-10 w-24 h-24 rounded-full bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white flex flex-col items-center justify-center shadow-xl transition-all border-4 border-white cursor-pointer group"
                >
                  <Mic className="w-10 h-10 group-hover:scale-110 transition-transform" />
                </button>
              </div>

              <div className="space-y-1">
                <span className="font-sans font-black text-base text-gray-900 block">
                  {vmT.readyHeading || 'Tap Microphone to Speak'}
                </span>
                <p className="text-xs text-gray-500 max-w-sm">
                  {vmT.readySub || 'Speak naturally in your preferred language. Example:'}
                </p>
                <div className="pt-2 flex flex-col gap-1.5 text-xs text-gray-700 font-medium">
                  {language === 'ta' && (
                    <span className="bg-gray-50 py-1 px-3 rounded-lg border border-gray-200">
                      &ldquo;ரவி இன்னைக்கு முழு நாள் வேலை செய்தார். 500 ரூபாய் முன்பணம் கொடுத்தேன்.&rdquo;
                    </span>
                  )}
                  {language === 'hi' && (
                    <span className="bg-gray-50 py-1 px-3 rounded-lg border border-gray-200">
                      &ldquo;रवि ने आज पूरा दिन काम किया। 500 रुपये एडवांस दिए।&rdquo;
                    </span>
                  )}
                  {language === 'en' && (
                    <span className="bg-gray-50 py-1 px-3 rounded-lg border border-gray-200">
                      &ldquo;Mark Ravi present today and record 500 rupees advance.&rdquo;
                    </span>
                  )}
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                  {errorMsg}
                </div>
              )}
            </div>
          )}

          {/* =========================================================================
              STAGE 2: RECORDING (REAL VOLUME & REAL WAVEFORM)
              ========================================================================= */}
          {stage === 'recording' && (
            <div className="py-6 flex flex-col items-center justify-center text-center space-y-5">
              {/* Pulsing Recording Orb */}
              <div className="relative w-36 h-36 flex items-center justify-center">
                <div
                  style={{ transform: `scale(${1 + (micVolume / 100) * 0.4})` }}
                  className="absolute inset-0 rounded-full bg-red-100 transition-transform duration-75"
                />
                <button
                  type="button"
                  onClick={stopRecording}
                  className="relative z-10 w-24 h-24 rounded-full bg-red-600 hover:bg-red-700 text-white flex flex-col items-center justify-center shadow-xl border-4 border-white cursor-pointer"
                >
                  <Square className="w-8 h-8 fill-white" />
                  <span className="text-[10px] font-bold mt-1">STOP</span>
                </button>
              </div>

              {/* Real Audio Waveform Visualization */}
              <div className="w-full max-w-xs h-12 flex items-center justify-center gap-1 px-4 py-2 bg-gray-50 rounded-2xl border border-gray-200">
                {waveformBars.map((height, i) => (
                  <div
                    key={i}
                    style={{ height: `${height}%` }}
                    className="flex-1 bg-red-500 rounded-full transition-all duration-75"
                  />
                ))}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-center gap-2 text-red-600 font-bold text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
                  <span>Listening... {recordingSeconds}s</span>
                </div>
                <p className="text-xs text-gray-500">
                  Speak naturally. Click Stop when finished.
                </p>
              </div>
            </div>
          )}

          {/* =========================================================================
              STAGE 3: PROCESSING STT & INTENT
              ========================================================================= */}
          {stage === 'processing' && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-10 h-10 text-[#05603A] animate-spin" />
              <div className="space-y-1">
                <span className="font-bold text-sm text-gray-900 block">
                  Processing Speech with Sarvam AI & Groq...
                </span>
                <span className="text-xs text-gray-500 block">
                  Extracting worker identity, attendance, and rupee amounts
                </span>
              </div>
            </div>
          )}

          {/* =========================================================================
              STAGE 4: REVIEW TRANSCRIPT & CONFIRM ACTIONS
              ========================================================================= */}
          {stage === 'review' && (
            <div className="space-y-4 pt-1">
              {/* Transcript Review Card with Replay Button */}
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-500 uppercase tracking-wider text-[10px]">
                    Recorded Transcript
                  </span>
                  
                  <div className="flex items-center gap-2">
                    {recordedAudio && (
                      <button
                        type="button"
                        onClick={handleTogglePlayAudio}
                        className="text-[11px] font-bold text-[#05603A] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        {isPlayingAudio ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
                        <span>{isPlayingAudio ? 'Stop' : 'Replay Voice'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsEditingTranscript(!isEditingTranscript)}
                      className="text-[11px] text-gray-600 hover:text-gray-900 flex items-center gap-1 cursor-pointer font-bold"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{isEditingTranscript ? 'Done' : 'Edit'}</span>
                    </button>
                  </div>
                </div>

                {isEditingTranscript ? (
                  <div className="space-y-2">
                    <textarea
                      value={transcript}
                      onChange={(e) => setTranscript(e.target.value)}
                      rows={2}
                      className="w-full p-2.5 bg-white border border-gray-300 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#05603A]"
                    />
                    <button
                      type="button"
                      onClick={() => analyzeIntent(transcript)}
                      className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      Re-analyze Edited Text
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-gray-900 font-semibold leading-relaxed bg-white p-3 rounded-xl border border-gray-200">
                    &ldquo;{transcript}&rdquo;
                  </p>
                )}
              </div>

              {/* Extracted Structured Actions List (shown for ledger / action commands) */}
              {parsedResult?.intent !== 'CONVERSATIONAL_REPLY' && (parsedResult?.actions?.length || 0) > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-700 block">
                    Recognized Actions ({parsedResult?.actions.length || 0}):
                  </span>

                  {parsedResult?.actions.map((act, index) => (
                    <div
                      key={index}
                      className="p-3.5 bg-[#EBF6EE] rounded-xl border border-emerald-300 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#05603A] text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {act.type === 'RECORD_ATTENDANCE' ? (
                            <Calendar className="w-4 h-4 text-emerald-200" />
                          ) : act.type === 'RECORD_ADVANCE' ? (
                            <IndianRupee className="w-4 h-4 text-amber-200" />
                          ) : (
                            <Building className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div>
                          <span className="font-bold text-gray-900 block">{act.description}</span>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-gray-600">
                            {act.workerName && (
                              <span className="bg-white px-2 py-0.5 rounded border border-emerald-200 font-medium">
                                Worker: {act.workerName}
                              </span>
                            )}
                            {act.amountRupees && (
                              <span className="bg-white px-2 py-0.5 rounded border border-emerald-200 font-mono font-bold text-emerald-800">
                                ₹{act.amountRupees} ({act.amountPaise} paise)
                              </span>
                            )}
                            {act.date && <span>Date: {act.date}</span>}
                          </div>
                        </div>
                      </div>

                      <span className="bg-[#05603A] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Ready
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Spoken AI Reply Card */}
              {parsedResult?.readBackText && (
                <div
                  className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                    !parsedResult.requiresConfirmation
                      ? 'bg-emerald-50/90 border-emerald-300'
                      : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {!parsedResult.requiresConfirmation ? (
                      <Sparkles className={`w-4 h-4 text-[#05603A] shrink-0 mt-0.5 ${isAssistantSpeaking ? 'animate-pulse' : ''}`} />
                    ) : (
                      <Volume2 className={`w-4 h-4 text-amber-800 shrink-0 mt-0.5 ${isAssistantSpeaking ? 'animate-pulse text-[#05603A]' : ''}`} />
                    )}
                    <div className="min-w-0 space-y-0.5">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider block ${
                          isAssistantSpeaking ? 'text-[#05603A]' : 'text-gray-500'
                        }`}
                      >
                        {isAssistantSpeaking ? 'Speaking AI Reply...' : 'AI Voice Reply'}
                      </span>
                      <span
                        className={`font-semibold leading-relaxed block ${
                          !parsedResult.requiresConfirmation ? 'text-gray-900' : 'text-amber-950'
                        }`}
                      >
                        {language === 'ta'
                          ? parsedResult.readBackText.ta
                          : language === 'hi'
                          ? parsedResult.readBackText.hi
                          : parsedResult.readBackText.en}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isAssistantSpeaking) {
                        stopVoiceReply();
                        setIsAssistantSpeaking(false);
                      } else {
                        handleSpeakText(
                          language === 'ta'
                            ? parsedResult.readBackText.ta
                            : language === 'hi'
                            ? parsedResult.readBackText.hi
                            : parsedResult.readBackText.en
                        );
                      }
                    }}
                    title={isAssistantSpeaking ? 'Stop speaking' : 'Replay AI voice reply'}
                    className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 cursor-pointer flex items-center gap-1 shrink-0 text-[10px] font-bold shadow-2xs"
                  >
                    {isAssistantSpeaking ? <Square className="w-3 h-3" /> : <Volume2 className="w-3.5 h-3.5 text-[#05603A]" />}
                    <span>{isAssistantSpeaking ? 'Stop' : 'Replay'}</span>
                  </button>
                </div>
              )}

              {/* Action Buttons: Confirm vs Conversational Ask More */}
              {parsedResult?.requiresConfirmation ? (
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={startRecording}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{vmT.reRecord || 'Re-record'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirmAndExecute}
                    className="flex-2 py-3 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                    <span>{vmT.confirmAction || 'Confirm & Save to Ledger'}</span>
                  </button>
                </div>
              ) : (
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={startRecording}
                    className="flex-2 py-3 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <Mic className="w-4 h-4 text-emerald-200" />
                    <span>{language === 'ta' ? 'மீண்டும் பேசவும்' : language === 'hi' ? 'फिर से बोलें' : 'Speak Again / Ask More'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>{vmT.doneBtn || 'Done'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* =========================================================================
              STAGE 5: EXECUTING DATABASE ACTIONS
              ========================================================================= */}
          {stage === 'executing' && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-10 h-10 text-[#05603A] animate-spin" />
              <div className="space-y-1">
                <span className="font-bold text-sm text-gray-900 block">
                  Writing Confirmed Actions to Persistent Ledger...
                </span>
                <span className="text-xs text-gray-500 block">
                  Deterministic integer paise arithmetic applied
                </span>
              </div>
            </div>
          )}

          {/* =========================================================================
              STAGE 6: SUCCESS RECEIPT
              ========================================================================= */}
          {stage === 'success' && (
            <div className="py-6 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#EBF6EE] text-[#05603A] flex items-center justify-center border-4 border-emerald-100 shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h4 className="font-sans font-black text-base text-gray-900">
                  {vmT.successHeading || 'Action Successfully Recorded!'}
                </h4>
                <p className="text-xs text-gray-600 max-w-sm">
                  {executionResult || vmT.successSub || 'Actions successfully recorded and dashboards updated.'}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-[#05603A] hover:bg-[#077849] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-xs"
              >
                {vmT.doneBtn || 'Done'}
              </button>
            </div>
          )}

          {/* Fallback Manual Text Input (Always available) */}
          <form onSubmit={handleManualSubmit} className="pt-2 border-t border-gray-100 flex gap-2">
            <input
              type="text"
              placeholder={vmT.manualPlaceholder || 'Or type voice command manually here...'}
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#05603A]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-[#0F2942] hover:bg-[#1a3d60] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{vmT.sendBtn || 'Send'}</span>
            </button>
          </form>

          {/* Development Voice Diagnostics Panel */}
          <VoiceDiagnosticsPanel data={diagData} />

        </div>
      </div>
    </div>
  );
}
