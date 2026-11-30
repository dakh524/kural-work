'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useAuth } from './AuthProvider';
import { VoiceAssistantModal } from './VoiceAssistantModal';
import {
  Home,
  User,
  HardHat,
  Search,
  Scale,
  Landmark,
  BadgeCheck,
  FileText,
  Mic,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Globe,
  Volume2,
  RotateCcw,
  LogIn,
  LogOut,
  Building,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Lock,
} from 'lucide-react';

export type AuthRole = 'none' | 'worker' | 'contractor';

interface AppLayoutProps {
  children: React.ReactNode;
  onResetDemo?: () => void;
}

export function AppLayout({ children, onResetDemo }: AppLayoutProps) {
  const { language, setLanguage, supportedLanguages, t } = useLanguage();
  const auth = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const navT = (t as any)?.nav || {
    home: language === 'ta' ? 'முகப்பு' : language === 'hi' ? 'होम' : 'Home',
    workerPortal: language === 'ta' ? 'தொழிலாளர் டைரி' : language === 'hi' ? 'श्रमिक डायरी' : 'Worker Portal',
    contractorPortal: language === 'ta' ? 'ஒப்பந்ததாரர் தளம்' : language === 'hi' ? 'ठेकेदार पोर्टल' : 'Contractor Portal',
    detective: language === 'ta' ? 'AI ஊதிய புலனாய்வு' : language === 'hi' ? 'एआई वेज डिटेक्टिव' : 'AI Wage Detective',
    mediation: language === 'ta' ? 'AI சமரச மன்றம்' : language === 'hi' ? 'एआई सुलह केंद्र' : 'AI Mediation',
    grievance: language === 'ta' ? 'குறைதீர்ப்பு உதவியாளர்' : language === 'hi' ? 'शिकायत सहायक' : 'Grievance Assistant',
    passport: language === 'ta' ? 'டிஜிட்டல் வேலை பாஸ்போர்ட்' : language === 'hi' ? 'डिजिटल वर्क पासपोर्ट' : 'Digital Work Passport',
    report: language === 'ta' ? 'ஊதிய அறிக்கை' : language === 'hi' ? 'वेतन रिपोर्ट' : 'Wage Reports',
    audio: language === 'ta' ? 'ஒலி' : language === 'hi' ? 'ऑडियो' : 'Audio',
    reset: language === 'ta' ? 'மீட்டமை' : language === 'hi' ? 'रीसेट' : 'Reset',
    login: language === 'ta' ? 'உள்நுழைக' : language === 'hi' ? 'लॉग इन करें' : 'Login',
    logout: language === 'ta' ? 'வெளியேறு' : language === 'hi' ? 'लॉग आउट' : 'Logout',
    workerRole: language === 'ta' ? 'தொழிலாளி (தினக்கூலி)' : language === 'hi' ? 'श्रमिक (दैनिक मजदूरी)' : 'Worker (Daily Wage)',
    contractorRole: language === 'ta' ? 'ஒப்பந்ததாரர் (தள நிர்வாகம்)' : language === 'hi' ? 'ठेकेदार (साइट प्रबंधन)' : 'Contractor (Site Management)',
  };

  // Authentication State: determine immediately from pathname or auth context to avoid SSR flicker
  const pathnameRole: AuthRole = pathname?.startsWith('/contractor')
    ? 'contractor'
    : pathname?.startsWith('/worker')
    ? 'worker'
    : 'none';
  const [authRole, setAuthRole] = useState<AuthRole>(pathnameRole);
  const effectiveRole: AuthRole =
    auth.role === 'worker' || pathname?.startsWith('/worker')
      ? 'worker'
      : auth.role === 'contractor' || pathname?.startsWith('/contractor')
      ? 'contractor'
      : authRole;

  // Expanded by default on large desktop screens
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [userName, setUserName] = useState<string>('');

  // Load auth role and sidebar preference from localStorage
  useEffect(() => {
    try {
      const savedRole = (auth.role !== 'guest' ? auth.role : localStorage.getItem('kural_auth_role')) as AuthRole | null;
      const savedName = auth.userName || localStorage.getItem('kural_user_name');
      if (savedName) setUserName(savedName);

      if (savedRole === 'worker' || savedRole === 'contractor') {
        setAuthRole(savedRole);
      } else if (pathname !== '/') {
        const defaultRole = pathname.startsWith('/contractor') ? 'contractor' : 'worker';
        setAuthRole(defaultRole);
      } else {
        setAuthRole('none');
      }

      const saved = localStorage.getItem('kural_sidebar_collapsed');
      if (saved !== null) {
        setIsCollapsed(saved === 'true');
      }
    } catch (e) {}
  }, [pathname, auth.role, auth.userName]);

  const handleLogin = (role: 'worker' | 'contractor') => {
    setAuthRole(role);
    try {
      localStorage.setItem('kural_auth_role', role);
    } catch (e) {}
    setIsMobileOpen(false);
    if (role === 'worker') {
      router.push('/worker');
    } else {
      router.push('/contractor');
    }
  };

  const handleLogout = async () => {
    setAuthRole('none');
    try {
      await auth.logout();
    } catch (e) {}
    router.push('/');
  };

  // Save sidebar preference on toggle
  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('kural_sidebar_collapsed', String(next));
      } catch (e) {}
      return next;
    });
  };

  // Unified hamburger toggle: Desktop toggles collapse/expand; Mobile toggles drawer
  const handleHamburgerClick = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      toggleCollapse();
    } else {
      setIsMobileOpen((prev) => !prev);
    }
  };

  // Close mobile drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Automatically close mobile drawer when route changes
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const adjustFontSize = (size: 'sm' | 'base' | 'lg') => {
    setFontSize(size);
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (size === 'sm') root.style.fontSize = '14px';
      if (size === 'base') root.style.fontSize = '16px';
      if (size === 'lg') root.style.fontSize = '18px';
    }
  };

  const handleAudioReadout = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text =
        language === 'ta'
          ? 'குரல் ஒர்க். வாய்ஸ் வழி தொழிலாளர் ஊதிய பாதுகாப்பு மற்றும் சமரச தளம்.'
          : language === 'hi'
          ? 'कुरल वर्क. वॉयस-फर्स्ट श्रमिक मजदूरी सुरक्षा एवं समाधान मंच.'
          : 'Kural Work. A multilingual voice-first wage protection and dispute reconciliation platform.';
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  // Navigation Items defined per role: Home is strictly for public landing view, NOT for worker/contractor portals
  const allNavItems = [
    {
      href: '/',
      label: navT.home,
      icon: Home,
      tooltip: navT.home,
      roles: ['none'],
    },
    {
      href: '/worker',
      label: navT.workerPortal,
      icon: User,
      tooltip: navT.workerPortal,
      roles: ['worker'],
    },
    {
      href: '/contractor',
      label: navT.contractorPortal,
      icon: HardHat,
      tooltip: navT.contractorPortal,
      roles: ['contractor'],
    },
    {
      href: '/detective',
      label: navT.detective,
      icon: Search,
      tooltip: navT.detective,
      roles: ['worker', 'contractor'],
    },
    {
      href: '/reconciliation',
      label: navT.mediation,
      icon: Scale,
      tooltip: navT.mediation,
      roles: ['worker', 'contractor'],
    },
    {
      href: '/grievance',
      label: navT.grievance,
      icon: Landmark,
      tooltip: navT.grievance,
      roles: ['worker'],
    },
    {
      href: '/passport',
      label: navT.passport,
      icon: BadgeCheck,
      tooltip: navT.passport,
      roles: ['worker', 'contractor'],
    },
    {
      href: '/report',
      label: navT.report,
      icon: FileText,
      tooltip: navT.report,
      roles: ['worker', 'contractor'],
    },
  ];

  // Filter items based on active role
  const activeNavItems = allNavItems.filter((item) =>
    item.roles.includes(effectiveRole)
  );

  // Check if current view is the public landing page (unauthenticated home)
  const isPublicHome = pathname === '/' && effectiveRole === 'none';

  return (
    <div className="h-[100dvh] max-h-[100dvh] w-full flex flex-col overflow-hidden bg-[#F8FAF8] text-[#14281D] font-sans selection:bg-emerald-200 selection:text-emerald-950">
      
      {/* =========================================================================
          1. TOP PERMANENTLY FIXED HEADER (EXACT 72px HEIGHT, NO SCROLL MOVEMENT)
          ========================================================================= */}
      <header className="h-[72px] min-h-[72px] max-h-[72px] w-full bg-white border-b border-gray-200 shadow-xs z-40 shrink-0 flex flex-col justify-between select-none">
        {/* National Saffron, White, Green Design Ribbon (4px) */}
        <div className="h-1 w-full flex shrink-0">
          <div className="flex-1 bg-[#FF9933]" />
          <div className="flex-1 bg-[#FFFFFF] border-y border-gray-200" />
          <div className="flex-1 bg-[#138808]" />
        </div>

        {/* Header Content Bar (68px) */}
        <div className="h-[68px] px-3 sm:px-6 flex items-center justify-between gap-3 shrink-0">
          
          {/* Left: Expand/Collapse Button (only shown when sidebar is active) & Official Brand Logo */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {!isPublicHome ? (
              <button
                onClick={handleHamburgerClick}
                title={isCollapsed ? 'Expand sidebar (248px)' : 'Collapse sidebar (72px)'}
                aria-label="Toggle navigation sidebar"
                className="p-2.5 rounded-xl text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Menu className="w-5 h-5 text-[#0F2942]" />
              </button>
            ) : (
              <button
                onClick={() => setIsMobileOpen(true)}
                title="Open Mobile Navigation"
                aria-label="Open Mobile Navigation"
                className="lg:hidden p-2.5 rounded-xl text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Menu className="w-5 h-5 text-[#0F2942]" />
              </button>
            )}

            {/* Brand Logo - Links to role portal if authenticated, or homepage if guest */}
            <Link
              href={effectiveRole === 'worker' ? '/worker' : effectiveRole === 'contractor' ? '/contractor' : '/'}
              className="flex items-center gap-3 group shrink-0"
            >
              <div className="relative h-10 sm:h-12 w-44 sm:w-60 overflow-hidden shrink-0">
                <Image
                  src="/kural-work-logo.png"
                  alt="KURAL WORK Logo"
                  fill
                  sizes="(max-width: 640px) 176px, 240px"
                  className="object-contain object-left"
                  priority
                />
              </div>
            </Link>

            {/* Minimal Header Navigation: Home Only */}
            {isPublicHome && (
              <nav className="hidden sm:flex items-center gap-1 pl-4 border-l border-gray-200 text-xs font-semibold text-gray-600">
                <a
                  href="#hero"
                  className="px-3 py-1.5 rounded-lg text-[#102B46] hover:bg-gray-100 transition-colors font-bold"
                >
                  {language === 'ta' ? 'முகப்பு (Home)' : language === 'hi' ? 'होम (Home)' : 'Home'}
                </a>
              </nav>
            )}
          </div>

          {/* Right: Controls, Language, and Authentication Switcher */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            
            {/* Text Resizers (A- / A / A+) */}
            <div className="hidden sm:flex items-center bg-gray-100 rounded-lg p-0.5 border border-gray-200">
              <button
                onClick={() => adjustFontSize('sm')}
                title="Decrease Font Size"
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                  fontSize === 'sm' ? 'bg-[#0F2942] text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                A-
              </button>
              <button
                onClick={() => adjustFontSize('base')}
                title="Default Font Size"
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                  fontSize === 'base' ? 'bg-[#0F2942] text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                A
              </button>
              <button
                onClick={() => adjustFontSize('lg')}
                title="Increase Font Size"
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                  fontSize === 'lg' ? 'bg-[#0F2942] text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                A+
              </button>
            </div>

            {/* Screen Reader Audio Trigger */}
            <button
              onClick={handleAudioReadout}
              title={navT.audio}
              className="p-2 text-gray-500 hover:text-[#0F2942] hover:bg-gray-100 rounded-lg transition-colors hidden md:flex items-center gap-1 cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#05603A]" />
              <span className="text-[10px] font-bold hidden lg:inline">{navT.audio}</span>
            </button>

            {/* Language Selector Dropdown */}
            <div className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-gray-500 absolute left-2 pointer-events-none" />
              <select
                aria-label="Select Interface Language"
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

            {/* Demo Reset - ONLY shown in explicit guest demo mode */}
            {onResetDemo && auth.isDemoMode && (
              <button
                onClick={onResetDemo}
                title={navT.reset}
                className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 text-amber-700" />
                <span className="hidden sm:inline">{navT.reset}</span>
              </button>
            )}

            {/* Unified Emerald Green Login Button */}
            {effectiveRole === 'none' ? (
              <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
                <Link
                  href="/sign-in"
                  className="px-4 py-2 bg-[#087F5B] hover:bg-[#066549] active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm hover:shadow transition-all cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-emerald-200" />
                  <span>{navT.login}</span>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 pl-2 border-l border-gray-200">
                {/* Active Role Chip - Only displayed in authenticated/demo mode */}
                {(() => {
                  const effectiveName =
                    auth.userName ||
                    userName ||
                    (effectiveRole === 'worker'
                      ? auth.isDemoMode
                        ? 'Ravi Kumar'
                        : 'Worker User'
                      : auth.isDemoMode
                      ? 'Sharma Construction'
                      : 'Contractor User');

                  const userInitials =
                    effectiveName
                      .split(' ')
                      .filter(Boolean)
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase() || (effectiveRole === 'worker' ? 'W' : 'C');

                  return (
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs ${
                          effectiveRole === 'worker' ? 'bg-[#0F2942] text-[#E6C687]' : 'bg-[#05603A] text-white'
                        }`}
                      >
                        {userInitials}
                      </div>
                      <div className="hidden md:block text-left text-xs leading-tight">
                        <span className="font-bold text-gray-900 block max-w-[130px] truncate">
                          {effectiveName}
                        </span>
                        <span className="text-[10px] text-gray-500 block">
                          {effectiveRole === 'worker' ? navT.workerRole : navT.contractorRole}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Logout / Switch Role Button */}
                <button
                  onClick={handleLogout}
                  title={navT.logout}
                  className="p-1.5 text-gray-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>
        </div>
      </header>

      {/* =========================================================================
          2. APPLICATION BODY ROW (STATIONARY SIDEBAR + SCROLLABLE MAIN CONTENT)
          ========================================================================= */}
      <div className="flex-1 flex min-w-0 min-h-0 overflow-hidden relative">

        {/* ---------------------------------------------------------------------
            DESKTOP STATIONARY SIDEBAR
            - Rendered only when authenticated or on internal application pages
            - On unauthenticated public landing page (/), sidebar is completely omitted
            - Expanded: 248px | Collapsed: 72px
            --------------------------------------------------------------------- */}
        {!isPublicHome && (
          <aside
            style={{ transitionDuration: '250ms' }}
            className={`hidden lg:flex flex-col bg-[#0F2942] text-white border-r border-[#C5A059]/30 transition-all duration-[250ms] ease-in-out shrink-0 z-30 h-full overflow-hidden select-none ${
              isCollapsed ? 'w-[72px] min-w-[72px] max-w-[72px]' : 'w-[248px] min-w-[248px] max-w-[248px]'
            }`}
          >
            {/* Top Sidebar Subheader / Indicator */}
            <div className="h-10 flex items-center justify-between px-3 border-b border-white/10 shrink-0">
              {!isCollapsed ? (
                <div className="flex items-center gap-2 overflow-hidden px-1">
                  <span className="font-sans font-bold text-[10px] uppercase tracking-wider text-[#E6C687]">
                    {effectiveRole === 'none'
                      ? (language === 'ta' ? 'அணுகல்' : language === 'hi' ? 'पोर्टल' : 'Portal Access')
                      : effectiveRole === 'worker'
                      ? (language === 'ta' ? 'தொழிலாளர் மெனு' : language === 'hi' ? 'श्रमिक मेन्यू' : 'Worker Menu')
                      : (language === 'ta' ? 'ஒப்பந்ததாரர் மெனு' : language === 'hi' ? 'ठेकेदार मेन्यू' : 'Contractor Menu')}
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-300 text-[9px] font-bold px-1.5 py-0.5 rounded">
                    {effectiveRole === 'none'
                      ? (language === 'ta' ? 'விருந்தினர்' : language === 'hi' ? 'अतिथि' : 'Guest')
                      : effectiveRole === 'worker'
                      ? (language === 'ta' ? 'தொழிலாளி' : language === 'hi' ? 'श्रमिक' : 'Worker')
                      : (language === 'ta' ? 'ஒப்பந்ததாரர்' : language === 'hi' ? 'ठेकेदार' : 'Contractor')}
                  </span>
                </div>
              ) : (
                <div className="w-full flex justify-center">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" title="KURAL WORK Active" />
                </div>
              )}

              {!isCollapsed && (
                <button
                  onClick={toggleCollapse}
                  title="Collapse Sidebar (72px)"
                  className="p-1 rounded-lg text-[#E6C687] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Conditional Navigation / Login Area */}
            <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto overflow-x-hidden min-h-0">
              {/* Always available Home link */}
              <Link
                href="/"
                title={isCollapsed ? 'Home' : undefined}
                className={`w-full overflow-hidden flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer ${
                  pathname === '/'
                    ? 'bg-white/15 text-white font-bold border-l-4 border-[#E6C687] shadow-inner'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
              >
                <Home className="w-5 h-5 shrink-0 text-[#E6C687]" />
                {!isCollapsed && <span>{language === 'ta' ? 'முகப்பு (Home)' : 'Home'}</span>}
              </Link>

              {/* Full Main Menu Unlocked for Active Role */}
              {activeNavItems
                .filter((item) => item.href !== '/')
                .map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={isCollapsed ? `${item.label} — ${item.tooltip}` : undefined}
                      className={`w-full overflow-hidden flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group relative cursor-pointer ${
                        isActive
                          ? 'bg-white/15 text-white font-bold border-l-4 border-[#E6C687] shadow-inner'
                          : 'text-gray-300 hover:bg-white/5 hover:text-white'
                      } ${isCollapsed ? 'justify-center px-0' : ''}`}
                    >
                      <Icon
                        className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${
                          isActive ? 'text-[#E6C687]' : 'text-[#E6C687]/80 group-hover:text-[#E6C687]'
                        }`}
                      />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
            </nav>

            {/* Bottom Anchored Prominent Emerald Green Voice Assistant Button */}
            <div className="p-3 border-t border-white/10 shrink-0 bg-[#0F2942]">
              <button
                onClick={() => setIsVoiceOpen(true)}
                title="Start KURAL WORK Voice Assistant"
                className={`w-full py-2.5 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white rounded-xl text-xs font-bold shadow-lg transition-all flex items-center justify-center gap-2 border border-emerald-400/40 group cursor-pointer ${
                  isCollapsed ? 'px-0' : 'px-3'
                }`}
              >
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
                </span>
                <Mic className="w-4 h-4 text-emerald-100 group-hover:scale-110 transition-transform shrink-0" />
                {!isCollapsed && <span className="truncate">Voice Assistant</span>}
              </button>
              {isCollapsed && (
                <div className="text-center mt-1">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400">Voice</span>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* ---------------------------------------------------------------------
            MAIN CONTENT AREA
            --------------------------------------------------------------------- */}
        <main
          style={{ transitionDuration: '250ms' }}
          className="flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden bg-[#F8FAF8] flex flex-col"
        >
          <div id="main-content" className="w-full flex flex-col flex-1 min-h-min">
            {children}
          </div>
        </main>

      </div>

      {/* =========================================================================
          3. MOBILE SLIDE-OUT NAVIGATION DRAWER (< lg)
          ========================================================================= */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-[250ms]"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close navigation overlay"
          />

          <div
            style={{ transitionDuration: '250ms' }}
            className="relative w-72 max-w-[80vw] bg-[#0F2942] text-white flex flex-col z-10 shadow-2xl transition-transform duration-[250ms] ease-in-out h-full overflow-hidden"
          >
            <div className="h-14 flex items-center justify-between px-5 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-sans font-black text-lg text-white">
                  KURAL<span className="text-emerald-400">WORK</span>
                </span>
                <span className="bg-[#E6C687]/20 text-[#E6C687] text-[9px] font-bold px-1.5 py-0.5 rounded">
                  {effectiveRole.toUpperCase()}
                </span>
              </div>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close navigation drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto overflow-x-hidden min-h-0">
              {isPublicHome && (
                <Link
                  href="/"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold text-gray-300 hover:bg-white/5 hover:text-white"
                >
                  <Home className="w-4 h-4 text-[#E6C687]" />
                  <span>Home</span>
                </Link>
              )}

              {isPublicHome && (
                <div className="py-2 border-y border-white/10 space-y-2 text-xs">
                  {/* Accessibility & Audio Controls in Mobile Drawer */}
                  <div className="flex items-center justify-between px-3 py-1 bg-white/5 rounded-lg">
                    <span className="text-gray-400 font-medium text-[11px]">Text Size</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => adjustFontSize('sm')}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          fontSize === 'sm' ? 'bg-[#E6C687] text-[#0F2942]' : 'text-gray-300'
                        }`}
                      >
                        A-
                      </button>
                      <button
                        onClick={() => adjustFontSize('base')}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          fontSize === 'base' ? 'bg-[#E6C687] text-[#0F2942]' : 'text-gray-300'
                        }`}
                      >
                        A
                      </button>
                      <button
                        onClick={() => adjustFontSize('lg')}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          fontSize === 'lg' ? 'bg-[#E6C687] text-[#0F2942]' : 'text-gray-300'
                        }`}
                      >
                        A+
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleAudioReadout}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white/5 text-gray-200 hover:text-white"
                  >
                    <span className="text-[11px] font-medium">Page Audio (TTS)</span>
                    <Volume2 className="w-4 h-4 text-emerald-400" />
                  </button>
                </div>
              )}

              {effectiveRole === 'none' ? (
                <div className="mt-3 p-3 bg-white/5 rounded-xl border border-white/10 space-y-2 text-xs">
                  <Link
                    href="/sign-in"
                    onClick={() => setIsMobileOpen(false)}
                    className="w-full py-3 px-3 bg-[#087F5B] text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm"
                  >
                    <LogIn className="w-4 h-4 text-emerald-200" />
                    <span>Login</span>
                  </Link>
                  <Link
                    href="/detective"
                    onClick={() => setIsMobileOpen(false)}
                    className="w-full py-2.5 px-3 bg-white/10 text-[#E6C687] font-bold rounded-xl flex items-center justify-center gap-2 border border-white/10"
                  >
                    <span>Try Live Demo</span>
                  </Link>
                </div>
              ) : (
                activeNavItems
                  .filter((item) => item.href !== '/')
                  .map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileOpen(false)}
                        className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-white/15 text-white font-bold border-l-4 border-[#E6C687]'
                            : 'text-gray-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-[#E6C687]" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })
              )}
            </nav>

            <div className="p-4 border-t border-white/10 shrink-0 bg-[#0F2942]">
              <button
                onClick={() => {
                  setIsMobileOpen(false);
                  setIsVoiceOpen(true);
                }}
                className="w-full py-3 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-center gap-2 border border-emerald-400/40 cursor-pointer"
              >
                <Mic className="w-4 h-4 text-emerald-200" />
                <span>Launch Voice Assistant</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          5. EMBEDDED GLOBAL VOICE ASSISTANT MODAL
          ========================================================================= */}
      <VoiceAssistantModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onActionConfirmed={async () => {
          setIsVoiceOpen(false);
        }}
      />
    </div>
  );
}
