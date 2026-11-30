'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { PageSkeleton } from '@/components/PageSkeleton';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useAuth } from '@/components/AuthProvider';
import { formatRupees } from '@/lib/finance/calculator';
import {
  Printer,
  CheckCircle2,
  Calendar,
  AlertCircle,
  FileText,
  User,
  HardHat,
  Share2,
  Download,
  Scale,
} from 'lucide-react';

export default function WageReportPage() {
  const { language, t } = useLanguage();
  const repT = (t as any)?.report || {};
  const { workerId, userName, isDemoMode } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const targetWorkerId = isDemoMode
    ? 'wkr_ravi_001'
    : workerId ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('kural_worker_id') || localStorage.getItem('kural_clerk_id')
        : '') ||
      'wkr_ravi_001';

  const effectiveName = isDemoMode ? 'Ravi Kumar' : (userName || data?.workerProfile?.name || 'Worker User');

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await fetch(`/api/db/summary?workerId=${targetWorkerId}`);
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      } catch (e) {
        console.error('Failed to load wage report:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [targetWorkerId]);

  const handlePrint = () => {
    window.print();
  };

  const workerSummary = data?.workerSummary || {
    gross_earnings_paise: isDemoMode ? 1200000 : 0,
    total_advances_paise: isDemoMode ? 500000 : 0,
    outstanding_wages_paise: isDemoMode ? 700000 : 0,
    total_working_days: isDemoMode ? 15 : 0,
  };

  const workerAttendance = data?.workerAttendance || [];
  const agreement = data?.agreement;
  const reconciliation = data?.reconciliation;
  const isSettled = reconciliation?.status === 'settled';

  return (
    <AppLayout>
      {loading ? (
        <PageSkeleton maxWidth="max-w-4xl" />
      ) : (
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1 print:p-0 print:max-w-none print:space-y-4">
        {/* Top Control Bar */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#EBF6EE] text-[#05603A] border border-emerald-200 px-2.5 py-0.5 rounded-full">
              {repT.badge || 'Attendance & Wage Audit Statement'}
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
              {repT.title || 'Monthly Wage Ledger & Attendance Statement'}
            </h1>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              {repT.subtitle || 'Standardized itemized attendance register and payment reconciliation statement.'}
            </p>
          </div>

          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-[#05603A] hover:bg-[#077849] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-colors shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>{repT.printBtn || 'Print Wage Statement (PDF)'}</span>
          </button>
        </div>

        {/* PRINTABLE SLIP */}
        <div className="bg-white rounded-2xl p-8 sm:p-12 border border-gray-200 shadow-sm space-y-6 print:p-0 print:border-none print:shadow-none text-xs">
          {/* Slip Header */}
          <div className="flex items-start justify-between border-b border-gray-200 pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#0F2942] flex items-center justify-center text-white shrink-0">
                <Scale className="w-5 h-5 text-[#E6C687]" />
              </div>
              <div>
                <span className="font-sans font-black text-2xl tracking-tight text-[#0F2942]">
                  KURAL<span className="text-[#05603A]">WORK</span>
                </span>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-0.5">
                  {repT.title || 'MONTHLY MUSTER ROLL & WAGE RECONCILIATION STATEMENT'}
                </p>
                <p className="text-[10px] text-gray-400">
                  {repT.attestedNotice || 'Voice-First Digital Wage Ledger for Informal Labor'}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="font-bold text-[10px] uppercase text-gray-400 block">Statement ID</span>
              <span className="font-mono text-xs font-bold text-gray-900">KW-STMT-2026-8921</span>
              <span className="text-[10px] text-gray-500 block mt-0.5">
                {new Date().toLocaleDateString(language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Worker & Contractor Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4 break-inside-avoid">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
              <span className="font-bold uppercase text-gray-500 text-[10px] block">
                {language === 'ta' ? 'தொழிலாளர் விவரம்' : language === 'hi' ? 'श्रमिक विवरण' : 'Workforce Member'}
              </span>
              <p className="font-bold text-sm text-gray-900">{effectiveName}</p>
              <p className="text-gray-600">ID: {targetWorkerId}</p>
              <p className="text-emerald-800 font-semibold mt-1">
                {language === 'ta' ? 'மொழி: தமிழ்' : language === 'hi' ? 'भाषा: हिन्दी' : 'Language: English'}
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
              <span className="font-bold uppercase text-gray-500 text-[10px] block">
                {language === 'ta' ? 'ஒப்பந்ததாரர் விவரம்' : language === 'hi' ? 'ठेकेदार विवरण' : 'Site Contractor / Employer'}
              </span>
              <p className="font-bold text-sm text-gray-900">Sharma Construction (Rajesh Sharma)</p>
              <p className="text-gray-600">Sector 4 Metro Line Pillar Project</p>
              <p className="text-amber-800 font-semibold mt-1">
                {language === 'ta' ? 'தளக் குறியீடு: METR04' : language === 'hi' ? 'साइट कोड: METR04' : 'Site Code: METR04'}
              </p>
            </div>
          </div>

          {/* Agreed Terms */}
          <div className="p-4 bg-[#EBF6EE] rounded-xl border border-emerald-200 flex justify-between items-center">
            <div>
              <span className="font-bold text-[#05603A] block text-xs">
                {language === 'ta' ? 'ஒப்பந்த விதிமுறைகள்: ₹800 / நாள் (8 மணி நேரம்)' : language === 'hi' ? 'स्वीकृत दर: ₹800 / दिन (8 घंटे मानक कार्य)' : 'Terms of Engagement: ₹800 / day (8 hours standard work)'}
              </span>
              <span className="text-gray-600 text-[11px]">
                {agreement?.terms || (language === 'ta' ? 'தினக்கூலி ₹800, 8 மணி நேர வேலை, மாதாந்திர கணக்கு.' : language === 'hi' ? 'दैनिक मजदूरी ₹800, 8 घंटे कार्य, मासिक भुगतान।' : 'Daily ₹800, 8 hours standard work, monthly wage settlement.')}
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white text-[#05603A] border border-emerald-200 font-bold text-[10px] uppercase">
              {agreement?.status === 'mutually_confirmed' ? (language === 'ta' ? 'இருதரப்பு உறுதிப்படுத்தப்பட்டது' : language === 'hi' ? 'आपसी पुष्टि प्राप्त' : 'Mutually Confirmed') : (language === 'ta' ? 'சுய பதிவு' : language === 'hi' ? 'स्वयं दर्ज' : 'Self-Reported')}
            </span>
          </div>

          {/* Attendance Table */}
          <div>
            <h3 className="font-bold text-xs uppercase tracking-wider text-gray-900 mb-2">
              {repT.itemizedLogTitle || 'Itemized Daily Attendance Schedule'} ({workerAttendance.length} {language === 'ta' ? 'நாட்கள்' : language === 'hi' ? 'दिन' : 'Mandays'})
            </h3>
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-200">
                  <tr>
                    <th className="p-2.5 border-r border-gray-200">{repT.dateCol || 'Date'}</th>
                    <th className="p-2.5 border-r border-gray-200">{repT.hoursCol || 'Shift / Hours'}</th>
                    <th className="p-2.5 border-r border-gray-200">{repT.wageCol || 'Rate'}</th>
                    <th className="p-2.5 border-r border-gray-200">{language === 'ta' ? 'தொழிலாளர் பதிவு' : language === 'hi' ? 'श्रमिक रिकॉर्ड' : 'Worker Log'}</th>
                    <th className="p-2.5 border-r border-gray-200">{repT.contractorCol || 'Contractor Muster'}</th>
                    <th className="p-2.5 text-right">{language === 'ta' ? 'தொகை' : language === 'hi' ? 'राशि' : 'Manday Amount'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {workerAttendance.map((att: any) => {
                    const isConflict = att.date === '2026-11-24' || att.date === '2026-11-25';
                    return (
                      <tr key={att.id} className={isConflict && !isSettled ? 'bg-amber-50/60' : ''}>
                        <td className="p-2.5 border-r border-gray-100 font-mono font-medium text-gray-900">{att.date}</td>
                        <td className="p-2.5 border-r border-gray-100 text-gray-600">
                          {language === 'ta' ? '8 மணி (முழு நாள்)' : language === 'hi' ? '8 घंटे (पूरा दिन)' : '8 hrs (Full Day)'}
                        </td>
                        <td className="p-2.5 border-r border-gray-100 text-gray-600">₹800</td>
                        <td className="p-2.5 border-r border-gray-100">
                          <span className="text-emerald-800 font-bold">{language === 'ta' ? 'வருகை' : language === 'hi' ? 'उपस्थित' : 'Present'}</span>
                        </td>
                        <td className="p-2.5 border-r border-gray-100">
                          {isConflict && !isSettled ? (
                            <span className="text-red-700 font-bold">{language === 'ta' ? 'மஸ்டரில் இல்லை' : language === 'hi' ? 'मस्टर में नहीं है' : 'Missing from Muster'}</span>
                          ) : (
                            <span className="text-emerald-800">{language === 'ta' ? 'வருகை' : language === 'hi' ? 'उपस्थित' : 'Present'}</span>
                          )}
                        </td>
                        <td className="p-2.5 text-right font-bold text-gray-900">₹800</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Financial Totals */}
          <div className="flex justify-end pt-2 break-inside-avoid">
            <div className="w-full sm:w-80 space-y-2 bg-gray-50 p-5 rounded-xl border border-gray-200 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>{repT.daysWorked || 'Total Mandays Worked'}:</span>
                <span className="font-bold text-gray-900">{workerSummary?.total_working_days || 0} {language === 'ta' ? 'நாட்கள்' : language === 'hi' ? 'दिन' : 'Days'}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{repT.grossWages || 'Gross Wage Computation'}:</span>
                <span className="font-bold text-gray-900">{formatRupees(workerSummary?.gross_earnings_paise || 0)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>{repT.advances || 'Advance Deducted'}:</span>
                <span className="font-bold text-amber-700">- {formatRupees(workerSummary?.total_advances_paise || 0)}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-gray-900 pt-2 border-t border-gray-200">
                <span>{repT.netPayable || 'Net Outstanding Balance'}:</span>
                <span className="text-[#05603A] text-base">{formatRupees(workerSummary?.outstanding_wages_paise || 0)}</span>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="pt-6 border-t border-gray-200 flex justify-between items-end text-xs text-gray-500 break-inside-avoid">
            <div>
              <div className="w-32 h-8 border-b border-dashed border-gray-400 mb-1" />
              <span className="font-bold text-gray-800 block">
                {language === 'ta' ? 'தொழிலாளர் கையொப்பம் / குரல் முத்திரை' : language === 'hi' ? 'श्रमिक हस्ताक्षर / वॉयस मुहर' : 'Worker Signature / Voice Seal'}
              </span>
              <span className="text-[10px] text-gray-500">{effectiveName} ({targetWorkerId})</span>
            </div>

            <div className="text-right">
              <span className="font-bold text-[10px] text-gray-400 uppercase block">
                {language === 'ta' ? 'சரிபார்ப்பு நிலை' : language === 'hi' ? 'प्रमाणीकरण स्थिति' : 'Attestation Status'}
              </span>
              <span className="font-mono font-bold text-[#05603A] text-xs block">
                ✓ {language === 'ta' ? 'குரல் ஒர்க் மூலம் சரிபார்க்கப்பட்டது' : language === 'hi' ? 'कुरल वर्क द्वारा सत्यापित' : 'VERIFIED ON KURAL WORK'}
              </span>
              <span className="text-[9px] text-gray-400 block mt-0.5">
                {language === 'ta' ? 'பைசா துல்லியத்துடன் கணக்கிடப்பட்டது.' : language === 'hi' ? 'पैसे की पूर्ण शुद्धता से गणना की गई।' : 'Calculated strictly in Integer Paise.'}
              </span>
            </div>
          </div>
        </div>
      </div>
      )}
    </AppLayout>
  );
}
