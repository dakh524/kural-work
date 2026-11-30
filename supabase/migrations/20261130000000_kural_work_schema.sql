-- ============================================================================
-- KURAL WORK — Supabase PostgreSQL Cloud Backend Migration
-- Multi-Tenant Wage Protection, Dispute Reconciliation, & Worksite Ledgers
--
-- Features:
-- 1. Integer paise financial precision (amount_paise)
-- 2. Clerk User ID text foreign keys (request.jwt.claims -> 'sub')
-- 3. Row-Level Security (RLS) ensuring strict Worker/Contractor data isolation
-- 4. Independent dual-ledger attendance (worker vs contractor)
-- ============================================================================

-- 0. Helper Functions for Clerk JWT claims
create or replace function requesting_user_id()
returns text
language sql
stable
as $$
  select coalesce(
    nullif(current_setting('request.jwt.claims', true)::jsonb->>'sub', ''),
    nullif(current_setting('request.jwt.claim.sub', true), '')
  );
$$;

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id text primary key, -- Clerk User ID e.g. "user_2..."
  clerk_user_id text unique not null,
  role text not null check (role in ('worker', 'contractor', 'admin')),
  name text not null,
  phone text default '',
  email text default '',
  preferred_language text default 'ta' check (preferred_language in ('ta', 'hi', 'en', 'te', 'ml', 'kn', 'mr', 'bn')),
  occupation text default 'General Worker',
  company_name text default '',
  daily_wage_paise bigint default 80000 check (daily_wage_paise >= 0),
  standard_hours integer default 8 check (standard_hours between 4 and 16),
  avatar_url text default '',
  is_demo boolean default false,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_clerk on public.profiles(clerk_user_id);

