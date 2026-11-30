import { NextRequest, NextResponse } from 'next/server';
import { dbAdapter, isDemoId } from '@/lib/db/adapter';
import { dbManager } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const clerkId = searchParams.get('clerk_id');
    const userId = searchParams.get('user_id');
    const authHeader = req.headers.get('Authorization') || '';
    const clerkToken = authHeader.replace(/^Bearer\s+/i, '');

    if (clerkId) {
      if (isDemoId(clerkId)) {
        const user = dbManager.getUserByClerkId(clerkId);
        if (!user) {
          return NextResponse.json({ success: true, exists: false, source: 'local' });
        }
        const workerProfile = user.role === 'worker' ? dbManager.getWorkerProfileByUserId(user.id) : null;
        const contractorProfile = user.role === 'contractor' ? dbManager.getContractorProfileByUserId(user.id) : null;
        return NextResponse.json({
          success: true,
          exists: true,
          source: 'local',
          user,
          profile: workerProfile || contractorProfile,
        });
      }

      // Real Authenticated User - Check Cloud Database
      const result = await dbAdapter.getProfileByClerkId(clerkId, clerkToken);
      if (!result) {
        return NextResponse.json({ success: true, exists: false, source: 'supabase' });
      }

      return NextResponse.json({
        success: true,
        exists: true,
        source: 'supabase',
        user: result.user,
        profile: result.profile,
      });
    }

    if (userId) {
      const user = dbManager.getUserById(userId);
      if (!user) {
        return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
      }
      const workerProfile = user.role === 'worker' ? dbManager.getWorkerProfileByUserId(user.id) : null;
      const contractorProfile = user.role === 'contractor' ? dbManager.getContractorProfileByUserId(user.id) : null;
      return NextResponse.json({
        success: true,
        user,
        profile: workerProfile || contractorProfile,
        source: 'local',
      });
    }

    return NextResponse.json({ success: false, error: 'clerk_id or user_id required' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { clerk_id, role, name, email, phone, trade, company_name, preferred_language } = body;
    const authHeader = req.headers.get('Authorization') || '';
    const clerkToken = authHeader.replace(/^Bearer\s+/i, '');

    if (!clerk_id || !role) {
      return NextResponse.json({ success: false, error: 'clerk_id and role are required' }, { status: 400 });
    }

    const result = await dbAdapter.upsertProfile({
      clerk_id,
      role,
      name,
      email,
      phone,
      trade,
      company_name,
      preferred_language,
      clerkToken,
    });

    return NextResponse.json({
      success: true,
      source: result.source,
      user: result.user,
      profile: result.profile,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
