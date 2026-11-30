'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { translations } from '@/lib/i18n/translations';
import { useAuth } from '@/components/AuthProvider';
import { formatRupees } from '@/lib/finance/calculator';
import {
  Search,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  FileQuestion,
  Scale,
  Sparkles,
  ArrowRight,
  ArrowLeftRight,
  User,
  HardHat,
  Camera,
  MessageSquare,
  Volume2,
  HelpCircle,
  Clock,
  Info,
} from 'lucide-react';

export default function WageDetectivePage() {
  const { language, t } = useLanguage();
  const dT = (t as any)?.detective || (translations as any)[language]?.detective || translations.en.detective;
  const { workerId, isDemoMode } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeTab, setActiveTab] = useState<'comparison' | 'calendar' | 'financial'>('comparison');

  const targetWorkerId = isDemoMode
    ? 'wkr_ravi_001'
    : workerId ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('kural_worker_id') || localStorage.getItem('kural_clerk_id')
        : '') ||
      'wkr_ravi_001';

  const fetchSummary = async () => {
    try {
      const res = await fetch(`/api/db/summary?workerId=${targetWorkerId}`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (e) {
      console.error('Failed to load detective data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    const handleDbUpdate = () => fetchSummary();
    window.addEventListener('kural:db-updated', handleDbUpdate);
    return () => window.removeEventListener('kural:db-updated', handleDbUpdate);
  }, [targetWorkerId]);

  const handleListenExplanation = () => {
    if ('speechSynthesis' in window) {
      setIsPlayingAudio(true);
      window.speechSynthesis.cancel();
      const text = language === 'ta'
        ? 'சம்பள கணக்கு ஆய்வு அறிக்கை: தொழிலாளர் ரவி குமார் 15 வேலை நாட்கள் பதிவு செய்துள்ளார். ஆனால் காண்ட்ராக்டர் பதிவேட்டில் 13 நாட்கள் மட்டுமே உள்ளது. விடுபட்ட தேதிகள் நவம்பர் 24 மற்றும் 25. ஒரு நாளுக்கு 800 ரூபாய் வீதம், இரண்டு நாட்களுக்கு 1,600 ரூபாய் முரண்பாடு ஏற்பட்டுள்ளது.'
        : language === 'hi'
        ? 'मजदूरी विश्लेषण रिपोर्ट: श्रमिक रवि कुमार ने 15 दिन काम दर्ज किया है, जबकि ठेकेदार के रजिस्टर में 13 दिन हैं। 24 और 25 नवंबर की हाजिरी छूटी है। 800 रुपये प्रतिदिन की दर से कुल 1,600 रुपये का अंतर है।'
        : 'Wage discrepancy analysis: Worker Ravi Kumar logged 15 working days, while the contractor register shows 13 days. The omitted dates are November 24 and November 25. At ₹800 per manday, the unresolved wage gap is ₹1,600.';
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBFDFB] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#05603A]"></div>
      </div>
    );
  }

  const discrepancy = data?.discrepancy;
  const workerSummary = data?.workerSummary || {
    gross_earnings_paise: 0,
    total_advances_paise: 0,
    outstanding_wages_paise: 0,
    total_working_days: 0,
  };

  const contractorSummary = data?.contractorSummary || {
    gross_earnings_paise: 0,
    total_advances_paise: 0,
    outstanding_wages_paise: 0,
    total_working_days: 0,
  };

  const workerAttendance = data?.workerAttendance || [];
  const contractorAttendance = data?.contractorAttendance || [];

  return (
    <AppLayout onResetDemo={isDemoMode ? fetchSummary : undefined}>
      <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        
        {/* HEADER: SIGNATURE INNOVATION OF KURAL WORK */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center shrink-0">
                <Search className="w-6 h-6 text-purple-700" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-0.5 rounded-full">
                    Core Intelligence Feature
                  </span>
                  <span className="text-xs font-semibold text-gray-500">Root-Cause Investigation</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
                  {dT.title}
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                  {dT.subtitle}
                </p>
              </div>
            </div>

            {/* Listen to Explanation Button */}
            <button
              onClick={handleListenExplanation}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
                isPlayingAudio
                  ? 'bg-purple-700 text-white border-purple-800 animate-pulse'
                  : 'bg-purple-50 hover:bg-purple-100 text-purple-900 border-purple-200 shadow-2xs'
              }`}
            >
              <Volume2 className="w-4 h-4 text-purple-700" />
              <span>{isPlayingAudio ? (language === 'ta' ? 'கேட்கிறது...' : language === 'hi' ? 'सुन रहा है...' : 'Listening...') : (language === 'ta' ? 'விளக்கத்தை கேளுங்கள்' : language === 'hi' ? 'विवरण सुनें' : 'Listen to Explanation')}</span>
            </button>
          </div>

          {/* Navigation Filter Pills */}
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100 text-xs font-bold">
            <button
              onClick={() => setActiveTab('comparison')}
              className={`px-4 py-1.5 rounded-lg transition-colors ${
                activeTab === 'comparison'
                  ? 'bg-[#0F2942] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {language === 'ta' ? 'நேருக்கு நேர் ஒப்பீடு' : language === 'hi' ? 'आमने-सामने तुलना' : 'Side-by-Side Comparison'}
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-4 py-1.5 rounded-lg transition-colors ${
                activeTab === 'calendar'
                  ? 'bg-[#0F2942] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {language === 'ta' ? 'வருகை நாள்காட்டி' : language === 'hi' ? 'हाजिरी कैलेंडर' : 'Attendance Calendar'}
            </button>
            <button
              onClick={() => setActiveTab('financial')}
              className={`px-4 py-1.5 rounded-lg transition-colors ${
                activeTab === 'financial'
                  ? 'bg-[#0F2942] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {language === 'ta' ? 'நிதி சூத்திரம்' : language === 'hi' ? 'वित्तीय सूत्र' : 'Financial Formula'}
            </button>
          </div>
        </div>

        {/* MAIN VISUAL FOCAL POINT: ₹1,600 DISCREPANCY CARD */}
        <div className="bg-amber-50/90 rounded-2xl p-6 border-2 border-amber-300 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0 shadow-inner">
              <AlertTriangle className="w-8 h-8 text-amber-800" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-amber-900 uppercase tracking-widest block">
                {dT.differenceDetected}
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl sm:text-4xl font-black text-red-700">
                  {formatRupees(discrepancy?.net_discrepancy_paise || 160000)}
                </span>
                <span className="text-xs text-amber-900 font-bold">
                  ({discrepancy?.working_days_difference || 2} {language === 'ta' ? 'நாட்கள் வேறுபாடு' : language === 'hi' ? 'दिनों का अंतर' : 'Days Difference'} @ ₹800/{language === 'ta' ? 'நாள்' : language === 'hi' ? 'दिन' : 'day'})
                </span>
              </div>
              <p className="text-xs text-gray-700 mt-1">
                {language === 'ta'
                  ? 'விடுபட்ட தேதிகள்: நவம்பர் 24 மற்றும் 25. முன்பணம் இரண்டும் சரியாக பொருந்துகின்றன.'
                  : language === 'hi'
                  ? 'छूटी हुई तिथियां: 24 और 25 नवंबर। अग्रिम भुगतान पूरी तरह मेल खाते हैं।'
                  : 'Conflicting dates identified: Nov 24 & Nov 25. Advance payments are fully matched.'}
              </p>
            </div>
          </div>

          <Link
            href="/reconciliation"
            className="px-6 py-3 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all border border-[#034428] shrink-0"
          >
            <Scale className="w-4 h-4 text-emerald-200" />
            <span>{dT.startMediationBtn} →</span>
          </Link>
        </div>

        {/* TAB 1: SIDE-BY-SIDE LEDGER COMPARISON */}
        {activeTab === 'comparison' && (
          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
            
            {/* Left Card: Worker's Record (Ravi) */}
            <div className="md:col-span-5 bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs space-y-3">
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-gray-100">
                <div className="w-9 h-9 rounded-xl bg-[#EBF6EE] text-[#05603A] flex items-center justify-center font-bold text-xs shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-900">Worker&apos;s Independent Record</h3>
                  <span className="text-[11px] text-gray-500 font-medium">Ravi Kumar (Mason)</span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Reported Working Days</span>
                  <span className="font-bold text-gray-900">15 days</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Daily Wage Rate</span>
                  <span className="font-bold text-gray-900">₹800 / day</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Advance Received (15-Nov)</span>
                  <span className="font-bold text-amber-700">- ₹5,000</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Gross Wage Amount</span>
                  <span className="font-bold text-gray-900">₹12,000</span>
                </div>
                <div className="flex justify-between items-center p-2.5 rounded-xl bg-[#EBF6EE] text-[#05603A] font-black border border-emerald-200">
                  <span>Worker Calculated Due</span>
                  <span className="text-sm">₹7,000</span>
                </div>
              </div>
            </div>

            {/* Central Compare Swap Icon */}
            <div className="md:col-span-1 flex justify-center py-2 md:py-0">
              <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 text-gray-700 flex items-center justify-center shadow-2xs">
                <ArrowLeftRight className="w-4 h-4" />
              </div>
            </div>

            {/* Right Card: Contractor's Record (Sharma Construction) */}
            <div className="md:col-span-5 bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs space-y-3">
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-gray-100">
                <div className="w-9 h-9 rounded-xl bg-[#FAF8F2] text-[#0F2942] border border-[#D8D2C4] flex items-center justify-center font-bold text-xs shrink-0">
                  <HardHat className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-900">Contractor&apos;s Site Muster</h3>
                  <span className="text-[11px] text-gray-500 font-medium">Sharma Construction</span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Recorded Working Days</span>
                  <span className="font-bold text-gray-900">13 days</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Daily Wage Rate</span>
                  <span className="font-bold text-gray-900">₹800 / day</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Advance Disbursed (15-Nov)</span>
                  <span className="font-bold text-amber-700">- ₹5,000</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Gross Wage Amount</span>
                  <span className="font-bold text-gray-900">₹10,400</span>
                </div>
                <div className="flex justify-between items-center p-2.5 rounded-xl bg-gray-100 text-gray-900 font-black border border-gray-200">
                  <span>Contractor Calculated Due</span>
                  <span className="text-sm">₹5,400</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: ATTENDANCE CALENDAR COMPARISON MATRIX */}
        {activeTab === 'calendar' && (
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-sm text-gray-900">
                Calendar Audit Comparison (Nov 11 - Nov 25, 2026)
              </h3>
              <span className="text-xs text-gray-500">
                Green = Both Recorded | Red = Disputed (Worker present, Contractor muster missing)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 text-xs">
              {workerAttendance.map((att: any) => {
                const isConflict = att.date === '2026-11-24' || att.date === '2026-11-25';
                return (
                  <div
                    key={att.id}
                    className={`p-3 rounded-xl border flex flex-col justify-between ${
                      isConflict
                        ? 'bg-red-50 border-red-300 text-red-900'
                        : 'bg-[#F8FAF8] border-gray-200 text-gray-800'
                    }`}
                  >
                    <span className="font-mono font-bold block">{att.date}</span>
                    <span className="text-[10px] text-gray-500 mt-1 block">Shift: 8 hrs</span>
                    <div className="mt-2 pt-2 border-t border-gray-200/60 flex items-center justify-between text-[10px] font-bold">
                      <span>Worker: ✓</span>
                      <span className={isConflict ? 'text-red-700' : 'text-emerald-700'}>
                        {isConflict ? 'Muster: ✗' : 'Muster: ✓'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: FINANCIAL CALCULATION BREAKDOWN */}
        {activeTab === 'financial' && (
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4 text-xs">
            <h3 className="font-bold text-sm text-gray-900">
              Deterministic Integer Paise Calculation
            </h3>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2 font-mono">
              <p>Worker Claim: 15 Mandays × 80,000 paise (₹800) = 1,200,000 paise (₹12,000)</p>
              <p>Contractor Log: 13 Mandays × 80,000 paise (₹800) = 1,040,000 paise (₹10,400)</p>
              <p>Advance Deducted: 500,000 paise (₹5,000) on both ledgers (Matched 100%)</p>
              <p className="font-bold text-red-700 pt-2 border-t border-gray-300">
                Net Discrepancy: 1,200,000 - 1,040,000 = 160,000 paise = Exactly ₹1,600.00
              </p>
            </div>
          </div>
        )}

        {/* CONFLICTING DATES ROOT CAUSE & SITE EVIDENCE */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-purple-700" />
              <h3 className="font-bold text-sm text-gray-900">
                Targeted Evidence on Record for Disputed Dates
              </h3>
            </div>
            <span className="text-xs text-gray-400">Neutral Fact-Checking</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Nov 24 Card */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 text-sm">2026-11-24 (Tuesday)</span>
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold text-[10px]">
                  ₹800 Difference
                </span>
              </div>
              <p className="text-gray-700">
                <strong>Worker Stance:</strong> Plastering work executed on Pillar P-14.
              </p>
              <p className="text-gray-700">
                <strong>Contractor Muster:</strong> Supervisor register has missing entry for this day.
              </p>
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-[11px] pt-1">
                <Camera className="w-3.5 h-3.5 text-emerald-700" /> Geo-tagged site photo confirmed on record
              </div>
            </div>

            {/* Nov 25 Card */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 text-sm">2026-11-25 (Wednesday)</span>
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold text-[10px]">
                  ₹800 Difference
                </span>
              </div>
              <p className="text-gray-700">
                <strong>Worker Stance:</strong> Concrete foundation mixing shift logged via voice note.
              </p>
              <p className="text-gray-700">
                <strong>Contractor Muster:</strong> Coworker Kumar recorded present, Ravi line blank.
              </p>
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-[11px] pt-1">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-700" /> Oral corroboration by coworker Kumar
              </div>
            </div>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
