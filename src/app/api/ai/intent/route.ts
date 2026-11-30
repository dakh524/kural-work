import { NextResponse } from 'next/server';
import {
  parseVoiceIntent,
  ParsedVoiceResult,
  ParsedVoiceResultSchema,
  extractWorkerName,
} from '@/lib/voice/intentParser';
import { rupeesToPaise } from '@/lib/finance/calculator';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { transcript, language = 'ta', todayDate } = await request.json();

    if (!transcript || typeof transcript !== 'string') {
      return NextResponse.json({ success: false, error: 'Transcript required' }, { status: 400 });
    }

    const today = todayDate || new Date().toISOString().split('T')[0];
    const groqKey = process.env.GROQ_API_KEY;

    // 1. Try Groq AI for structured natural language understanding
    if (groqKey) {
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-20b',
            messages: [
              {
                role: 'system',
                content: `You are KURAL WORK's voice AI assistant for Indian informal workforce and contractors.
Understand spoken Indian languages: Tamil, Tanglish, Hindi, Hinglish, English, Telugu, Kannada, Bengali.
Extract worker names, attendance status (full/half/absent), financial amounts, overtime, and multi-action commands.
Today's date is "${today}".

Return ONLY a JSON object matching this schema:
{
  "intent": "RECORD_ATTENDANCE" | "RECORD_ADVANCE" | "RECORD_OVERTIME" | "CHECK_PENDING_WAGES" | "DISCREPANCY_DETECTIVE" | "START_RECONCILIATION" | "GENERATE_REPORT" | "VOICE_AGREEMENT" | "JOIN_WORKSITE" | "MULTI_ACTION" | "CONFIRM" | "CANCEL" | "UNKNOWN",
  "actions": [
    {
      "type": "RECORD_ATTENDANCE" | "RECORD_ADVANCE" | "RECORD_OVERTIME" | "CHECK_PENDING_WAGES" | "DISCREPANCY_DETECTIVE" | "START_RECONCILIATION" | "GENERATE_REPORT" | "VOICE_AGREEMENT" | "JOIN_WORKSITE" | "UNKNOWN",
      "workerName": "Ravi Kumar" (if mentioned),
      "workerId": "wkr_ravi_001" (if Ravi),
      "date": "${today}",
      "status": "full" | "half" | "absent",
      "amountRupees": number (if advance or payment),
      "hours": number (if overtime),
      "joinCode": "METRO4" (if joining worksite),
      "description": "Readable summary of action"
    }
  ],
  "confidence": 0.95,
  "detectedLanguage": "ta" | "hi" | "en" | "te" | "kn",
  "rawTranscript": "${transcript}",
  "readBackText": {
    "ta": "Concise readout in Tamil",
    "hi": "Concise readout in Hindi",
    "en": "Concise readout in English"
  },
  "requiresConfirmation": boolean (true for attendance, advance, payment, agreements)
}`,
              },
              {
                role: 'user',
                content: transcript,
              },
            ],
            response_format: { type: 'json_object' },
            max_tokens: 450,
            temperature: 0.1,
          }),
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          const rawContent = groqData.choices?.[0]?.message?.content;
          if (rawContent) {
            const parsed = JSON.parse(rawContent);

            // Compute integer paise for all monetary actions deterministically
            if (Array.isArray(parsed.actions)) {
              parsed.actions.forEach((act: any) => {
                if (act.amountRupees) {
                  act.amountPaise = rupeesToPaise(act.amountRupees);
                }
                if (act.wageAmountRupees) {
                  act.wageAmountPaise = rupeesToPaise(act.wageAmountRupees);
                }
                if (!act.workerId && act.workerName) {
                  const resolved = extractWorkerName(act.workerName);
                  if (resolved) {
                    act.workerId = resolved.id;
                    act.workerName = resolved.name;
                  }
                }
              });
            }

            const validated = ParsedVoiceResultSchema.safeParse(parsed);
            if (validated.success) {
              return NextResponse.json({
                success: true,
                result: validated.data,
                provider: 'Groq AI (openai/gpt-oss-20b)',
              });
            }
          }
        } else {
          console.warn('[Intent] Groq returned HTTP', groqRes.status);
        }
      } catch (err: any) {
        console.warn('[Intent] Groq parsing exception:', err.message);
      }
    }

    // 2. High-speed Deterministic Fallback Parser (supports multi-actions, Tamil/Hindi numbers & names)
    const local = parseVoiceIntent(transcript, today);
    return NextResponse.json({
      success: true,
      result: local,
      provider: 'Deterministic Multilingual Parser',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
