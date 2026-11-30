'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { translations } from '@/lib/i18n/translations';
import { useAuth } from '@/components/AuthProvider';
import { VoiceAssistantModal } from '@/components/VoiceAssistantModal';
import { GovernmentWelfareCentre } from '@/components/GovernmentWelfareCentre';
import { VoiceTranslatorCard } from '@/components/VoiceTranslatorCard';
import { ProactiveWageProtectionAgent } from '@/components/ProactiveWageProtectionAgent';
import { formatRupees } from '@/lib/finance/calculator';
import {
  Mic,
  Calendar,
  IndianRupee,
  AlertTriangle,
  CheckCircle2,
  Bell,
  Scale,
  Sparkles,
  ArrowRight,
  User,
  HardHat,
  HelpCircle,
  FileText,
  Search,
  Clock,
  Plus,
  Home,
  FileCheck,
  MoreHorizontal,
  Award,
  ShieldCheck,
  Check,
  X,
  Volume2,
  Building,
  QrCode,
  Layers,
  FileSignature,
  Camera,
  CheckCircle,
  Briefcase,
  ExternalLink,
  Landmark,
} from 'lucide-react';

export default function WorkerPortalPage() {
  const { language, t } = useLanguage();
  const wT = (t as any)?.worker || (translations as any)[language]?.worker || translations.en.worker;
  const { workerId, userId, userName, userPhone, isDemoMode, isLoading: authLoading } = useAuth();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [attendanceFilter, setAttendanceFilter] = useState<'all' | 'confirmed' | 'conflicted'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Worksites & Connection State
  const [connectedWorksites, setConnectedWorksites] = useState<any[]>([]);
  const [myRequests, setMyRequests] = useState<any[]>([]);
  const [agreements, setAgreements] = useState<any[]>([]);

  // Join Worksite Modal State
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinTab, setJoinTab] = useState<'code' | 'qr' | 'voice'>('code');
  const [isSubmittingJoin, setIsSubmittingJoin] = useState(false);
  const [qrScanning, setQrScanning] = useState(false);

  // Determine current active worker ID
  const hasRealIdentity = Boolean(
    workerId ||
      userId ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('kural_worker_id') || localStorage.getItem('kural_clerk_id')
        : '')
  );

  const effectiveWorkerId = (isDemoMode && !hasRealIdentity)
    ? 'wkr_ravi_001'
    : workerId ||
      userId ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('kural_worker_id') || localStorage.getItem('kural_clerk_id')
        : '') ||
      '';

  const effectiveWorkerName = (isDemoMode && !hasRealIdentity)
    ? 'Ravi Kumar'
    : userName ||
      (typeof window !== 'undefined' ? localStorage.getItem('kural_user_name') : '') ||
      'Worker User';

  const fetchSummary = useCallback(async () => {
    if (!effectiveWorkerId) {
      setLoading(false);
      return;
    }

    try {
      const [sumRes, joinRes, agrRes] = await Promise.all([
        fetch(`/api/db/summary?workerId=${effectiveWorkerId}`),
        fetch(`/api/worker/join-worksite?worker_id=${effectiveWorkerId}`),
        fetch(`/api/db/agreements?worker_id=${effectiveWorkerId}`),
      ]);

      const sumJson = await sumRes.json();
      const joinJson = await joinRes.json();
      const agrJson = await agrRes.json();

      if (sumJson.success) setData(sumJson.data);
      if (joinJson.success) {
        setConnectedWorksites(joinJson.connected_worksites || []);
        setMyRequests(joinJson.requests || []);
      }
      if (agrJson.success) {
        setAgreements(agrJson.agreements || []);
      }
    } catch (e) {
      console.error('Failed to load worker summary:', e);
    } finally {
      setLoading(false);
    }
  }, [effectiveWorkerId]);

  useEffect(() => {
    if (!authLoading) {
      fetchSummary();
    }
    const handleDbUpdate = () => fetchSummary();
    window.addEventListener('kural:db-updated', handleDbUpdate);
    return () => window.removeEventListener('kural:db-updated', handleDbUpdate);
  }, [authLoading, fetchSummary]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleMicClick = () => {
    setIsVoiceOpen(true);
  };

  const handleJoinByCode = async (codeToUse?: string, methodUsed: 'code' | 'qr' | 'voice' = 'code') => {
    const code = (codeToUse || joinCodeInput).trim().toUpperCase();
    if (!code) {
      showToast(
        language === 'ta'
          ? 'சைட் குறியீட்டை உள்ளிடவும்'
          : language === 'hi'
          ? 'कृपया साइट कोड दर्ज करें'
          : 'Please enter a worksite code'
      );
      return;
    }

    setIsSubmittingJoin(true);
    try {
      const res = await fetch('/api/worker/join-worksite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          join_code: code,
          worker_id: effectiveWorkerId || `wkr_${Date.now()}`,
          worker_name: effectiveWorkerName,
          worker_phone: userPhone || '',
          occupation: data?.workerProfile?.occupation || 'General Worker',
          method: methodUsed,
        }),
      });

      const json = await res.json();
      if (json.success) {
        showToast(json.message);
        setIsJoinModalOpen(false);
        setJoinCodeInput('');
        setQrScanning(false);
        fetchSummary();
        if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('kural:db-updated'));
      } else {
        showToast(json.error || 'Failed to join worksite');
      }
    } catch (e) {
      showToast('Network error while joining worksite');
    } finally {
      setIsSubmittingJoin(false);
    }
  };

  const handleSimulateQrScan = (detectedCode: string) => {
    setQrScanning(true);
    setTimeout(() => {
      setQrScanning(false);
      handleJoinByCode(detectedCode, 'qr');
    }, 1200);
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-[#FBFDFB] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#05603A]"></div>
          <span className="text-xs font-bold text-gray-500">
            {language === 'ta' ? 'விவரங்கள் ஏற்றப்படுகின்றன...' : language === 'hi' ? 'डेटा लोड हो रहा है...' : 'Loading Worker Portal...'}
          </span>
        </div>
      </div>
    );
  }

  const workerSummary = data?.workerSummary || {
    gross_earnings_paise: 0,
    total_advances_paise: 0,
    outstanding_wages_paise: 0,
    total_working_days: 0,
  };

  const discrepancy = data?.discrepancy;
  const workerAttendance = data?.workerAttendance || [];
  const reconciliation = data?.reconciliation;
  const isSettled = reconciliation?.status === 'settled';

  const activeAgreement = agreements[0] || null;
  const workerProfile = data?.workerProfile;

  const filteredAttendance = workerAttendance.filter((att: any) => {
    const isConflict = att.confirmation_status === 'disputed';
    if (attendanceFilter === 'conflicted') return isConflict && !isSettled;
    if (attendanceFilter === 'confirmed') return !isConflict || isSettled;
    return true;
  });

  const conflictedCount = workerAttendance.filter(
    (att: any) => att.confirmation_status === 'disputed' && !isSettled
  ).length;

  return (
    <AppLayout onResetDemo={isDemoMode ? fetchSummary : undefined}>
      {toastMessage && (
        <div className="fixed top-24 right-4 z-50 bg-[#05603A] text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold animate-in slide-in-from-top-2 border border-emerald-400">
          {toastMessage}
        </div>
      )}

      {/* RESPONSIVE MAIN CONTENT CONTAINER */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">

        {/* TOP STATUS BAR: WORKER INFO & CONNECTED WORKSITES */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0F2942] text-white flex items-center justify-center shadow-xs shrink-0">
              <HardHat className="w-6 h-6 text-[#E6C687]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-black text-sm text-gray-900">{effectiveWorkerName}</span>
                <span className="bg-[#EBF6EE] text-[#05603A] text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                  {workerProfile?.occupation || 'General Worker'}
                </span>
                <span className="text-[10px] text-gray-400 font-mono hidden md:inline">
                  ID: {effectiveWorkerId}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <Building className="w-3.5 h-3.5 text-[#05603A]" />
                <span className="font-semibold text-gray-800">
                  {connectedWorksites.length > 0
                    ? connectedWorksites[0].name
                    : language === 'ta'
                    ? 'இணைக்கப்பட்ட தளம் இல்லை (தனிப்பட்ட வேலை டைரி)'
                    : language === 'hi'
                    ? 'कोई साइट नहीं जुड़ी (व्यक्तिगत वर्क डायरी)'
                    : 'No Worksite Joined (Personal Work Diary)'}
                </span>
                {connectedWorksites.length > 0 && connectedWorksites[0].join_code && (
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-mono font-bold">
                    {connectedWorksites[0].join_code}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-center">
            <button
              onClick={() => setIsJoinModalOpen(true)}
              className="px-3.5 py-2 bg-[#0F2942] hover:bg-[#1a3d60] active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-[#E6C687]" />
              <span>
                {language === 'ta'
                  ? 'வேலை தளம் சேர'
                  : language === 'hi'
                  ? 'साइट से जुड़ें'
                  : 'Join Worksite'}
              </span>
            </button>
          </div>
        </div>

        {/* REAL-TIME VOICE TRANSLATOR (TAMIL WORKER <-> HINDI CONTRACTOR) */}
        <VoiceTranslatorCard speakerMode="worker" />

        {/* 2-COLUMN HERO LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* LEFT COLUMN: HERO VOICE INTERACTION CARD (7 COLS ON DESKTOP) */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-6">

            {/* Micro Interaction Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <span className="font-bold text-xs uppercase tracking-wider text-[#05603A] flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5" />
                <span>{wT.title}</span>
              </span>
              <span className="text-[11px] text-gray-400 font-medium">
                {language === 'ta' ? 'தமிழ் • குரல் வழி' : language === 'hi' ? 'हिन्दी • वॉयस-फर्स्ट' : 'Voice-First • Multilingual'}
              </span>
            </div>

            {/* PROMINENT CENTER MICROPHONE ORB */}
            <div className="flex flex-col items-center justify-center py-4 text-center">
              <div className="relative w-36 h-36 flex items-center justify-center mb-3">
                <div className="absolute inset-0 rounded-full bg-[#EBF6EE] opacity-60 animate-ping pointer-events-none" />
                <div className="absolute inset-2 rounded-full bg-[#EBF6EE] pointer-events-none" />

                <button
                  onClick={handleMicClick}
                  className="relative z-10 w-24 h-24 rounded-full bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white flex flex-col items-center justify-center shadow-lg hover:shadow-xl transition-all group border-4 border-white cursor-pointer"
                  aria-label={t.pressToSpeak}
                >
                  <Mic className="w-10 h-10 text-white group-hover:scale-110 transition-transform" />
                </button>
              </div>

              <div className="space-y-1">
                <span className="text-base font-sans font-black text-gray-900 block">
                  {t.pressToSpeak}
                </span>
                <p className="text-xs text-gray-500 max-w-sm">
                  {wT.pressToSpeakSub}
                </p>
              </div>
            </div>

            {/* 2x2 ACTION GRID BUTTONS */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleMicClick}
                className="p-3.5 rounded-xl bg-gray-50 hover:bg-[#EBF6EE] hover:border-emerald-300 border border-gray-200 text-left transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#EBF6EE] text-[#05603A] flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-gray-900 block">
                      {wT.recordAttendanceBtn}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      {t.todayAttendance}
                    </span>
                  </div>
                </div>
              </button>

              <button
                onClick={handleMicClick}
                className="p-3.5 rounded-xl bg-gray-50 hover:bg-[#EBF6EE] hover:border-emerald-300 border border-gray-200 text-left transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <IndianRupee className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-gray-900 block">
                      {wT.recordPaymentBtn}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      {wT.advanceTitle}
                    </span>
                  </div>
                </div>
              </button>

              <Link
                href="/detective"
                className="p-3.5 rounded-xl bg-gray-50 hover:bg-purple-50 hover:border-purple-300 border border-gray-200 text-left transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center shrink-0">
                    <Search className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-gray-900 block">
                      {wT.checkDifferencesBtn}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      {t.investigateDiscrepancy}
                    </span>
                  </div>
                </div>
              </Link>

              <button
                onClick={() => setIsJoinModalOpen(true)}
                className="p-3.5 rounded-xl bg-gray-50 hover:bg-blue-50 hover:border-blue-300 border border-gray-200 text-left transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-gray-900 block">
                      {wT.joinWorksiteCardBtn}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      QR / Code
                    </span>
                  </div>
                </div>
              </button>

              <a
                href="#welfare-centre"
                className="col-span-2 p-3 rounded-xl bg-linear-to-r from-emerald-50 via-teal-50 to-blue-50 hover:from-emerald-100 hover:to-blue-100 border border-emerald-200 text-left transition-all group flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#05603A] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Landmark className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-gray-900 block">
                      {language === 'ta' ? 'அரசு நலத்திட்டங்கள் & தொழிலாளர் உரிமைகள்' : language === 'hi' ? 'सरकारी कल्याणकारी योजनाएं एवं अधिकार' : 'Government Welfare & Rights Centre'}
                    </span>
                    <span className="text-[10px] text-gray-600 block">
                      e-Shram • SAMADHAN • TNUWWB • Min Wage • NCS
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#05603A] group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>

          </div>

          {/* RIGHT COLUMN: FINANCIAL BALANCE & BILATERAL AGREEMENT (5 COLS ON DESKTOP) */}
          <div className="lg:col-span-5 space-y-5">

            {/* Outstanding Wages Card */}
            <div className="bg-[#0F2942] text-white rounded-2xl p-6 shadow-sm border-2 border-[#C5A059] space-y-4">
              <div className="flex items-center justify-between text-xs border-b border-white/10 pb-3">
                <span className="text-gray-300 font-semibold uppercase tracking-wider text-[10px]">
                  {language === 'ta'
                    ? 'வர வேண்டிய நிலுவை சம்பளம்'
                    : language === 'hi'
                    ? 'बकाया मजदूरी संतुलन'
                    : 'Outstanding Wage Balance'}
                </span>
                <span className="bg-[#E6C687] text-[#0F2942] font-black text-[10px] px-2 py-0.5 rounded uppercase">
                  {language === 'ta' ? 'நிலுவை' : language === 'hi' ? 'शुद्ध बकाया' : 'Net Outstanding'}
                </span>
              </div>

              <div>
                <span className="text-3xl sm:text-4xl font-black text-[#E6C687] tracking-tight block">
                  {formatRupees(workerSummary.outstanding_wages_paise)}
                </span>
                <span className="text-xs text-gray-300 mt-1 block">
                  {workerSummary.total_working_days > 0
                    ? `${workerSummary.total_working_days} ${
                        language === 'ta' ? 'வேலை நாட்கள்' : language === 'hi' ? 'कार्य दिवस' : 'Working Days'
                      }`
                    : language === 'ta'
                    ? 'பதிவுகள் இல்லை (0 நாட்கள்)'
                    : language === 'hi'
                    ? 'कोई हाजिरी नहीं (0 दिन)'
                    : 'No work recorded yet (0 days)'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10 text-xs">
                <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                  <span className="text-gray-400 block text-[10px]">
                    {wT.grossTitle}
                  </span>
                  <span className="text-base font-bold text-white mt-0.5 block">
                    {formatRupees(workerSummary.gross_earnings_paise)}
                  </span>
                </div>

                <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                  <span className="text-gray-400 block text-[10px]">
                    {wT.advanceTitle}
                  </span>
                  <span className="text-base font-bold text-amber-300 mt-0.5 block">
                    - {formatRupees(workerSummary.total_advances_paise)}
                  </span>
                </div>
              </div>
            </div>

            {/* Bilateral Employment Agreement Card */}
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <FileSignature className="w-4 h-4 text-[#05603A]" />
                  <span className="font-bold text-xs text-gray-900">
                    {language === 'ta'
                      ? 'வேலை ஒப்பந்தம்'
                      : language === 'hi'
                      ? 'द्विपक्षीय कार्य समझौता'
                      : 'Bilateral Agreement'}
                  </span>
                </div>
                {activeAgreement ? (
                  <span className="text-[10px] font-bold bg-[#EBF6EE] text-[#05603A] px-2 py-0.5 rounded-full border border-emerald-200">
                    v{activeAgreement.version || 1}
                  </span>
                ) : (
                  <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    {language === 'ta' ? 'இணைக்கப்படவில்லை' : language === 'hi' ? 'असंलग्न' : 'Unlinked'}
                  </span>
                )}
              </div>

              {activeAgreement ? (
                <>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 bg-gray-50 rounded-xl">
                      <span className="text-[10px] text-gray-500 block">
                        {language === 'ta' ? 'தினசரி கூலி' : language === 'hi' ? 'दैनिक मजदूरी' : 'Daily Wage'}
                      </span>
                      <span className="font-bold text-gray-900">₹{activeAgreement.wage_amount_paise / 100} / Day</span>
                    </div>
                    <div className="p-2.5 bg-gray-50 rounded-xl">
                      <span className="text-[10px] text-gray-500 block">
                        {language === 'ta' ? 'வேலை நேரம்' : language === 'hi' ? 'काम के घंटे' : 'Hours'}
                      </span>
                      <span className="font-bold text-gray-900">{activeAgreement.standard_hours || 8}h / Day</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs pt-1">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>
                      {language === 'ta'
                        ? 'இருதரப்பும் உறுதி செய்தது'
                        : language === 'hi'
                        ? 'दोनों पक्षों द्वारा पुष्टीकृत'
                        : 'Mutually Confirmed Terms'}
                    </span>
                  </div>
                </>
              ) : (
                <div className="py-2 text-xs text-gray-500 space-y-2">
                  <p>
                    {language === 'ta'
                      ? 'தற்போது ஒப்பந்தம் எதுவும் இல்லை. வேலை தளம் சேரும் போது ஒப்பந்தம் உருவாகும்.'
                      : language === 'hi'
                      ? 'वर्तमान में कोई ठेकेदार समझौता नहीं है। व्यक्तिगत हाजिरी सीधे दर्ज कर सकते हैं।'
                      : 'No contractor agreement linked yet. You can still record personal daily attendance.'}
                  </p>
                  <button
                    onClick={() => setIsJoinModalOpen(true)}
                    className="text-xs font-bold text-[#05603A] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>
                      {language === 'ta' ? 'சைட் கோட் உள்ளிடவும் →' : language === 'hi' ? 'साइट कोड दर्ज करें →' : 'Enter Worksite Code →'}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Discrepancy Alert Card */}
            {discrepancy?.has_discrepancy && !isSettled ? (
              <div className="bg-amber-50 rounded-2xl p-5 border-2 border-amber-300 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5 text-amber-800" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-950">
                      {language === 'ta'
                        ? `சம்பள முரண்பாடு: ${formatRupees(discrepancy.net_discrepancy_paise)} வித்தியாசம்!`
                        : language === 'hi'
                        ? `मजदूरी विसंगति: ${formatRupees(discrepancy.net_discrepancy_paise)} का अंतर!`
                        : `Wage Discrepancy: ${formatRupees(discrepancy.net_discrepancy_paise)} difference!`}
                    </h3>
                    <p className="text-xs text-amber-900 mt-0.5 leading-relaxed">
                      {language === 'ta'
                        ? `${discrepancy.working_days_difference || 0} வேலை நாட்கள் முரண்பாடு உள்ளது.`
                        : language === 'hi'
                        ? `${discrepancy.working_days_difference || 0} कार्य दिवसों का अंतर मिला है।`
                        : `${discrepancy.working_days_difference || 0} working days difference detected.`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <Link href="/detective" className="text-xs font-bold text-[#0F2942] hover:underline">
                    {language === 'ta' ? 'ஆதாரங்களை பார்க்க →' : language === 'hi' ? 'सबूत देखें →' : 'View Detective →'}
                  </Link>
                  <Link
                    href="/reconciliation"
                    className="px-4 py-2 bg-[#05603A] hover:bg-[#077849] text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                  >
                    {language === 'ta' ? 'சமரசம் தொடங்கு' : language === 'hi' ? 'सुलह शुरू करें' : 'Start Mediation'}
                  </Link>
                </div>
              </div>
            ) : workerAttendance.length > 0 ? (
              <div className="bg-[#EBF6EE] rounded-2xl p-5 border border-emerald-300 flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-[#05603A] shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-[#05603A]">
                    {language === 'ta'
                      ? 'கணக்குகள் முழுமையாக பொருந்துகின்றன!'
                      : language === 'hi'
                      ? 'सभी रिकॉर्ड पूरी तरह मेल खाते हैं!'
                      : 'Records Fully Reconciled!'}
                  </h3>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {language === 'ta'
                      ? 'எந்தவித சம்பள முரண்பாடும் இல்லை.'
                      : language === 'hi'
                      ? 'कोई मजदूरी विवाद नहीं है।'
                      : 'No wage or attendance discrepancies found.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200 flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-gray-400 shrink-0" />
                <div>
                  <h3 className="text-sm font-bold text-gray-800">
                    {language === 'ta'
                      ? 'முரண்பாடுகள் இல்லை'
                      : language === 'hi'
                      ? 'शून्य विवाद'
                      : 'Zero Disputes'}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {language === 'ta'
                      ? 'வேலை பதிவுகளை துவங்க வாய்ஸ் பயன்படுத்தவும்.'
                      : language === 'hi'
                      ? 'काम रिकॉर्ड करने के लिए वॉयस का उपयोग करें।'
                      : 'Use voice to record your first day of work.'}
                  </p>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* FULL-WIDTH ITEMIZED ATTENDANCE TIMELINE */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-4">

          {/* Header & Filter Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
            <div>
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#05603A]" />
                <span>
                  {language === 'ta'
                    ? `தினசரி வருகைப் பதிவு (${workerAttendance.length} நாட்கள்)`
                    : language === 'hi'
                    ? `दैनिक हाजिरी रिकॉर्ड (${workerAttendance.length} दिन)`
                    : `Daily Attendance History (${workerAttendance.length} Days)`}
                </span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {language === 'ta'
                  ? 'தொழிலாளர் வாய்ஸ் பதிவு மற்றும் சைட் உறுதிப்படுத்தல்'
                  : language === 'hi'
                  ? 'श्रमिक वॉयस प्रविष्टि एवं साइट सत्यापन'
                  : 'Worker voice records and worksite ledger verification'}
              </p>
            </div>

            {workerAttendance.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <button
                  onClick={() => setAttendanceFilter('all')}
                  className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                    attendanceFilter === 'all'
                      ? 'bg-[#0F2942] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {wT.allFilter} ({workerAttendance.length})
                </button>

                {conflictedCount > 0 && (
                  <button
                    onClick={() => setAttendanceFilter('conflicted')}
                    className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                      attendanceFilter === 'conflicted'
                        ? 'bg-amber-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {wT.conflictedFilter} ({conflictedCount})
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Attendance Cards Grid or Clean Empty State */}
          {workerAttendance.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/60 flex flex-col items-center justify-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#05603A] flex items-center justify-center">
                <Calendar className="w-7 h-7" />
              </div>
              <div className="max-w-md space-y-1">
                <h4 className="text-base font-bold text-gray-900">
                  {language === 'ta'
                    ? 'இன்னும் வேலைப் பதிவுகள் எதுவும் இல்லை'
                    : language === 'hi'
                    ? 'अभी तक कोई हाजिरी दर्ज नहीं है'
                    : 'No Attendance Records Yet'}
                </h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {language === 'ta'
                    ? 'மைக்ரோஃபோன் பட்டனை அழுத்தி உங்கள் தினசரி வேலையை அல்லது முன்பணத்தைப் பதிவு செய்யுங்கள். காண்ட்ராக்டர் இல்லாமலும் சுயமாக பதிவு செய்யலாம்.'
                    : language === 'hi'
                    ? 'माइक्रोफ़ोन बटन दबाकर अपनी दैनिक हाजिरी या नकद अग्रिम दर्ज करें। ठेकेदार के बिना भी स्वतंत्र रिकॉर्ड रख सकते हैं।'
                    : 'Tap the microphone above to log today’s work or cash advance. You can track work independently without requiring contractor participation.'}
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleMicClick}
                  className="px-4 py-2 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>
                    {language === 'ta' ? 'பேசி பதிவு செய்' : language === 'hi' ? 'बोलकर दर्ज करें' : 'Record by Voice'}
                  </span>
                </button>
                <button
                  onClick={() => setIsJoinModalOpen(true)}
                  className="px-4 py-2 bg-white hover:bg-gray-100 border border-gray-300 text-gray-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Building className="w-3.5 h-3.5" />
                  <span>
                    {language === 'ta' ? 'சைட் சேர்' : language === 'hi' ? 'साइट से जुड़ें' : 'Join Worksite'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredAttendance.map((att: any) => {
                const isConflict = att.confirmation_status === 'disputed';
                return (
                  <div
                    key={att.id}
                    className={`p-3.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                      isConflict && !isSettled
                        ? 'bg-amber-50/70 border-amber-300 shadow-2xs'
                        : 'bg-white border-gray-200'
                    }`}
                  >
                    <div>
                      <span className="font-mono font-bold text-gray-900 block">{att.date}</span>
                      <span className="text-[11px] text-gray-500">
                        {att.hours_worked || 8}{' '}
                        {language === 'ta' ? 'மணி நேரம்' : language === 'hi' ? 'घंटे' : 'Hours'} •{' '}
                        {att.status === 'full'
                          ? language === 'ta'
                            ? 'முழு நாள்'
                            : language === 'hi'
                            ? 'पूरा दिन'
                            : 'Full Day'
                          : language === 'ta'
                          ? 'அரை நாள்'
                          : language === 'hi'
                          ? 'आधा दिन'
                          : 'Half Day'}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="font-bold text-gray-900 block">
                        ₹{(att.status === 'half' ? 400 : 800)}
                      </span>
                      {isConflict && !isSettled ? (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
                          {language === 'ta' ? 'முரண்பாடு' : language === 'hi' ? 'विवादित' : 'Disputed'}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-[#05603A] bg-[#EBF6EE] px-2 py-0.5 rounded-full inline-block mt-0.5">
                          {language === 'ta' ? 'உறுதியானது' : language === 'hi' ? 'पुष्टीकृत' : 'Confirmed'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* PROACTIVE WAGE PROTECTION AGENT */}
        <ProactiveWageProtectionAgent mode="worker" />

        {/* GOVERNMENT WELFARE & RIGHTS SERVICES */}
        <section id="welfare-centre" className="pt-2 scroll-mt-20">
          <GovernmentWelfareCentre
            mode="worker"
            onOpenVoiceAssistant={handleMicClick}
          />
        </section>

      </div>

      {/* JOIN WORKSITE MODAL (CODE, QR, VOICE) */}
      {isJoinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-[#05603A]" />
                <h3 className="font-sans font-black text-base text-[#0F2942]">
                  {language === 'ta'
                    ? 'வேலை தளத்தில் இணையுங்கள்'
                    : language === 'hi'
                    ? 'कार्य स्थल से जुड़ें'
                    : 'Join Worksite'}
                </h3>
              </div>
              <button
                onClick={() => setIsJoinModalOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* 3 Input Tabs: Code / QR / Voice */}
            <div className="grid grid-cols-3 gap-1 bg-gray-100 p-1 rounded-xl text-xs font-bold">
              <button
                onClick={() => setJoinTab('code')}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  joinTab === 'code' ? 'bg-white text-[#0F2942] shadow-xs' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {wT.enterCodeTab}
              </button>
              <button
                onClick={() => setJoinTab('qr')}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  joinTab === 'qr' ? 'bg-white text-[#0F2942] shadow-xs' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {wT.scanQrTab}
              </button>
              <button
                onClick={() => setJoinTab('voice')}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  joinTab === 'voice' ? 'bg-white text-[#0F2942] shadow-xs' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {wT.voiceTab}
              </button>
            </div>

            {/* TAB 1: CODE INPUT */}
            {joinTab === 'code' && (
              <div className="space-y-4 pt-1">
                <p className="text-xs text-gray-500">
                  {language === 'ta'
                    ? 'காண்ட்ராக்டர் வழங்கிய 6 இலக்க சைட் குறியீட்டை உள்ளிடவும்.'
                    : language === 'hi'
                    ? 'ठेकेदार द्वारा दिया गया 6-अंकीय साइट कोड दर्ज करें।'
                    : 'Enter the 6-character code given by your contractor.'}
                </p>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    placeholder="e.g. METRO4"
                    maxLength={10}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl text-center text-xl font-mono font-bold tracking-widest text-[#0F2942] focus:outline-none focus:border-[#05603A] focus:bg-white transition-all uppercase"
                  />
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setJoinCodeInput('METRO4')}
                      className="text-[11px] font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-md"
                    >
                      Demo: METRO4
                    </button>
                    <button
                      type="button"
                      onClick={() => setJoinCodeInput('VELA02')}
                      className="text-[11px] font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-md"
                    >
                      Demo: VELA02
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => handleJoinByCode()}
                  disabled={isSubmittingJoin || !joinCodeInput.trim()}
                  className="w-full py-3 bg-[#05603A] hover:bg-[#077849] disabled:bg-gray-300 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmittingJoin ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {language === 'ta'
                          ? 'இணைய கோரிக்கை அனுப்பு'
                          : language === 'hi'
                          ? 'जुड़ने का अनुरोध भेजें'
                          : 'Submit Join Request'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* TAB 2: QR CODE SCAN */}
            {joinTab === 'qr' && (
              <div className="space-y-4 pt-1 text-center">
                <p className="text-xs text-gray-500">
                  {language === 'ta'
                    ? 'சைட் போர்டில் உள்ள QR குறியீட்டை ஸ்கேன் செய்யவும்.'
                    : language === 'hi'
                    ? 'साइट बोर्ड पर प्रदर्शित QR कोड को स्कैन करें।'
                    : 'Scan the worksite QR code shown on the site poster or contractor device.'}
                </p>

                <div className="relative mx-auto w-48 h-48 bg-gray-100 rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center overflow-hidden">
                  {qrScanning ? (
                    <div className="space-y-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#05603A] mx-auto" />
                      <span className="text-[10px] font-bold text-[#05603A] block">Scanning QR Code...</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <QrCode className="w-16 h-16 text-gray-400 mx-auto" />
                      <span className="text-[10px] text-gray-400 font-bold block">Camera QR Viewfinder</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] text-gray-400 block">Tap to simulate poster scan:</span>
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => handleSimulateQrScan('METRO4')}
                      disabled={qrScanning}
                      className="px-3 py-1.5 bg-[#0F2942] text-[#E6C687] text-xs font-bold rounded-lg hover:bg-[#1a3d60] transition-colors"
                    >
                      Scan Metro Sector 4
                    </button>
                    <button
                      onClick={() => handleSimulateQrScan('VELA02')}
                      disabled={qrScanning}
                      className="px-3 py-1.5 bg-[#05603A] text-white text-xs font-bold rounded-lg hover:bg-[#077849] transition-colors"
                    >
                      Scan Velachery Block C
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: VOICE JOIN */}
            {joinTab === 'voice' && (
              <div className="space-y-4 pt-1 text-center">
                <p className="text-xs text-gray-500">
                  {language === 'ta'
                    ? 'குரல் வழியாக சைட் குறியீட்டை சொல்லவும்.'
                    : language === 'hi'
                    ? 'वॉयस द्वारा साइट कोड बोलें।'
                    : 'Speak the worksite join code in your preferred language.'}
                </p>

                <div className="py-4">
                  <button
                    onClick={() => {
                      setIsJoinModalOpen(false);
                      setIsVoiceOpen(true);
                    }}
                    className="w-16 h-16 mx-auto rounded-full bg-[#05603A] hover:bg-[#077849] text-white flex items-center justify-center shadow-lg transition-all cursor-pointer"
                  >
                    <Mic className="w-7 h-7" />
                  </button>
                </div>

                <p className="text-xs text-gray-400">
                  &ldquo;METRO4 சைட் சேர விரும்புகிறேன்&rdquo; or &ldquo;Join worksite METRO4&rdquo;
                </p>
              </div>
            )}

          </div>
        </div>
      )}

      {/* VOICE ASSISTANT MODAL */}
      <VoiceAssistantModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        defaultLanguage={language === 'hi' ? 'hi-IN' : language === 'ta' ? 'ta-IN' : 'en-IN'}
        onActionConfirmed={async () => {
          fetchSummary();
        }}
      />
    </AppLayout>
  );
}
