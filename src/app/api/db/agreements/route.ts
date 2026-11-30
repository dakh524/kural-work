import { NextResponse } from 'next/server';
import { dbManager } from '@/lib/db';
import { z } from 'zod';

const AgreementSchema = z.object({
  worker_id: z.string().min(1, 'Worker ID is required'),
  contractor_id: z.string().min(1, 'Contractor ID is required'),
  wage_type: z.enum(['daily', 'monthly', 'hourly']).default('daily'),
  wage_amount_paise: z.number().positive(),
  standard_hours: z.number().min(1).max(24).default(8),
  overtime_rate_multiplier: z.number().min(0.5).max(3.0).default(1.0),
  payment_frequency: z.enum(['daily', 'weekly', 'monthly']).default('monthly'),
  start_date: z.string().default(new Date().toISOString().split('T')[0]),
  terms: z.string().default('Voice-locked agreement'),
  updated_by: z.enum(['worker', 'contractor']).default('worker'),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const workerId = searchParams.get('worker_id');
    const contractorId = searchParams.get('contractor_id');

    if (!workerId && !contractorId) {
      return NextResponse.json({
        success: true,
        agreements: [],
        versions: [],
      });
    }

    const db = dbManager.getDb();
    let agreements = db.agreements;
    if (workerId) {
      agreements = agreements.filter((a) => a.worker_id === workerId);
    }
    if (contractorId) {
      agreements = agreements.filter((a) => a.contractor_id === contractorId);
    }
    const versions = db.agreement_versions || [];

    return NextResponse.json({
      success: true,
      agreements,
      versions,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { agreement_id, role, action } = body;

    if (!agreement_id || !role) {
      return NextResponse.json({ success: false, error: 'agreement_id and role are required' }, { status: 400 });
    }

    if (action === 'confirm') {
      const updated = dbManager.confirmAgreement(agreement_id, role as 'worker' | 'contractor');
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Agreement not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, agreement: updated });
    }

    return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = AgreementSchema.parse(body);

    const db = dbManager.getDb();
    let agreement = db.agreements.find((a) => a.worker_id === validated.worker_id);

    if (agreement) {
      const nextVer = agreement.version + 1;
      // Record version history!
      db.agreement_versions.push({
        id: `ver_${Date.now()}`,
        agreement_id: agreement.id,
        version: nextVer,
        wage_amount_paise: validated.wage_amount_paise,
        standard_hours: validated.standard_hours,
        overtime_rate_multiplier: validated.overtime_rate_multiplier,
        terms: validated.terms,
        status: 'amended',
        amended_by: validated.updated_by,
        reason: `Amended by ${validated.updated_by} via voice command.`,
        timestamp: new Date().toISOString(),
      });

      agreement.version = nextVer;
      agreement.wage_amount_paise = validated.wage_amount_paise;
      agreement.standard_hours = validated.standard_hours;
      agreement.overtime_rate_multiplier = validated.overtime_rate_multiplier;
      agreement.terms = validated.terms;
      agreement.status = 'amended';
      agreement.updated_at = new Date().toISOString();
    } else {
      const newAgrId = `agr_${Date.now()}`;
      agreement = {
        id: newAgrId,
        worker_id: validated.worker_id,
        contractor_id: validated.contractor_id,
        wage_type: validated.wage_type,
        wage_amount_paise: validated.wage_amount_paise,
        standard_hours: validated.standard_hours,
        overtime_rate_multiplier: validated.overtime_rate_multiplier,
        payment_frequency: validated.payment_frequency,
        start_date: validated.start_date,
        status: 'self_reported',
        terms: validated.terms,
        worker_confirmed: true,
        contractor_confirmed: false,
        version: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      db.agreements.push(agreement);
    }

    dbManager.persist();

    return NextResponse.json({
      success: true,
      message: 'Agreement updated and version locked successfully.',
      agreement,
    });
  } catch (error: any) {
    console.error('Agreement error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
