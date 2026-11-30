import { NextResponse } from 'next/server';
import { dbManager } from '@/lib/db';
import { dbAdapter } from '@/lib/db/adapter';
import { z } from 'zod';

const ActionSchema = z.object({
  request_id: z.string(),
  action: z.enum(['approve', 'reject']),
});

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    const clerkToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : undefined;
    const { searchParams } = new URL(request.url);
    const contractorId = searchParams.get('contractor_id');

    if (!contractorId) {
      return NextResponse.json({ success: true, source: 'local', requests: [] });
    }

    const result = await dbAdapter.getJoiningRequests(contractorId, clerkToken);

    return NextResponse.json({
      success: true,
      source: result.source,
      requests: result.requests,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = ActionSchema.parse(body);

    const result = dbManager.respondToJoiningRequest(
      validated.request_id,
      validated.action === 'approve' ? 'approved' : 'rejected'
    );

    if (!result.success) {
      return NextResponse.json({ success: false, error: 'Request not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Request for worker ${result.request?.worker_name} marked as ${result.request?.status}.`,
      request: result.request,
      agreement: result.agreement,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
