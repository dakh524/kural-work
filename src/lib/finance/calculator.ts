/**
 * KURAL WORK — Deterministic Financial Intelligence Engine
 * 
 * Strict rule: All monetary calculations MUST use integer paise (1 Rupee = 100 paise)
 * to eliminate floating-point arithmetic errors. Zero LLM arithmetic.
 */

export interface AttendanceRecord {
  id: string;
  worker_id?: string;
  contractor_id?: string;
  date: string; // YYYY-MM-DD
  status: 'full' | 'half' | 'absent';
  hours_worked?: number;
  reporter_role: 'worker' | 'contractor';
  confirmation_status: 'self_reported' | 'pending' | 'confirmed' | 'disputed';
  notes?: string;
}

export interface OvertimeRecord {
  id: string;
  worker_id?: string;
  contractor_id?: string;
  date: string;
  hours: number;
  rate_multiplier: number; // e.g. 1.0 or 1.5
  reporter_role: 'worker' | 'contractor';
  confirmation_status: 'self_reported' | 'pending' | 'confirmed' | 'disputed';
}

export interface AdvanceRecord {
  id: string;
  worker_id?: string;
  contractor_id?: string;
  date: string;
  amount_paise: number;
  reporter_role: 'worker' | 'contractor';
  confirmation_status: 'self_reported' | 'pending' | 'confirmed' | 'disputed';
  notes?: string;
}

export interface PaymentRecord {
  id: string;
  worker_id?: string;
  contractor_id?: string;
  date: string;
  amount_paise: number;
  payment_mode?: 'cash' | 'upi' | 'bank_transfer';
  reporter_role: 'worker' | 'contractor';
  confirmation_status: 'self_reported' | 'pending' | 'confirmed' | 'disputed';
  notes?: string;
}

export interface FinancialSummary {
  daily_wage_paise: number;
  standard_hours: number;
  full_days_count: number;
  half_days_count: number;
  total_working_days: number; // e.g. 15.0 or 13.5
  attendance_earnings_paise: number;
  overtime_hours: number;
  overtime_earnings_paise: number;
  gross_earnings_paise: number;
  total_advances_paise: number;
  total_salary_paid_paise: number;
  total_deductions_paise: number;
  outstanding_wages_paise: number;
}

export interface DiscrepancyBreakdown {
  has_discrepancy: boolean;
  worker_gross_paise: number;
  contractor_gross_paise: number;
  gross_difference_paise: number; // worker - contractor
  worker_advances_paise: number;
  contractor_advances_paise: number;
  advance_difference_paise: number;
  worker_outstanding_paise: number;
  contractor_outstanding_paise: number;
  net_discrepancy_paise: number; // worker outstanding - contractor outstanding
  working_days_difference: number;
  missing_dates_in_contractor: string[]; // dates worker worked but contractor didn't record
  missing_dates_in_worker: string[];
}

/**
 * Monetary utilities
 */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function paiseToRupees(paise: number): number {
  return paise / 100;
}

export function formatRupees(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rupees);
}

/**
 * Deterministically compute financial ledger for a single party
 */
