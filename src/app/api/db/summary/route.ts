import { NextResponse } from 'next/server';
import { dbManager } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const workerId = searchParams.get('workerId');

    if (!workerId) {
      return NextResponse.json({ success: false, error: 'workerId parameter is required' }, { status: 400 });
    }

    const db = dbManager.getDb();
    const isDemoRavi = workerId === 'wkr_ravi_001' || workerId === 'usr_ravi_001';

    const workerSummary = dbManager.getWorkerSummary(workerId);
    const contractorSummary = dbManager.getContractorSummary(workerId);
    const discrepancy = dbManager.getDiscrepancyAnalysis(workerId);

    const workerProfile = db.worker_profiles.find((w) => w.id === workerId || w.user_id === workerId) || null;
    const agreement = db.agreements.find((a) => a.worker_id === workerId || (isDemoRavi && a.worker_id === 'wkr_ravi_001')) || null;
    const discrepanciesList = db.discrepancies.filter((d) => d.worker_id === workerId || (isDemoRavi && d.worker_id === 'wkr_ravi_001'));
    const reconciliation = db.reconciliation_sessions.find((r) => r.worker_id === workerId || (isDemoRavi && r.worker_id === 'wkr_ravi_001')) || null;

    const workerAttendance = db.attendance.filter(
      (a) => (a.worker_id === workerId || (isDemoRavi && (!a.worker_id || a.worker_id === 'wkr_ravi_001'))) && a.reporter_role === 'worker'
    );
    const contractorAttendance = db.attendance.filter(
      (a) => (a.worker_id === workerId || (isDemoRavi && (!a.worker_id || a.worker_id === 'wkr_ravi_001'))) && a.reporter_role === 'contractor'
    );
    const advances = db.advances.filter(
      (a) => a.worker_id === workerId || (isDemoRavi && (!a.worker_id || a.worker_id === 'wkr_ravi_001'))
    );
    const supportingDocs = db.supporting_documents.filter(
      (d) => d.worker_id === workerId || (isDemoRavi && (!d.worker_id || d.worker_id === 'wkr_ravi_001'))
    );

    return NextResponse.json({
      success: true,
      data: {
        workerProfile,
        agreement,
        workerSummary,
        contractorSummary,
        discrepancy,
        discrepanciesList,
        reconciliation,
        workerAttendance,
        contractorAttendance,
        advances,
        supportingDocs,
      },
    });
  } catch (error: any) {
    console.error('Error fetching summary:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
