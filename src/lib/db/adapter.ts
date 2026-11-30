/**
 * KURAL WORK — Unified Database Adapter
 * Bridges Supabase PostgreSQL Cloud Backend for real authenticated users
 * with isolated Local JSON Ledger for offline Hackathon demonstration.
 */

import { dbManager } from './index';
import { getSupabaseClient, isSupabaseConfigured } from '../supabase/client';

export interface BackendStatus {
  cloudConfigured: boolean;
  provider: 'Supabase PostgreSQL' | 'Isolated Local Ledger';
  url?: string;
  demoModeActive: boolean;
}

export function getBackendStatus(): BackendStatus {
  const configured = isSupabaseConfigured();
  return {
    cloudConfigured: configured,
    provider: configured ? 'Supabase PostgreSQL' : 'Isolated Local Ledger',
    url: configured ? process.env.NEXT_PUBLIC_SUPABASE_URL : undefined,
    demoModeActive: true,
  };
}

/**
 * Checks if a record belongs to the isolated demo scenario (Ravi Kumar / Sharma Construction)
 */
export function isDemoId(id?: string): boolean {
  if (!id || typeof id !== 'string') return false;
  return (
    id === 'wkr_ravi_001' ||
    id === 'cnt_sharma_001' ||
    id === 'usr_ravi_001' ||
    id === 'usr_contractor_001' ||
    id === 'METRO4' ||
    id === 'VELA02' ||
    id === 'site_001' ||
    id === 'site_002' ||
    id.startsWith('demo_')
  );
}

export class DatabaseAdapter {
  /**
   * Record attendance for either local demo or cloud Supabase
   */
  public async addAttendance(record: {
    worker_id: string;
    contractor_id?: string;
    worksite_id?: string;
    date: string;
    status: 'full' | 'half' | 'absent';
    hours_worked?: number;
    reporter_role: 'worker' | 'contractor';
    confirmation_status?: 'self_reported' | 'pending' | 'confirmed' | 'disputed';
    notes?: string;
    clerkToken?: string;
  }) {
    const isDemo = isDemoId(record.worker_id) && (!record.contractor_id || isDemoId(record.contractor_id));

    if (isDemo) {
      return {
        source: 'local',
        record: dbManager.addAttendance(record as any),
      };
    }

    // If Supabase is configured and not standalone, try cloud
    if (isSupabaseConfigured() && process.env.APP_MODE !== 'standalone') {
      try {
        const supabase = getSupabaseClient(record.clerkToken);
        if (supabase) {
          const newId = `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
          const { data, error } = await supabase
            .from('attendance')
            .upsert({
              id: newId,
              worker_id: record.worker_id,
              contractor_id: record.contractor_id || null,
              worksite_id: record.worksite_id || null,
              date: record.date,
              status: record.status,
              hours_worked: record.hours_worked || 8,
              reporter_role: record.reporter_role,
              confirmation_status: record.confirmation_status || 'self_reported',
              notes: record.notes || '',
              updated_at: new Date().toISOString(),
            })
            .select()
            .single();

          if (!error && data) {
            // Also store in local isolated store for offline resilience
            dbManager.addAttendance(record as any);
            return { source: 'supabase', record: data };
          }
        }
      } catch (err) {
        console.warn('Supabase attendance write failed, saving to local ledger:', err);
      }
    }

    // User-isolated persistent storage
    const localRecord = dbManager.addAttendance(record as any);
    return { source: 'local', record: localRecord };
  }

  /**
   * Record advance payment for either local demo or cloud Supabase
   */
  public async addAdvance(record: {
    worker_id: string;
    contractor_id?: string;
    worksite_id?: string;
    date: string;
    amount_paise: number;
    reporter_role: 'worker' | 'contractor';
    confirmation_status?: 'self_reported' | 'pending' | 'confirmed' | 'disputed';
    notes?: string;
    clerkToken?: string;
  }) {
    const isDemo = isDemoId(record.worker_id) && (!record.contractor_id || isDemoId(record.contractor_id));

    if (isDemo) {
      return {
        source: 'local',
        record: dbManager.addAdvance(record as any),
      };
    }

    if (isSupabaseConfigured() && process.env.APP_MODE !== 'standalone') {
      try {
        const supabase = getSupabaseClient(record.clerkToken);
        if (supabase) {
          const newId = `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
          const { data, error } = await supabase
            .from('payments')
            .insert({
              id: newId,
              worker_id: record.worker_id,
              contractor_id: record.contractor_id || record.worker_id,
              worksite_id: record.worksite_id || null,
              payment_type: 'cash_advance',
              amount_paise: record.amount_paise,
              date: record.date,
              payment_mode: 'cash',
              status: record.confirmation_status === 'confirmed' ? 'confirmed' : 'pending',
              notes: record.notes || '',
            })
            .select()
            .single();

          if (!error && data) {
            dbManager.addAdvance(record as any);
            return { source: 'supabase', record: data };
          }
        }
      } catch (err) {
        console.warn('Supabase advance write failed, saving to local ledger:', err);
      }
    }

    const localRecord = dbManager.addAdvance(record as any);
    return { source: 'local', record: localRecord };
  }

