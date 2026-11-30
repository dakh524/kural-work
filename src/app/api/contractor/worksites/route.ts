import { NextResponse } from 'next/server';
import { dbManager } from '@/lib/db';
import { dbAdapter } from '@/lib/db/adapter';
import { rupeesToPaise } from '@/lib/finance/calculator';
import { z } from 'zod';

const CreateWorksiteSchema = z.object({
  contractor_id: z.string().min(1, 'Contractor ID is required'),
  name: z.string().min(3, 'Worksite name must be at least 3 characters'),
  location: z.string().min(3, 'Location is required'),
  daily_wage_rupees: z.number().positive().default(800),
  standard_hours: z.number().min(1).max(24).default(8),
  overtime_rate_multiplier: z.number().min(0.5).max(3.0).default(1.0),
  payment_frequency: z.enum(['daily', 'weekly', 'monthly']).default('monthly'),
});

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    const clerkToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : undefined;
    const { searchParams } = new URL(request.url);
    const contractorId = searchParams.get('contractor_id');

    if (!contractorId) {
      return NextResponse.json({ success: true, worksites: [], source: 'local' });
    }

    const result = await dbAdapter.getWorksites(contractorId, clerkToken);

    return NextResponse.json({
      success: true,
      source: result.source,
      worksites: result.worksites,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    const clerkToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : undefined;
    const body = await request.json();
    const validated = CreateWorksiteSchema.parse(body);

    const result = await dbAdapter.createWorksite({
      contractor_id: validated.contractor_id,
      name: validated.name,
      location: validated.location,
      daily_wage_rupees: validated.daily_wage_rupees,
      standard_hours: validated.standard_hours,
      payment_frequency: validated.payment_frequency,
      clerkToken,
    });

    return NextResponse.json({
      success: true,
      source: result.source,
      message: `Worksite "${result.worksite.name}" created with unique joining code ${result.worksite.join_code}`,
      worksite: result.worksite,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { worksite_id, action, is_active } = body;

    if (!worksite_id) {
      return NextResponse.json({ success: false, error: 'worksite_id is required' }, { status: 400 });
    }

    if (action === 'regenerate_code') {
      const site = dbManager.regenerateWorksiteCode(worksite_id);
      if (!site) return NextResponse.json({ success: false, error: 'Worksite not found' }, { status: 404 });
      return NextResponse.json({
        success: true,
        message: `New joining code ${site.join_code} generated for ${site.name}`,
        worksite: site,
      });
    }

    if (action === 'toggle_status') {
      const site = dbManager.toggleWorksiteStatus(worksite_id, Boolean(is_active));
      if (!site) return NextResponse.json({ success: false, error: 'Worksite not found' }, { status: 404 });
      return NextResponse.json({
        success: true,
        message: `Worksite ${site.name} is now ${site.is_active ? 'Active' : 'Inactive'}`,
        worksite: site,
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
