import { NextResponse } from 'next/server';
import { dbManager } from '@/lib/db';
import { z } from 'zod';

const JoinWorksiteSchema = z.object({
  join_code: z.string().min(3, 'Join code is required'),
  worker_id: z.string().min(1, 'Worker ID is required'),
  worker_name: z.string().default('Worker User'),
  worker_phone: z.string().default(''),
  occupation: z.string().default('General Worker'),
  method: z.enum(['code', 'qr', 'voice']).default('code'),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const workerId = searchParams.get('worker_id');

    if (!workerId) {
      return NextResponse.json({
        success: true,
        connected_worksites: [],
        requests: [],
        agreements: [],
      });
    }

    const db = dbManager.getDb();
    const requests = dbManager.getJoiningRequests({ worker_id: workerId });
    const agreements = db.agreements.filter((a) => a.worker_id === workerId);
    const allWorksites = dbManager.getWorksites();

    // Map worker's connected worksites
    const connectedWorksites = allWorksites.filter((w) =>
      requests.some((r) => r.worksite_id === w.id && r.status === 'approved') ||
      agreements.some((a) => a.worksite_id === w.id)
    );

    return NextResponse.json({
      success: true,
      connected_worksites: connectedWorksites,
      requests,
      agreements,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = JoinWorksiteSchema.parse(body);

    const result = dbManager.requestToJoinWorksite({
      join_code: validated.join_code,
      worker_id: validated.worker_id,
      worker_name: validated.worker_name,
      worker_phone: validated.worker_phone,
      occupation: validated.occupation,
      method: validated.method,
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      request: result.request,
      worksite: result.worksite,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
