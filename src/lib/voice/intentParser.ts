import { rupeesToPaise } from '../finance/calculator';
import { z } from 'zod';

export type VoiceActionType =
  | 'RECORD_ATTENDANCE'
  | 'RECORD_ADVANCE'
  | 'RECORD_OVERTIME'
  | 'CHECK_PENDING_WAGES'
  | 'DISCREPANCY_DETECTIVE'
  | 'START_RECONCILIATION'
  | 'GENERATE_REPORT'
  | 'VOICE_AGREEMENT'
  | 'JOIN_WORKSITE'
  | 'QUERY_STATUS'
  | 'CONVERSATIONAL_REPLY'
  | 'CONFIRM'
  | 'CANCEL'
  | 'REPEAT'
  | 'UNKNOWN';

export interface SingleParsedAction {
  type: VoiceActionType;
  workerName?: string;
  workerId?: string;
  date?: string; // YYYY-MM-DD
  status?: 'full' | 'half' | 'absent';
  amountRupees?: number;
  amountPaise?: number;
  hours?: number;
  wageAmountRupees?: number;
  wageAmountPaise?: number;
  joinCode?: string;
  description: string;
}

export interface ParsedVoiceResult {
  intent: VoiceActionType | 'MULTI_ACTION';
  actions: SingleParsedAction[];
  extractedData: {
    status?: 'full' | 'half' | 'absent';
    amountRupees?: number;
    amountPaise?: number;
    workerName?: string;
    workerId?: string;
    date?: string;
    hours?: number;
    joinCode?: string;
    [key: string]: any;
  };
  confidence: number;
  detectedLanguage: string;
  rawTranscript: string;
  readBackText: {
    ta: string;
    hi: string;
    en: string;
  };
  requiresConfirmation: boolean;
  clarificationNeeded?: string;
}

// Zod Schema for Structured Intent Validation
export const ActionSchema = z.object({
  type: z.enum([
    'RECORD_ATTENDANCE',
    'RECORD_ADVANCE',
    'RECORD_OVERTIME',
    'CHECK_PENDING_WAGES',
    'DISCREPANCY_DETECTIVE',
    'START_RECONCILIATION',
    'GENERATE_REPORT',
    'VOICE_AGREEMENT',
    'JOIN_WORKSITE',
    'QUERY_STATUS',
    'CONVERSATIONAL_REPLY',
    'CONFIRM',
    'CANCEL',
    'REPEAT',
    'UNKNOWN',
  ]),
  workerName: z.string().optional(),
  workerId: z.string().optional(),
  date: z.string().optional(),
  status: z.enum(['full', 'half', 'absent']).optional(),
  amountRupees: z.number().optional(),
  amountPaise: z.number().optional(),
  hours: z.number().optional(),
  wageAmountRupees: z.number().optional(),
  wageAmountPaise: z.number().optional(),
  joinCode: z.string().optional(),
  description: z.string(),
});

export const ParsedVoiceResultSchema = z.object({
  intent: z.union([ActionSchema.shape.type, z.literal('MULTI_ACTION')]),
  actions: z.array(ActionSchema),
  confidence: z.number().min(0).max(1),
  detectedLanguage: z.string().default('ta'),
  rawTranscript: z.string(),
  readBackText: z.object({
    ta: z.string(),
    hi: z.string(),
    en: z.string(),
  }),
  requiresConfirmation: z.boolean(),
  clarificationNeeded: z.string().optional(),
});

/**
 * Extracts numbers in digits or Indian language words
 */
