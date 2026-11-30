/**
 * KURAL WORK — Supabase Cloud Backend & Database Adapter Verification
 */

import fs from 'fs';
import path from 'path';

// Load .env.local for script execution
const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach((line) => {
    const parts = line.split('=');
    if (parts.length >= 2) {
      const key = parts[0].trim();
      const val = parts.slice(1).join('=').trim();
      if (key && !process.env[key]) {
        process.env[key] = val;
      }
    }
  });
}

import { isSupabaseConfigured, getSupabaseClient } from '../src/lib/supabase/client';
import { dbAdapter, isDemoId, getBackendStatus } from '../src/lib/db/adapter';

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`\x1b[32m✅ PASS: ${message}\x1b[0m`);
  } else {
    console.error(`\x1b[31m❌ FAIL: ${message}\x1b[0m`);
    process.exit(1);
  }
}

async function runTests() {
  console.log('='.repeat(70));
  console.log('🧪 TESTING SUPABASE CLOUD BACKEND & HYBRID DATABASE ADAPTER');
  console.log('='.repeat(70));

  // 1. Configuration check
  console.log('\n--- 1. Supabase Client & Configuration ---');
  const configured = isSupabaseConfigured();
  console.log(`Supabase configured in environment: ${configured}`);
  const status = getBackendStatus();
  console.log(`Backend Provider: ${status.provider} (${status.url || 'local'})`);
  assert(status.demoModeActive === true, 'Hackathon Demo Mode is active');

  // 2. SQL Migration File Verification
  console.log('\n--- 2. SQL Schema & RLS Migration ---');
  const migrationPath = path.join(process.cwd(), 'supabase', 'migrations', '20261130000000_kural_work_schema.sql');
  assert(fs.existsSync(migrationPath), 'Migration file exists at supabase/migrations/20261130000000_kural_work_schema.sql');

  const migrationContent = fs.readFileSync(migrationPath, 'utf8');
  assert(migrationContent.includes('create table if not exists public.profiles'), 'profiles table defined in SQL');
  assert(migrationContent.includes('create table if not exists public.worksites'), 'worksites table defined in SQL');
  assert(migrationContent.includes('create table if not exists public.joining_requests'), 'joining_requests table defined in SQL');
  assert(migrationContent.includes('create table if not exists public.worksite_members'), 'worksite_members table defined in SQL');
  assert(migrationContent.includes('create table if not exists public.agreements'), 'agreements table defined in SQL');
  assert(migrationContent.includes('create table if not exists public.attendance'), 'attendance table defined in SQL');
  assert(migrationContent.includes('create table if not exists public.payments'), 'payments table defined in SQL');
  assert(migrationContent.includes('create table if not exists public.disputes'), 'disputes table defined in SQL');
  assert(migrationContent.includes('create table if not exists public.mediation_messages'), 'mediation_messages table defined in SQL');
  assert(migrationContent.includes('create table if not exists public.complaints'), 'complaints table defined in SQL');
  assert(migrationContent.includes('create table if not exists public.audit_logs'), 'audit_logs table defined in SQL');
  assert(migrationContent.includes('alter table public.attendance enable row level security'), 'Row-Level Security enabled on attendance table');
  assert(migrationContent.includes('amount_paise bigint'), 'Integer paise arithmetic enforced in SQL schema');

  // 3. Demo Identifier & Isolation Verification
  console.log('\n--- 3. Demo Identification & Isolation ---');
  assert(isDemoId('wkr_ravi_001') === true, 'wkr_ravi_001 correctly recognized as demo');
  assert(isDemoId('cnt_sharma_001') === true, 'cnt_sharma_001 correctly recognized as demo');
  assert(isDemoId('user_clerk_999888') === false, 'Real Clerk user recognized as non-demo');
  assert(isDemoId('METRO4') === true, 'Seed join code METRO4 recognized as demo');

  // 4. Database Adapter Demo Routing
  console.log('\n--- 4. Database Adapter Local Routing ---');
  const attRes = await dbAdapter.addAttendance({
    worker_id: 'wkr_ravi_001',
    contractor_id: 'cnt_sharma_001',
    date: '2026-11-29',
    status: 'full',
    hours_worked: 8,
    reporter_role: 'worker',
  });
  assert(attRes.source === 'local', 'Demo attendance successfully routed to isolated local ledger');
  assert(attRes.record.status === 'full', 'Attendance record saved with full status');

  const advRes = await dbAdapter.addAdvance({
    worker_id: 'wkr_ravi_001',
    contractor_id: 'cnt_sharma_001',
    date: '2026-11-29',
    amount_paise: 50000,
    reporter_role: 'contractor',
  });
  assert(advRes.source === 'local', 'Demo advance successfully routed to isolated local ledger');
  assert(advRes.record.amount_paise === 50000, 'Advance recorded with exact 50,000 paise (₹500)');

  // 5. Worksite retrieval via Adapter
  console.log('\n--- 5. Worksite Retrieval via Adapter ---');
  const worksitesRes = await dbAdapter.getWorksites('cnt_sharma_001');
  assert(worksitesRes.source === 'local', 'Demo worksites fetched from local ledger');
  assert(worksitesRes.worksites.length >= 3, `Contractor worksites fetched (${worksitesRes.worksites.length} sites)`);

  console.log('\n' + '='.repeat(70));
  console.log('✅ ALL SUPABASE & ADAPTER INTEGRATION TESTS PASSED!');
  console.log('='.repeat(70));
}

runTests().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
