'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { translations } from '@/lib/i18n/translations';
import { useAuth } from '@/components/AuthProvider';
import { formatRupees } from '@/lib/finance/calculator';
import { ContractorAssistantPanel } from '@/components/ContractorAssistantPanel';
import { GovernmentWelfareCentre } from '@/components/GovernmentWelfareCentre';
import { VoiceTranslatorCard } from '@/components/VoiceTranslatorCard';
import { ProactiveWageProtectionAgent } from '@/components/ProactiveWageProtectionAgent';
import {
  HardHat,
  Users,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Scale,
  Search,
  FileSpreadsheet,
  Plus,
  ArrowRight,
  ShieldCheck,
  Building,
  RotateCcw,
  LayoutDashboard,
  Clock,
  IndianRupee,
  FileText,
  Settings,
  HelpCircle,
  Bell,
  TrendingUp,
  QrCode,
  Copy,
  Check,
  RefreshCw,
  XCircle,
  CheckCircle,
  MapPin,
  Share2,
  Sparkles,
  Mic,
  Printer,
  Landmark,
} from 'lucide-react';

interface Worksite {
  id: string;
  contractor_id: string;
  name: string;
  location: string;
  join_code: string;
  is_active: boolean;
  daily_wage_paise: number;
  standard_hours: number;
  payment_frequency: string;
  total_workers_count?: number;
  created_at: string;
}

interface JoiningRequest {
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
}

