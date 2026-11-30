'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { translations } from '@/lib/i18n/translations';
import { useAuth } from '@/components/AuthProvider';
import { formatRupees } from '@/lib/finance/calculator';
import {
  BadgeCheck,
  Building,
  Clock,
  FileText,
  Download,
  Share2,
  HardHat,
  CheckCircle2,
  Printer,
  Calendar,
  Sparkles,
  MapPin,
  Star,
  User,
} from 'lucide-react';

export default function DigitalWorkPassportPage() {
  const { language, t } = useLanguage();
  const pT = (t as any)?.passport || (translations as any)[language]?.passport || translations.en.passport;
  const { workerId, userName, isDemoMode } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'history' | 'summary' | 'skills'>('history');

  const targetWorkerId = isDemoMode
    ? 'wkr_ravi_001'
    : workerId ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('kural_worker_id') || localStorage.getItem('kural_clerk_id')
        : '') ||
      'wkr_ravi_001';

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`/api/db/summary?workerId=${targetWorkerId}`);
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      } catch (e) {
        console.error('Failed to load passport:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [targetWorkerId]);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: 'Ravi Kumar - KURAL WORK Digital Work Passport',
        text: 'Attested informal construction worker profile with verified attendance records.',
        url: window.location.href,
      }).catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      alert('Work Passport link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBFDFB] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#05603A]"></div>
      </div>
    );
  }

  const effectiveName = isDemoMode ? 'Ravi Kumar' : (userName || data?.workerProfile?.name || 'Worker User');
  const profile = {
    name: effectiveName,
    phone: data?.workerProfile?.phone || (isDemoMode ? '+91 98765 43210' : ''),
    primary_trade: data?.workerProfile?.occupation || (isDemoMode ? 'Mason & Construction Specialist' : 'General Construction Worker'),
    languages: isDemoMode ? ['Tamil', 'Basic Hindi'] : ['Multilingual'],
    skills: data?.workerProfile?.skills || (isDemoMode ? ['Bricklaying & Masonry', 'Cement Plastering', 'Concrete Mixing', 'Tile & Granite Laying', 'Foundation Work'] : ['General Construction']),
    experience_years: isDemoMode ? 6 : 1,
  };

  const workerSummary = data?.workerSummary || {
    gross_earnings_paise: 0,
    total_advances_paise: 0,
    outstanding_wages_paise: 0,
    total_working_days: 0,
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        
        {/* TOP HEADER */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#EBF6EE] text-[#05603A] border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {pT.title}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
              {pT.title}
            </h1>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              {pT.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-[#05603A] hover:bg-[#077849] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{language === 'ta' ? 'அச்சிடு' : language === 'hi' ? 'प्रिंट करें' : 'Print Passport'}</span>
            </button>
          </div>
        </div>

        {/* WORKER DIGITAL SMART CARD */}
        <div className="bg-gradient-to-br from-[#0F2942] via-[#163859] to-[#0A1D30] rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden border border-[#C5A059]/40">
          
          <div className="relative z-10 space-y-6">
            {/* Header: Name & Designation */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/10 pb-4 gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-white/10 border border-white/20 text-[#E6C687] flex items-center justify-center shadow-inner shrink-0">
                  <HardHat className="w-7 h-7 text-[#E6C687]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-black text-white">
                      Ravi Kumar
                    </h2>
                    <span className="bg-[#EBF6EE] text-[#05603A] text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ✓ Verified Voice Profile
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 font-medium mt-0.5">
                    Mason & Construction Worker • ID: <span className="font-mono text-[#E6C687]">KW-WKR-0881</span>
                  </p>
                </div>
              </div>

              {/* Verified Badge */}
              <div className="bg-white/10 backdrop-blur px-3 py-1.5 rounded-xl border border-white/15 text-right text-xs">
                <span className="text-[10px] text-gray-300 block">Cycle</span>
                <span className="font-bold text-white">Nov 2026 - Current</span>
              </div>
            </div>

            {/* Core Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">Attested Mandays</span>
                <span className="text-lg font-black text-white mt-0.5 block">
                  {workerSummary?.total_working_days || 15} Days
                </span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">Agreed Daily Wage</span>
                <span className="text-lg font-black text-white mt-0.5 block">
                  ₹800 / day
                </span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">Fidelity Rating</span>
                <span className="text-lg font-black text-[#E6C687] mt-0.5 block flex items-center gap-1">
                  5.0 <Star className="w-3.5 h-3.5 fill-[#E6C687]" />
                </span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">Agreement Mode</span>
                <span className="text-xs font-black text-emerald-300 mt-1 block uppercase">
                  Voice Locked
                </span>
              </div>
            </div>

            {/* Trade Competencies */}
            <div>
              <span className="text-[10px] font-bold text-[#E6C687] uppercase tracking-wider block mb-2">
                Certified Trade Competencies:
              </span>
              <div className="flex flex-wrap gap-2">
                {profile?.skills.map((skill: string, i: number) => (
                  <span
                    key={i}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/10 text-white border border-white/15"
                  >
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom Ribbon */}
            <div className="pt-3 border-t border-white/10 text-[10px] text-gray-400 flex flex-wrap justify-between items-center gap-2">
              <span>Independent Worker Credential • Self-Owned Ledger</span>
              <span className="text-[#E6C687] font-semibold">Verified on KURAL WORK Engine</span>
            </div>
          </div>
        </div>

        {/* WORK HISTORY SCHEDULE */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-sm text-gray-900">
              Verified Worksite History (2 Worksites on Record)
            </h3>
            <span className="text-xs text-[#05603A] font-bold">41 Total Days Logged</span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Project 1 */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#05603A] inline-block" />
                  <span className="font-bold text-sm text-gray-900">Sector 4 Metro Line Project</span>
                </div>
                <p className="text-gray-500 mt-0.5">
                  Employer: Sharma Construction • Mason (Construction) • 11-Nov-2026 to 25-Nov-2026
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="font-bold text-[#05603A] text-sm block">₹800/day</span>
                <span className="bg-[#EBF6EE] text-[#05603A] px-2.5 py-0.5 rounded text-[11px] font-bold border border-emerald-200">
                  15 Days Logged
                </span>
              </div>
            </div>

            {/* Project 2 */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#05603A] inline-block" />
                  <span className="font-bold text-sm text-gray-900">City Mall Construction</span>
                </div>
                <p className="text-gray-500 mt-0.5">
                  Employer: Apex Infrastructure • Helper • 01-Sep-2026 to 30-Sep-2026
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="font-bold text-[#05603A] text-sm block">₹700/day</span>
                <span className="bg-[#EBF6EE] text-[#05603A] px-2.5 py-0.5 rounded text-[11px] font-bold border border-emerald-200">
                  26 Days Logged
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
