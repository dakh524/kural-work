'use client';

/**
 * Web Audio API chimes & resilient multilingual voice reply player.
 * Works out-of-the-box with zero external audio assets or API credentials,
 * using Sarvam AI TTS only when needed and falling back seamlessly to Web Speech API.
 */

export type FeedbackToneType = 'start' | 'stop' | 'reply' | 'success' | 'error';

let sharedAudioCtx: AudioContext | null = null;
let activeTtsAudio: HTMLAudioElement | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function scheduleNote(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  peakGain = 0.08
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + startOffsetSec;

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t0);

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peakGain, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t0);
  osc.stop(t0 + durationSec + 0.02);
}

/**
 * Plays a gentle UI sound chime using the Web Audio API.
 */
export function playTone(type: FeedbackToneType): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (type) {
      case 'start':
        scheduleNote(ctx, 520, 0, 0.06, 0.07);
        scheduleNote(ctx, 700, 0.055, 0.07, 0.08);
        break;
      case 'stop':
        scheduleNote(ctx, 620, 0, 0.055, 0.07);
        scheduleNote(ctx, 460, 0.05, 0.065, 0.06);
        break;
      case 'reply':
        scheduleNote(ctx, 523.25, 0, 0.08, 0.07);
        scheduleNote(ctx, 659.25, 0.08, 0.11, 0.08);
        break;
      case 'success':
        scheduleNote(ctx, 523.25, 0, 0.075, 0.07);
        scheduleNote(ctx, 659.25, 0.075, 0.075, 0.08);
        scheduleNote(ctx, 783.99, 0.15, 0.12, 0.09);
        break;
      case 'error':
        scheduleNote(ctx, 320, 0, 0.08, 0.07);
        scheduleNote(ctx, 240, 0.08, 0.1, 0.07);
        break;
    }
  } catch {
    // Ignore Web Audio failures in restricted/headless environments
  }
}

/**
 * Stops any ongoing voice reply (HTMLAudioElement or SpeechSynthesis).
 */
export function stopVoiceReply(): void {
  if (typeof window === 'undefined') return;
  try {
    if (activeTtsAudio) {
      activeTtsAudio.pause();
      activeTtsAudio.currentTime = 0;
      activeTtsAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore cleanup errors
  }
}

function normalizeLangTag(langTag: string): string {
  const lower = (langTag || 'en-IN').trim().toLowerCase();
  if (lower === 'auto' || lower === 'en' || lower.startsWith('en')) return 'en-IN';
  if (lower === 'ta' || lower.startsWith('ta')) return 'ta-IN';
  if (lower === 'hi' || lower.startsWith('hi')) return 'hi-IN';
  if (lower === 'te' || lower.startsWith('te')) return 'te-IN';
  if (lower === 'ml' || lower.startsWith('ml')) return 'ml-IN';
  if (lower === 'kn' || lower.startsWith('kn')) return 'kn-IN';
  if (lower === 'mr' || lower.startsWith('mr')) return 'mr-IN';
  if (lower === 'bn' || lower.startsWith('bn')) return 'bn-IN';
  return 'en-IN';
}

function speakWithBrowser(
  text: string,
  normalizedTag: string,
  matchedVoice: SpeechSynthesisVoice | undefined,
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return false;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = normalizedTag;
    utterance.rate = 0.96;
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      onEnd?.();
    };

    utterance.onstart = () => onStart?.();
    utterance.onend = finish;
    utterance.onerror = finish;

    onStart?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

/**
 * Speaks an AI assistant reply aloud in the user's language.
 * Uses local Web Speech API voices when present, tries Sarvam TTS (3s timeout) for Tamil/Hindi
 * if no OS voice is installed, and falls back gracefully to Web Speech API.
 */
export async function speakVoiceReply(
  text: string,
  langTag: string,
  options?: { onStart?: () => void; onEnd?: () => void }
): Promise<void> {
  if (typeof window === 'undefined' || !text?.trim()) {
    options?.onEnd?.();
    return;
  }

  stopVoiceReply();

  const normalizedTag = normalizeLangTag(langTag);
  const langPrefix = normalizedTag.split('-')[0].toLowerCase();

  let matchedVoice: SpeechSynthesisVoice | undefined;
  if ('speechSynthesis' in window) {
    try {
      const voices = window.speechSynthesis.getVoices();
      matchedVoice = voices.find(
        (v) =>
          v.lang.toLowerCase() === normalizedTag.toLowerCase() ||
          v.lang.toLowerCase().startsWith(langPrefix)
      );
    } catch {
      // Ignore getVoices failure
    }
  }

  // Fast path: OS has a native matching voice OR English
  if (matchedVoice || langPrefix === 'en') {
    speakWithBrowser(text, normalizedTag, matchedVoice, options?.onStart, options?.onEnd);
    return;
  }

  // For Tamil/Hindi without an installed OS voice, try Sarvam TTS first with 3s timeout
  if (langPrefix === 'ta' || langPrefix === 'hi') {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3000);

      const res = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.slice(0, 450),
          language: normalizedTag,
        }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.audioBase64) {
          const audioUrl = `data:${json.mimeType || 'audio/wav'};base64,${json.audioBase64}`;
          const audio = new Audio(audioUrl);
          activeTtsAudio = audio;

          const finish = () => {
            if (activeTtsAudio === audio) activeTtsAudio = null;
            options?.onEnd?.();
          };
          audio.onended = finish;
          audio.onerror = () => {
            if (activeTtsAudio === audio) activeTtsAudio = null;
            speakWithBrowser(text, normalizedTag, matchedVoice, options?.onStart, options?.onEnd);
          };

          options?.onStart?.();
          await audio.play();
          return;
        }
      }
    } catch {
      // Credits exhausted, offline, or timed out — fall through to browser SpeechSynthesis
    }
  }

  speakWithBrowser(text, normalizedTag, matchedVoice, options?.onStart, options?.onEnd);
}
