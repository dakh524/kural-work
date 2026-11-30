import fs from 'fs';
import path from 'path';
import {
  AttendanceRecord,
  OvertimeRecord,
  AdvanceRecord,
  PaymentRecord,
  FinancialSummary,
  calculateLedger,
  detectLedgerDiscrepancies,
  DiscrepancyBreakdown,
  rupeesToPaise,
} from '../finance/calculator';

export interface User {
  id: string;
  role: 'worker' | 'contractor' | 'admin';
  name: string;
  phone: string;
  email?: string;
  clerk_id?: string;
  is_demo?: boolean;
  preferred_language: 'ta' | 'hi' | 'en' | 'te' | 'ml' | 'kn' | 'mr' | 'bn';
  avatar_url?: string;
  created_at: string;
}

export interface WorkerProfile {
  id: string;
  user_id: string;
  occupation: string;
  daily_wage_paise: number;
  standard_hours: number;
  worksite: string;
  skills: string[];
  contractor_id?: string;
  created_at: string;
}

export interface ContractorProfile {
  id: string;
  user_id: string;
  company_name: string;
  site_locations: string[];
  contact_phone: string;
  created_at: string;
}

export interface WorkAgreement {
  id: string;
  worksite_id?: string;
  worker_id: string;
  contractor_id: string;
  wage_type: 'daily' | 'monthly' | 'hourly';
  wage_amount_paise: number;
  standard_hours: number;
  overtime_rate_multiplier: number;
  payment_frequency: 'daily' | 'weekly' | 'monthly';
  start_date: string;
  status: 'self_reported' | 'pending_confirmation' | 'mutually_confirmed' | 'disputed' | 'amended';
  terms: string;
  worker_confirmed: boolean;
  contractor_confirmed: boolean;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface Worksite {
  id: string;
  contractor_id: string;
  name: string;
  location: string;
  join_code: string; // 6-character alphanumeric code e.g. "METRO4"
  is_active: boolean;
  daily_wage_paise: number;
  standard_hours: number;
  overtime_rate_multiplier: number;
  payment_frequency: 'daily' | 'weekly' | 'monthly';
  total_workers_count?: number;
  created_at: string;
}

export interface JoiningRequest {
  id: string;
  worksite_id: string;
  worksite_name: string;
  contractor_id: string;
  worker_id: string;
  worker_name: string;
  worker_phone: string;
  occupation: string;
  method: 'code' | 'qr' | 'voice';
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at?: string;
}

export interface AgreementVersion {
  id: string;
  agreement_id: string;
  version: number;
  wage_amount_paise: number;
  standard_hours: number;
  overtime_rate_multiplier: number;
  terms: string;
  status: string;
  amended_by: 'worker' | 'contractor';
  reason: string;
  timestamp: string;
}

export interface DiscrepancyRecord {
  id: string;
  worker_id: string;
  contractor_id: string;
  type: 'missing_attendance' | 'wage_rate' | 'overtime' | 'advance_mismatch' | 'unpaid_salary' | 'duplicate_record';
  description: string;
  worker_value: string;
  contractor_value: string;
  difference_paise: number;
  conflicting_dates: string[];
  status: 'detected' | 'investigating' | 'mediation_active' | 'settled' | 'unresolved_dispute';
  detected_at: string;
  resolved_at?: string;
}

export interface ReconciliationSession {
  id: string;
  discrepancy_id: string;
  worker_id: string;
  contractor_id: string;
  status: 'active' | 'worker_agreed' | 'contractor_agreed' | 'mutually_settled' | 'escalated_to_grievance';
  proposed_days: number;
  proposed_settlement_paise: number;
  worker_response?: string;
  contractor_response?: string;
  worker_notes?: string;
  contractor_notes?: string;
  final_resolution_terms?: string;
  created_at: string;
  updated_at: string;
}

export interface SupportingDocument {
  id: string;
  worker_id: string;
  title: string;
  doc_type: 'receipt' | 'message_screenshot' | 'site_photo' | 'voice_memo' | 'note';
  content_or_url: string;
  is_verified_proof: boolean; // Always false by default as per guidelines!
  timestamp: string;
}

export interface AuditEvent {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: Record<string, any>;
  timestamp: string;
}

export interface DatabaseState {
  users: User[];
  worker_profiles: WorkerProfile[];
  contractor_profiles: ContractorProfile[];
  worksites: Worksite[];
  joining_requests: JoiningRequest[];
  agreements: WorkAgreement[];
  agreement_versions: AgreementVersion[];
  attendance: AttendanceRecord[];
  overtime: OvertimeRecord[];
  advances: AdvanceRecord[];
  payments: PaymentRecord[];
  discrepancies: DiscrepancyRecord[];
  reconciliation_sessions: ReconciliationSession[];
  supporting_documents: SupportingDocument[];
  audit_events: AuditEvent[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'kural-work-db.json');

// Initial seed data adhering to Hackathon Demonstration Scenario (Section 9 & 23)
function getInitialSeedData(): DatabaseState {
  const workerUserId = 'usr_ravi_001';
  const contractorUserId = 'usr_contractor_001';
  const workerProfileId = 'wkr_ravi_001';
  const contractorProfileId = 'cnt_sharma_001';
  const agreementId = 'agr_001';

  // 15 days of attendance for Worker Ravi (Nov 11 to Nov 25, 2026)
  const workerAttendance: AttendanceRecord[] = [
    { id: 'att_w_01', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-11', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_02', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-12', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_03', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-13', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_04', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-14', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_05', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-15', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_06', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-16', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_07', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-17', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_08', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-18', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_09', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-19', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_10', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-20', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_11', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-21', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_12', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-22', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    { id: 'att_w_13', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-23', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'confirmed' },
    // Disputed dates that worker worked but contractor missed!
    { id: 'att_w_14', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-24', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'disputed', notes: 'Worked on 3rd floor plastering' },
    { id: 'att_w_15', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-25', status: 'full', hours_worked: 8, reporter_role: 'worker', confirmation_status: 'disputed', notes: 'Worked on electrical conduit prep' },
  ];

  // 13 days of attendance recorded by Contractor (Missing Nov 24 & Nov 25)
  const contractorAttendance: AttendanceRecord[] = [
    { id: 'att_c_01', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-11', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_02', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-12', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_03', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-13', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_04', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-14', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_05', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-15', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_06', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-16', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_07', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-17', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_08', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-18', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_09', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-19', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_10', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-20', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_11', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-21', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_12', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-22', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
    { id: 'att_c_13', worker_id: workerProfileId, contractor_id: contractorProfileId, date: '2026-11-23', status: 'full', hours_worked: 8, reporter_role: 'contractor', confirmation_status: 'confirmed' },
  ];

  // Advance of ₹5,000 received by worker on Nov 15
  const advances: AdvanceRecord[] = [
    {
      id: 'adv_01',
      worker_id: workerProfileId,
      contractor_id: contractorProfileId,
      date: '2026-11-15',
      amount_paise: rupeesToPaise(5000), // 500,000 paise = ₹5,000
      reporter_role: 'worker',
      confirmation_status: 'confirmed',
      notes: 'Mid-month cash advance for family medical expenses',
    },
    {
      id: 'adv_02',
      worker_id: workerProfileId,
      contractor_id: contractorProfileId,
      date: '2026-11-15',
      amount_paise: rupeesToPaise(5000),
      reporter_role: 'contractor',
      confirmation_status: 'confirmed',
      notes: 'Cash paid at site',
    },
  ];

  const discrepancyId = 'disc_001';
  const discrepancies: DiscrepancyRecord[] = [
    {
      id: discrepancyId,
      worker_id: workerProfileId,
      contractor_id: contractorProfileId,
      type: 'missing_attendance',
      description: 'Discrepancy of 2 working days (Nov 24 & Nov 25). Worker reports 15 days; Contractor records 13 days.',
      worker_value: '15 Days (₹12,000 Gross - ₹5,000 Advance = ₹7,000 Pending)',
      contractor_value: '13 Days (₹10,400 Gross - ₹5,000 Advance = ₹5,400 Pending)',
      difference_paise: rupeesToPaise(1600), // ₹1,600
      conflicting_dates: ['2026-11-24', '2026-11-25'],
      status: 'detected',
      detected_at: '2026-11-26T10:00:00Z',
    },
  ];

  const reconciliationSessions: ReconciliationSession[] = [
    {
      id: 'rec_001',
      discrepancy_id: discrepancyId,
      worker_id: workerProfileId,
      contractor_id: contractorProfileId,
      status: 'active',
      proposed_days: 15,
      proposed_settlement_paise: rupeesToPaise(7000),
      worker_notes: 'Naan 24th and 25th cement mixing and plastering senjen. Site supervisor Kumar patharu.',
      contractor_notes: 'हाजिरी रजिस्टर में 24 और 25 तारीख को नाम छूटा हुआ है। सुपरवाइजर से तस्दीक करनी है।',
      created_at: '2026-11-26T11:00:00Z',
      updated_at: '2026-11-26T11:00:00Z',
    },
  ];

  return {
    users: [
      {
        id: workerUserId,
        role: 'worker',
        name: 'Ravi Kumar',
        phone: '+91 98765 43210',
        preferred_language: 'ta',
        created_at: '2026-11-01T08:00:00Z',
      },
      {
        id: contractorUserId,
        role: 'contractor',
        name: 'Sharma Construction (Rajesh Sharma)',
        phone: '+91 98111 22334',
        preferred_language: 'hi',
        created_at: '2026-11-01T08:00:00Z',
      },
    ],
    worker_profiles: [
      {
        id: workerProfileId,
        user_id: workerUserId,
        occupation: 'Mason & Construction Worker',
        daily_wage_paise: rupeesToPaise(800), // ₹800/day
        standard_hours: 8,
        worksite: 'Metro Line Pillar Project - Sector 4',
        skills: ['Bricklaying', 'Plastering', 'Concrete Mixing', 'Tile Laying'],
        contractor_id: contractorProfileId,
        created_at: '2026-11-01T08:00:00Z',
      },
    ],
    contractor_profiles: [
      {
        id: contractorProfileId,
        user_id: contractorUserId,
        company_name: 'Sharma Builders & Infra Pvt Ltd',
        site_locations: ['Sector 4 Metro Line', 'Velachery Residential Complex'],
        contact_phone: '+91 98111 22334',
        created_at: '2026-11-01T08:00:00Z',
      },
    ],
    worksites: [
      {
        id: 'site_001',
        contractor_id: contractorProfileId,
        name: 'Metro Line Pillar Project - Sector 4',
        location: 'Guindy - Airport Corridor, Chennai',
        join_code: 'METRO4',
        is_active: true,
        daily_wage_paise: rupeesToPaise(800),
        standard_hours: 8,
        overtime_rate_multiplier: 1.0,
        payment_frequency: 'monthly',
        total_workers_count: 32,
        created_at: '2026-11-01T08:00:00Z',
      },
      {
        id: 'site_002',
        contractor_id: contractorProfileId,
        name: 'Velachery Residential Towers - Block C',
        location: 'Velachery Bypass Road, Chennai',
        join_code: 'VELA02',
        is_active: true,
        daily_wage_paise: rupeesToPaise(750),
        standard_hours: 8,
        overtime_rate_multiplier: 1.0,
        payment_frequency: 'weekly',
        total_workers_count: 14,
        created_at: '2026-11-05T08:00:00Z',
      },
    ],
    joining_requests: [
      {
        id: 'req_001',
        worksite_id: 'site_001',
        worksite_name: 'Metro Line Pillar Project - Sector 4',
        contractor_id: contractorProfileId,
        worker_id: workerProfileId,
        worker_name: 'Ravi Kumar',
        worker_phone: '+91 98765 43210',
        occupation: 'Mason & Construction Worker',
        method: 'qr',
        status: 'approved',
        created_at: '2026-11-02T09:15:00Z',
        updated_at: '2026-11-02T09:20:00Z',
      },
      {
        id: 'req_002',
        worksite_id: 'site_001',
        worksite_name: 'Metro Line Pillar Project - Sector 4',
        contractor_id: contractorProfileId,
        worker_id: 'wkr_murugan_002',
        worker_name: 'Murugan Selvam',
        worker_phone: '+91 94441 55667',
        occupation: 'Assistant Mason / Helper',
        method: 'code',
        status: 'pending',
        created_at: '2026-11-26T07:30:00Z',
      },
      {
        id: 'req_003',
        worksite_id: 'site_002',
        worksite_name: 'Velachery Residential Towers - Block C',
        contractor_id: contractorProfileId,
        worker_id: 'wkr_prakash_003',
        worker_name: 'Prakash Chandra',
        worker_phone: '+91 98402 11223',
        occupation: 'Steel Bender & Barbender',
        method: 'voice',
        status: 'pending',
        created_at: '2026-11-26T08:10:00Z',
      },
    ],
    agreements: [
      {
        id: agreementId,
        worker_id: workerProfileId,
        contractor_id: contractorProfileId,
        wage_type: 'daily',
        wage_amount_paise: rupeesToPaise(800),
        standard_hours: 8,
        overtime_rate_multiplier: 1.0,
        payment_frequency: 'monthly',
        start_date: '2026-11-10',
        status: 'mutually_confirmed',
        terms: 'Daily ₹800, 8 hours standard work, mid-month advance allowed, monthly salary settlement.',
        worker_confirmed: true,
        contractor_confirmed: true,
        version: 1,
        created_at: '2026-11-10T09:00:00Z',
        updated_at: '2026-11-10T09:00:00Z',
      },
    ],
    agreement_versions: [
      {
        id: 'ver_01',
        agreement_id: agreementId,
        version: 1,
        wage_amount_paise: rupeesToPaise(800),
        standard_hours: 8,
        overtime_rate_multiplier: 1.0,
        terms: 'Daily ₹800, 8 hours standard work, mid-month advance allowed, monthly salary settlement.',
        status: 'mutually_confirmed',
        amended_by: 'worker',
        reason: 'Initial oral agreement voice-locked and confirmed by contractor.',
        timestamp: '2026-11-10T09:00:00Z',
      },
    ],
    attendance: [...workerAttendance, ...contractorAttendance],
    overtime: [],
    advances: advances,
    payments: [],
    discrepancies: discrepancies,
    reconciliation_sessions: reconciliationSessions,
    supporting_documents: [
      {
        id: 'doc_01',
        worker_id: workerProfileId,
        title: 'Advance Cash Voucher Photo',
        doc_type: 'receipt',
        content_or_url: 'Signed slip for ₹5,000 dated 15-Nov-2026',
        is_verified_proof: false,
        timestamp: '2026-11-15T18:30:00Z',
      },
      {
        id: 'doc_02',
        worker_id: workerProfileId,
        title: 'Worksite photo Nov 24',
        doc_type: 'site_photo',
        content_or_url: 'Photo of plastering work done at Sector 4 Pillar 12',
        is_verified_proof: false,
        timestamp: '2026-11-24T17:45:00Z',
      },
    ],
    audit_events: [
      {
        id: 'aud_01',
        user_id: workerUserId,
        action: 'VOICE_AGREEMENT_LOCKED',
        entity_type: 'agreement',
        entity_id: agreementId,
        details: { daily_wage: 800, spoken_language: 'ta' },
        timestamp: '2026-11-10T09:00:00Z',
      },
    ],
  };
}

class DatabaseManager {
  private state: DatabaseState | null = null;

  private ensureDataDir(): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  public getDb(): DatabaseState {
    if (this.state) {
      return this.state;
    }

    this.ensureDataDir();

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.state = JSON.parse(raw);
        if (!this.state!.worksites || this.state!.worksites.length === 0) {
          const seed = getInitialSeedData();
          this.state!.worksites = seed.worksites;
          this.state!.joining_requests = seed.joining_requests;
          this.persist();
        }
        return this.state!;
      } catch (e) {
        console.error('Failed to parse existing DB file, reinitializing seed data', e);
      }
    }

    // Initialize with seed data
    this.state = getInitialSeedData();
    this.persist();
    return this.state;
  }

  public persist(): void {
    if (!this.state) return;
    this.ensureDataDir();
    fs.writeFileSync(DB_FILE, JSON.stringify(this.state, null, 2), 'utf-8');
  }

  public resetDemoData(): DatabaseState {
    this.state = getInitialSeedData();
    this.persist();
    return this.state;
  }

  // Helper query methods
  public getWorkerSummary(workerProfileId: string): FinancialSummary {
    const db = this.getDb();
    const profile = db.worker_profiles.find((p) => p.id === workerProfileId || p.user_id === workerProfileId);
    const wage = profile?.daily_wage_paise || rupeesToPaise(800);
    const stdHours = profile?.standard_hours || 8;

    const workerAtt = db.attendance.filter(
      (a) => (a.worker_id === workerProfileId || (!a.worker_id && workerProfileId === 'wkr_ravi_001')) && a.reporter_role === 'worker'
    );
    const workerOt = db.overtime.filter(
      (o) => (o.worker_id === workerProfileId || (!o.worker_id && workerProfileId === 'wkr_ravi_001')) && o.reporter_role === 'worker'
    );
    const workerAdv = db.advances.filter(
      (a) => (a.worker_id === workerProfileId || (!a.worker_id && workerProfileId === 'wkr_ravi_001')) && a.reporter_role === 'worker'
    );
    const workerPay = db.payments.filter(
      (p) => (p.worker_id === workerProfileId || (!p.worker_id && workerProfileId === 'wkr_ravi_001')) && p.reporter_role === 'worker'
    );

    return calculateLedger(wage, stdHours, workerAtt, workerOt, workerAdv, workerPay);
  }

  public getContractorSummary(workerProfileId: string): FinancialSummary {
    const db = this.getDb();
    const profile = db.worker_profiles.find((p) => p.id === workerProfileId || p.user_id === workerProfileId);
    const wage = profile?.daily_wage_paise || rupeesToPaise(800);
    const stdHours = profile?.standard_hours || 8;

    const cntAtt = db.attendance.filter(
      (a) => (a.worker_id === workerProfileId || (!a.worker_id && workerProfileId === 'wkr_ravi_001')) && a.reporter_role === 'contractor'
    );
    const cntOt = db.overtime.filter(
      (o) => (o.worker_id === workerProfileId || (!o.worker_id && workerProfileId === 'wkr_ravi_001')) && o.reporter_role === 'contractor'
    );
    const cntAdv = db.advances.filter(
      (a) => (a.worker_id === workerProfileId || (!a.worker_id && workerProfileId === 'wkr_ravi_001')) && a.reporter_role === 'contractor'
    );
    const cntPay = db.payments.filter(
      (p) => (p.worker_id === workerProfileId || (!p.worker_id && workerProfileId === 'wkr_ravi_001')) && p.reporter_role === 'contractor'
    );

    return calculateLedger(wage, stdHours, cntAtt, cntOt, cntAdv, cntPay);
  }

  public getDiscrepancyAnalysis(workerProfileId: string): DiscrepancyBreakdown {
    const db = this.getDb();
    const workerAtt = db.attendance.filter(
      (a) => (a.worker_id === workerProfileId || (!a.worker_id && workerProfileId === 'wkr_ravi_001')) && a.reporter_role === 'worker'
    );
    const cntAtt = db.attendance.filter(
      (a) => (a.worker_id === workerProfileId || (!a.worker_id && workerProfileId === 'wkr_ravi_001')) && a.reporter_role === 'contractor'
    );

    // If contractor hasn't submitted records for this worker, or there's no attendance, no discrepancy
    if (workerAtt.length === 0 || cntAtt.length === 0) {
      return {
        has_discrepancy: false,
        worker_gross_paise: 0,
        contractor_gross_paise: 0,
        gross_difference_paise: 0,
        worker_advances_paise: 0,
        contractor_advances_paise: 0,
        advance_difference_paise: 0,
        worker_outstanding_paise: 0,
        contractor_outstanding_paise: 0,
        net_discrepancy_paise: 0,
        working_days_difference: 0,
        missing_dates_in_contractor: [],
        missing_dates_in_worker: [],
      };
    }

    const workerSum = this.getWorkerSummary(workerProfileId);
    const cntSum = this.getContractorSummary(workerProfileId);

    return detectLedgerDiscrepancies(workerSum, cntSum, workerAtt, cntAtt);
  }

  public addAttendance(record: Omit<AttendanceRecord, 'id'>): AttendanceRecord {
    const db = this.getDb();
    const id = `att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newRecord: AttendanceRecord = { ...record, id };

    // Prevent duplicate attendance for same worker, date and reporter_role
    const existingIndex = db.attendance.findIndex(
      (a) => a.worker_id === record.worker_id && a.date === record.date && a.reporter_role === record.reporter_role
    );

    if (existingIndex >= 0) {
      db.attendance[existingIndex] = newRecord;
    } else {
      db.attendance.push(newRecord);
    }

    this.persist();
    return newRecord;
  }

  public addAdvance(record: Omit<AdvanceRecord, 'id'>): AdvanceRecord {
    const db = this.getDb();
    const id = `adv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newRecord: AdvanceRecord = { ...record, id };
    db.advances.push(newRecord);
    this.persist();
    return newRecord;
  }

  public addPayment(record: Omit<PaymentRecord, 'id'>): PaymentRecord {
    const db = this.getDb();
    const id = `pay_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newRecord: PaymentRecord = { ...record, id };
    db.payments.push(newRecord);
    this.persist();
    return newRecord;
  }

  // --- WORKSITES & WORKER-CONTRACTOR CONNECTION ENGINE ---

  public getWorksites(contractorId?: string): Worksite[] {
    const db = this.getDb();
    if (!db.worksites) db.worksites = [];
    if (contractorId) {
      return db.worksites.filter((w) => w.contractor_id === contractorId);
    }
    return db.worksites;
  }

  public createWorksite(data: {
    contractor_id: string;
    name: string;
    location: string;
    daily_wage_paise: number;
    standard_hours?: number;
    overtime_rate_multiplier?: number;
    payment_frequency?: 'daily' | 'weekly' | 'monthly';
  }): Worksite {
    const db = this.getDb();
    if (!db.worksites) db.worksites = [];

    const generateCode = () => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return code;
    };

    let join_code = generateCode();
    while (db.worksites.some((w) => w.join_code === join_code)) {
      join_code = generateCode();
    }

    const id = `site_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const worksite: Worksite = {
      id,
      contractor_id: data.contractor_id,
      name: data.name,
      location: data.location,
      join_code,
      is_active: true,
      daily_wage_paise: data.daily_wage_paise,
      standard_hours: data.standard_hours || 8,
      overtime_rate_multiplier: data.overtime_rate_multiplier || 1.0,
      payment_frequency: data.payment_frequency || 'monthly',
      total_workers_count: 0,
      created_at: new Date().toISOString(),
    };

    db.worksites.push(worksite);
    this.persist();
    return worksite;
  }

  public regenerateWorksiteCode(worksiteId: string): Worksite | null {
    const db = this.getDb();
    if (!db.worksites) db.worksites = [];
    const site = db.worksites.find((w) => w.id === worksiteId);
    if (!site) return null;

    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let newCode = '';
    for (let i = 0; i < 6; i++) {
      newCode += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    site.join_code = newCode;
    this.persist();
    return site;
  }

  public toggleWorksiteStatus(worksiteId: string, isActive: boolean): Worksite | null {
    const db = this.getDb();
    if (!db.worksites) db.worksites = [];
    const site = db.worksites.find((w) => w.id === worksiteId);
    if (!site) return null;
    site.is_active = isActive;
    this.persist();
    return site;
  }

  public getJoiningRequests(filters?: { contractor_id?: string; worker_id?: string; status?: string }): JoiningRequest[] {
    const db = this.getDb();
    if (!db.joining_requests) db.joining_requests = [];
    let list = db.joining_requests;
    if (filters?.contractor_id) {
      list = list.filter((r) => r.contractor_id === filters.contractor_id);
    }
    if (filters?.worker_id) {
      list = list.filter((r) => r.worker_id === filters.worker_id);
    }
    if (filters?.status) {
      list = list.filter((r) => r.status === filters.status);
    }
    return list;
  }

  public requestToJoinWorksite(params: {
    join_code: string;
    worker_id: string;
    worker_name: string;
    worker_phone: string;
    occupation?: string;
    method: 'code' | 'qr' | 'voice';
  }): { success: boolean; message: string; request?: JoiningRequest; worksite?: Worksite } {
    const db = this.getDb();
    if (!db.worksites) db.worksites = [];
    if (!db.joining_requests) db.joining_requests = [];

    const cleanCode = params.join_code.trim().toUpperCase();
    const worksite = db.worksites.find((w) => w.join_code.toUpperCase() === cleanCode);

    if (!worksite) {
      return { success: false, message: `Invalid worksite code "${cleanCode}". Please check and try again.` };
    }
    if (!worksite.is_active) {
      return { success: false, message: `Worksite "${worksite.name}" is currently inactive or paused.` };
    }

    // Check if worker already has pending or approved request
    const existing = db.joining_requests.find(
      (r) => r.worksite_id === worksite.id && r.worker_id === params.worker_id && r.status !== 'rejected'
    );
    if (existing) {
      if (existing.status === 'approved') {
        return { success: true, message: `You are already an approved worker at ${worksite.name}.`, request: existing, worksite };
      }
      return { success: true, message: `Your request to join ${worksite.name} is currently pending approval.`, request: existing, worksite };
    }

    const reqId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newReq: JoiningRequest = {
      id: reqId,
      worksite_id: worksite.id,
      worksite_name: worksite.name,
      contractor_id: worksite.contractor_id,
      worker_id: params.worker_id,
      worker_name: params.worker_name,
      worker_phone: params.worker_phone,
      occupation: params.occupation || 'General Worker',
      method: params.method,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    db.joining_requests.unshift(newReq);
    this.persist();
    return {
      success: true,
      message: `Joining request successfully submitted for "${worksite.name}" via ${params.method.toUpperCase()}. Waiting for contractor approval.`,
      request: newReq,
      worksite,
    };
  }

  public respondToJoiningRequest(
    requestId: string,
    newStatus: 'approved' | 'rejected'
  ): { success: boolean; request?: JoiningRequest; agreement?: WorkAgreement } {
    const db = this.getDb();
    if (!db.joining_requests) db.joining_requests = [];
    const req = db.joining_requests.find((r) => r.id === requestId);
    if (!req) return { success: false };

    req.status = newStatus;
    req.updated_at = new Date().toISOString();

    let createdAgreement: WorkAgreement | undefined;

    if (newStatus === 'approved') {
      const worksite = db.worksites.find((w) => w.id === req.worksite_id);
      if (worksite) {
        worksite.total_workers_count = (worksite.total_workers_count || 0) + 1;
      }

      // Check if bilateral agreement already exists for this worker and contractor
      const existingAgr = db.agreements.find(
        (a) => a.worker_id === req.worker_id && a.contractor_id === req.contractor_id
      );

      if (!existingAgr && worksite) {
        const agrId = `agr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
        createdAgreement = {
          id: agrId,
          worksite_id: worksite.id,
          worker_id: req.worker_id,
          contractor_id: req.contractor_id,
          wage_type: 'daily',
          wage_amount_paise: worksite.daily_wage_paise,
          standard_hours: worksite.standard_hours,
          overtime_rate_multiplier: worksite.overtime_rate_multiplier,
          payment_frequency: worksite.payment_frequency,
          start_date: new Date().toISOString().split('T')[0],
          status: 'mutually_confirmed',
          terms: `Daily ₹${worksite.daily_wage_paise / 100}, ${worksite.standard_hours} hours standard workday at ${worksite.name}.`,
          worker_confirmed: true,
          contractor_confirmed: true,
          version: 1,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        db.agreements.push(createdAgreement);
      }
    }

    this.persist();
    return { success: true, request: req, agreement: createdAgreement };
  }

  public confirmAgreement(agreementId: string, role: 'worker' | 'contractor'): WorkAgreement | null {
    const db = this.getDb();
    const agr = db.agreements.find((a) => a.id === agreementId);
    if (!agr) return null;

    if (role === 'worker') {
      agr.worker_confirmed = true;
    } else {
      agr.contractor_confirmed = true;
    }

    if (agr.worker_confirmed && agr.contractor_confirmed) {
      agr.status = 'mutually_confirmed';
    }
    agr.updated_at = new Date().toISOString();
    this.persist();
    return agr;
  }

  public amendAgreement(
    agreementId: string,
    amendedBy: 'worker' | 'contractor',
    changes: {
      wage_amount_paise?: number;
      standard_hours?: number;
      overtime_rate_multiplier?: number;
      terms?: string;
      reason: string;
    }
  ): WorkAgreement | null {
    const db = this.getDb();
    const agr = db.agreements.find((a) => a.id === agreementId);
    if (!agr) return null;

    const newVersion = agr.version + 1;
    if (changes.wage_amount_paise !== undefined) agr.wage_amount_paise = changes.wage_amount_paise;
    if (changes.standard_hours !== undefined) agr.standard_hours = changes.standard_hours;
    if (changes.overtime_rate_multiplier !== undefined) agr.overtime_rate_multiplier = changes.overtime_rate_multiplier;
    if (changes.terms !== undefined) agr.terms = changes.terms;

    agr.version = newVersion;
    agr.status = 'amended';
    agr.worker_confirmed = amendedBy === 'worker';
    agr.contractor_confirmed = amendedBy === 'contractor';
    agr.updated_at = new Date().toISOString();

    if (!db.agreement_versions) db.agreement_versions = [];
    db.agreement_versions.push({
      id: `ver_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      agreement_id: agr.id,
      version: newVersion,
      wage_amount_paise: agr.wage_amount_paise,
      standard_hours: agr.standard_hours,
      overtime_rate_multiplier: agr.overtime_rate_multiplier,
      terms: agr.terms,
      status: agr.status,
      amended_by: amendedBy,
      reason: changes.reason,
      timestamp: new Date().toISOString(),
    });

    this.persist();
    return agr;
  }

  public getUserByClerkId(clerkId: string): User | undefined {
    const db = this.getDb();
    return db.users.find((u) => u.clerk_id === clerkId);
  }

  public getUserById(id: string): User | undefined {
    const db = this.getDb();
    return db.users.find((u) => u.id === id);
  }

  public getWorkerProfileByUserId(userId: string): WorkerProfile | undefined {
    const db = this.getDb();
    return db.worker_profiles.find((p) => p.user_id === userId);
  }

  public getContractorProfileByUserId(userId: string): ContractorProfile | undefined {
    const db = this.getDb();
    return db.contractor_profiles.find((p) => p.user_id === userId);
  }

  public upsertClerkUser(data: {
    clerk_id: string;
    role: 'worker' | 'contractor';
    name: string;
    email?: string;
    phone?: string;
    trade?: string;
    company_name?: string;
    preferred_language?: 'ta' | 'hi' | 'en';
  }): { user: User; profile: WorkerProfile | ContractorProfile } {
    const db = this.getDb();
    let user = db.users.find((u) => u.clerk_id === data.clerk_id);

    if (!user) {
      user = {
        id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        clerk_id: data.clerk_id,
        role: data.role,
        name: data.name || (data.role === 'worker' ? 'Worker User' : 'Contractor User'),
        phone: data.phone || '',
        email: data.email || '',
        preferred_language: (data.preferred_language as any) || 'ta',
        is_demo: false,
        created_at: new Date().toISOString(),
      };
      db.users.push(user);
    } else {
      user.role = data.role;
      if (data.name) user.name = data.name;
      if (data.phone) user.phone = data.phone;
      if (data.email) user.email = data.email;
    }

    let profile: WorkerProfile | ContractorProfile;
    if (data.role === 'worker') {
      let wProfile = db.worker_profiles.find((p) => p.user_id === user!.id);
      if (!wProfile) {
        wProfile = {
          id: `wkr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          user_id: user.id,
          occupation: data.trade || 'General Worker',
          daily_wage_paise: 80000,
          standard_hours: 8,
          worksite: '',
          skills: [data.trade || 'General Worker'],
          created_at: new Date().toISOString(),
        };
        db.worker_profiles.push(wProfile);
      }
      profile = wProfile;
    } else {
      let cProfile = db.contractor_profiles.find((p) => p.user_id === user!.id);
      if (!cProfile) {
        cProfile = {
          id: `cnt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          user_id: user.id,
          company_name: data.company_name || `${user.name} Enterprises`,
          site_locations: [],
          contact_phone: user.phone,
          created_at: new Date().toISOString(),
        };
        db.contractor_profiles.push(cProfile);
      }
      profile = cProfile;
    }

    this.persist();
    return { user, profile };
  }
}

export const dbManager = new DatabaseManager();
