/**
 * KURAL WORK — Comprehensive Automated Test Suite
 * Tests financial engine, intent parser, and discrepancy detection.
 */

import {
  calculateLedger,
  detectLedgerDiscrepancies,
  rupeesToPaise,
  paiseToRupees,
  formatRupees,
  AttendanceRecord,
  AdvanceRecord,
  OvertimeRecord,
} from '../src/lib/finance/calculator';
import { parseVoiceIntent } from '../src/lib/voice/intentParser';

console.log('=====================================================');
console.log('🧪 RUNNING KURAL WORK AUTOMATED TEST SUITE');
console.log('=====================================================\n');

let totalTests = 0;
let passedTests = 0;

function assert(condition: boolean, testName: string) {
  totalTests++;
  if (condition) {
    console.log(`✅ PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`❌ FAIL: ${testName}`);
    process.exitCode = 1;
  }
}

// 1. FINANCIAL ENGINE TESTS
console.log('--- 1. Deterministic Financial Arithmetic (Paise) ---');

const wagePaise = rupeesToPaise(800);
assert(wagePaise === 80000, '₹800 converts to exactly 80,000 integer paise');

// Ravi: 15 full days @ ₹800
const raviAttendance: AttendanceRecord[] = Array.from({ length: 15 }, (_, i) => ({
  id: `att_${i}`,
  date: `2026-11-${String(i + 11).padStart(2, '0')}`,
  status: 'full',
  reporter_role: 'worker',
  confirmation_status: 'confirmed',
}));

const raviAdvance: AdvanceRecord[] = [
  {
    id: 'adv_1',
    date: '2026-11-15',
    amount_paise: rupeesToPaise(5000),
    reporter_role: 'worker',
    confirmation_status: 'confirmed',
  },
];

const raviSummary = calculateLedger(wagePaise, 8, raviAttendance, [], raviAdvance, []);

assert(raviSummary.total_working_days === 15, 'Ravi working days = 15');
assert(raviSummary.gross_earnings_paise === rupeesToPaise(12000), 'Ravi gross earnings = ₹12,000 (1,200,000 paise)');
assert(raviSummary.total_advances_paise === rupeesToPaise(5000), 'Ravi advances = ₹5,000 (500,000 paise)');
assert(raviSummary.outstanding_wages_paise === rupeesToPaise(7000), 'Ravi outstanding wages = ₹7,000 (700,000 paise)');

// Contractor: 13 full days @ ₹800
const contractorAttendance: AttendanceRecord[] = Array.from({ length: 13 }, (_, i) => ({
  id: `att_c_${i}`,
  date: `2026-11-${String(i + 11).padStart(2, '0')}`,
  status: 'full',
  reporter_role: 'contractor',
  confirmation_status: 'confirmed',
}));

const contractorAdvance: AdvanceRecord[] = [
  {
    id: 'adv_c_1',
    date: '2026-11-15',
    amount_paise: rupeesToPaise(5000),
    reporter_role: 'contractor',
    confirmation_status: 'confirmed',
  },
];

const contractorSummary = calculateLedger(wagePaise, 8, contractorAttendance, [], contractorAdvance, []);

assert(contractorSummary.total_working_days === 13, 'Contractor recorded days = 13');
assert(contractorSummary.gross_earnings_paise === rupeesToPaise(10400), 'Contractor gross = ₹10,400 (1,040,000 paise)');
assert(contractorSummary.outstanding_wages_paise === rupeesToPaise(5400), 'Contractor outstanding = ₹5,400 (540,000 paise)');

// Discrepancy analysis
const discrepancy = detectLedgerDiscrepancies(raviSummary, contractorSummary, raviAttendance, contractorAttendance);

assert(discrepancy.has_discrepancy === true, 'Discrepancy correctly detected');
assert(discrepancy.net_discrepancy_paise === rupeesToPaise(1600), 'Net discrepancy is exactly ₹1,600');
assert(discrepancy.missing_dates_in_contractor.length === 2, '2 missing dates identified');
assert(
  discrepancy.missing_dates_in_contractor.includes('2026-11-24') &&
  discrepancy.missing_dates_in_contractor.includes('2026-11-25'),
  'Missing dates are Nov 24 and Nov 25'
);

// Half-day & Overtime tests
const halfDayAtt: AttendanceRecord[] = [{ id: '1', date: '2026-11-01', status: 'half', reporter_role: 'worker', confirmation_status: 'confirmed' }];
const halfDaySummary = calculateLedger(wagePaise, 8, halfDayAtt);
assert(halfDaySummary.gross_earnings_paise === rupeesToPaise(400), 'Half-day earnings = ₹400 (40,000 paise)');

const otRecord: OvertimeRecord[] = [{ id: '1', date: '2026-11-01', hours: 2, rate_multiplier: 1.0, reporter_role: 'worker', confirmation_status: 'confirmed' }];
const otSummary = calculateLedger(wagePaise, 8, [], otRecord);
assert(otSummary.overtime_earnings_paise === rupeesToPaise(200), '2 hours overtime at ₹800/8hr = ₹200');

console.log('\n--- 2. Multilingual Voice Intent Parser ---');

// Tamil script attendance
const p1 = parseVoiceIntent('இன்று முழு நாள் வேலை செய்தேன்');
assert(p1.intent === 'RECORD_ATTENDANCE' && p1.extractedData.status === 'full', 'Tamil attendance recognized');

// Tanglish attendance
const p2 = parseVoiceIntent('Innaiku full day velai senjen');
assert(p2.intent === 'RECORD_ATTENDANCE' && p2.extractedData.status === 'full', 'Tanglish attendance recognized');

// Hindi script attendance
const p3 = parseVoiceIntent('आज मैंने पूरा दिन काम किया');
assert(p3.intent === 'RECORD_ATTENDANCE' && p3.extractedData.status === 'full', 'Hindi attendance recognized');

// Advance in Tanglish
const p4 = parseVoiceIntent('5000 rooba advance vanginen');
assert(p4.intent === 'RECORD_ADVANCE' && p4.extractedData.amountRupees === 5000, 'Tanglish advance recognized');

// Advance in Hindi
const p5 = parseVoiceIntent('1000 रुपये एडवांस मिले हैं');
assert(p5.intent === 'RECORD_ADVANCE' && p5.extractedData.amountRupees === 1000, 'Hindi advance recognized');

// Confirm command in Tamil
const p6 = parseVoiceIntent('சரி');
assert(p6.intent === 'CONFIRM', 'Tamil confirmation recognized');

// Confirm command in Hindi
const p7 = parseVoiceIntent('हाँ');
assert(p7.intent === 'CONFIRM', 'Hindi confirmation recognized');

// Pending wage check
const p8 = parseVoiceIntent('Enakku innum evlo salary pending?');
assert(p8.intent === 'CHECK_PENDING_WAGES', 'Pending wage check recognized');

console.log('\n=====================================================');
console.log(`TOTAL TESTS: ${totalTests} | PASSED: ${passedTests} | FAILED: ${totalTests - passedTests}`);
console.log('=====================================================');
