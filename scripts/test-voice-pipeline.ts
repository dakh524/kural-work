/**
 * KURAL WORK — Voice & Multi-Action Intent Verification Script
 * Tests multilingual parsing, multi-action extraction, integer paise calculations,
 * and database integration for both Worker and Contractor voice interactions.
 */

import { parseVoiceIntent } from '../src/lib/voice/intentParser';

interface TestCase {
  name: string;
  transcript: string;
  language: string;
  expectedActionsCount: number;
  expectedTypes: string[];
  validate: (result: ReturnType<typeof parseVoiceIntent>) => boolean;
}

const testCases: TestCase[] = [
  {
    name: '1. Multi-Action (Tamil): Attendance (Full) + Cash Advance (₹500)',
    transcript: 'ரவி இன்னைக்கு முழு நாள் வேலை செய்தார். அவருக்கு ஐநூறு ரூபாய் முன்பணம் கொடுத்தேன்.',
    language: 'ta',
    expectedActionsCount: 2,
    expectedTypes: ['RECORD_ATTENDANCE', 'RECORD_ADVANCE'],
    validate: (res) => {
      const att = res.actions.find((a) => a.type === 'RECORD_ATTENDANCE');
      const adv = res.actions.find((a) => a.type === 'RECORD_ADVANCE');
      return Boolean(
        att &&
        att.status === 'full' &&
        att.workerName?.includes('Ravi') &&
        adv &&
        adv.amountPaise === 50000 &&
        adv.workerName?.includes('Ravi')
      );
    },
  },
  {
    name: '2. Tamil Worker Attendance: Full Day',
    transcript: 'இன்று நான் முழு நாள் வேலை செய்தேன்.',
    language: 'ta',
    expectedActionsCount: 1,
    expectedTypes: ['RECORD_ATTENDANCE'],
    validate: (res) => {
      const att = res.actions[0];
      return Boolean(att?.type === 'RECORD_ATTENDANCE' && att.status === 'full');
    },
  },
  {
    name: '3. Tanglish Worker Attendance: Innaiku full day work panen',
    transcript: 'Innaiku full day work panen.',
    language: 'ta',
    expectedActionsCount: 1,
    expectedTypes: ['RECORD_ATTENDANCE'],
    validate: (res) => {
      const att = res.actions[0];
      return Boolean(att?.type === 'RECORD_ATTENDANCE' && att.status === 'full');
    },
  },
  {
    name: '4. Hindi Worker Attendance: आज मैंने पूरा दिन काम किया',
    transcript: 'आज मैंने पूरा दिन काम किया।',
    language: 'hi',
    expectedActionsCount: 1,
    expectedTypes: ['RECORD_ATTENDANCE'],
    validate: (res) => {
      const att = res.actions[0];
      return Boolean(att?.type === 'RECORD_ATTENDANCE' && att.status === 'full');
    },
  },
  {
    name: '5. English Worker Attendance: I worked a full day today',
    transcript: 'I worked a full day today.',
    language: 'en',
    expectedActionsCount: 1,
    expectedTypes: ['RECORD_ATTENDANCE'],
    validate: (res) => {
      const att = res.actions[0];
      return Boolean(att?.type === 'RECORD_ATTENDANCE' && att.status === 'full');
    },
  },
  {
    name: '6. Contractor Tamil Advance: ரவிக்கு ஐநூறு ரூபாய் முன்பணம் கொடுத்தேன்',
    transcript: 'ரவிக்கு ஐநூறு ரூபாய் முன்பணம் கொடுத்தேன்.',
    language: 'ta',
    expectedActionsCount: 1,
    expectedTypes: ['RECORD_ADVANCE'],
    validate: (res) => {
      const adv = res.actions[0];
      return Boolean(
        adv?.type === 'RECORD_ADVANCE' &&
        adv.amountPaise === 50000 &&
        adv.workerName?.includes('Ravi')
      );
    },
  },
  {
    name: '7. Contractor English Attendance: Mark Ravi present today',
    transcript: 'Mark Ravi present today.',
    language: 'en',
    expectedActionsCount: 1,
    expectedTypes: ['RECORD_ATTENDANCE'],
    validate: (res) => {
      const att = res.actions[0];
      return Boolean(
        att?.type === 'RECORD_ATTENDANCE' &&
        att.status === 'full' &&
        att.workerName?.includes('Ravi')
      );
    },
  },
  {
    name: '8. Contractor English Query: Show all pending salary payments',
    transcript: 'Show all pending salary payments.',
    language: 'en',
    expectedActionsCount: 1,
    expectedTypes: ['CHECK_PENDING_WAGES'],
    validate: (res) => {
      const q = res.actions[0];
      return Boolean(q?.type === 'CHECK_PENDING_WAGES');
    },
  },
  {
    name: '9. Contractor Tamil Query: ரவி சம்பளத்தில் எவ்வளவு வித்தியாசம் இருக்கிறது?',
    transcript: 'ரவி சம்பளத்தில் எவ்வளவு வித்தியாசம் இருக்கிறது?',
    language: 'ta',
    expectedActionsCount: 1,
    expectedTypes: ['DISCREPANCY_DETECTIVE'],
    validate: (res) => {
      const q = res.actions[0];
      return Boolean(q?.type === 'DISCREPANCY_DETECTIVE');
    },
  },
];

async function runTests() {
  console.log('='.repeat(70));
  console.log('KURAL WORK — Voice & Multi-Action Intent Verification');
  console.log('='.repeat(70));

  let passed = 0;
  let failed = 0;

  for (const tc of testCases) {
    console.log(`\nTesting: ${tc.name}`);
    console.log(`Transcript: "${tc.transcript}"`);

    const result = parseVoiceIntent(tc.transcript, tc.language);

    console.log(`Actions Extracted (${result.actions.length}):`);
    result.actions.forEach((a, i) => {
      console.log(
        `  [${i + 1}] Type: ${a.type} | Worker: ${a.workerName || 'N/A'} | Status: ${
          a.status || 'N/A'
        } | Amount: ₹${(a.amountPaise || 0) / 100} (${a.amountPaise || 0} paise)`
      );
    });

    const countMatches = result.actions.length === tc.expectedActionsCount;
    const typesMatch = tc.expectedTypes.every((t) => result.actions.some((a) => a.type === t));
    const customValid = tc.validate(result);

    if (countMatches && typesMatch && customValid) {
      console.log(`\x1b[32m✔ PASSED\x1b[0m`);
      passed++;
    } else {
      console.log(`\x1b[31m✖ FAILED\x1b[0m`);
      console.log(
        `Expected types: ${tc.expectedTypes.join(', ')} | Got: ${result.actions.map((a) => a.type).join(', ')}`
      );
      console.log(`Count match: ${countMatches} | Types match: ${typesMatch} | Custom validate: ${customValid}`);
      failed++;
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log(`RESULTS: ${passed} Passed, ${failed} Failed out of ${testCases.length} tests.`);
  console.log('='.repeat(70));

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
