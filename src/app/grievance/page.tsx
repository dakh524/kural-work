'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/AppLayout';
import { PageSkeleton } from '@/components/PageSkeleton';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useAuth } from '@/components/AuthProvider';
import { formatRupees } from '@/lib/finance/calculator';
import {
  Landmark,
  Mic,
  CheckCircle2,
  Calendar,
  FileText,
  Printer,
  ArrowRight,
  ShieldAlert,
  AlertTriangle,
  Download,
  Info,
  ExternalLink,
} from 'lucide-react';

export default function GovernmentGrievanceAssistantPage() {
  const { language, t } = useLanguage();
  const gT = (t as any)?.grievance || {};
  const { workerId, userName, isDemoMode } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSpeaking, setIsSpeaking] = useState(false);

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
        console.error('Failed to load grievance data:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [targetWorkerId]);

  const handleStartSpeaking = () => {
    setIsSpeaking(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const textToSpeak = language === 'ta'
        ? 'உங்கள் பிரச்சனையை சொல்லுங்கள். உங்களின் வேலை பதிவுகள் மற்றும் சம்பள கணக்கு தானாக சரிபார்க்கப்பட்டு புகார் அறிக்கை தயாரிக்கப்படும்.'
        : language === 'hi'
        ? 'अपनी समस्या बताएं। आपकी कार्य डायरी और मजदूरी रिकॉर्ड की जांच करके शिकायत प्रारूप तैयार किया जाएगा।'
        : 'Please describe your dispute. Your attendance records and wage computations will be reviewed to prepare a claim draft.';
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
    setTimeout(() => {
      setIsSpeaking(false);
      setCurrentStep(3); // Advance to claim draft
    }, 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const workerSummary = data?.workerSummary || {
    gross_earnings_paise: isDemoMode ? 1200000 : 0,
    total_advances_paise: isDemoMode ? 500000 : 0,
    outstanding_wages_paise: isDemoMode ? 700000 : 0,
    total_working_days: isDemoMode ? 15 : 0,
  };

  const contractorSummary = data?.contractorSummary || {
    gross_earnings_paise: isDemoMode ? 1040000 : 0,
    total_advances_paise: isDemoMode ? 500000 : 0,
    outstanding_wages_paise: isDemoMode ? 540000 : 0,
    total_working_days: isDemoMode ? 13 : 0,
  };

  const discrepancy = data?.discrepancy;

  const dailyWagePaise = data?.agreement?.daily_wage_paise || 80000;
  const workerDays = workerSummary.total_working_days || 0;
  const contractorDays = contractorSummary.total_working_days || 0;
  const workerGross = workerSummary.gross_earnings_paise || 0;
  const contractorGross = contractorSummary.gross_earnings_paise || 0;
  const advances = workerSummary.total_advances_paise || 0;
  const disputedDays = discrepancy?.disputed_days_count ?? Math.max(0, workerDays - contractorDays);
  const gapPaise = discrepancy?.amount_gap_paise ?? Math.max(0, workerGross - contractorGross);
  const respondentName = isDemoMode
    ? 'Sharma Construction (Rajesh Sharma)'
    : data?.worksite?.contractor_name || 'Site Contractor / Employer';
  const worksiteName = isDemoMode
    ? 'Sector 4 Metro Line Pillar Project'
    : data?.worksite?.name || 'Registered Worksite';
  const worksiteCode = isDemoMode ? 'METR04' : data?.worksite?.join_code || 'N/A';

  return (
    <AppLayout>
      {loading ? (
        <PageSkeleton maxWidth="max-w-4xl" />
      ) : (
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1 print:p-0 print:max-w-none print:space-y-4">

        {/* HEADER */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0">
              <Landmark className="w-6 h-6 text-amber-800" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  {gT.badge || 'Wage Dispute Documentation Assistant'}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
                {gT.title || 'Grievance Documentation Assistant'}
              </h1>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                {gT.subtitle || 'Prepares a standardized dispute statement from your structured employment records to present before conciliation authorities or legal counsel.'}
              </p>
            </div>
          </div>

          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-[#05603A] hover:bg-[#077849] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>{gT.printClaimBtn || 'Print Claim Statement'}</span>
          </button>
        </div>

        {/* 4-STAGE WORKFLOW STEPPER */}
        <div className="bg-white rounded-2xl p-4 border border-gray-200 print:hidden shadow-2xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { num: 1, label: gT.step1 || '1. Explain Issue' },
              { num: 2, label: gT.step2 || '2. Review Records' },
              { num: 3, label: gT.step3 || '3. Claim Draft' },
              { num: 4, label: gT.step4 || '4. Official Resources' },
            ].map((step) => {
              const isActive = currentStep === step.num;
              const isPast = currentStep > step.num;
              return (
                <button
                  key={step.num}
                  onClick={() => setCurrentStep(step.num)}
                  className={`p-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 text-left ${isActive
                    ? 'bg-[#0F2942] text-white shadow-2xs'
                    : isPast
                      ? 'bg-[#EBF6EE] text-[#05603A]'
                      : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                    }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${isActive ? 'bg-[#C5A059] text-[#0F2942]' : isPast ? 'bg-[#05603A] text-white' : 'bg-gray-200 text-gray-600'
                    }`}>
                    {isPast ? '✓' : step.num}
                  </span>
                  <span className="truncate">{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* STATUTORY BOUNDARY DISCLAIMER NOTICE */}
        <div className="bg-[#FAF8F2] p-4 rounded-xl border border-amber-200 text-xs text-amber-950 flex items-start gap-3 print:hidden">
          <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong>{gT.disclaimerTitle || 'Important Boundary Notice:'}</strong>
            <p className="text-gray-700 leading-relaxed">
              {gT.disclaimerText || 'KURAL WORK is an independent technology platform that organizes empirical voice records and calculates wages. It does not automatically submit formal complaints to government bodies, nor does it guarantee wage recovery. The generated claim draft is provided to help workers present organized evidence before official labour conciliation officers or legal aid counsel.'}
            </p>
          </div>
        </div>

        {/* STAGE 1: EXPLAIN ISSUE VIA VOICE */}
        {currentStep === 1 && (
          <div className="bg-white rounded-2xl p-8 border border-gray-200 space-y-6 print:hidden">
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <div className="relative w-28 h-28 flex items-center justify-center mb-4">
                <div className="absolute inset-0 rounded-full bg-[#EBF6EE] animate-ping opacity-60 pointer-events-none" />
                <div className="relative z-10 w-24 h-24 rounded-full bg-[#05603A] text-white flex items-center justify-center shadow-lg">
                  <Mic className="w-10 h-10 text-emerald-200" />
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900">
                {gT.explainHeading || 'Explain Your Issue'}
              </h3>
              <p className="text-xs text-gray-500 italic mt-1 max-w-md">
                &ldquo;{gT.explainSample || 'I did not receive wages for two working days. The contractor states my name is missing from the site muster.'}&rdquo;
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-5 border border-gray-200 space-y-2 text-xs text-gray-700">
              <span className="font-bold text-sm text-gray-900 block">
                {gT.howAssistsTitle || 'How KURAL WORK Assists You:'}
              </span>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#05603A] shrink-0" />
                <span>{gT.point1 || 'Extracts exact disputed dates from your verified voice attendance logs'}</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#05603A] shrink-0" />
                <span>{gT.point2 || 'Calculates pending wages with integer paise precision (₹1,600 gap)'}</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#05603A] shrink-0" />
                <span>{gT.point3 || 'Prepares a printable, structured wage dispute claim statement'}</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#05603A] shrink-0" />
                <span>{gT.point4 || 'Provides verified guidance on official labour department conciliation channels'}</span>
              </p>
            </div>

            <div className="flex justify-center pt-2">
              <button
                onClick={handleStartSpeaking}
                className="px-8 py-3 bg-[#05603A] hover:bg-[#077849] text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm transition-all"
              >
                <Mic className="w-4 h-4 text-emerald-200" />
                <span>{gT.startSpeakingBtn || 'Start Speaking'}</span>
              </button>
            </div>
          </div>
        )}

        {/* STAGES 2 & 3: STRUCTURED DISPUTE CLAIM STATEMENT DRAFT (Always mounted for printing from any step) */}
        <div
          className={`${
            currentStep === 2 || currentStep === 3 ? 'block' : 'hidden'
          } print:block bg-white rounded-2xl p-6 sm:p-10 border border-gray-200 shadow-sm space-y-6 print:p-0 print:border-none print:shadow-none text-xs`}
        >
          {/* Top Docket Header */}
          <div className="border-b border-gray-200 pb-4 text-center space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#05603A] block">
              {gT.protocolHeader || 'KURAL WORK WAGE TRANSPARENCY PROTOCOL'}
            </span>
            <h2 className="text-lg font-black text-gray-900">
              {gT.statementDraftTitle || 'WAGE DISPUTE CLAIM STATEMENT DRAFT'}
            </h2>
            <p className="text-[11px] text-gray-500 font-medium">
              {gT.docketRef || 'Docket Reference'}: <span className="font-mono font-bold text-gray-800">KW-CLAIM-2026-0924</span> | {gT.generatedOn || 'Generated on'}: {new Date().toLocaleDateString(language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
          </div>

          {/* Parties */}
          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4 break-inside-avoid">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
              <span className="font-bold uppercase text-gray-500 text-[10px] block">
                {gT.claimantTitle || 'Workforce Member (Claimant)'}
              </span>
              <p className="font-bold text-sm text-gray-900">{effectiveName}</p>
              <p className="text-gray-600">{gT.tradeLabel || 'Trade: Mason & Construction Specialist'}</p>
              <p className="text-gray-600">ID: {targetWorkerId}</p>
              <p className="text-emerald-800 font-semibold mt-1">
                Language: {language === 'ta' ? 'தமிழ்' : language === 'hi' ? 'हिन्दी' : 'English'}
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
              <span className="font-bold uppercase text-gray-500 text-[10px] block">
                {gT.respondentTitle || 'Site Employer / Contractor (Respondent)'}
              </span>
              <p className="font-bold text-sm text-gray-900">{respondentName}</p>
              <p className="text-gray-600">Site: {worksiteName}</p>
              <p className="text-gray-600">Code: {worksiteCode}</p>
              <p className="text-amber-800 font-semibold mt-1">
                Status: Registered Employer
              </p>
            </div>
          </div>

          {/* Itemized Claim Computation */}
          <div className="border border-gray-200 rounded-xl overflow-hidden break-inside-avoid">
            <div className="bg-gray-50 p-3 font-bold text-gray-900 border-b border-gray-200 text-xs uppercase tracking-wide">
              {gT.computationTitle || 'Computation of Unpaid Wage Claim'}
            </div>
            <div className="p-4 space-y-2 text-xs">
              <div className="flex justify-between text-gray-700">
                <span>{gT.reportedDaysLabel || 'Reported Working Days (Nov 11 - Nov 25, 2026):'}</span>
                <span className="font-bold text-gray-900">
                  {workerDays} Days @ {formatRupees(dailyWagePaise)}/day = {formatRupees(workerGross)}
                </span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>{gT.contractorMusterLabel || 'Contractor Admitted Site Muster Record:'}</span>
                <span className="font-bold text-gray-800">
                  {contractorDays} Days @ {formatRupees(dailyWagePaise)}/day = {formatRupees(contractorGross)}
                </span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>{gT.advanceDeductedLabel || 'Advance Deducted (Disbursed 15-Nov-2026):'}</span>
                <span className="font-bold text-amber-800">- {formatRupees(advances)}</span>
              </div>
              <div className="flex justify-between text-gray-700 pt-2 border-t border-gray-200">
                <span>{gT.disputedMandaysLabel || 'Disputed Mandays (Nov 24 & Nov 25, 2026):'}</span>
                <span className="font-bold text-red-700">
                  {disputedDays} Days = {formatRupees(gapPaise)} Gap
                </span>
              </div>
              <div className="flex justify-between text-sm font-black text-gray-900 pt-2 border-t-2 border-gray-300">
                <span>{gT.totalNetClaimLabel || 'Total Net Claim for Recovery:'}</span>
                <span className="text-[#05603A]">{formatRupees(gapPaise)}</span>
              </div>
            </div>
          </div>

          {/* Empirical Evidence Schedule */}
          <div className="space-y-2 break-inside-avoid">
            <h4 className="font-bold text-xs uppercase tracking-wider text-gray-700">
              {gT.supportingEvidenceTitle || 'Available Supporting Evidence on Record:'}
            </h4>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1.5 text-gray-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#05603A] shrink-0" />
                <span>{gT.audioTimestampEvidence || 'Daily Audio Timestamp: Verbal check-in logged via KURAL WORK engine.'}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#05603A] shrink-0" />
                <span>{gT.photoEvidence || 'Site Photo: Geo-tagged image of plastering on Pillar P-14 for Nov 24, 2026.'}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#05603A] shrink-0" />
                <span>{gT.coworkerEvidence || 'Coworker Attestation: Fellow mason Kumar Selvam attested joint foundation work on Nov 25.'}</span>
              </div>
            </div>
          </div>

          {/* Signature & Verification Row */}
          <div className="break-inside-avoid pt-6 border-t border-gray-200 grid grid-cols-2 gap-6 items-end text-xs text-gray-600">
            <div>
              <div className="w-40 h-8 border-b border-dashed border-gray-400 mb-1" />
              <span className="font-bold text-gray-900 block">
                {language === 'ta'
                  ? 'தொழிலாளர் கையொப்பம் / கைரேகை'
                  : language === 'hi'
                  ? 'दावेदार हस्ताक्षर / अंगूठे का निशान'
                  : 'Claimant Signature / Thumbprint'}
              </span>
              <span className="text-[10px] text-gray-500 block">
                {effectiveName} • {new Date().toLocaleDateString('en-IN')}
              </span>
            </div>

            <div className="text-right">
              <span className="font-bold text-[10px] text-gray-400 uppercase block">
                {language === 'ta' ? 'டிஜிட்டல் சரிபார்ப்பு முத்திரை' : language === 'hi' ? 'डिजिटल सत्यापन मुहर' : 'Verified Docket Seal'}
              </span>
              <span className="font-mono font-bold text-[#05603A] text-xs block">
                ✓ KURAL WORK TRANSPARENCY LEDGER
              </span>
              <span className="text-[10px] text-gray-400 block">
                Docket: KW-CLAIM-2026-0924 • Integer Paise Verified
              </span>
            </div>
          </div>

          {/* Compact Statutory Boundary Notice Footer */}
          <div className="break-inside-avoid bg-amber-50/70 p-3 rounded-lg border border-amber-200 text-[10px] text-gray-700 leading-relaxed">
            <strong>{gT.disclaimerTitle || 'Important Boundary Notice:'}</strong>{' '}
            {gT.disclaimerText ||
              'KURAL WORK is an independent technology platform that organizes empirical voice records and calculates wages. It does not automatically submit formal complaints to government bodies, nor does it guarantee wage recovery. The generated claim draft is provided to help workers present organized evidence before official labour conciliation officers or legal aid counsel.'}
          </div>

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200 print:hidden">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-4 py-2 text-gray-600 hover:text-gray-900 text-xs font-bold cursor-pointer"
            >
              {gT.backBtn || '← Back'}
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentStep(4)}
                className="px-5 py-2.5 bg-[#05603A] hover:bg-[#077849] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <span>{gT.nextOfficialBtn || 'Next: Official Resources →'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* STAGE 4: DOWNLOAD & FIND OFFICIAL RESOURCES */}
        {currentStep === 4 && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 space-y-6 print:hidden">
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {gT.channelsTitle || 'Official Channels for Wage Conciliation'}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {gT.channelsSub || 'Take your printed KURAL WORK Claim Statement to any of the following verified public dispute channels:'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <span className="font-bold text-gray-900 block text-sm">
                  {gT.alcTitle || '1. Assistant Labour Commissioner (ALC)'}
                </span>
                <p className="text-gray-600 leading-relaxed">
                  {gT.alcDesc || 'Submit the dispute statement to the District Conciliation Officer under the Payment of Wages Act. The officer will summon both parties for an official conciliation meeting.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <span className="font-bold text-gray-900 block text-sm">
                  {gT.dlsaTitle || '2. Legal Services Authority (DLSA / NALSA)'}
                </span>
                <p className="text-gray-600 leading-relaxed">
                  {gT.dlsaDesc || 'Informal daily-wage workers are entitled to free legal assistance and pre-litigation Lok Adalat mediation through district court DLSA clinics.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <span className="font-bold text-gray-900 block text-sm">
                  {gT.samadhanTitle || '3. SAMADHAN Online Portal'}
                </span>
                <p className="text-gray-600 leading-relaxed">
                  {gT.samadhanDesc || 'File an online industrial or wage dispute directly through the Ministry of Labour & Employment dispute conciliation management system.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <span className="font-bold text-gray-900 block text-sm">
                  {gT.unionTitle || '4. Worker Welfare Board / Trade Union'}
                </span>
                <p className="text-gray-600 leading-relaxed">
                  {gT.unionDesc || 'Consult your district Building and Other Construction Workers (BOCW) welfare board or registered union representative for direct representation.'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-200">
              <button
                onClick={() => setCurrentStep(3)}
                className="text-xs text-gray-600 hover:text-gray-900 font-bold"
              >
                {gT.backBtn || '← Back'}
              </button>

              <button
                onClick={handlePrint}
                className="px-6 py-3 bg-[#05603A] hover:bg-[#077849] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>{gT.printClaimBtn || 'Print Claim Statement'}</span>
              </button>
            </div>
          </div>
        )}

      </div>
      )}
    </AppLayout>
  );
}
