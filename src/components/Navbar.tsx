'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { GovernmentTopBar } from './GovernmentTopBar';
import { VoiceAssistantModal } from './VoiceAssistantModal';
import {
  Mic,
  Globe,
  User,
  HardHat,
  Search,
  Scale,
  Landmark,
  BadgeCheck,
  FileText,
  Menu,
  X,
} from 'lucide-react';

export function Navbar({ onResetDemo }: { onResetDemo?: () => void }) {
  const { language, setLanguage, t, supportedLanguages } = useLanguage();
  const pathname = usePathname();
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/', label: language === 'ta' ? 'முகப்பு' : language === 'hi' ? 'होम' : 'Home' },
    { href: '/worker', label: language === 'ta' ? 'தொழிலாளி டைரி' : language === 'hi' ? 'श्रमिक डायरी' : 'Worker Diary', icon: User },
    { href: '/contractor', label: language === 'ta' ? 'காண்ட்ராக்டர் மஸ்டர்' : language === 'hi' ? 'ठेकेदार मस्टर' : 'Contractor Muster', icon: HardHat },
    { href: '/detective', label: language === 'ta' ? 'AI புலனாய்வு' : language === 'hi' ? 'AI डिटेक्टिव' : 'AI Detective', icon: Search },
    { href: '/reconciliation', label: language === 'ta' ? 'சமரசம்' : language === 'hi' ? 'सुलह मंच' : 'Mediation', icon: Scale },
    { href: '/grievance', label: language === 'ta' ? 'குறைதீர்ப்பு' : language === 'hi' ? 'शिकायत ड्राफ्ट' : 'Grievance', icon: Landmark },
    { href: '/passport', label: language === 'ta' ? 'வேலை அட்டை' : language === 'hi' ? 'वर्क पासपोर्ट' : 'Work Passport', icon: BadgeCheck },
    { href: '/report', label: language === 'ta' ? 'சம்பள சீட்டு' : language === 'hi' ? 'वेतन पर्ची' : 'Wage Slip', icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-2xs font-sans w-full overflow-hidden">
      {/* Top Accessibility Ribbon with Tricolor and GovTech Identity */}
      <GovernmentTopBar onResetDemo={onResetDemo} />

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          
          {/* Logo & Platform Name */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3 shrink-0 group">
            {/* Waveform Sound Icon Badge */}
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#0F2942] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform shrink-0">
              <div className="flex items-center gap-0.5 px-1">
                <span className="w-1 h-3.5 bg-[#E6C687] rounded-full inline-block animate-pulse" />
                <span className="w-1 h-5 bg-[#10B981] rounded-full inline-block" />
                <span className="w-1 h-3 bg-[#E6C687] rounded-full inline-block" />
                <span className="w-1 h-4 bg-[#10B981] rounded-full inline-block" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-sans font-black text-lg sm:text-2xl tracking-tight text-[#0F2942]">
                  KURAL<span className="text-[#05603A]">WORK</span>
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold bg-[#EBF6EE] text-[#05603A] border border-emerald-200 px-1.5 py-0.5 rounded-full uppercase tracking-wider hidden sm:inline-block">
                  GovTech Innovation
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] font-medium text-gray-500 tracking-normal hidden md:block">
                Voice-First Wage Protection & Dispute Reconciliation
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links — Strictly Single Line Without Multiline Wrapping */}
          <nav className="hidden xl:flex items-center gap-0.5 text-xs font-semibold text-gray-700 whitespace-nowrap">
            {navLinks.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#0F2942] text-white font-bold shadow-2xs'
                      : 'hover:bg-gray-100 hover:text-gray-900 text-gray-700'
                  }`}
                >
                  {Icon && <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-300' : 'text-gray-400'}`} />}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language Selector, Prominent Voice Button, Mobile Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Language Selector */}
            <div className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-gray-500 absolute left-2 pointer-events-none" />
              <select
                aria-label="Select Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="pl-6 pr-5 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#0F2942] transition-colors"
              >
                {supportedLanguages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            {/* Prominent Voice Assistant Button (Never clipped on mobile) */}
            <button
              onClick={() => setIsVoiceOpen(true)}
              className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center gap-1.5 sm:gap-2 border border-[#034428] shrink-0"
              title="Speak to KURAL WORK Voice Assistant"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-300"></span>
              </span>
              <Mic className="w-3.5 h-3.5 text-white shrink-0" />
              <span className="hidden sm:inline">Voice Assistant</span>
              <span className="sm:hidden text-[11px]">Speak</span>
            </button>

            {/* Mobile Hamburger Toggle for smaller screens */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="xl:hidden p-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Slide-down Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="xl:hidden bg-white border-t border-gray-200 px-4 py-3 space-y-1 shadow-lg">
          {navLinks.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold ${
                  isActive
                    ? 'bg-[#0F2942] text-white font-bold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {Icon && <Icon className="w-4 h-4 text-emerald-600" />}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Embedded Global Voice Assistant Modal */}
      <VoiceAssistantModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onActionConfirmed={async () => {
          setIsVoiceOpen(false);
        }}
      />
    </header>
  );
}