export function extractNumberFromText(text: string): number | null {
  const clean = text.toLowerCase();

  // Digits check
  const digitMatch = clean.match(/\b\d+\b/);
  if (digitMatch) {
    return parseInt(digitMatch[0], 10);
  }

  // Tamil words
  if (clean.includes('ஐநூறு') || clean.includes('ainooru') || clean.includes('ainoor') || clean.includes('500')) return 500;
  if (clean.includes('எண்ணூறு') || clean.includes('ennooru') || clean.includes('800')) return 800;
  if (clean.includes('ஆயிரம்') || clean.includes('aayiram') || clean.includes('ayiram') || clean.includes('1000')) return 1000;
  if (clean.includes('இரண்டாயிரம்') || clean.includes('irandaayiram') || clean.includes('2000')) return 2000;
  if (clean.includes('ஐந்தாயிரம்') || clean.includes('aindhaayiram') || clean.includes('5000')) return 5000;
  if (clean.includes('நூறு') || clean.includes('nooru') || clean.includes('100')) return 100;

  // Hindi words
  if (clean.includes('पाँच सौ') || clean.includes('पांच सौ') || clean.includes('panch sau') || clean.includes('500')) return 500;
  if (clean.includes('आठ सौ') || clean.includes('aath sau') || clean.includes('800')) return 800;
  if (clean.includes('एक हज़ार') || clean.includes('ek hazar') || clean.includes('1000')) return 1000;
  if (clean.includes('दो हज़ार') || clean.includes('do hazar') || clean.includes('2000')) return 2000;
  if (clean.includes('पाँच हज़ार') || clean.includes('panch hazar') || clean.includes('5000')) return 5000;

  return null;
}

/**
 * Detects worker name mentioned in utterance
 */
export function extractWorkerName(text: string): { name: string; id: string } | null {
  const clean = text.toLowerCase();
  if (clean.includes('ரவி') || clean.includes('ravi')) {
    return { name: 'Ravi Kumar', id: 'wkr_ravi_001' };
  }
  if (clean.includes('முருகன்') || clean.includes('murugan')) {
    return { name: 'Murugan Selvam', id: 'wkr_murugan_002' };
  }
  if (clean.includes('பிரகாஷ்') || clean.includes('prakash')) {
    return { name: 'Prakash Chandra', id: 'wkr_prakash_003' };
  }
  return null;
}

/**
 * Comprehensive Deterministic Multilingual Parser (Primary offline / Groq fallback)
 * Supports Multi-Action parsing within a single sentence
 */