export default function ContractorPortalPage() {
  const { language, t } = useLanguage();
  const cT = (t as any)?.contractor || (translations as any)[language]?.contractor || translations.en.contractor;
  const { contractorId, userId, userName, isDemoMode, isLoading: authLoading } = useAuth();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'assistant' | 'worksites' | 'requests' | 'welfare'>('overview');
  const [worksites, setWorksites] = useState<Worksite[]>([]);
  const [requests, setRequests] = useState<JoiningRequest[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Worksite creation modal state
  const [isCreateSiteOpen, setIsCreateSiteOpen] = useState(false);
  const [newSiteName, setNewSiteName] = useState('');
  const [newSiteLocation, setNewSiteLocation] = useState('');
  const [newSiteWage, setNewSiteWage] = useState(800);
  const [newSiteHours, setNewSiteHours] = useState(8);
  const [newSiteFreq, setNewSiteFreq] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  // QR modal state
  const [selectedQrSite, setSelectedQrSite] = useState<Worksite | null>(null);

  const hasRealIdentity = Boolean(
    contractorId ||
      userId ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('kural_contractor_id') || localStorage.getItem('kural_clerk_id')
        : '')
  );

  const effectiveContractorId = (isDemoMode && !hasRealIdentity)
    ? 'cnt_sharma_001'
    : contractorId ||
      userId ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('kural_contractor_id') || localStorage.getItem('kural_clerk_id')
        : '') ||
      '';

  const effectiveCompanyName = (isDemoMode && !hasRealIdentity)
    ? 'Sharma Construction (Rajesh Sharma)'
    : userName ||
      (typeof window !== 'undefined' ? localStorage.getItem('kural_user_name') : '') ||
      'Contractor Portal';

  const companyInitials = effectiveCompanyName
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'CP';

  const fetchSummary = useCallback(async () => {
    if (!effectiveContractorId) {
      setLoading(false);
      return;
    }

    try {
      const isDemo = isDemoMode || effectiveContractorId === 'cnt_sharma_001';
      const endpoints = [
        isDemo
          ? fetch('/api/db/summary?workerId=wkr_ravi_001')
          : Promise.resolve({ json: async () => ({ success: true, data: null }) }),
        fetch(`/api/contractor/worksites?contractor_id=${effectiveContractorId}`),
        fetch(`/api/contractor/requests?contractor_id=${effectiveContractorId}`),
      ];

      const [sumRes, siteRes, reqRes] = await Promise.all(endpoints);

      const sumJson = await sumRes.json();
      const siteJson = await (siteRes as Response).json();
      const reqJson = await (reqRes as Response).json();

      if (sumJson.success) setData(sumJson.data);
      if (siteJson.success) setWorksites(siteJson.worksites || []);
      if (reqJson.success) setRequests(reqJson.requests || []);
    } catch (e) {
      console.error('Failed to load contractor data:', e);
    } finally {
      setLoading(false);
    }
  }, [effectiveContractorId, isDemoMode]);

  useEffect(() => {
    if (!authLoading) {
      fetchSummary();
    }
    const handleDbUpdate = () => fetchSummary();
    window.addEventListener('kural:db-updated', handleDbUpdate);
    return () => window.removeEventListener('kural:db-updated', handleDbUpdate);
  }, [authLoading, fetchSummary]);

  const handleResetDemo = async () => {
    try {
      await fetch('/api/db/reset', { method: 'POST' });
      showToast('Demo dataset reset to baseline state!');
      fetchSummary();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('kural:db-updated'));
      }
    } catch (e) {
      console.error('Reset error:', e);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    showToast(`Code ${text} copied to clipboard!`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCreateWorksite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/contractor/worksites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractor_id: effectiveContractorId || `cnt_${Date.now()}`,
          name: newSiteName,
          location: newSiteLocation,
          daily_wage_rupees: Number(newSiteWage),
          standard_hours: Number(newSiteHours),
          payment_frequency: newSiteFreq,
        }),
      });

      const json = await res.json();
      if (json.success) {
        showToast(json.message);
        setIsCreateSiteOpen(false);
        setNewSiteName('');
        setNewSiteLocation('');
        fetchSummary();
        if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('kural:db-updated'));
      } else {
        showToast(json.error || 'Failed to create worksite');
      }
    } catch (e) {
      showToast('Network error creating worksite');
    }
  };

  const handleRegenerateCode = async (worksiteId: string) => {
    try {
      const res = await fetch('/api/contractor/worksites', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ worksite_id: worksiteId, action: 'regenerate_code' }),
      });
      const json = await res.json();
      if (json.success) {
        showToast(`New code generated: ${json.worksite.join_code}`);
        fetchSummary();
        if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('kural:db-updated'));
      }
    } catch (e) {
      showToast('Failed to regenerate code');
    }
  };

  const handleToggleStatus = async (worksiteId: string, currentStatus: boolean) => {
    try {
      const res = await fetch('/api/contractor/worksites', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ worksite_id: worksiteId, action: 'toggle_status', is_active: !currentStatus }),
      });
      const json = await res.json();
      if (json.success) {
        showToast(`Worksite status updated to ${!currentStatus ? 'Active' : 'Paused'}`);
        fetchSummary();
        if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('kural:db-updated'));
      }
    } catch (e) {
      showToast('Failed to update status');
    }
  };

  const handleRequestAction = async (requestId: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch('/api/contractor/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id: requestId, action }),
      });
      const json = await res.json();
      if (json.success) {
        showToast(json.message);
        fetchSummary();
        if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('kural:db-updated'));
      } else {
        showToast(json.error || 'Failed to process request');
      }
    } catch (e) {
      showToast('Network error processing request');
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-[#FBFDFB] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#05603A]"></div>
          <span className="text-xs font-bold text-gray-500">
            {language === 'ta' ? 'விவரங்கள் ஏற்றப்படுகின்றன...' : language === 'hi' ? 'डेटा लोड हो रहा है...' : 'Loading Contractor Portal...'}
          </span>
        </div>
      </div>
    );
  }

  // Dynamic calculations
  const approvedRequests = requests.filter((r) => r.status === 'approved');
  const pendingRequestsCount = requests.filter((r) => r.status === 'pending').length;

  const totalWorkforceCount = isDemoMode
    ? 32
    : worksites.reduce((acc, w) => acc + (w.total_workers_count || 0), 0) || approvedRequests.length;

  const todayAttendanceCount = isDemoMode ? 28 : approvedRequests.length > 0 ? approvedRequests.length : 0;

  const monthlyPayrollPaise = isDemoMode
    ? 25600000
    : worksites.reduce((acc, w) => acc + (w.daily_wage_paise || 80000) * (w.total_workers_count || 0) * 26, 0);

  const discrepanciesCount = isDemoMode ? 1 : 0;

  return (
    <AppLayout onResetDemo={isDemoMode ? handleResetDemo : undefined}>
      {toastMessage && (
        <div className="fixed top-24 right-4 z-50 bg-[#05603A] text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold animate-in slide-in-from-top-2 border border-emerald-400">
          {toastMessage}
        </div>
      )}

      {/* FULL CONTAINER */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* Top Header Card */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#0F2942] border border-white/10 text-[#E6C687] flex items-center justify-center font-black text-lg shrink-0">
              {companyInitials}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#EBF6EE] text-[#05603A] border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  {cT.title}
                </span>
                <span className="text-[10px] font-bold text-gray-400 font-mono">
                  ID: {effectiveContractorId}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
                {effectiveCompanyName}
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                {cT.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              onClick={() => setActiveTab('assistant')}
              className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>{cT.assistantBtn}</span>
            </button>

            {discrepanciesCount > 0 ? (
              <>
                <Link
                  href="/detective"
                  className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>{discrepanciesCount} {cT.discrepancyFound}</span>
                </Link>
                <Link
                  href="/reconciliation"
                  className="px-4 py-2 bg-[#05603A] hover:bg-[#077849] text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>{cT.reviewDisputeBtn}</span>
                </Link>
              </>
            ) : (
              <div className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{cT.zeroDisputes}</span>
              </div>
            )}
          </div>
        </div>

        {/* REAL-TIME VOICE TRANSLATOR (TAMIL WORKER <-> HINDI CONTRACTOR) */}
        <VoiceTranslatorCard speakerMode="contractor" />

        {/* Tab Navigation Navigation Bar */}
        <div className="flex border-b border-gray-200 gap-2 sm:gap-6 bg-white px-4 pt-2 rounded-t-2xl shadow-xs overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-[#05603A] text-[#05603A]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>{cT.overviewTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('assistant')}
            className={`py-3 px-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'assistant'
                ? 'border-[#05603A] text-[#05603A]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>{cT.assistantTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('worksites')}
            className={`py-3 px-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'worksites'
                ? 'border-[#05603A] text-[#05603A]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>{cT.worksitesTab}</span>
            <span className="bg-gray-100 text-gray-700 text-[10px] px-2 py-0.5 rounded-full font-mono">
              {worksites.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('requests')}
            className={`py-3 px-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'requests'
                ? 'border-[#05603A] text-[#05603A]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{cT.requestsTab}</span>
            {pendingRequestsCount > 0 ? (
              <span className="bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                {pendingRequestsCount} {cT.pendingStatus}
              </span>
            ) : (
              <span className="bg-gray-100 text-gray-600 text-[10px] px-2 py-0.5 rounded-full font-mono">
                {requests.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('welfare')}
            className={`py-3 px-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'welfare'
                ? 'border-[#05603A] text-[#05603A]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Landmark className="w-4 h-4 text-emerald-600" />
            <span>{cT.welfareTab || (language === 'ta' ? 'அரசு நலத்திட்டங்கள் & விதிகள்' : language === 'hi' ? 'सरकारी योजनाएं एवं अनुपालन' : 'Government Welfare & Compliance')}</span>
          </button>
        </div>

        {/* =========================================================================
            TAB 1: OVERVIEW & MUSTER ROLL
            ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* 4 TOP KPI METRIC CARDS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-xs font-bold">{cT.totalWorkforce}</span>
                  <div className="w-8 h-8 rounded-lg bg-[#EBF6EE] text-[#05603A] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <span className="text-2xl sm:text-3xl font-black text-gray-900 block">
                  {totalWorkforceCount}
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-xs font-bold">{cT.todayPresent}</span>
                  <div className="w-8 h-8 rounded-lg bg-[#EBF6EE] text-[#05603A] flex items-center justify-center">
                    <Building className="w-4 h-4" />
                  </div>
                </div>
                <span className="text-2xl sm:text-3xl font-black text-gray-900 block">
                  {todayAttendanceCount}
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-xs font-bold">{cT.estimatedPayroll}</span>
                  <div className="w-8 h-8 rounded-lg bg-[#EBF6EE] text-[#05603A] flex items-center justify-center">
                    <IndianRupee className="w-4 h-4" />
                  </div>
                </div>
                <span className="text-2xl sm:text-3xl font-black text-gray-900 block">
                  {formatRupees(monthlyPayrollPaise)}
                </span>
              </div>

              <div className={`p-5 rounded-2xl border shadow-2xs space-y-2 ${
                discrepanciesCount > 0 ? 'bg-amber-50 border-amber-300' : 'bg-white border-gray-200'
              }`}>
                <div className="flex items-center justify-between text-gray-500">
                  <span className="text-xs font-bold">{cT.activeDisputes}</span>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    discrepanciesCount > 0 ? 'bg-amber-200 text-amber-900' : 'bg-emerald-50 text-[#05603A]'
                  }`}>
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                </div>
                <span className={`text-2xl sm:text-3xl font-black block ${
                  discrepanciesCount > 0 ? 'text-amber-950' : 'text-gray-900'
                }`}>
                  {discrepanciesCount} {discrepanciesCount === 0 ? cT.noDisputesBadge : cT.disputeCases}
                </span>
              </div>
            </div>

            {/* If new contractor with 0 worksites: Clean onboarding CTA card */}
            {worksites.length === 0 && (
              <div className="bg-white rounded-2xl p-8 border-2 border-dashed border-gray-200 text-center flex flex-col items-center justify-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#05603A] flex items-center justify-center">
                  <Building className="w-7 h-7" />
                </div>
                <div className="max-w-md space-y-1">
                  <h3 className="text-base font-bold text-gray-900">
                    {cT.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {cT.subtitle}
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateSiteOpen(true)}
                  className="px-5 py-2.5 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-emerald-200" />
                  <span>{cT.createSiteBtn}</span>
                </button>
              </div>
            )}

            {/* Dual Ledger Comparison Card (shown in demo mode or when disputes exist) */}
            {isDemoMode && (
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                      <Scale className="w-4 h-4 text-[#05603A]" />
                      Dual-Ledger Comparison (Worker Voice Claim vs Contractor Muster Roll)
                    </h3>
                    <p className="text-xs text-gray-500">Autonomous comparison between worker log and site supervisor muster</p>
                  </div>
                  <Link
                    href="/detective"
                    className="px-3.5 py-1.5 bg-[#05603A] hover:bg-[#077849] text-white rounded-lg text-xs font-bold transition-all w-fit"
                  >
                    View Evidence →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#EBF6EE] border border-emerald-200 space-y-1 text-xs">
                    <span className="font-bold text-[#05603A] block">Worker Claim (Ravi):</span>
                    <span className="text-lg font-black text-[#05603A]">15 Days (₹12,000)</span>
                    <span className="text-[11px] text-gray-600 block">Net Pending: ₹7,000</span>
                  </div>

                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1 text-xs">
                    <span className="font-bold text-gray-700 block">Contractor Log:</span>
                    <span className="text-lg font-black text-gray-900">13 Days (₹10,400)</span>
                    <span className="text-[11px] text-gray-600 block">Net Pending: ₹5,400</span>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 space-y-1 text-xs">
                    <span className="font-bold text-amber-900 block">Discrepancy:</span>
                    <span className="text-lg font-black text-red-700">2 Days = ₹1,600</span>
                    <span className="text-[11px] text-amber-800 font-bold block">Missing: Nov 24 & Nov 25</span>
                  </div>
                </div>
              </div>
            )}

            {/* PROACTIVE WAGE PROTECTION AGENT */}
            <ProactiveWageProtectionAgent mode="contractor" />

            {/* AI Voice & Text Quick Banner */}
            <div className="bg-gradient-to-r from-[#0F2942] to-[#05603A] text-white p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-[#E6C687] shrink-0 border border-white/10">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm sm:text-base text-white">Multimodal Voice & Text AI Assistant</h3>
                    <span className="text-[10px] uppercase font-bold tracking-wider bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 px-2 py-0.5 rounded-full">
                      Sarvam AI + Groq
                    </span>
                  </div>
                  <p className="text-xs text-white/80 mt-0.5">
                    Speak or type multi-action commands like &ldquo;Mark attendance and record advance&rdquo; in Tamil, Hindi, or English.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('assistant')}
                className="px-4 py-2.5 bg-[#E6C687] hover:bg-[#d8b570] active:scale-95 text-[#0F2942] rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 cursor-pointer shadow-md"
              >
                <Mic className="w-4 h-4 text-[#0F2942]" />
                <span>Open Assistant</span>
              </button>
            </div>

            {/* Government Schemes & Statutory Compliance Banner */}
            <div className="bg-linear-to-r from-emerald-50 via-teal-50 to-blue-50 border border-emerald-200 p-5 rounded-2xl shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#05603A] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Landmark className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm sm:text-base text-gray-900">
                      {language === 'ta' ? 'அரசு நலத்திட்டங்கள் & சட்டப்பூர்வ விதிகள்' : language === 'hi' ? 'सरकारी कल्याणकारी योजनाएं एवं वैधानिक अनुपालन' : 'Government Welfare & Statutory Compliance'}
                    </h3>
                    <span className="text-[10px] uppercase font-bold tracking-wider bg-emerald-100 text-[#05603A] border border-emerald-300 px-2 py-0.5 rounded-full">
                      BOCW • e-Shram • SAMADHAN
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {language === 'ta'
                      ? 'அரசு குறைந்தபட்ச கூலி அறிவிப்புகள், e-Shram பதிவு, விபத்து இழப்பீடு வழிகாட்டுதல் மற்றும் தொழிலாளர் நல வாரிய நன்மைகள்.'
                      : language === 'hi'
                      ? 'सरकारी न्यूनतम मजदूरी अधिसूचना, e-Shram श्रमिक सत्यापन, दुर्घटना मुआवजा एवं कल्याण बोर्ड नियम।'
                      : 'Statutory minimum wage notifications, e-Shram worker verification, accident compensation protocol, and BOCW welfare.'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('welfare')}
                className="px-4 py-2.5 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer shadow-xs"
              >
                <span>{language === 'ta' ? 'திட்டங்களை காண்க' : language === 'hi' ? 'अनुपालन देखें' : 'View Welfare Hub'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB: MULTIMODAL AI VOICE & TEXT ASSISTANT
            ========================================================================= */}
        {activeTab === 'assistant' && (
          <div className="space-y-6">
            <ContractorAssistantPanel onRefreshDashboard={fetchSummary} />
          </div>
        )}

        {/* =========================================================================
            TAB 2: WORKSITES & QR CODES
            ========================================================================= */}
        {activeTab === 'worksites' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-gray-900">{cT.worksitesTab}</h2>
                <p className="text-xs text-gray-500">{cT.subtitle}</p>
              </div>

              <button
                onClick={() => setIsCreateSiteOpen(true)}
                className="px-4 py-2.5 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-all cursor-pointer w-fit"
              >
                <Plus className="w-4 h-4 text-emerald-200" />
                <span>{cT.createSiteBtn}</span>
              </button>
            </div>

            {/* Worksites Grid or Empty State */}
            {worksites.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-gray-200 flex flex-col items-center justify-center space-y-3">
                <Building className="w-12 h-12 text-gray-300" />
                <h3 className="text-sm font-bold text-gray-800">{cT.noWorkersYet}</h3>
                <p className="text-xs text-gray-500 max-w-sm">
                  {cT.subtitle}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {worksites.map((site) => (
                  <div
                    key={site.id}
                    className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs hover:border-[#05603A]/50 transition-all space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${site.is_active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                            {site.is_active ? cT.activeSite : cT.inactiveSite}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-gray-900 mt-1">{site.name}</h3>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" />
                          <span>{site.location}</span>
                        </p>
                      </div>

                      <button
                        onClick={() => handleToggleStatus(site.id, site.is_active)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                          site.is_active
                            ? 'border-gray-200 text-gray-600 hover:bg-gray-100'
                            : 'border-emerald-200 bg-emerald-50 text-[#05603A]'
                        }`}
                      >
                        {site.is_active ? cT.inactiveSite : cT.activeSite}
                      </button>
                    </div>

                    {/* Wage Terms Grid */}
                    <div className="grid grid-cols-3 gap-2 p-3 bg-gray-50 rounded-xl text-xs">
                      <div>
                        <span className="text-[10px] text-gray-500 block">{cT.wageLabel}</span>
                        <span className="font-bold text-gray-900">₹{site.daily_wage_paise / 100}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-500 block">{cT.hoursLabel}</span>
                        <span className="font-bold text-gray-900">{site.standard_hours}h</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-500 block">{cT.workersCount}</span>
                        <span className="font-bold text-emerald-700">{site.total_workers_count || 0}</span>
                      </div>
                    </div>

                    {/* Joining Code & QR Action Bar */}
                    <div className="p-3 bg-[#FAF8F2] rounded-xl border border-[#D8D2C4] flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                          {cT.siteCodeLabel}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono font-black text-lg tracking-wider text-[#0F2942]">
                            {site.join_code}
                          </span>
                          <button
                            onClick={() => copyToClipboard(site.join_code)}
                            title={cT.copyCodeBtn}
                            className="p-1 text-gray-500 hover:text-gray-900 rounded cursor-pointer"
                          >
                            {copiedCode === site.join_code ? (
                              <Check className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleRegenerateCode(site.id)}
                          title={cT.regenerateBtn}
                          className="p-2 text-gray-500 hover:text-[#0F2942] hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setSelectedQrSite(site)}
                          className="px-3 py-1.5 bg-[#0F2942] hover:bg-[#1a3d60] active:scale-95 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5 text-[#E6C687]" />
                          <span>QR</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 3: WORKER JOINING REQUESTS
            ========================================================================= */}
        {activeTab === 'requests' && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">{cT.workerRequestsTitle}</h2>
                <p className="text-xs text-gray-500">{cT.subtitle}</p>
              </div>
              <span className="text-xs font-bold bg-[#EBF6EE] text-[#05603A] px-3 py-1 rounded-full border border-emerald-200">
                {pendingRequestsCount} {cT.pendingStatus}
              </span>
            </div>

            {requests.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-xs">
                {cT.noRequestsYet}
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 text-[#0F2942] flex items-center justify-center font-bold text-sm shrink-0">
                        {req.worker_name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-gray-900">{req.worker_name}</h4>
                          <span className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-medium">
                            {req.occupation}
                          </span>
                          <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-bold uppercase">
                            {req.method}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {req.worker_phone} • {req.worksite_name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      {req.status === 'pending' ? (
                        <>
                          <button
                            onClick={() => handleRequestAction(req.id, 'approve')}
                            className="px-3.5 py-1.5 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>{cT.approveBtn}</span>
                          </button>
                          <button
                            onClick={() => handleRequestAction(req.id, 'reject')}
                            className="px-3 py-1.5 bg-gray-100 hover:bg-red-50 hover:text-red-700 text-gray-600 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                          >
                            <span>{cT.rejectBtn}</span>
                          </button>
                        </>
                      ) : req.status === 'approved' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{cT.approvedStatus}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-50 border border-red-200 px-3 py-1 rounded-full">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{cT.rejectedStatus}</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 5: GOVERNMENT WELFARE & STATUTORY COMPLIANCE
            ========================================================================= */}
        {activeTab === 'welfare' && (
          <div className="space-y-6">
            <GovernmentWelfareCentre
              mode="contractor"
              onOpenVoiceAssistant={() => setActiveTab('assistant')}
            />
          </div>
        )}

      </div>

      {/* CREATE WORKSITE MODAL */}
      {isCreateSiteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-[#05603A]" />
                <h3 className="font-sans font-black text-base text-[#0F2942]">{cT.createModalTitle}</h3>
              </div>
              <button
                onClick={() => setIsCreateSiteOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateWorksite} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">{cT.siteNameField}</label>
                <input
                  type="text"
                  required
                  placeholder={cT.siteNameField}
                  value={newSiteName}
                  onChange={(e) => setNewSiteName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#05603A]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">{cT.locationField}</label>
                <input
                  type="text"
                  required
                  placeholder={cT.locationField}
                  value={newSiteLocation}
                  onChange={(e) => setNewSiteLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#05603A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">{cT.dailyWageField}</label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    required
                    value={newSiteWage}
                    onChange={(e) => setNewSiteWage(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#05603A]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">{cT.standardHoursField}</label>
                  <input
                    type="number"
                    min="4"
                    max="16"
                    required
                    value={newSiteHours}
                    onChange={(e) => setNewSiteHours(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#05603A]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">{cT.paymentFreqLabel}</label>
                <select
                  value={newSiteFreq}
                  onChange={(e) => setNewSiteFreq(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#05603A]"
                >
                  <option value="monthly">{cT.freqMonthly}</option>
                  <option value="weekly">{cT.freqWeekly}</option>
                  <option value="daily">{cT.freqDaily}</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateSiteOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-100"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#05603A] hover:bg-[#077849] text-white text-xs font-bold shadow-xs transition-colors"
                >
                  {cT.createSubmitBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR CODE MODAL FOR POSTER / SHARING */}
      {selectedQrSite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-200 space-y-5 text-center">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <span className="text-xs font-bold uppercase tracking-wider text-[#05603A]">
                {cT.qrModalTitle}
              </span>
              <button
                onClick={() => setSelectedQrSite(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="font-sans font-black text-lg text-gray-900">{selectedQrSite.name}</h3>
              <p className="text-xs text-gray-500">{selectedQrSite.location}</p>
            </div>

            {/* Simulated High-Res QR Card */}
            <div className="p-6 bg-white border-2 border-gray-900 rounded-2xl mx-auto w-fit shadow-md space-y-3">
              <div className="w-44 h-44 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center relative overflow-hidden">
                <QrCode className="w-36 h-36 text-[#0F2942]" />
                <div className="absolute inset-x-0 bottom-1 text-[9px] font-mono font-black text-center bg-white/90 py-0.5">
                  {selectedQrSite.join_code}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-2 space-y-0.5 text-left">
                <div className="text-[10px] text-gray-500 flex justify-between">
                  <span>{cT.wageLabel}:</span>
                  <span className="font-bold text-gray-900">₹{selectedQrSite.daily_wage_paise / 100} / {language === 'ta' ? 'நாள்' : language === 'hi' ? 'दिन' : 'Day'}</span>
                </div>
                <div className="text-[10px] text-gray-500 flex justify-between">
                  <span>{cT.hoursLabel}:</span>
                  <span className="font-bold text-gray-900">{selectedQrSite.standard_hours}h</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-700 block">
                {cT.siteCodeLabel}: <span className="font-mono text-base font-black text-[#05603A]">{selectedQrSite.join_code}</span>
              </span>
              <p className="text-[11px] text-gray-400">
                {cT.qrModalSub}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  copyToClipboard(selectedQrSite.join_code);
                  setSelectedQrSite(null);
                }}
                className="flex-1 py-2.5 bg-[#05603A] hover:bg-[#077849] text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
              >
                {cT.copyCodeBtn}
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{cT.printQrBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </AppLayout>
  );
}