-- 2. WORKSITES TABLE
create table if not exists public.worksites (
  id text primary key,
  contractor_id text not null references public.profiles(id) on delete cascade,
  name text not null,
  location text not null,
  join_code text not null unique check (length(join_code) = 6),
  is_active boolean default true not null,
  daily_wage_paise bigint not null check (daily_wage_paise > 0),
  standard_hours integer default 8 check (standard_hours between 4 and 16),
  overtime_rate_multiplier numeric(3, 2) default 1.0 check (overtime_rate_multiplier >= 1.0),
  payment_frequency text default 'monthly' check (payment_frequency in ('daily', 'weekly', 'monthly')),
  total_workers_count integer default 0,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

create index if not exists idx_worksites_contractor on public.worksites(contractor_id);
create index if not exists idx_worksites_code on public.worksites(join_code);

-- 3. JOINING REQUESTS TABLE
create table if not exists public.joining_requests (
  id text primary key,
  worksite_id text not null references public.worksites(id) on delete cascade,
  contractor_id text not null references public.profiles(id),
  worker_id text not null references public.profiles(id) on delete cascade,
  worker_name text not null,
  worker_phone text default '',
  occupation text default 'Worker',
  method text not null check (method in ('code', 'qr', 'voice')),
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

create index if not exists idx_requests_worksite on public.joining_requests(worksite_id);
create index if not exists idx_requests_contractor on public.joining_requests(contractor_id);
create index if not exists idx_requests_worker on public.joining_requests(worker_id);

-- 4. WORKSITE MEMBERS TABLE
create table if not exists public.worksite_members (
  id text primary key,
  worksite_id text not null references public.worksites(id) on delete cascade,
  worker_id text not null references public.profiles(id) on delete cascade,
  contractor_id text not null references public.profiles(id),
  joined_at timestamptz default now() not null,
  is_active boolean default true not null,
  unique (worksite_id, worker_id)
);

create index if not exists idx_members_worksite on public.worksite_members(worksite_id);
create index if not exists idx_members_worker on public.worksite_members(worker_id);

-- 5. AGREEMENTS TABLE
create table if not exists public.agreements (
  id text primary key,
  worksite_id text references public.worksites(id) on delete set null,
  worker_id text not null references public.profiles(id) on delete cascade,
  contractor_id text not null references public.profiles(id) on delete cascade,
  wage_type text default 'daily' check (wage_type in ('daily', 'monthly', 'hourly')),
  wage_amount_paise bigint not null check (wage_amount_paise > 0),
  standard_hours integer default 8 check (standard_hours between 4 and 16),
  overtime_rate_multiplier numeric(3, 2) default 1.0,
  payment_frequency text default 'monthly' check (payment_frequency in ('daily', 'weekly', 'monthly')),
  start_date date default current_date not null,
  status text default 'pending_confirmation' check (status in ('self_reported', 'pending_confirmation', 'mutually_confirmed', 'disputed', 'amended')),
  terms text default '',
  worker_confirmed boolean default false not null,
  contractor_confirmed boolean default false not null,
  version integer default 1 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

create index if not exists idx_agreements_worker on public.agreements(worker_id);
create index if not exists idx_agreements_contractor on public.agreements(contractor_id);

-- 6. ATTENDANCE TABLE (DUAL-LEDGER: Worker vs Contractor)
create table if not exists public.attendance (
  id text primary key,
  worker_id text not null references public.profiles(id) on delete cascade,
  worksite_id text references public.worksites(id) on delete set null,
  contractor_id text references public.profiles(id) on delete set null,
  date date not null,
  status text not null check (status in ('full', 'half', 'absent')),
  hours_worked numeric(4, 2) default 8.0 not null,
  reporter_role text not null check (reporter_role in ('worker', 'contractor')),
  confirmation_status text default 'self_reported' check (confirmation_status in ('self_reported', 'pending_confirmation', 'confirmed', 'disputed')),
  voice_recorded boolean default false,
  transcript text default '',
  notes text default '',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique (worker_id, date, reporter_role)
);

create index if not exists idx_attendance_worker_date on public.attendance(worker_id, date);
create index if not exists idx_attendance_contractor_date on public.attendance(contractor_id, date);

-- 7. PAYMENTS TABLE (Advances, Settlements, Bonuses)
create table if not exists public.payments (
  id text primary key,
  worker_id text not null references public.profiles(id) on delete cascade,
  contractor_id text not null references public.profiles(id),
  worksite_id text references public.worksites(id) on delete set null,
  payment_type text not null check (payment_type in ('wage_settlement', 'cash_advance', 'overtime_pay', 'bonus')),
  amount_paise bigint not null check (amount_paise > 0),
  date date not null,
  payment_mode text default 'cash' check (payment_mode in ('cash', 'upi', 'bank_transfer')),
  status text default 'confirmed' check (status in ('pending', 'confirmed', 'disputed')),
  notes text default '',
  created_at timestamptz default now() not null
);

create index if not exists idx_payments_worker on public.payments(worker_id);
create index if not exists idx_payments_contractor on public.payments(contractor_id);

-- 8. DISPUTES TABLE (AI Wage Detective Cases)
create table if not exists public.disputes (
  id text primary key,
  worker_id text not null references public.profiles(id) on delete cascade,
  contractor_id text not null references public.profiles(id) on delete cascade,
  worksite_id text references public.worksites(id) on delete set null,
  dispute_type text not null check (dispute_type in ('missing_attendance', 'wage_rate', 'overtime', 'advance_mismatch', 'unpaid_salary', 'duplicate_record')),
  description text not null,
  worker_value text default '',
  contractor_value text default '',
  difference_paise bigint not null,
  conflicting_dates text[] default '{}',
  status text default 'detected' check (status in ('detected', 'investigating', 'mediation_active', 'settled', 'unresolved_dispute')),
  detected_at timestamptz default now() not null,
  resolved_at timestamptz
);

create index if not exists idx_disputes_worker on public.disputes(worker_id);
create index if not exists idx_disputes_contractor on public.disputes(contractor_id);

-- 9. MEDIATION MESSAGES TABLE (AI Mediation Log)
create table if not exists public.mediation_messages (
  id text primary key,
  dispute_id text not null references public.disputes(id) on delete cascade,
  sender_id text not null references public.profiles(id),
  sender_role text not null check (sender_role in ('worker', 'contractor', 'ai_mediator', 'admin')),
  content text not null,
  language text default 'ta',
  proposed_settlement_paise bigint,
  created_at timestamptz default now() not null
);

create index if not exists idx_mediation_dispute on public.mediation_messages(dispute_id);

-- 10. COMPLAINTS TABLE (Grievance Assistant Claims)
create table if not exists public.complaints (
  id text primary key,
  worker_id text not null references public.profiles(id) on delete cascade,
  contractor_id text references public.profiles(id) on delete set null,
  title text not null,
  description text not null,
  total_claim_paise bigint not null,
  status text default 'draft' check (status in ('draft', 'submitted', 'in_review', 'resolved')),
  pdf_report_path text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

create index if not exists idx_complaints_worker on public.complaints(worker_id);

-- 11. AUDIT LOGS TABLE
create table if not exists public.audit_logs (
  id text primary key,
  user_id text not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  details jsonb default '{}'::jsonb,
  ip_address text default '',
  timestamp timestamptz default now() not null
);

create index if not exists idx_audit_user on public.audit_logs(user_id);
create index if not exists idx_audit_entity on public.audit_logs(entity_type, entity_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS across all tables
alter table public.profiles enable row level security;
alter table public.worksites enable row level security;
alter table public.joining_requests enable row level security;
alter table public.worksite_members enable row level security;
alter table public.agreements enable row level security;
alter table public.attendance enable row level security;
alter table public.payments enable row level security;
alter table public.disputes enable row level security;
alter table public.mediation_messages enable row level security;
alter table public.complaints enable row level security;
alter table public.audit_logs enable row level security;

-- PROFILES POLICIES
create policy "Users can read own profile"
  on public.profiles for select
  using (id = requesting_user_id() or is_demo = true);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (id = requesting_user_id() or is_demo = true);

create policy "Users can update own profile"
  on public.profiles for update
  using (id = requesting_user_id())
  with check (id = requesting_user_id());

-- WORKSITES POLICIES
create policy "Contractors manage own worksites"
  on public.worksites for all
  using (contractor_id = requesting_user_id());

create policy "Workers view active worksites"
  on public.worksites for select
  using (is_active = true or exists (
    select 1 from public.worksite_members where worksite_id = public.worksites.id and worker_id = requesting_user_id()
  ));

-- JOINING REQUESTS POLICIES
create policy "Workers manage own joining requests"
  on public.joining_requests for all
  using (worker_id = requesting_user_id());

create policy "Contractors view and review joining requests for their sites"
  on public.joining_requests for all
  using (contractor_id = requesting_user_id());

-- WORKSITE MEMBERS POLICIES
create policy "Members view their affiliations"
  on public.worksite_members for select
  using (worker_id = requesting_user_id() or contractor_id = requesting_user_id());

create policy "Contractors manage members"
  on public.worksite_members for all
  using (contractor_id = requesting_user_id());

-- AGREEMENTS POLICIES
create policy "Workers and Contractors view their agreements"
  on public.agreements for select
  using (worker_id = requesting_user_id() or contractor_id = requesting_user_id());

create policy "Parties create and update agreements"
  on public.agreements for all
  using (worker_id = requesting_user_id() or contractor_id = requesting_user_id());

-- ATTENDANCE POLICIES (Strict independent isolation)
create policy "Workers can select own attendance"
  on public.attendance for select
  using (worker_id = requesting_user_id());

create policy "Contractors can select attendance for their workers"
  on public.attendance for select
  using (contractor_id = requesting_user_id());

create policy "Workers can insert worker attendance"
  on public.attendance for insert
  with check (worker_id = requesting_user_id() and reporter_role = 'worker');

create policy "Contractors can insert contractor attendance"
  on public.attendance for insert
  with check (contractor_id = requesting_user_id() and reporter_role = 'contractor');

create policy "Workers can update own attendance"
  on public.attendance for update
  using (worker_id = requesting_user_id() and reporter_role = 'worker')
  with check (worker_id = requesting_user_id() and reporter_role = 'worker');

-- Contractor CAN NEVER modify worker attendance (enforced by RLS)
create policy "Contractors can update own contractor attendance"
  on public.attendance for update
  using (contractor_id = requesting_user_id() and reporter_role = 'contractor')
  with check (contractor_id = requesting_user_id() and reporter_role = 'contractor');

-- PAYMENTS POLICIES
create policy "Parties view payments"
  on public.payments for select
  using (worker_id = requesting_user_id() or contractor_id = requesting_user_id());

create policy "Contractors record payments"
  on public.payments for insert
  with check (contractor_id = requesting_user_id());

-- DISPUTES POLICIES
create policy "Involved parties view disputes"
  on public.disputes for all
  using (worker_id = requesting_user_id() or contractor_id = requesting_user_id());

-- MEDIATION MESSAGES POLICIES
create policy "Parties view mediation messages"
  on public.mediation_messages for select
  using (exists (
    select 1 from public.disputes d where d.id = public.mediation_messages.dispute_id
    and (d.worker_id = requesting_user_id() or d.contractor_id = requesting_user_id())
  ));

create policy "Parties post mediation messages"
  on public.mediation_messages for insert
  with check (sender_id = requesting_user_id() or sender_role = 'ai_mediator');

-- COMPLAINTS POLICIES
create policy "Workers view and submit complaints"
  on public.complaints for all
  using (worker_id = requesting_user_id());

-- AUDIT LOGS POLICIES
create policy "Users view own audit records"
  on public.audit_logs for select
  using (user_id = requesting_user_id());

create policy "Any authenticated action can write audit log"
  on public.audit_logs for insert
  with check (true);