  /**
   * Upsert User Profile in Supabase (or local DB for demo accounts / standalone)
   */
  public async upsertProfile(data: {
    clerk_id: string;
    role: 'worker' | 'contractor';
    name: string;
    email?: string;
    phone?: string;
    trade?: string;
    company_name?: string;
    preferred_language?: 'ta' | 'hi' | 'en';
    clerkToken?: string;
  }) {
    // Always persist in local manager for instant retrieval & offline independence
    const localRes = dbManager.upsertClerkUser(data);

    if (isDemoId(data.clerk_id)) {
      return {
        source: 'local',
        ...localRes,
      };
    }

    if (isSupabaseConfigured() && process.env.APP_MODE !== 'standalone') {
      try {
        const supabase = getSupabaseClient(data.clerkToken);
        if (supabase) {
          const { data: profile, error } = await supabase
            .from('profiles')
            .upsert({
              id: data.clerk_id,
              clerk_user_id: data.clerk_id,
              role: data.role,
              name: data.name,
              email: data.email || '',
              phone: data.phone || '',
              preferred_language: data.preferred_language || 'ta',
              occupation: data.trade || (data.role === 'worker' ? 'General Worker' : 'Contractor'),
              company_name: data.company_name || '',
              is_demo: false,
              updated_at: new Date().toISOString(),
            })
            .select()
            .single();

          if (!error && profile) {
            return {
              source: 'supabase',
              user: {
                id: profile.id,
                clerk_id: profile.clerk_user_id,
                name: profile.name,
                phone: profile.phone,
                email: profile.email,
                role: profile.role,
                is_demo: false,
                preferred_language: profile.preferred_language,
              },
              profile,
            };
          }
        }
      } catch (err) {
        console.warn('Supabase profile upsert error, keeping local isolated profile:', err);
      }
    }

    return {
      source: 'local',
      user: localRes.user,
      profile: localRes.profile,
    };
  }

  /**
   * Get User Profile by Clerk ID
   */
  public async getProfileByClerkId(clerkId: string, clerkToken?: string) {
    if (isDemoId(clerkId)) {
      const user = dbManager.getUserByClerkId(clerkId);
      if (!user) return null;
      const workerProfile = user.role === 'worker' ? dbManager.getWorkerProfileByUserId(user.id) : null;
      const contractorProfile = user.role === 'contractor' ? dbManager.getContractorProfileByUserId(user.id) : null;
      return {
        source: 'local',
        user,
        profile: workerProfile || contractorProfile,
      };
    }

    if (isSupabaseConfigured() && process.env.APP_MODE !== 'standalone') {
      try {
        const supabase = getSupabaseClient(clerkToken);
        if (supabase) {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('clerk_user_id', clerkId)
            .maybeSingle();

          if (!error && profile) {
            return {
              source: 'supabase',
              user: {
                id: profile.id,
                clerk_id: profile.clerk_user_id,
                name: profile.name,
                phone: profile.phone,
                email: profile.email,
                role: profile.role,
                is_demo: false,
                preferred_language: profile.preferred_language,
              },
              profile,
            };
          }
        }
      } catch (err) {
        console.warn('Supabase profile lookup error, falling back to local isolated lookup:', err);
      }
    }

    // Local isolated lookup strictly by clerkId
    const user = dbManager.getUserByClerkId(clerkId);
    if (!user) return null;
    const workerProfile = user.role === 'worker' ? dbManager.getWorkerProfileByUserId(user.id) : null;
    const contractorProfile = user.role === 'contractor' ? dbManager.getContractorProfileByUserId(user.id) : null;
    return {
      source: 'local',
      user,
      profile: workerProfile || contractorProfile,
    };
  }

