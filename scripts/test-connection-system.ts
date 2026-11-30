import { dbManager } from '../src/lib/db';
import { rupeesToPaise } from '../src/lib/finance/calculator';

async function runConnectionTests() {
  console.log('\n=====================================================');
  console.log('🧪 TESTING WORKER-CONTRACTOR CONNECTION SYSTEM');
  console.log('=====================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, msg: string) {
    total++;
    if (condition) {
      console.log(`✅ PASS: ${msg}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${msg}`);
    }
  }

  // 1. Initial worksites
  const initialSites = dbManager.getWorksites('cnt_sharma_001');
  assert(initialSites.length >= 2, `Contractor has ${initialSites.length} seed worksites`);

  // 2. Contractor creates a new worksite
  const newSite = dbManager.createWorksite({
    contractor_id: 'cnt_sharma_001',
    name: 'Guindy Metro Junction Tower 4',
    location: 'Guindy Industrial Estate, Chennai',
    daily_wage_paise: rupeesToPaise(850),
    standard_hours: 8,
    payment_frequency: 'monthly',
  });

  assert(Boolean(newSite.join_code && newSite.join_code.length === 6), `Generated unique 6-char code: ${newSite.join_code}`);
  assert(newSite.is_active === true, 'New worksite is active by default');

  // 3. Worker joins worksite using code
  const joinResult = dbManager.requestToJoinWorksite({
    join_code: newSite.join_code,
    worker_id: 'wkr_ravi_001',
    worker_name: 'Ravi Kumar',
    worker_phone: '+91 98765 43210',
    occupation: 'Mason',
    method: 'code',
  });

  assert(joinResult.success === true, `Worker joined worksite via code: ${joinResult.message}`);
  assert(joinResult.request?.status === 'pending', 'Joining request created with pending status');

  // 4. Contractor approves joining request
  const approveResult = dbManager.respondToJoiningRequest(joinResult.request!.id, 'approved');
  assert(approveResult.success === true, 'Contractor successfully approved request');
  assert(approveResult.request?.status === 'approved', 'Request status updated to approved');

  // 5. Bilateral Agreement Check
  const agreements = dbManager.getDb().agreements;
  const siteAgr = agreements.find(a => a.worker_id === 'wkr_ravi_001');
  assert(Boolean(siteAgr), 'Bilateral agreement exists for worker');
  assert(siteAgr?.status === 'mutually_confirmed', `Agreement status is ${siteAgr?.status}`);

  // 6. Regenerate Worksite Code
  const oldCode = newSite.join_code;
  const updatedSite = dbManager.regenerateWorksiteCode(newSite.id);
  assert(Boolean(updatedSite && updatedSite.join_code !== oldCode), `Code regenerated from ${oldCode} to ${updatedSite?.join_code}`);

  // 7. Old code should now be invalid
  const oldCodeJoin = dbManager.requestToJoinWorksite({
    join_code: oldCode,
    worker_id: 'wkr_test_999',
    worker_name: 'Test Worker',
    worker_phone: '+91 99999 88888',
    method: 'qr',
  });
  assert(oldCodeJoin.success === false, 'Revoked old code correctly rejected');

  console.log('\n=====================================================');
  console.log(`TOTAL TESTS: ${total} | PASSED: ${passed} | FAILED: ${total - passed}`);
  console.log('=====================================================\n');

  if (total !== passed) process.exit(1);
}

runConnectionTests();
