async function testVoiceIntent() {
  const samples = [
    { lang: 'ta', text: 'இன்று முழு நாள் வேலை செய்தேன்' },
    { lang: 'ta', text: 'innaiku full day vela senjen' },
    { lang: 'hi', text: 'आज मैंने पूरा दिन काम किया' },
    { lang: 'hi', text: 'aaj ka kaam full day tha' },
    { lang: 'en', text: 'Worked full day today' },
    { lang: 'te', text: 'ఈ రోజు పూర్తి రోజు పని చేసాను' },
    { lang: 'kn', text: 'ಇಂದು ಪೂರ್ಣ ದಿನ ಕೆಲಸ ಮಾಡಿದ್ದೇನೆ' },
    { lang: 'ml', text: 'ഇന്ന് മുഴുവൻ ദിവസവും ജോലി ചെയ്തു' },
    { lang: 'ta', text: '₹500 முன்பணம் வாங்கினேன்' },
    { lang: 'hi', text: '500 rupaye advance mila' }
  ];

  console.log('--- Multilingual Intent Extraction Test ---');
  for (const s of samples) {
    try {
      const res = await fetch('http://localhost:3000/api/ai/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: s.text, language: s.lang })
      });
      const json = await res.json();
      console.log(`[${s.lang}] "${s.text}" => intent: ${json.result?.intent} | status/amount: ${json.result?.extractedData?.status || json.result?.extractedData?.amountRupees || 'N/A'}`);
    } catch (e: any) {
      console.error(`Error testing "${s.text}":`, e.message);
    }
  }

  console.log('\n--- Real Attendance Database Insertion Test ---');
  const attRes = await fetch('http://localhost:3000/api/db/attendance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      worker_id: 'wkr_ravi_001',
      contractor_id: 'cnt_sharma_001',
      date: '2026-11-26',
      status: 'full',
      hours_worked: 8,
      reporter_role: 'worker',
      confirmation_status: 'self_reported',
      notes: 'Test voice attendance confirmation'
    })
  });
  const attJson = await attRes.json();
  console.log('Attendance insertion response:', attJson.success, '| ID:', attJson.record?.id);

  console.log('\n--- Real Advance Database Insertion Test ---');
  const advRes = await fetch('http://localhost:3000/api/db/advances', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      worker_id: 'wkr_ravi_001',
      contractor_id: 'cnt_sharma_001',
      date: '2026-11-26',
      amount_paise: 50000,
      reporter_role: 'worker',
      confirmation_status: 'self_reported',
      notes: 'Test voice advance confirmation'
    })
  });
  const advJson = await advRes.json();
  console.log('Advance insertion response:', advJson.success, '| ID:', advJson.record?.id);

  console.log('\n--- Summary Verification (Immediate Ledger Update) ---');
  const sumRes = await fetch('http://localhost:3000/api/db/summary?workerId=wkr_ravi_001');
  const sumJson = await sumRes.json();
  console.log('Total worker working days:', sumJson.data?.workerSummary?.total_working_days);
  console.log('Total worker advances:', sumJson.data?.workerSummary?.total_advances_paise / 100);
  console.log('Outstanding wages:', sumJson.data?.workerSummary?.outstanding_wages_paise / 100);
}

testVoiceIntent();