export function calculateLedger(
  daily_wage_paise: number,
  standard_hours: number = 8,
  attendanceList: AttendanceRecord[],
  overtimeList: OvertimeRecord[] = [],
  advancesList: AdvanceRecord[] = [],
  paymentsList: PaymentRecord[] = []
): FinancialSummary {
  // Validate daily wage
  const wagePaise = Math.max(0, Math.floor(daily_wage_paise));
  const stdHours = Math.max(1, standard_hours);

  // Attendance
  let fullDays = 0;
  let halfDays = 0;
  for (const att of attendanceList) {
    if (att.status === 'full') {
      fullDays += 1;
    } else if (att.status === 'half') {
      halfDays += 1;
    }
  }

  const totalWorkingDays = fullDays + halfDays * 0.5;
  // integer paise for full days
  const fullDayEarningsPaise = fullDays * wagePaise;
  // half day earnings integer paise (divide wage by 2)
  const halfDayEarningsPaise = halfDays * Math.floor(wagePaise / 2);
  const attendanceEarningsPaise = fullDayEarningsPaise + halfDayEarningsPaise;

  // Overtime
  let totalOtHours = 0;
  let otEarningsPaise = 0;
  for (const ot of overtimeList) {
    const hours = Math.max(0, ot.hours);
    const multiplier = Math.max(0, ot.rate_multiplier || 1.0);
    totalOtHours += hours;
    // Hourly rate in paise
    const hourlyRatePaise = wagePaise / stdHours;
    const thisOtEarnings = Math.round(hours * hourlyRatePaise * multiplier);
    otEarningsPaise += thisOtEarnings;
  }

  const grossEarningsPaise = attendanceEarningsPaise + otEarningsPaise;

  // Advances
  let totalAdvancesPaise = 0;
  for (const adv of advancesList) {
    totalAdvancesPaise += Math.max(0, Math.floor(adv.amount_paise));
  }

  // Payments
  let totalSalaryPaidPaise = 0;
  for (const pay of paymentsList) {
    totalSalaryPaidPaise += Math.max(0, Math.floor(pay.amount_paise));
  }

  const totalDeductionsPaise = totalAdvancesPaise + totalSalaryPaidPaise;
  const outstandingWagesPaise = Math.max(0, grossEarningsPaise - totalDeductionsPaise);

  return {
    daily_wage_paise: wagePaise,
    standard_hours: stdHours,
    full_days_count: fullDays,
    half_days_count: halfDays,
    total_working_days: totalWorkingDays,
    attendance_earnings_paise: attendanceEarningsPaise,
    overtime_hours: totalOtHours,
    overtime_earnings_paise: otEarningsPaise,
    gross_earnings_paise: grossEarningsPaise,
    total_advances_paise: totalAdvancesPaise,
    total_salary_paid_paise: totalSalaryPaidPaise,
    total_deductions_paise: totalDeductionsPaise,
    outstanding_wages_paise: outstandingWagesPaise,
  };
}

/**
 * Compare Worker and Contractor ledgers to find exact root-cause discrepancies
 */
export function detectLedgerDiscrepancies(
  workerSummary: FinancialSummary,
  contractorSummary: FinancialSummary,
  workerAttendance: AttendanceRecord[],
  contractorAttendance: AttendanceRecord[]
): DiscrepancyBreakdown {
  const workerGross = workerSummary.gross_earnings_paise;
  const contractorGross = contractorSummary.gross_earnings_paise;
  const grossDiff = workerGross - contractorGross;

  const workerAdv = workerSummary.total_advances_paise;
  const contractorAdv = contractorSummary.total_advances_paise;
  const advDiff = workerAdv - contractorAdv;

  const workerOutstanding = workerSummary.outstanding_wages_paise;
  const contractorOutstanding = contractorSummary.outstanding_wages_paise;
  const netDiscrepancy = workerOutstanding - contractorOutstanding;

  // Identify specific conflicting attendance dates
  const workerDates = new Set(
    workerAttendance.filter((a) => a.status !== 'absent').map((a) => a.date)
  );
  const contractorDates = new Set(
    contractorAttendance.filter((a) => a.status !== 'absent').map((a) => a.date)
  );

  const missingInContractor = Array.from(workerDates)
    .filter((d) => !contractorDates.has(d))
    .sort();
  const missingInWorker = Array.from(contractorDates)
    .filter((d) => !workerDates.has(d))
    .sort();

  const daysDiff = workerSummary.total_working_days - contractorSummary.total_working_days;

  const hasDiscrepancy =
    netDiscrepancy !== 0 ||
    grossDiff !== 0 ||
    advDiff !== 0 ||
    missingInContractor.length > 0 ||
    missingInWorker.length > 0;

  return {
    has_discrepancy: hasDiscrepancy,
    worker_gross_paise: workerGross,
    contractor_gross_paise: contractorGross,
    gross_difference_paise: grossDiff,
    worker_advances_paise: workerAdv,
    contractor_advances_paise: contractorAdv,
    advance_difference_paise: advDiff,
    worker_outstanding_paise: workerOutstanding,
    contractor_outstanding_paise: contractorOutstanding,
    net_discrepancy_paise: netDiscrepancy,
    working_days_difference: daysDiff,
    missing_dates_in_contractor: missingInContractor,
    missing_dates_in_worker: missingInWorker,
  };
}
