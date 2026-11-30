import { NextResponse } from 'next/server';
import { dbManager } from '@/lib/db';

export async function POST() {
  try {
    const data = dbManager.resetDemoData();
    return NextResponse.json({
      success: true,
      message: 'Demo dataset reset to baseline state (Ravi 15 days vs Contractor 13 days).',
      data,
    });
  } catch (error: any) {
    console.error('Reset error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
