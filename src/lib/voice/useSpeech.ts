'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { parseVoiceIntent, ParsedVoiceResult } from './intentParser';
import { LanguageCode } from '../i18n/translations';

interface UseSpeechProps {
  language: LanguageCode;
  onIntentRecognized?: (result: ParsedVoiceResult) => void;
}

export function useSpeech({ language, onIntentRecognized }: UseSpeechProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [parsedResult, setParsedResult] = useState<ParsedVoiceResult | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [speechProvider, setSpeechProvider] = useState<'web-speech-api' | 'groq-whisper' | 'sarvam-ai'>('web-speech-api');

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const isManuallyStoppedRef = useRef<boolean>(false);

  // Map language code to BCP 47 tag for Web Speech API and SpeechSynthesis
  const getLanguageTag = useCallback((lang: LanguageCode) => {
    switch (lang) {
      case 'ta':
        return 'ta-IN';
      case 'hi':
        return 'hi-IN';
      case 'te':
        return 'te-IN';
      case 'ml':
        return 'ml-IN';
      case 'kn':
        return 'kn-IN';
      case 'mr':
        return 'mr-IN';
      case 'bn':
        return 'bn-IN';
      case 'en':
      default:
        return 'en-IN';
    }
  }, []);

  // Process final recognized text through Groq LLM with deterministic regex fallback
  const processTranscript = useCallback(
    async (text: string) => {
      const cleanText = text.trim();
      if (!cleanText) return;

      setIsProcessing(true);
      setTranscript(cleanText);
      setInterimTranscript('');

      try {
        const res = await fetch('/api/ai/intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: cleanText,
            language,
            todayDate: new Date().toISOString().split('T')[0],
          }),
        });

        if (res.ok) {
          const json = await res.json();
          if (json.success && json.result) {
            setParsedResult(json.result);
            if (onIntentRecognized) {
              onIntentRecognized(json.result);
            }
            setIsProcessing(false);
            return;
          }
        }
      } catch (e) {
        console.warn('Groq intent API failed, falling back to deterministic parser:', e);
      }

      // Local Deterministic Fallback
      const local = parseVoiceIntent(cleanText);
      setParsedResult(local);
      if (onIntentRecognized) {
        onIntentRecognized(local);
      }
      setIsProcessing(false);
    },
    [language, onIntentRecognized]
  );

  // Initialize and update Browser Web Speech API instance
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = getLanguageTag(language);

    recognition.onstart = () => {
      setIsListening(true);
      setAudioError(null);
      setSpeechProvider('web-speech-api');
    };

    recognition.onresult = (event: any) => {
      let final = '';
      let interim = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const item = event.results[i];
        const text = item[0]?.transcript || '';
        if (item.isFinal) {
          final += text;
        } else {
          interim += text;
        }
      }

      if (interim) {
        setInterimTranscript(interim);
      }

      if (final) {
        setTranscript(final);
        setInterimTranscript('');
        processTranscript(final);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('SpeechRecognition error:', event.error);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setAudioError('Microphone permission blocked. Please allow microphone access in your browser or type your command below.');
      } else if (event.error === 'no-speech') {
        // Soft error: don't permanently break
        setAudioError('No speech detected. Please speak clearly or try typing.');
      } else if (event.error === 'network') {
        setAudioError('Browser speech network connection issue. You can speak again, record audio, or use manual text input.');
      } else if (event.error === 'audio-capture') {
        setAudioError('No microphone detected or audio capture is busy. Check microphone connection.');
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      if (!isManuallyStoppedRef.current && isListening) {
        // If continuous stopped unexpectedly
      }
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, [language, getLanguageTag, processTranscript, isListening]);

  // Primary Start Listening: Web Speech API
  const startListening = useCallback(async () => {
    setAudioError(null);
    setInterimTranscript('');
    isManuallyStoppedRef.current = false;

    // Check if SpeechRecognition exists
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition && recognitionRef.current) {
        try {
          recognitionRef.current.lang = getLanguageTag(language);
          recognitionRef.current.start();
          return;
        } catch (err: any) {
          // If already running, abort and restart
          try {
            recognitionRef.current.abort();
            setTimeout(() => {
              if (recognitionRef.current) {
                recognitionRef.current.lang = getLanguageTag(language);
                recognitionRef.current.start();
              }
            }, 100);
            return;
          } catch (e) {
            console.warn('Failed to start Web Speech API, offering server recording fallback:', e);
          }
        }
      }
    }

    // Fallback: If Web Speech API is not supported (e.g. Firefox), use MediaRecorder with Groq Whisper
    startServerAudioRecording();
  }, [language, getLanguageTag]);

  // Fallback Audio Recording for Groq Whisper / Sarvam AI
  const startServerAudioRecording = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setAudioError('Microphone access is not supported by your browser. Please type your message below.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      // Detect supported mime type
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });

        if (audioBlob.size > 500) {
          setIsProcessing(true);
          try {
            const formData = new FormData();
            formData.append('file', audioBlob, 'voice-recording.webm');
            formData.append('language_code', getLanguageTag(language));
            formData.append('provider', 'groq'); // Groq Whisper first

            const res = await fetch('/api/voice/stt', {
              method: 'POST',
              body: formData,
            });

            if (res.ok) {
              const json = await res.json();
              if (json.success && json.transcript) {
                setSpeechProvider(json.provider.includes('groq') ? 'groq-whisper' : 'sarvam-ai');
                await processTranscript(json.transcript);
                return;
              }
            }
            setAudioError('Could not transcribe audio. Please speak again or type below.');
          } catch (err: any) {
            setAudioError('Audio processing failed: ' + err.message);
          } finally {
            setIsProcessing(false);
          }
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsListening(true);
      setSpeechProvider('groq-whisper');
    } catch (err: any) {
      setAudioError('Microphone permission blocked or device unavailable: ' + err.message);
      setIsListening(false);
    }
  }, [language, getLanguageTag, processTranscript]);

  // Stop Listening
  const stopListening = useCallback(() => {
    isManuallyStoppedRef.current = true;

    // Stop Web Speech
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }

    // Stop MediaRecorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }

    setIsListening(false);
  }, []);

  // Text-To-Speech: Primary Browser SpeechSynthesis with Sarvam AI fallback
  const speakText = useCallback(
    async (text: string, langCode: LanguageCode = language) => {
      if (typeof window === 'undefined' || !text) return;

      // Stop any existing audio
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }

      setIsSpeaking(true);
      const targetLangTag = getLanguageTag(langCode);

      // 1. Primary: Browser SpeechSynthesis
      if (window.speechSynthesis) {
        try {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = targetLangTag;
          utterance.rate = 0.95;

          const voices = window.speechSynthesis.getVoices();
          // Find matching native voice (e.g. ta-IN, hi-IN, en-IN)
          const matched = voices.find(
            (v) =>
              v.lang.toLowerCase() === targetLangTag.toLowerCase() ||
              v.lang.toLowerCase().startsWith(langCode.toLowerCase())
          );
          if (matched) {
            utterance.voice = matched;
          }

          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => {
            // If browser synthesis errors out, try Sarvam TTS fallback
            fallbackSarvamTTS(text, targetLangTag);
          };

          window.speechSynthesis.speak(utterance);
          return;
        } catch (e) {
          console.warn('Browser SpeechSynthesis failed, trying Sarvam fallback:', e);
        }
      }

      // 2. Fallback: Sarvam AI TTS
      fallbackSarvamTTS(text, targetLangTag);
    },
    [language, getLanguageTag]
  );

  // Fallback Sarvam TTS function
  const fallbackSarvamTTS = async (text: string, langTag: string) => {
    try {
      const res = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          language: langTag,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.audioBase64) {
          const audioUrl = `data:${json.mimeType || 'audio/wav'};base64,${json.audioBase64}`;
          const audio = new Audio(audioUrl);
          currentAudioRef.current = audio;

          audio.onended = () => {
            setIsSpeaking(false);
            currentAudioRef.current = null;
          };
          audio.onerror = () => {
            setIsSpeaking(false);
          };

          await audio.play();
          return;
        }
      }
    } catch (err) {
      console.warn('Sarvam TTS fallback unavailable:', err);
    }
    setIsSpeaking(false);
  };

  const resetVoiceState = useCallback(() => {
    isManuallyStoppedRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsListening(false);
    setIsSpeaking(false);
    setIsProcessing(false);
    setTranscript('');
    setInterimTranscript('');
    setParsedResult(null);
    setAudioError(null);
  }, []);

  return {
    isListening,
    isProcessing,
    transcript,
    interimTranscript,
    parsedResult,
    isSpeaking,
    audioError,
    isSupported,
    speechProvider,
    startListening,
    stopListening,
    speakText,
    resetVoiceState,
    setTranscript,
    setParsedResult,
    processTranscript,
  };
}
