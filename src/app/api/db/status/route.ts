import { NextResponse } from 'next/server';
import { getBackendStatus } from '@/lib/db/adapter';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = getBackendStatus();
  return NextResponse.json({
    success: true,
    ...status,
  });
}
