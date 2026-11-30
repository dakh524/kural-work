import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getSpeakerForLanguage(langCode: string): string {
  if (langCode.startsWith('ta')) return 'kavitha';
  if (langCode.startsWith('hi')) return 'aditya';
  if (langCode.startsWith('te')) return 'kavitha_te_conversation';
  if (langCode.startsWith('kn')) return 'chaitra_kn_conversation';
  if (langCode.startsWith('mr')) return 'ishita_mr_conversational';
  if (langCode.startsWith('bn')) return 'arnab_bn_conversation';
  return 'simran'; // English default
}

function getSarvamLanguageCode(langCode: string): string {
  if (langCode.startsWith('ta')) return 'ta-IN';
  if (langCode.startsWith('hi')) return 'hi-IN';
  if (langCode.startsWith('te')) return 'te-IN';
  if (langCode.startsWith('kn')) return 'kn-IN';
  if (langCode.startsWith('ml')) return 'ml-IN';
  if (langCode.startsWith('mr')) return 'mr-IN';
  if (langCode.startsWith('bn')) return 'bn-IN';
  return 'en-IN';
}

export async function POST(request: Request) {
  const sarvamKey = process.env.SARVAM_API_KEY;

  if (!sarvamKey) {
    return NextResponse.json(
      { success: false, error: 'SARVAM_API_KEY not configured. Use browser speech synthesis.', fallback: true },
      { status: 503 }
    );
  }

  try {
    const { text, language = 'ta-IN' } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ success: false, error: 'Text input required' }, { status: 400 });
    }

    const targetLang = getSarvamLanguageCode(language);
    const speaker = getSpeakerForLanguage(language);

    const res = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': sarvamKey,
      },
      body: JSON.stringify({
        inputs: [text.trim()],
        target_language_code: targetLang,
        speaker: speaker,
        pitch: 0,
        pace: 1.0,
        loudness: 1.5,
        speech_sample_rate: 8000,
        enable_preprocessing: true,
        model: 'bulbul:v3',
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.warn('Sarvam TTS error response:', res.status, errText);
      return NextResponse.json(
        { success: false, error: 'Sarvam TTS failed', details: errText, fallback: true },
        { status: res.status }
      );
    }

    const data = await res.json();
    const audioBase64 = data.audios && data.audios[0] ? data.audios[0] : null;

    if (!audioBase64) {
      return NextResponse.json({ success: false, error: 'No audio returned', fallback: true }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      audioBase64,
      mimeType: 'audio/wav',
      provider: 'sarvam-ai',
      speaker,
    });
  } catch (error: any) {
    console.error('Sarvam TTS route exception:', error);
    return NextResponse.json(
      { success: false, error: error.message, fallback: true },
      { status: 500 }
    );
  }
}
