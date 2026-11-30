import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { workerNote, contractorNote, conflictingDates = ['2026-11-24', '2026-11-25'] } = await request.json();
    const groqKey = process.env.GROQ_API_KEY;

    if (groqKey) {
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-120b',
            messages: [
              {
                role: 'system',
                content: `You are KURAL WORK's neutral wage dispute mediation engine.
Your role is to help a Tamil-speaking informal construction worker (Ravi) and a Hindi-speaking contractor (Rajesh Sharma) reconcile a 2-day attendance discrepancy without hostility or accusations.

Return ONLY a JSON object with this exact schema:
{
  "mediatorSummary": "Impartial summary of the disagreement in English",
  "workerPerspectiveInHindi": "Clear, respectful Hindi translation of Worker Ravi's Tamil statement for Contractor Sharma",
  "contractorPerspectiveInTamil": "Clear, respectful Tamil translation of Contractor Sharma's Hindi statement for Worker Ravi",
  "targetedClarificationQuestion": {
    "ta": "Targeted question in Tamil regarding site supervisor confirmation on the conflicting dates",
    "hi": "Targeted question in Hindi regarding site supervisor confirmation on the conflicting dates",
    "en": "Targeted question in English regarding site supervisor confirmation on the conflicting dates"
  },
  "proposedSettlementRecommendation": "Fair settlement proposal (e.g., verifying with site supervisor Kumar and confirming 15 days payout)"
}`,
              },
              {
                role: 'user',
                content: `Worker Statement (Tamil): "${workerNote}"
Contractor Statement (Hindi): "${contractorNote}"
Conflicting Dates: ${conflictingDates.join(', ')}`,
              },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.2,
          }),
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          const parsed = JSON.parse(groqData.choices[0].message.content);
          return NextResponse.json({
            success: true,
            mediation: parsed,
            provider: 'groq-openai/gpt-oss-120b',
          });
        }
      } catch (err) {
        console.warn('Groq mediation error, using fallback:', err);
      }
    }

    // Default neutral fallback
    return NextResponse.json({
      success: true,
      mediation: {
        mediatorSummary:
          'Worker Ravi reported 15 days (plastering on 3rd floor on Nov 24 & 25). Contractor Sharma recorded 13 days because the names were missing from the supervisor muster roll.',
        workerPerspectiveInHindi:
          'मैंने 24 और 25 तारीख को 3 मंजिल पर सीमेंट और प्लास्टर का काम किया। साइट सुपरवाइजर कुमार ने देखा था।',
        contractorPerspectiveInTamil:
          'வருகை பதிவேட்டில் 24 மற்றும் 25 தேதிகளில் பெயர் விடுபட்டுள்ளது. சூப்பர்வைசர் குமாரிடம் சரிபார்க்க வேண்டும்.',
        targetedClarificationQuestion: {
          ta: 'சூப்பர்வைசர் குமாரிடம் நவம்பர் 24 & 25 வேலை சரிபார்க்கப்பட்டதா?',
          hi: 'क्या साइट सुपरवाइजर कुमार से 24 और 25 नवंबर के काम की पुष्टि हो गई है?',
          en: 'Has site supervisor Kumar confirmed the work done on Nov 24 & 25?',
        },
        proposedSettlementRecommendation:
          'Contractor verifies with site supervisor Kumar and confirms 15 days (₹7,000 balance).',
      },
      provider: 'local-fallback',
    });
  } catch (error: any) {
    console.error('Mediation route error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