function internalParseVoiceIntent(
  transcript: string,
  todayDateStr: string = new Date().toISOString().split('T')[0]
): Omit<ParsedVoiceResult, 'extractedData'> {
  const clean = transcript.trim().toLowerCase();
  const worker = extractWorkerName(clean);
  const actions: SingleParsedAction[] = [];

  // 1. CONFIRMATION COMMANDS
  const isConfirm =
    clean === 'confirm' ||
    clean === 'yes' ||
    clean.includes('சரி') ||
    clean.includes('ஆம்') ||
    clean.includes('உறுதி') ||
    clean.includes('urudi') ||
    clean.includes('sari') ||
    clean.includes('हाँ') ||
    clean.includes('हा') ||
    clean.includes('सही है') ||
    clean.includes('theek hai') ||
    clean.includes('done');

  if (isConfirm) {
    return {
      intent: 'CONFIRM',
      actions: [
        {
          type: 'CONFIRM',
          description: 'Explicit user confirmation confirmed.',
        },
      ],
      confidence: 0.99,
      detectedLanguage: clean.includes('சரி') || clean.includes('ஆம்') ? 'ta' : clean.includes('हाँ') ? 'hi' : 'en',
      rawTranscript: transcript,
      readBackText: {
        ta: 'செயல்பாடு உறுதி செய்யப்பட்டது.',
        hi: 'कार्यवाही की पुष्टि की गई।',
        en: 'Action confirmed.',
      },
      requiresConfirmation: false,
    };
  }

  // 2. CANCEL COMMANDS
  const isCancel =
    clean === 'cancel' ||
    clean === 'no' ||
    clean.includes('வேண்டாம்') ||
    clean.includes('vendam') ||
    clean.includes('ரத்து') ||
    clean.includes('rathu') ||
    clean.includes('नहीं') ||
    clean.includes('रद्द') ||
    clean.includes('nahi');

  if (isCancel) {
    return {
      intent: 'CANCEL',
      actions: [{ type: 'CANCEL', description: 'Action canceled by user.' }],
      confidence: 0.99,
      detectedLanguage: clean.includes('வேண்டாம்') ? 'ta' : 'en',
      rawTranscript: transcript,
      readBackText: {
        ta: 'செயல்பாடு ரத்து செய்யப்பட்டது.',
        hi: 'कार्यवाही रद्द कर दी गई।',
        en: 'Action canceled.',
      },
      requiresConfirmation: false,
    };
  }

  // 3. DISCREPANCY DETECTIVE QUERY
  if (
    clean.includes('வித்தியாசம்') ||
    clean.includes('vithiyasam') ||
    clean.includes('discrepancy') ||
    clean.includes('difference') ||
    clean.includes('अंतर') ||
    clean.includes('மறைந்த') ||
    clean.includes('முரண்பாடு') ||
    clean.includes('கணக்கு சரி') ||
    clean.includes('detective')
  ) {
    return {
      intent: 'DISCREPANCY_DETECTIVE',
      actions: [
        {
          type: 'DISCREPANCY_DETECTIVE',
          workerName: worker?.name,
          workerId: worker?.id,
          description: `Discrepancy investigation for ${worker?.name || 'Worker'}`,
        },
      ],
      confidence: 0.96,
      detectedLanguage: clean.includes('வித்தியாசம்') ? 'ta' : 'en',
      rawTranscript: transcript,
      readBackText: {
        ta: 'வேஜ் டிடெக்டிவ் பக்கத்திற்கு செல்கிறோம். 2 நாட்கள் (₹1,600) முரண்பாடு உள்ளது.',
        hi: 'वेज डिटेक्टिव पृष्ठ खोल रहे हैं। 2 दिन (₹1,600) का अंतर है।',
        en: 'Opening AI Wage Detective. Nov 24 & Nov 25 discrepancy (₹1,600) detected.',
      },
      requiresConfirmation: false,
    };
  }

  // 4. CHECK PENDING WAGES / SALARY QUERY
  if (
    clean.includes('balance') ||
    clean.includes('pending') ||
    clean.includes('நிலுவை') ||
    clean.includes('niluvai') ||
    clean.includes('எவ்வளவு சம்பளம்') ||
    clean.includes('evvalavu') ||
    clean.includes('बाकी') ||
    clean.includes('बकाया') ||
    clean.includes('kitna') ||
    clean.includes('pending salary')
  ) {
    return {
      intent: 'CHECK_PENDING_WAGES',
      actions: [
        {
          type: 'CHECK_PENDING_WAGES',
          workerName: worker?.name,
          workerId: worker?.id,
          description: `Check pending wages balance for ${worker?.name || 'Worker'}`,
        },
      ],
      confidence: 0.95,
      detectedLanguage: clean.includes('நிலுவை') ? 'ta' : 'en',
      rawTranscript: transcript,
      readBackText: {
        ta: 'உங்கள் நிலுவை சம்பளம் ₹7,000. 15 நாட்கள் வேலை மற்றும் ₹5,000 முன்பணம் கழிக்கப்பட்டது.',
        hi: 'आपका बकाया वेतन ₹7,000 है। 15 दिन का काम और ₹5,000 अग्रिम समायोजित किया गया।',
        en: 'Pending wage balance is ₹7,000 (15 working days gross ₹12,000 minus ₹5,000 advance).',
      },
      requiresConfirmation: false,
    };
  }

  // 5. ATTENDANCE PARSING (Check if attendance present)
  const hasAttendance =
    clean.includes('வேலை') ||
    clean.includes('velai') ||
    clean.includes('வருகை') ||
    clean.includes('attendance') ||
    clean.includes('present') ||
    clean.includes('worked') ||
    clean.includes('work pannen') ||
    clean.includes('velai senjen') ||
    clean.includes('velai paathen') ||
    clean.includes('kaam kara') ||
    clean.includes('duty') ||
    clean.includes('shift') ||
    clean.includes('8 hours') ||
    clean.includes('4 hours') ||
    clean.includes('काम किया') ||
    clean.includes('kaam kiya') ||
    clean.includes('हाजिरी') ||
    clean.includes('hajiri') ||
    clean.includes('full day') ||
    clean.includes('முழு நாள்') ||
    clean.includes('half day') ||
    clean.includes('அரை நாள்');

  if (hasAttendance) {
    const isHalf = clean.includes('half') || clean.includes('அரை') || clean.includes('आधा');
    const status: 'full' | 'half' = isHalf ? 'half' : 'full';

    actions.push({
      type: 'RECORD_ATTENDANCE',
      workerName: worker?.name || '',
      workerId: worker?.id || '',
      date: todayDateStr,
      status,
      description: `${status === 'half' ? 'Half Day' : 'Full Day'} attendance on ${todayDateStr}`,
    });
  }

  // 6. ADVANCE / PAYMENT PARSING (Check if payment/advance present)
  const hasAdvance =
    clean.includes('advance') ||
    clean.includes('முன்பணம்') ||
    clean.includes('munpanam') ||
    clean.includes('ரூபாய்') ||
    clean.includes('வாங்கினேன்') ||
    clean.includes('vanginen') ||
    clean.includes('கொடுத்தேன்') ||
    clean.includes('koduthen') ||
    clean.includes('एडवांस') ||
    clean.includes('अग्रिम') ||
    clean.includes('रुपये') ||
    clean.includes('rupees') ||
    /\brs\.?\b/.test(clean) ||
    clean.includes('₹') ||
    clean.includes('paid') ||
    clean.includes('liya') ||
    clean.includes('cash') ||
    clean.includes('diya') ||
    clean.includes('mila');

  if (hasAdvance) {
    const num = extractNumberFromText(clean) || 500;
    actions.push({
      type: 'RECORD_ADVANCE',
      workerName: worker?.name || '',
      workerId: worker?.id || '',
      date: todayDateStr,
      amountRupees: num,
      amountPaise: rupeesToPaise(num),
      description: `Advance payment of ₹${num}`,
    });
  }

  // 7. OVERTIME PARSING
  const hasOvertime =
    clean.includes('overtime') ||
    clean.includes('கூடுதல்') ||
    clean.includes('extra') ||
    clean.includes('ओवरटाइम') ||
    clean.includes(' ot ');

  if (hasOvertime) {
    const hours = extractNumberFromText(clean) || 2;
    actions.push({
      type: 'RECORD_OVERTIME',
      workerName: worker?.name || '',
      workerId: worker?.id || '',
      date: todayDateStr,
      hours,
      description: `${hours} hours overtime`,
    });
  }

  // 8. JOIN WORKSITE PARSING
  const hasJoin =
    clean.includes('join') ||
    clean.includes('சேரனும்') ||
    clean.includes('worksite') ||
    clean.includes('metro4') ||
    clean.includes('vela02');

  if (hasJoin && actions.length === 0) {
    let joinCode = 'METRO4';
    if (clean.includes('vela02') || clean.includes('velachery') || clean.includes('வேலச்சேரி')) {
      joinCode = 'VELA02';
    } else {
      const match = clean.match(/\b([A-Z0-9]{5,6})\b/i);
      if (match) joinCode = match[1].toUpperCase();
    }

    actions.push({
      type: 'JOIN_WORKSITE',
      joinCode,
      description: `Join worksite with code ${joinCode}`,
    });
  }

  // If multiple actions parsed (e.g. attendance AND advance)
  if (actions.length > 1) {
    const workerLabel = worker?.name || 'ரவி';
    return {
      intent: 'MULTI_ACTION',
      actions,
      confidence: 0.95,
      detectedLanguage: clean.includes('ரவி') || clean.includes('முழு') ? 'ta' : 'en',
      rawTranscript: transcript,
      readBackText: {
        ta: `${workerLabel}-க்கு வருகை பதிவு மற்றும் முன்பணம் ₹${actions.find(a => a.type === 'RECORD_ADVANCE')?.amountRupees || 500} பதிவு செய்யவா? 'ஆம்' என சொல்லவும்.`,
        hi: `${worker?.name || 'श्रमिक'} की हाजिरी और अग्रिम ₹${actions.find(a => a.type === 'RECORD_ADVANCE')?.amountRupees || 500} दर्ज करें? पुष्टि के लिए 'हाँ' कहें।`,
        en: `Record attendance and ₹${actions.find(a => a.type === 'RECORD_ADVANCE')?.amountRupees || 500} advance for ${worker?.name || 'Ravi Kumar'}? Say 'Confirm' to save.`,
      },
      requiresConfirmation: true,
    };
  }

  // If single action parsed
  if (actions.length === 1) {
    const act = actions[0];
    const workerLabel = act.workerName || 'ரவி குமார்';

    let taPrompt = `செயல்பாட்டை பதிவு செய்யவா?`;
    let hiPrompt = `क्या इस कार्यवाही को दर्ज करें?`;
    let enPrompt = `Record this action? Say 'Confirm' to save.`;

    if (act.type === 'RECORD_ATTENDANCE') {
      taPrompt = `${workerLabel}-க்கு ${act.status === 'half' ? 'அரை நாள்' : 'முழு நாள்'} வருகை பதிவு செய்யலாமா?`;
      hiPrompt = `${workerLabel} की ${act.status === 'half' ? 'आधा दिन' : 'पूरा दिन'} हाजिरी दर्ज करें?`;
      enPrompt = `Record ${act.status === 'half' ? 'half day' : 'full day'} attendance for ${workerLabel}?`;
    } else if (act.type === 'RECORD_ADVANCE') {
      taPrompt = `${workerLabel}-க்கு முன்பணம் ₹${act.amountRupees} பதிவு செய்யலாமா?`;
      hiPrompt = `${workerLabel} को ₹${act.amountRupees} अग्रिम दर्ज करें?`;
      enPrompt = `Record advance of ₹${act.amountRupees} for ${workerLabel}?`;
    } else if (act.type === 'JOIN_WORKSITE') {
      taPrompt = `ஒப்பந்த குறியீடு ${act.joinCode} மூலம் தளத்தில் சேரவா?`;
      hiPrompt = `कोड ${act.joinCode} के साथ साइट पर जुड़ें?`;
      enPrompt = `Join worksite with code ${act.joinCode}?`;
    }

    return {
      intent: act.type,
      actions,
      confidence: 0.94,
      detectedLanguage: clean.includes('ரவி') || clean.includes('முழு') || clean.includes('முன்பணம்') ? 'ta' : 'en',
      rawTranscript: transcript,
      readBackText: {
        ta: `${taPrompt} உறுதி செய்ய 'ஆம்' என சொல்லவும்.`,
        hi: `${hiPrompt} पुष्टि के लिए 'हाँ' कहें।`,
        en: `${enPrompt} Say 'Confirm' to save.`,
      },
      requiresConfirmation: true,
    };
  }

  // 9. CONVERSATIONAL HANDLERS (Greetings, Help, Minimum Wage, e-Shram, Complaints, Mediation)
  const makeConversational = (
    description: string,
    ta: string,
    hi: string,
    en: string,
    langHint: string = 'en'
  ): Omit<ParsedVoiceResult, 'extractedData'> => ({
    intent: 'CONVERSATIONAL_REPLY',
    actions: [{ type: 'CONVERSATIONAL_REPLY', description }],
    confidence: 0.92,
    detectedLanguage: langHint,
    rawTranscript: transcript,
    readBackText: { ta, hi, en },
    requiresConfirmation: false,
  });

  // Minimum wage queries
  if (
    clean.includes('minimum wage') ||
    clean.includes('குறைந்தபட்ச கூலி') ||
    clean.includes('न्यूनतम मजदूरी') ||
    clean.includes('daily wage') ||
    clean.includes('கூலி') ||
    /\brate\b/.test(clean)
  ) {
    return makeConversational(
      'Minimum wage guidance',
      'தமிழ்நாட்டில் கட்டுமானத் தொழிலாளர்களுக்கு உதவியாளருக்கு ₹550–₹650 மற்றும் மேசன், கார்பெண்டர் போன்ற திறன்மிகு தொழிலாளர்களுக்கு ₹750–₹900 தினக்கூலி பரிந்துரைக்கப்படுகிறது. உங்கள் நல மையத்தில் உள்ள Minimum Wage Checker-ஐப் பார்க்கவும்.',
      'तमिलनाडु निर्माण क्षेत्र में हेल्पर के लिए ₹550–₹650 और कुशल मिस्त्री/इलेक्ट्रीशियन के लिए ₹750–₹900 प्रतिदिन न्यूनतम मजदूरी अधिसूचित है। अधिक जानकारी के लिए Minimum Wage Checker खोलें।',
      'For construction workers, Tamil Nadu state guidelines indicate roughly ₹550–₹650/day for helpers and ₹750–₹900/day for skilled masons, carpenters, or electricians. Open the Minimum Wage Checker in the Welfare Centre for exact category rates.',
      clean.includes('கூலி') ? 'ta' : clean.includes('मजदूरी') ? 'hi' : 'en'
    );
  }

  // e-Shram / TNUWWB / Welfare Schemes
  if (
    clean.includes('e-shram') ||
    clean.includes('eshram') ||
    clean.includes('இ-ஷ்ரம்') ||
    clean.includes('நல வாரியம்') ||
    clean.includes('tnuwwb') ||
    clean.includes('pension') ||
    clean.includes('welfare') ||
    clean.includes('scheme') ||
    clean.includes('திட்டம்') ||
    clean.includes('योजना')
  ) {
    return makeConversational(
      'e-Shram & Welfare Board guidance',
      'e-Shram அட்டை பெற eshram.gov.in இணையதளம் அல்லது 14434 உதவி எண்ணை தொடர்பு கொள்ளவும். கட்டுமான தொழிலாளர் நல வாரிய ஓய்வூதியம் மற்றும் கல்வி உதவிக்கு tnuwwb.tn.gov.in மூலம் பதிவு செய்யலாம்.',
      'e-Shram कार्ड के लिए eshram.gov.in पर जाएं या 14434 पर कॉल करें। निर्माण श्रमिक कल्याण बोर्ड की पेंशन और छात्रवृत्ति के लिए tnuwwb.tn.gov.in से पंजीकरण करें।',
      'For an e-Shram UAN card, visit eshram.gov.in or call toll-free 14434. For construction worker pension, education grants, and accident coverage, check the Welfare Centre for TNUWWB registration at tnuwwb.tn.gov.in.',
      clean.includes('திட்டம்') || clean.includes('வாரியம்') ? 'ta' : clean.includes('योजना') ? 'hi' : 'en'
    );
  }

  // Grievance / Unpaid salary / SAMADHAN
  if (
    clean.includes('complaint') ||
    clean.includes('grievance') ||
    clean.includes('புகார்') ||
    clean.includes('शिकायत') ||
    clean.includes('samadhan') ||
    clean.includes('சமாதான்') ||
    clean.includes('unpaid') ||
    clean.includes('சம்பளம் தரல') ||
    clean.includes('paisa nahi diya')
  ) {
    return makeConversational(
      'Grievance & SAMADHAN support guidance',
      'நிலுவை சம்பளம் தொடர்பான புகார்களுக்கு AI Wage Detective மூலம் ஆதாரத்தை சரிபார்த்து, குறைதீர்ப்பு உதவியாளர் பக்கத்தில் SAMADHAN புகார் நகலை அச்சிடலாம்.',
      'बकाया वेतन की शिकायत के लिए पहले AI Wage Detective में प्रमाण जांचें, फिर Grievance Assistant से SAMADHAN पोर्टल के लिए दावा प्रारूप तैयार करें।',
      'If wages are unpaid or short, verify missing days in AI Wage Detective, try Bilingual AI Mediation, or open the Grievance Assistant to prepare a printable claim draft for SAMADHAN and the Labour Commissioner.',
      clean.includes('புகார்') || clean.includes('சம்பளம்') ? 'ta' : clean.includes('शिकायत') ? 'hi' : 'en'
    );
  }

  // Mediation / Report / Passport
  if (
    clean.includes('reconcil') ||
    clean.includes('mediat') ||
    clean.includes('சமரசம்') ||
    clean.includes('सुलह') ||
    clean.includes('report') ||
    clean.includes('அறிக்கை') ||
    clean.includes('रिपोर्ट') ||
    clean.includes('passport') ||
    clean.includes('பாஸ்போர்ட்')
  ) {
    return makeConversational(
      'Mediation, Reports & Work Passport info',
      'இருதரப்பு சமரசம் செய்ய AI Mediation பக்கத்தையும், PDF சம்பள சீட்டுக்கு Wage Reports பக்கத்தையும், திறன் அட்டைக்கு Work Passport பக்கத்தையும் பயன்படுத்தலாம்.',
      'आपसी समाधान के लिए AI Mediation, PDF वेतन रिपोर्ट के लिए Wage Reports और कार्य प्रमाण पत्र के लिए Work Passport का उपयोग करें।',
      'You can settle attendance differences amicably in Bilingual AI Mediation, print your ledger in Wage Reports, or view your verified work credential in Digital Work Passport.',
      clean.includes('சமரசம்') || clean.includes('அறிக்கை') ? 'ta' : clean.includes('सुलह') || clean.includes('रिपोर्ट') ? 'hi' : 'en'
    );
  }

  // Help / Capabilities
  if (
    clean.includes('help') ||
    clean.includes('உதவி') ||
    clean.includes('मदद') ||
    clean.includes('what can you do') ||
    clean.includes('enna pannum') ||
    clean.includes('who are you') ||
    clean.includes('nee yaaru')
  ) {
    return makeConversational(
      'Assistant capabilities summary',
      'நான் உங்கள் தினசரி வேலை வருகை, முன்பணம், சம்பள முரண்பாடுகள், குறைந்தபட்ச கூலி மற்றும் e-Shram போன்ற அரசு திட்டங்களுக்கு குரல் வழியாக உதவுவேன்.',
      'मैं आपकी दैनिक हाजिरी, अग्रिम भुगतान, वेतन विसंगति जांच, न्यूनतम मजदूरी और e-Shram जैसी सरकारी योजनाओं में वॉयस द्वारा मदद कर सकता हूँ।',
      'I can record daily attendance, log cash advances, investigate missing wages, guide you through e-Shram and TNUWWB schemes, and answer minimum wage questions in Tamil, Hindi, or English.',
      clean.includes('உதவி') ? 'ta' : clean.includes('मदद') ? 'hi' : 'en'
    );
  }

  // Greetings (checked after specific topics so "Vanakkam, how to get e-Shram?" answers e-Shram)
  if (
    /^(hi|hello|hey|namaste|vanakkam)\b/.test(clean) ||
    clean.includes('how are you') ||
    clean.includes('good morning') ||
    clean.includes('good afternoon') ||
    clean.includes('good evening') ||
    clean.includes('வணக்கம்') ||
    clean.includes('எப்படி இருக்க') ||
    clean.includes('epdi iruka') ||
    clean.includes('epdi iruk') ||
    clean.includes('नमस्ते') ||
    clean.includes('kaise ho') ||
    clean.includes('कैसे हो')
  ) {
    return makeConversational(
      'Greeting & introduction',
      'வணக்கம்! நான் குரல் ஒர்க் AI உதவியாளர். இன்றைய வருகை, முன்பணம், சம்பள கணக்கு அல்லது அரசு நலத்திட்டங்கள் பற்றி என்னிடம் கேட்கலாம்.',
      'नमस्ते! मैं कुरल वर्क AI सहायक हूँ। आप मुझसे आज की हाजिरी, एडवांस, बकाया मजदूरी या सरकारी योजनाओं के बारे में पूछ सकते हैं।',
      'Hello! I am doing well and ready to help. You can speak to log attendance, record an advance, check wages, or ask about worker rights and schemes.',
      clean.includes('வணக்கம்') ? 'ta' : clean.includes('नमस्ते') ? 'hi' : 'en'
    );
  }

  // Warm Conversational Fallback (echoes user's phrase naturally instead of harsh unknown error)
  return makeConversational(
    `AI Voice Reply to: "${transcript}"`,
    `"${transcript}" என்ற உங்கள் குரலைக் கேட்டேன். வருகை பதிவு, ₹500 முன்பணம், நிலுவை சம்பளம், குறைந்தபட்ச கூலி அல்லது e-Shram உதவி பற்றி எனக்குத் தெரிவிக்கவும்.`,
    `मैंने आपका संदेश "${transcript}" सुना। आप हाजिरी दर्ज करने, ₹500 एडवांस, बकाया मजदूरी, न्यूनतम मजदूरी या e-Shram के बारे में पूछ सकते हैं।`,
    `I heard "${transcript}". I can help you log today's attendance, record an advance, check your pending wage balance, or answer questions about minimum wages and e-Shram.`,
    'en'
  );
}

export function parseVoiceIntent(
  transcript: string,
  todayDateStr: string = new Date().toISOString().split('T')[0]
): ParsedVoiceResult {
  const res = internalParseVoiceIntent(transcript, todayDateStr);
  const firstAction = res.actions[0];
  const extractedData = firstAction
    ? {
        status: firstAction.status,
        amountRupees: firstAction.amountRupees,
        amountPaise: firstAction.amountPaise,
        workerName: firstAction.workerName,
        workerId: firstAction.workerId,
        date: firstAction.date,
        hours: firstAction.hours,
        joinCode: firstAction.joinCode,
        ...firstAction,
      }
    : {};
  return {
    ...res,
    extractedData,
  };
}