  /**
   * Fetch worksites for contractor
   */
  public async getWorksites(contractorId: string, clerkToken?: string) {
    if (isDemoId(contractorId)) {
      return {
        source: 'local',
        worksites: dbManager.getWorksites(contractorId),
      };
    }

    if (isSupabaseConfigured() && process.env.APP_MODE !== 'standalone') {
      try {
        const supabase = getSupabaseClient(clerkToken);
        if (supabase) {
          const { data, error } = await supabase
            .from('worksites')
            .select('*')
            .eq('contractor_id', contractorId)
            .order('created_at', { ascending: false });

          if (!error && data) {
            return { source: 'supabase', worksites: data };
          }
        }
      } catch (err) {
        console.warn('Supabase worksites query failed, falling back to local isolated worksites:', err);
      }
    }

    return {
      source: 'local',
      worksites: dbManager.getWorksites(contractorId),
    };
  }

  /**
   * Create worksite
   */
  public async createWorksite(data: {
    contractor_id: string;
    name: string;
    location: string;
    daily_wage_rupees: number;
    standard_hours: number;
    payment_frequency: 'daily' | 'weekly' | 'monthly';
    clerkToken?: string;
  }) {
    const site = dbManager.createWorksite({
      contractor_id: data.contractor_id,
      name: data.name,
      location: data.location,
      daily_wage_paise: data.daily_wage_rupees * 100,
      standard_hours: data.standard_hours,
      payment_frequency: data.payment_frequency,
    });

    if (isDemoId(data.contractor_id)) {
      return { source: 'local', worksite: site };
    }

    if (isSupabaseConfigured() && process.env.APP_MODE !== 'standalone') {
      try {
        const supabase = getSupabaseClient(data.clerkToken);
        if (supabase) {
          const { data: cloudSite, error } = await supabase
            .from('worksites')
            .insert({
              id: site.id,
              contractor_id: data.contractor_id,
              name: data.name,
              location: data.location,
              join_code: site.join_code,
              is_active: true,
              daily_wage_paise: data.daily_wage_rupees * 100,
              standard_hours: data.standard_hours,
              overtime_rate_multiplier: 1.0,
              payment_frequency: data.payment_frequency,
              total_workers_count: 0,
            })
            .select()
            .single();

          if (!error && cloudSite) {
            return { source: 'supabase', worksite: cloudSite };
          }
        }
      } catch (err) {
        console.warn('Supabase create worksite error, kept in local isolated store:', err);
      }
    }

    return { source: 'local', worksite: site };
  }

  /**
   * Fetch joining requests for contractor
   */
  public async getJoiningRequests(contractorId: string, clerkToken?: string) {
    if (isDemoId(contractorId)) {
      return {
        source: 'local',
        requests: dbManager.getJoiningRequests({ contractor_id: contractorId }),
      };
    }

    if (isSupabaseConfigured() && process.env.APP_MODE !== 'standalone') {
      try {
        const supabase = getSupabaseClient(clerkToken);
        if (supabase) {
          const { data, error } = await supabase
            .from('joining_requests')
            .select('*')
            .eq('contractor_id', contractorId)
            .order('created_at', { ascending: false });

          if (!error && data) {
            return { source: 'supabase', requests: data };
          }
        }
      } catch (err) {
        console.warn('Supabase requests query failed, falling back to local isolated requests:', err);
      }
    }

    return {
      source: 'local',
      requests: dbManager.getJoiningRequests({ contractor_id: contractorId }),
    };
  }
}

export const dbAdapter = new DatabaseAdapter();
