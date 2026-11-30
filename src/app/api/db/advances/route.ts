import { NextResponse } from 'next/server';
import { dbAdapter } from '@/lib/db/adapter';
import { z } from 'zod';

const AdvanceSchema = z.object({
  worker_id: z.string().min(1, 'Worker ID is required'),
  contractor_id: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  amount_paise: z.number().positive(),
  reporter_role: z.enum(['worker', 'contractor']),
  confirmation_status: z.enum(['self_reported', 'pending', 'confirmed', 'disputed']).default('self_reported'),
  notes: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    const clerkToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : undefined;

    const body = await request.json();
    const validated = AdvanceSchema.parse(body);

    const result = await dbAdapter.addAdvance({
      ...validated,
      clerkToken,
    });

    return NextResponse.json({
      success: true,
      message: 'Advance recorded successfully.',
      source: result.source,
      record: result.record,
    });
  } catch (error: any) {
    console.error('Advance error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
