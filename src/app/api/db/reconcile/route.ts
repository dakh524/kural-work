import { NextResponse } from 'next/server';
import { dbManager } from '@/lib/db';
import { z } from 'zod';

const ReconcileSchema = z.object({
  worker_id: z.string().default('wkr_ravi_001'),
  action: z.enum(['accept_worker_days', 'propose_compromise', 'reject', 'close_unresolved']),
  party: z.enum(['worker', 'contractor']),
  notes: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = ReconcileSchema.parse(body);

    const db = dbManager.getDb();
    const recSession = db.reconciliation_sessions.find((r) => r.worker_id === validated.worker_id);
    const discrepancy = db.discrepancies.find((d) => d.worker_id === validated.worker_id);

    if (validated.action === 'accept_worker_days' && validated.party === 'contractor') {
      // Contractor accepts Ravi's Nov 24 and Nov 25 attendance!
      // Add contractor attendance for Nov 24 & Nov 25
      const missingDates = ['2026-11-24', '2026-11-25'];
      for (const d of missingDates) {
        dbManager.addAttendance({
          worker_id: validated.worker_id,
          contractor_id: 'cnt_sharma_001',
          date: d,
          status: 'full',
          hours_worked: 8,
          reporter_role: 'contractor',
          confirmation_status: 'confirmed',
          notes: 'Added after mutual voice reconciliation & site supervisor check.',
        });
      }

      // Mark discrepancy as settled
      if (discrepancy) {
        discrepancy.status = 'settled';
        discrepancy.resolved_at = new Date().toISOString();
      }

      if (recSession) {
        recSession.status = 'mutually_settled';
        recSession.contractor_response = 'स्वीकृत (Accepted): 24 और 25 तारीख की हाजिरी स्वीकार की गई।';
        recSession.final_resolution_terms = 'Contractor verified Nov 24 & Nov 25 attendance. 15 days confirmed. Total pending wage ₹7,000 agreed for payout.';
        recSession.updated_at = new Date().toISOString();
      }

      dbManager.persist();

      return NextResponse.json({
        success: true,
        message: 'Reconciliation successful! Both parties mutually confirmed 15 working days.',
        status: 'mutually_settled',
      });
    }

    if (validated.action === 'close_unresolved') {
      if (discrepancy) {
        discrepancy.status = 'unresolved_dispute';
      }
      if (recSession) {
        recSession.status = 'escalated_to_grievance';
        recSession.updated_at = new Date().toISOString();
      }
      dbManager.persist();

      return NextResponse.json({
        success: true,
        message: 'Marked as unresolved. Ready for formal government grievance generation.',
        status: 'escalated_to_grievance',
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Reconciliation status updated.',
    });
  } catch (error: any) {
    console.error('Reconciliation error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
