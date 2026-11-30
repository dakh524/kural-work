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

    // 1. Try Groq AI for structured natural language understanding + conversational replies
    if (groqKey) {
      const models = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3.8-27b'];
      for (const model of models) {
        try {
          const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${groqKey}`,
            },
            body: JSON.stringify({
              model,
              messages: [
                {
                  role: 'system',
                  content: `You are KURAL WORK's helpful voice AI assistant for Indian informal workers and contractors.
Understand spoken Indian languages: Tamil, Tanglish, Hindi, Hinglish, English, Telugu, Kannada, Bengali.
Today's date is "${today}".

Two modes:
A) Action commands (logging attendance, advance, overtime, joining a worksite, wage query, discrepancy check):
   - Extract exact structured action(s) and set "requiresConfirmation": true for ledger writes (RECORD_ATTENDANCE, RECORD_ADVANCE, RECORD_OVERTIME, JOIN_WORKSITE, VOICE_AGREEMENT).
   - For action objects, include relevant extracted fields (workerName, date: "${today}", status: "full"|"half"|"absent", amountRupees: number, hours: number, joinCode).
B) General questions, greetings, worker rights, minimum wage info, e-Shram (eshram.gov.in / 14434), TNUWWB welfare board (tnuwwb.tn.gov.in), SAMADHAN complaints, or friendly conversation:
   - Set "intent": "CONVERSATIONAL_REPLY", "actions": [{"type": "CONVERSATIONAL_REPLY", "description": "Short 3-5 word topic"}], and "requiresConfirmation": false.
   - Answer warmly, clearly, and concisely in 1-2 natural spoken sentences inside readBackText (ta, hi, en). Never invent project schedules, dates, or facts you do not know—advise checking with their site contractor when unknown. Never reply with "Could not recognize command".

Return ONLY a valid JSON object (omit null fields instead of writing null):
{
  "intent": "RECORD_ATTENDANCE" | "RECORD_ADVANCE" | "RECORD_OVERTIME" | "CHECK_PENDING_WAGES" | "DISCREPANCY_DETECTIVE" | "START_RECONCILIATION" | "GENERATE_REPORT" | "VOICE_AGREEMENT" | "JOIN_WORKSITE" | "MULTI_ACTION" | "CONVERSATIONAL_REPLY" | "CONFIRM" | "CANCEL",
  "actions": [
    {
      "type": "RECORD_ATTENDANCE" | "RECORD_ADVANCE" | "RECORD_OVERTIME" | "CHECK_PENDING_WAGES" | "DISCREPANCY_DETECTIVE" | "START_RECONCILIATION" | "GENERATE_REPORT" | "VOICE_AGREEMENT" | "JOIN_WORKSITE" | "CONVERSATIONAL_REPLY",
      "description": "Readable summary"
    }
  ],
  "confidence": 0.95,
  "detectedLanguage": "ta" | "hi" | "en",
  "rawTranscript": ${JSON.stringify(transcript)},
  "readBackText": {
    "ta": "Natural spoken Tamil reply",
    "hi": "Natural spoken Hindi reply",
    "en": "Natural spoken English reply"
  },
  "requiresConfirmation": false
}`,
                },
                {
                  role: 'user',
                  content: transcript,
                },
              ],
              response_format: { type: 'json_object' },
              max_tokens: 1200,
              temperature: 0.2,
            }),
          });

          if (groqRes.ok) {
            const groqData = await groqRes.json();
            const rawContent = groqData.choices?.[0]?.message?.content;
            if (rawContent) {
              const cleanedJson = String(rawContent)
                .trim()
                .replace(/^```(?:json)?\s*/i, '')
                .replace(/\s*```$/i, '')
                .trim();
              const parsed = JSON.parse(cleanedJson);

              // Sanitize nulls & normalize fields so Zod never fails on optional nulls
              if (Array.isArray(parsed.actions)) {
                parsed.actions = parsed.actions.map((act: Record<string, any>) => {
                  const cleanAct: Record<string, any> = {};
                  for (const [k, v] of Object.entries(act || {})) {
                    if (v !== null && v !== undefined && v !== '') {
                      cleanAct[k] = v;
                    }
                  }
                  if (!cleanAct.description) cleanAct.description = transcript;
                  if (cleanAct.amountRupees) {
                    cleanAct.amountPaise = rupeesToPaise(Number(cleanAct.amountRupees));
                  }
                  if (cleanAct.wageAmountRupees) {
                    cleanAct.wageAmountPaise = rupeesToPaise(Number(cleanAct.wageAmountRupees));
                  }
                  if (!cleanAct.workerId && cleanAct.workerName) {
                    const resolved = extractWorkerName(String(cleanAct.workerName));
                    if (resolved) {
                      cleanAct.workerId = resolved.id;
                      cleanAct.workerName = resolved.name;
                    }
                  }
                  return cleanAct;
                });
              } else {
                parsed.actions = [{ type: parsed.intent || 'CONVERSATIONAL_REPLY', description: transcript }];
              }

              parsed.rawTranscript = parsed.rawTranscript || transcript;
              parsed.detectedLanguage = parsed.detectedLanguage || language || 'en';
              parsed.confidence = typeof parsed.confidence === 'number' ? parsed.confidence : 0.92;
              parsed.requiresConfirmation = Boolean(parsed.requiresConfirmation);
              if (!parsed.readBackText || typeof parsed.readBackText !== 'object') {
                parsed.readBackText = { ta: transcript, hi: transcript, en: transcript };
              } else {
                const fallbackReply = parsed.readBackText.en || parsed.readBackText.ta || parsed.readBackText.hi || transcript;
                parsed.readBackText = {
                  ta: parsed.readBackText.ta || fallbackReply,
                  hi: parsed.readBackText.hi || fallbackReply,
                  en: parsed.readBackText.en || fallbackReply,
                };
              }

              const validated = ParsedVoiceResultSchema.safeParse(parsed);
              if (validated.success) {
                return NextResponse.json({
                  success: true,
                  result: validated.data,
                  provider: `Groq AI (${model})`,
                });
              } else {
                console.warn(`[Intent] Zod validation failed for ${model}:`, validated.error.message);
              }
            }
          } else {
            console.warn(`[Intent] Groq ${model} returned HTTP ${groqRes.status}:`, await groqRes.text());
          }
        } catch (err: any) {
          console.warn(`[Intent] Groq ${model} exception:`, err.message);
        }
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
