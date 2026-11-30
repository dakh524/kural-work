import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function normalizeSarvamLanguageCode(code?: string): string {
  if (!code || code === 'auto' || code === 'unknown') return 'unknown';
  const clean = code.toLowerCase();
  if (clean.startsWith('ta')) return 'ta-IN';
  if (clean.startsWith('hi')) return 'hi-IN';
  if (clean.startsWith('te')) return 'te-IN';
  if (clean.startsWith('kn')) return 'kn-IN';
  if (clean.startsWith('ml')) return 'ml-IN';
  if (clean.startsWith('bn')) return 'bn-IN';
  if (clean.startsWith('mr')) return 'mr-IN';
  if (clean.startsWith('gu')) return 'gu-IN';
  if (clean.startsWith('pa')) return 'pa-IN';
  if (clean.startsWith('od')) return 'od-IN';
  if (clean.startsWith('en')) return 'en-IN';
  return 'unknown';
}

function normalizeGroqLanguageCode(code?: string): string | null {
  if (!code || code === 'auto' || code === 'unknown') return null;
  const short = code.split('-')[0].toLowerCase();
  if (['ta', 'hi', 'en', 'te', 'kn', 'ml', 'bn', 'mr', 'gu', 'pa'].includes(short)) {
    return short;
  }
  return null;
}

export async function POST(request: Request) {
  const startTime = Date.now();

  try {
    const formData = await request.formData();
    const file = formData.get('file') as Blob | null;
    const requestedLanguage = (formData.get('language_code') as string) || 'ta-IN';
    const requestedProvider = (formData.get('provider') as string) || 'sarvam-ai';

    if (!file) {
      return NextResponse.json({ success: false, error: 'No audio recording received' }, { status: 400 });
    }

    const sarvamKey = process.env.SARVAM_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;

    // Strip ;codecs=opus from MIME type because Sarvam AI rejects parameters like audio/webm;codecs=opus
    const rawMime = (file.type || 'audio/webm').split(';')[0].trim() || 'audio/webm';
    const ext = rawMime.includes('mp4')
      ? 'm4a'
      : rawMime.includes('ogg')
      ? 'ogg'
      : rawMime.includes('wav')
      ? 'wav'
      : 'webm';
    const fileBuffer = await file.arrayBuffer();
    const cleanBlob = new Blob([fileBuffer], { type: rawMime });

    let primaryError: string | null = null;

    // =========================================================================
    // PROVIDER 1: SARVAM AI SPEECH-TO-TEXT (saaras:v3 - Specialized Indian Langs)
    // =========================================================================
    if (sarvamKey && (requestedProvider === 'sarvam-ai' || !groqKey)) {
      try {
        const sarvamLang = normalizeSarvamLanguageCode(requestedLanguage);
        const sarvamFormData = new FormData();
        sarvamFormData.append('file', cleanBlob, `recording.${ext}`);
        sarvamFormData.append('model', 'saaras:v3');

        if (sarvamLang && sarvamLang !== 'unknown') {
          sarvamFormData.append('language_code', sarvamLang);
        }

        const sarvamRes = await fetch('https://api.sarvam.ai/speech-to-text', {
          method: 'POST',
          headers: {
            'api-subscription-key': sarvamKey,
          },
          body: sarvamFormData,
        });

        if (sarvamRes.ok) {
          const sarvamData = await sarvamRes.json();
          const transcript = (sarvamData.transcript || '').trim();
          const latencyMs = Date.now() - startTime;

          if (transcript) {
            return NextResponse.json({
              success: true,
              transcript,
              detected_language_code: sarvamData.language_code || sarvamLang,
              provider: 'Sarvam AI (saaras:v3)',
              latency_ms: latencyMs,
            });
          }
        } else {
          primaryError = `Sarvam AI returned HTTP ${sarvamRes.status}: ${await sarvamRes.text()}`;
          console.warn('[STT] Sarvam AI failed, falling back to Groq Whisper:', primaryError);
        }
      } catch (err: any) {
        primaryError = `Sarvam AI exception: ${err.message}`;
        console.warn('[STT] Sarvam AI exception, falling back to Groq Whisper:', primaryError);
      }
    }

    // =========================================================================
    // PROVIDER 2: GROQ-HOSTED WHISPER (whisper-large-v3-turbo / whisper-large-v3)
    // =========================================================================
    if (groqKey) {
      try {
        const groqLang = normalizeGroqLanguageCode(requestedLanguage);
        const groqFormData = new FormData();
        groqFormData.append('file', cleanBlob, `recording.${ext}`);
        groqFormData.append('model', 'whisper-large-v3-turbo');

        if (groqLang) {
          groqFormData.append('language', groqLang);
        }

        const groqRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${groqKey}`,
          },
          body: groqFormData,
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          const transcript = (groqData.text || '').trim();
          const latencyMs = Date.now() - startTime;

          if (transcript) {
            return NextResponse.json({
              success: true,
              transcript,
              detected_language_code: requestedLanguage,
              provider: 'Groq Whisper (whisper-large-v3-turbo)',
              latency_ms: latencyMs,
              fallback_triggered: Boolean(primaryError),
              previous_provider_error: primaryError,
            });
          }
        } else {
          console.warn('[STT] Groq Whisper returned non-200:', groqRes.status, await groqRes.text());
        }
      } catch (err: any) {
        console.warn('[STT] Groq Whisper exception:', err.message);
      }
    }

    // =========================================================================
    // FALLBACK FAILURE NOTICE
    // =========================================================================
    return NextResponse.json(
      {
        success: false,
        error: 'Both Sarvam AI and Groq Whisper were unable to process audio. Falling back to browser Web Speech API or manual text input.',
        latency_ms: Date.now() - startTime,
        primary_error: primaryError,
      },
      { status: 503 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'STT processing error' },
      { status: 500 }
    );
  }
}
