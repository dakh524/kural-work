'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useAuth } from '@/components/AuthProvider';
import { VoiceAssistantModal } from '@/components/VoiceAssistantModal';
import { HackathonWelcomeModal } from '@/components/HackathonWelcomeModal';
import { VERIFIED_NEWS_ARTICLES } from '@/data/verifiedNews';
import {
  Mic,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  IndianRupee,
  Search,
  Scale,
  Landmark,
  BadgeCheck,
  HardHat,
  Smartphone,
  Sparkles,
  FileText,
  Volume2,
  VolumeX,
  Users,
  Play,
  Pause,
  RotateCcw,
  Clock,
  Layers,
  HelpCircle,
  ExternalLink,
  Lock,
  Flame,
  Check,
  ChevronDown,
  Building,
  AlertTriangle,
  FileSpreadsheet,
  Globe,
  Radio,
  FileCheck,
  Zap,
  LogIn,
  ArrowUpRight,
  Workflow,
  Scan,
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const auth = useAuth();
  const { language, t } = useLanguage();
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [showAllNews, setShowAllNews] = useState(false);

  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);

  const toggleVideoMute = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsVideoMuted(vid.muted);
  };

  const toggleVideoPlay = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsVideoPlaying(true);
    } else {
      vid.pause();
      setIsVideoPlaying(false);
    }
  };

  // If user is already authenticated as worker or contractor, redirect straight to their portal
  useEffect(() => {
    if (!auth.isLoading) {
      if (auth.isSignedIn || (!auth.isDemoMode && auth.userId)) {
        if (auth.role === 'worker') {
          router.replace('/worker');
        } else if (auth.role === 'contractor') {
          router.replace('/contractor');
        }
      }
    }
  }, [auth.isLoading, auth.isSignedIn, auth.isDemoMode, auth.userId, auth.role, router]);

  // SECTION 6 INTERACTIVE WAGE DETECTIVE STATE
  const [workerDays, setWorkerDays] = useState<number>(15);
  const [contractorDays, setContractorDays] = useState<number>(13);
  const [dailyWage, setDailyWage] = useState<number>(800);
  const [advanceAmount, setAdvanceAmount] = useState<number>(5000);

  // Deterministic calculation in integer paise
  const dailyWagePaise = Math.max(0, Math.round(dailyWage * 100));
  const advancePaise = Math.max(0, Math.round(advanceAmount * 100));

  const workerGrossPaise = workerDays * dailyWagePaise;
  const workerBalancePaise = Math.max(0, workerGrossPaise - advancePaise);

  const contractorGrossPaise = contractorDays * dailyWagePaise;
  const contractorBalancePaise = Math.max(0, contractorGrossPaise - advancePaise);

  const discrepancyPaise = Math.abs(workerBalancePaise - contractorBalancePaise);
  const daysDifference = Math.abs(workerDays - contractorDays);

  const resetCalculator = () => {
    setWorkerDays(15);
    setContractorDays(13);
    setDailyWage(800);
    setAdvanceAmount(5000);
  };

  // EXPLORE KURAL WORK QUICK NAVIGATION ITEMS (6 Interactive Glass Cards)
  const exploreNavItems = [
    {
      id: 'why-kural',
      target: '#why-kural',
      icon: ShieldCheck,
      title: {
        en: 'Why KURAL',
        ta: 'ஏன் குரல்',
        hi: 'कुरल क्यों',
      },
      subtitle: {
        en: 'Understand our mission',
        ta: 'எங்கள் நோக்கத்தைப் புரிந்து கொள்ளுங்கள்',
        hi: 'हमारे मिशन को समझें',
      },
    },
    {
      id: 'perspectives',
      target: '#perspectives',
      icon: Users,
      title: {
        en: 'Perspectives',
        ta: 'இருதரப்புக் கண்ணோட்டம்',
        hi: 'दो दृष्टिकोण',
      },
      subtitle: {
        en: 'Workers & contractors',
        ta: 'தொழிலாளர்கள் & ஒப்பந்ததாரர்கள்',
        hi: 'श्रमिक और ठेकेदार',
      },
    },
    {
      id: 'how-it-works',
      target: '#how-it-works',
      icon: Workflow,
      title: {
        en: 'How It Works',
        ta: 'எப்படி செயல்படுகிறது',
        hi: 'यह कैसे काम करता है',
      },
      subtitle: {
        en: 'From voice to wages',
        ta: 'குரல் பதிவிலிருந்து ஊதியம் வரை',
        hi: 'आवाज़ से लेकर मजदूरी तक',
      },
    },
    {
      id: 'features',
      target: '#features',
      icon: Layers,
      title: {
        en: 'Features',
        ta: 'சிறப்பம்சங்கள்',
        hi: 'सुविधाएँ',
      },
      subtitle: {
        en: 'Explore our platform',
        ta: 'எங்கள் தளத்தின் திறன்களை அறிக',
        hi: 'हमारे प्लेटफ़ॉर्म को एक्सप्लोर करें',
      },
    },
    {
      id: 'detective',
      target: '#detective-demo',
      icon: Scan,
      title: {
        en: 'Live Detective',
        ta: 'நேரடி புலனாய்வு',
        hi: 'लाइव डिटेक्टिव',
      },
      subtitle: {
        en: 'Detect wage differences',
        ta: 'சம்பள வேறுபாடுகளைக் கண்டறியவும்',
        hi: 'मजदूरी के अंतर का पता लगाएं',
      },
    },
    {
      id: 'voice-ai',
      target: '#languages',
      icon: Mic,
      title: {
        en: 'Voice AI',
        ta: 'குரல் AI',
        hi: 'वॉयस एआई',
      },
      subtitle: {
        en: 'Speak your language',
        ta: 'உங்கள் தாய்மொழியில் பேசுங்கள்',
        hi: 'अपनी भाषा में बात करें',
      },
    },
  ];

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const elem = document.querySelector(targetId);
    if (!elem) return;

    const scrollContainer = elem.closest('main');
    if (scrollContainer && scrollContainer.scrollHeight > scrollContainer.clientHeight) {
      const targetScrollTop =
        scrollContainer.scrollTop +
        (elem.getBoundingClientRect().top - scrollContainer.getBoundingClientRect().top) -
        12;
      scrollContainer.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: 'smooth',
      });
    } else {
      elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <AppLayout>
      {/* =====================================================================
          SECTION 1 — HERO SECTION
          ===================================================================== */}
      <section id="hero" className="w-full relative block bg-white border-b border-gray-200 py-10 sm:py-16 lg:py-20 clear-both scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            
            {/* Left Column (6 cols) */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 bg-[#EBF6EE] text-[#087F5B] border border-[#C8E6C9] px-3.5 py-1.5 rounded-full text-xs font-bold shadow-2xs">
                <Mic className="w-3.5 h-3.5 text-[#087F5B]" />
                <span>
                  {language === 'ta'
                    ? 'குரல் வழி AI ஊதிய பாதுகாப்பு தளம்'
                    : language === 'hi'
                    ? 'वॉयस-फर्स्ट एआई मजदूरी सुरक्षा मंच'
                    : 'Voice-First AI Wage Protection Platform'}
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-sans font-black text-[#102B46] tracking-tight leading-[1.12]">
                {language === 'ta' ? (
                  <>
                    உங்கள் உழைப்பு. <br />
                    உங்கள் குரல். <br />
                    <span className="text-[#087F5B]">உங்கள் ஊதியம்.</span>
                  </>
                ) : language === 'hi' ? (
                  <>
                    आपकी मेहनत। <br />
                    आपकी आवाज़। <br />
                    <span className="text-[#087F5B]">आपकी मजदूरी।</span>
                  </>
                ) : (
                  <>
                    Your Work. <br />
                    Your Voice. <br />
                    <span className="text-[#087F5B]">Your Wages.</span>
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-gray-600 max-w-xl font-normal leading-relaxed">
                {language === 'ta'
                  ? 'இந்தியாவின் முறைசாரா தொழிலாளர்கள் மற்றும் ஒப்பந்ததாரர்களுக்கான பலமொழி குரல் வழி AI தளம். வேலை பதிவுகள், ஊதிய கணக்கீடு மற்றும் முரண்பாடுகளை தீர்க்க உதவுகிறது.'
                  : language === 'hi'
                  ? 'भारत के अनौपचारिक श्रमिकों और ठेकेदारों के लिए बहुभाषी वॉयस-फर्स्ट एआई मंच। कार्य रिकॉर्ड, पारदर्शी मजदूरी और विवाद समाधान में सहायक।'
                  : 'A multilingual, voice-first AI platform helping India\'s workers and contractors maintain work records, understand wages and resolve payment discrepancies.'}
              </p>

              {/* Action Buttons: Unified Emerald Login */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => setIsVoiceOpen(true)}
                  className="px-6 py-3.5 bg-[#087F5B] hover:bg-[#066549] active:scale-95 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-md hover:shadow-lg transition-all border border-[#05533c] cursor-pointer"
                >
                  <Mic className="w-4 h-4 text-emerald-200" />
                  <span>
                    {language === 'ta' ? 'பேச தொடங்கு' : language === 'hi' ? 'बोलना शुरू करें' : 'Start Speaking'}
                  </span>
                </button>

                <Link
                  href="/sign-in"
                  className="px-6 py-3.5 bg-[#087F5B] hover:bg-[#066549] active:scale-95 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-md transition-all border border-emerald-600 cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-emerald-200" />
                  <span>
                    {language === 'ta' ? 'உள்நுழைக' : language === 'hi' ? 'लॉगिन' : 'Login'}
                  </span>
                </Link>

                <Link
                  href="/detective"
                  className="px-6 py-3.5 bg-[#FAF8F2] hover:bg-white active:scale-95 text-[#102B46] border-2 border-[#102B46] rounded-xl text-sm font-bold shadow-2xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#087F5B]" />
                  <span>
                    {language === 'ta' ? 'நேரடி மாதிரி காட்சி' : language === 'hi' ? 'लाइव डेमो देखें' : 'Try Live Demo'}
                  </span>
                </Link>
              </div>

              {/* Live Demo Link without registration */}
              <div className="pt-2 flex items-center gap-2 text-xs text-gray-500 font-medium">
                <span>
                  {language === 'ta'
                    ? 'பதிவு செய்யாமல் நவம்பர் 2026 மாதிரி நிகழ்வைச் சோதிக்க வேண்டுமா?'
                    : language === 'hi'
                    ? 'बिना पंजीकरण के नवंबर 2026 केस स्टडी का परीक्षण करना चाहते हैं?'
                    : 'Want to test the November 2026 case study without logging in?'}
                </span>
                <Link
                  href="/detective"
                  className="text-[#087F5B] font-bold hover:underline inline-flex items-center gap-1"
                >
                  <span>
                    {language === 'ta' ? 'நேரடி மாதிரி காட்சி' : language === 'hi' ? 'लाइव डेमो देखें' : 'Try Live Demo'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Feature Highlights Bar */}
              <div className="pt-4 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-semibold text-gray-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#087F5B]" />
                  <span>
                    {language === 'ta' ? 'தமிழ், இந்தி, ஆங்கிலம்' : language === 'hi' ? 'तमिल, हिन्दी, अंग्रेज़ी' : 'Tamil, Hindi, English'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#087F5B]" />
                  <span>
                    {language === 'ta' ? 'பைசா துல்லியக் கணக்கீடு' : language === 'hi' ? 'सटीक पैसे की गणना' : 'Integer Paise Math'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#087F5B]" />
                  <span>
                    {language === 'ta' ? 'இருதரப்பு சுயாதீன பதிவுகள்' : language === 'hi' ? 'दोहरे स्वतंत्र लेज़र' : 'Dual Independent Ledgers'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#087F5B]" />
                  <span>
                    {language === 'ta' ? 'இருமொழி AI சமரசம்' : language === 'hi' ? 'द्विभाषी एआई सुलह' : 'Bilingual AI Mediation'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column (6 cols): Larger Premium Hero Showcase Video */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="w-full max-w-2xl relative group">
                {/* Soft Decorative Ambient Aura Behind Video Card */}
                <div className="pointer-events-none absolute -inset-3 rounded-[30px] bg-gradient-to-tr from-[#087F5B]/20 via-[#C5A059]/15 to-[#102B46]/20 blur-2xl" />

                {/* Elevated Outer Bezel Frame */}
                <div className="relative rounded-[26px] p-2 bg-gradient-to-br from-white via-[#FAF8F2] to-emerald-50/60 border border-[#C5A059]/40 shadow-2xl shadow-[#102B46]/15">
                  <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl bg-[#102B46] ring-1 ring-black/10">
                    <video
                      ref={heroVideoRef}
                      src="/videos/kural-hero-video.mp4"
                      poster="/kural-hero-worker.jpg"
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      onPlay={() => setIsVideoPlaying(true)}
                      onPause={() => setIsVideoPlaying(false)}
                      className="w-full h-full object-cover"
                    />

                    {/* Rich Bottom Gradient Scrim */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#102B46]/80 via-[#102B46]/30 to-transparent" />

                    {/* Top-Left Compact Frosted Badge */}
                    <div className="absolute top-3.5 left-3.5 bg-[#102B46]/75 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full border border-white/20 flex items-center gap-1.5 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>
                        {language === 'ta'
                          ? 'உண்மை நிலை · ஏன் குரல்'
                          : language === 'hi'
                          ? 'वास्तविक कहानी · कुरल क्यों'
                          : 'Real Story · Why KURAL'}
                      </span>
                    </div>

                    {/* Bottom-Left Tagline Overlay */}
                    <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-24">
                      <p className="text-xs sm:text-sm font-bold text-white drop-shadow-sm truncate">
                        {language === 'ta'
                          ? 'ஒவ்வொரு குரலும் முக்கியம். ஒவ்வொரு ரூபாயும் பெறுமதி.'
                          : language === 'hi'
                          ? 'हर आवाज़ ज़रूरी है। हर रुपया मायने रखता है।'
                          : 'Every Voice Counts. Every Rupee Matters.'}
                      </p>
                    </div>

                    {/* Bottom-Right Frosted Controls */}
                    <div className="absolute bottom-3.5 right-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleVideoPlay}
                        aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
                        className="w-9 h-9 rounded-full bg-[#102B46]/80 hover:bg-[#102B46] hover:scale-105 active:scale-95 backdrop-blur-md text-white border border-white/25 flex items-center justify-center transition-all shadow-md cursor-pointer"
                      >
                        {isVideoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={toggleVideoMute}
                        aria-label={isVideoMuted ? 'Unmute video' : 'Mute video'}
                        className="w-9 h-9 rounded-full bg-[#102B46]/80 hover:bg-[#102B46] hover:scale-105 active:scale-95 backdrop-blur-md text-white border border-white/25 flex items-center justify-center transition-all shadow-md cursor-pointer"
                      >
                        {isVideoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="px-3 pt-2.5 pb-1 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-gray-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="font-bold text-gray-900">Ravi Kumar • Sector 4 Metro Line</span>
                    </div>
                    <span className="bg-[#EBF6EE] text-[#087F5B] text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Voice Log Verified
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =====================================================================
          EXPLORE KURAL WORK — QUICK GLASSMORPHISM NAVIGATION
          ===================================================================== */}
      <section
        id="explore-kural"
        className="w-full relative py-12 sm:py-16 bg-gradient-to-b from-white via-emerald-50/30 to-[#FAF8F2] border-b border-gray-200/80 overflow-hidden"
      >
        {/* Subtle Decorative Ambient Glows Behind Cards */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
          <div className="absolute -top-10 left-1/4 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 right-1/4 w-96 h-96 bg-[#102B46]/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8 sm:space-y-10">
          
          {/* Section Header Matching Mockup Specification */}
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <h2 className="text-2xl sm:text-4xl font-sans font-black text-[#102B46] tracking-tight">
              {language === 'ta'
                ? 'குரல் ஒர்க் தளத்தை அறிக'
                : language === 'hi'
                ? 'कुरल वर्क को एक्सप्लोर करें'
                : 'Explore KURAL WORK'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 font-normal">
              {language === 'ta'
                ? 'ஒவ்வொரு குரலும் எப்படி மாற்றத்தை ஏற்படுத்துகிறது என்பதைக் கண்டறியுங்கள்.'
                : language === 'hi'
                ? 'जानें कि कैसे हर आवाज़ एक बड़ा बदलाव लाती है।'
                : 'Discover how every voice makes a difference.'}
            </p>
          </div>

          {/* Six Glassmorphism Interactive Navigation Cards: 6 desktop, 3 tablet, 2 mobile */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
            {exploreNavItems.map((item) => {
              const Icon = item.icon;
              const title = item.title[language as 'en' | 'ta' | 'hi'] || item.title.en;
              const subtitle = item.subtitle[language as 'en' | 'ta' | 'hi'] || item.subtitle.en;

              return (
                <a
                  key={item.id}
                  href={item.target}
                  onClick={(e) => handleScrollTo(e, item.target)}
                  aria-label={`${title} — ${subtitle}`}
                  className="group relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white/80 hover:bg-white/95 backdrop-blur-md border border-white/70 hover:border-emerald-300 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer text-left select-none overflow-hidden min-h-[175px] sm:min-h-[190px]"
                >
                  {/* Subtle Top Card Border Highlight on Hover */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Top: Icon Badge */}
                  <div>
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#EBF6EE] border border-[#C8E6C9]/80 flex items-center justify-center text-[#087F5B] mb-3.5 group-hover:scale-105 group-hover:bg-[#d4edd9] transition-all">
                      <Icon className="w-5 h-5 sm:w-5.5 sm:h-5.5" />
                    </div>

                    {/* Card Title & Subtitle */}
                    <h3 className="font-sans font-bold text-sm sm:text-base text-[#102B46] tracking-tight group-hover:text-[#087F5B] transition-colors leading-snug">
                      {title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-gray-500 font-normal leading-relaxed mt-1 line-clamp-2">
                      {subtitle}
                    </p>
                  </div>

                  {/* Bottom: ArrowUpRight Icon */}
                  <div className="pt-3 flex justify-end">
                    <ArrowUpRight className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#087F5B] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </div>
                </a>
              );
            })}
          </div>

        </div>
      </section>

      {/* =====================================================================
          SECTION 2 — THE REALITY ACROSS INDIA (RESEARCH & NEWS)
          ===================================================================== */}
      <section id="why-kural" className="w-full bg-[#FAF8F2] py-14 sm:py-20 border-b border-[#D8D2C4] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#087F5B] bg-[#EBF6EE] px-3.5 py-1 rounded-full border border-[#C8E6C9]">
              {language === 'ta' ? 'இந்திய யதார்த்தம்' : language === 'hi' ? 'भारत की ज़मीनी हकीकत' : 'THE REALITY ACROSS INDIA'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-black text-[#102B46]">
              {language === 'ta'
                ? 'உண்மையான தொழிலாளர்கள். உண்மையான பிரச்சனைகள். உண்மையான தாக்கம்.'
                : language === 'hi'
                ? 'सच्चे श्रमिक। वास्तविक समस्याएँ। ठोस प्रभाव।'
                : 'Real Workers. Real Problems. Real Impact.'}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              {language === 'ta'
                ? 'இந்தியாவின் 45 கோடிக்கும் அதிகமான முறைசாரா தொழிலாளர்கள் கட்டுமானத்தை இயக்குகின்றனர், ஆனால் எழுத்துப்பூர்வ ஒப்பந்தங்கள் அல்லது வெளிப்படையான கணக்கின்றி பணியாற்றுகின்றனர்.'
                : language === 'hi'
                ? 'भारत के 45 करोड़ से अधिक अनौपचारिक श्रमिक हमारे बुनियादी ढांचे को संभालते हैं, फिर भी बिना लिखित अनुबंध और सत्यापन के काम करते हैं।'
                : 'India\'s 450+ million informal workforce powers our infrastructure, yet operates without written agreements, verifiable attendance receipts, or accessible dispute resolution channels.'}
            </p>
          </div>

          {/* Research Statistics Area based on verified labour research */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-2xs">
            <div className="space-y-1 border-b sm:border-b-0 sm:border-r border-gray-200 pb-4 sm:pb-0 sm:pr-6">
              <span className="text-3xl sm:text-4xl font-extrabold text-[#102B46] font-mono">92.4%</span>
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                {language === 'ta' ? 'முறைசாரா வேலைவாய்ப்பு விகிதம்' : language === 'hi' ? 'अनौपचारिक रोजगार दर' : 'Informal Employment Rate'}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                {language === 'ta'
                  ? 'தேசிய மாதிரி ஆய்வு (PLFS): 90% க்கும் மேற்பட்ட கட்டுமானத் தொழிலாளர்கள் முறையான எழுத்துப்பூர்வ ஒப்பந்தமின்றி பணியாற்றுகின்றனர்.'
                  : language === 'hi'
                  ? 'एनएसएसओ आवधिक श्रम बल सर्वेक्षण (PLFS): 90% से अधिक निर्माण श्रमिक बिना किसी लिखित अनुबंध के कार्य करते हैं।'
                  : 'NSSO Periodic Labour Force Survey (PLFS 2022-23): over 90% of construction and daily labour works without formal written employment contracts.'}
              </p>
            </div>
            <div className="space-y-1 border-b sm:border-b-0 sm:border-r border-gray-200 pb-4 sm:pb-0 sm:pr-6">
              <span className="text-3xl sm:text-4xl font-extrabold text-amber-700 font-mono">₹14,200</span>
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                {language === 'ta' ? 'வருடாந்திர சராசரி ஊதிய இழப்பு' : language === 'hi' ? 'औसत विवादित वार्षिक नुकसान' : 'Average Disputed Annual Loss'}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                {language === 'ta'
                  ? 'மஸ்டர் ரோல் முரண்பாடுகள் மற்றும் பதிவு செய்யப்படாத கூடுதல் நேர வேலையால் ஒரு தொழிலாளிக்கு 1 முதல் 2 மாத ஊதியம் பாதிக்கப்படுகிறது.'
                  : language === 'hi'
                  ? 'श्रम अध्ययनों के अनुसार मस्टर रोल विसंगतियों और अनिर्धारित ओवरटाइम के कारण प्रति श्रमिक 1 से 2 महीने का वेतन प्रभावित होता है।'
                  : 'State labour studies report 1 to 2 months worth of unpaid wages per worker annually due to muster roll variances and unrecorded overtime.'}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-3xl sm:text-4xl font-extrabold text-[#087F5B] font-mono">68%</span>
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                {language === 'ta' ? 'மாநிலங்களுக்கிடையேயான மொழித் தடை' : language === 'hi' ? 'अंतर-राज्यीय भाषा अवरोध' : 'Inter-State Language Barrier'}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                {language === 'ta'
                  ? 'பெரும்பாலான புலம்பெயர்ந்த தொழிலாளர்களால் பணிபுரியும் மாநிலத்தின் உள்ளூர் மொழியைப் படிக்கவோ எழுதவோ முடிவதில்லை.'
                  : language === 'hi'
                  ? 'अधिकांश प्रवासी श्रमिक उस राज्य की स्थानीय भाषा को पढ़ने या लिखने में असमर्थ होते हैं जहां वे काम करते हैं।'
                  : 'Centre for Labour Research (2024): majority of migrant workers cannot read or write the local state language where their worksite is situated.'}
              </p>
            </div>
          </div>

          {/* News and Field Reports Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(showAllNews ? VERIFIED_NEWS_ARTICLES : VERIFIED_NEWS_ARTICLES.slice(0, 4)).map((report) => (
              <a
                key={report.id}
                href={report.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-white rounded-2xl border border-gray-200 hover:border-[#087F5B] hover:shadow-md transition-all overflow-hidden flex flex-col justify-between cursor-pointer"
              >
                <div>
                  {/* Authentic 16:9 Newspaper Photo Thumbnail */}
                  {report.imageUrl ? (
                    <div className="relative aspect-[16/9] w-full bg-gray-100 overflow-hidden border-b border-gray-100">
                      <Image
                        src={report.imageUrl}
                        alt={report.headline}
                        fill
                        sizes="(max-width: 768px) 100vw, 580px"
                        className="object-cover object-center group-hover:scale-102 transition-transform duration-300"
                      />
                      {report.photoCredit && (
                        <div className="absolute bottom-1 right-2 text-[9px] bg-black/70 text-gray-200 px-1.5 py-0.5 rounded font-mono backdrop-blur-2xs">
                          {report.photoCredit}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-2 w-full bg-emerald-700" />
                  )}

                  {/* Editorial Body Content */}
                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-[#102B46] bg-blue-50 px-2.5 py-0.5 rounded border border-blue-100">
                        {report.state}
                      </span>
                      <span className="text-gray-500 font-mono">{report.date}</span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-gray-900 group-hover:text-[#087F5B] transition-colors leading-snug">
                      {report.headline}
                    </h3>

                    <div className="text-[11px] font-semibold text-gray-500">
                      {report.publisher} · <span className="text-[#087F5B] font-bold">{report.category}</span>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed">
                      {report.summary}
                    </p>
                  </div>
                </div>

                {/* Footer Link bar */}
                <div className="px-5 sm:px-6 py-3.5 bg-[#FAF8F2] border-t border-gray-100 flex items-center justify-between text-xs font-bold text-[#087F5B]">
                  <span>
                    {language === 'ta' ? 'முழுக் கட்டுரையைப் படிக்க' : language === 'hi' ? 'पूरा लेख पढ़ें' : 'Read Full Original Article'}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </a>
            ))}
          </div>

          {/* Toggle View All Reports */}
          <div className="text-center pt-2">
            <button
              onClick={() => setShowAllNews(!showAllNews)}
              className="px-5 py-2.5 bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 rounded-xl text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            >
              {showAllNews
                ? (language === 'ta' ? 'குறைவான அறிக்கைகளைக் காட்டு' : language === 'hi' ? 'कम रिपोर्ट दिखाएं' : 'Show Fewer Reports')
                : (language === 'ta' ? 'அனைத்து கள அறிக்கைகளையும் காண்க (6)' : language === 'hi' ? 'सभी फ़ील्ड रिपोर्ट देखें (6)' : 'View All Verified Field Reports (6)')}
            </button>
            <p className="text-sm font-serif italic text-gray-700 mt-4">
              {language === 'ta'
                ? '“இதற்காகவே குரல் ஒர்க் தளத்தை உருவாக்கினோம்.”'
                : language === 'hi'
                ? '“इसीलिए हमने कुरल वर्क बनाया।”'
                : '“This is why we built KURAL WORK.”'}
            </p>
          </div>

        </div>
      </section>

      {/* =====================================================================
          SECTION 3 — WORKER AND CONTRACTOR PROBLEMS
          ===================================================================== */}
      <section id="perspectives" className="w-full bg-white py-14 sm:py-20 border-b border-gray-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#102B46] bg-gray-100 px-3.5 py-1 rounded-full border border-gray-200">
              {language === 'ta' ? 'சமநிலையான சூழல்' : language === 'hi' ? 'संतुलित पारिस्थितिकी तंत्र' : 'BALANCED ECOSYSTEM'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-black text-[#102B46]">
              {language === 'ta' ? 'இருதரப்புக் கண்ணோட்டம். ஒரே தீர்வு.' : language === 'hi' ? 'दो दृष्टिकोण। एक समाधान।' : 'Two Perspectives. One Solution.'}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              {language === 'ta'
                ? 'இருதரப்பும் ஏமாற்ற விரும்புவதில்லை. காகிதக் குறிப்புகள் சேதமடைவது, நினைவாற்றல் குறைவது மற்றும் மொழி வேறுபாடுகளே தகராறுகளுக்கு காரணமாகின்றன.'
                : language === 'hi'
                ? 'विवाद इसलिए नहीं होते कि कोई पक्ष बेईमान है, बल्कि इसलिए होते हैं क्योंकि कागजी रिकॉर्ड खो जाते हैं और भाषा का अंतर होता है।'
                : 'Disputes rarely occur because either party is inherently dishonest. They occur because paper notebooks get smudged, memory fades, cash advances are paid on site without receipts, and communication across languages is fragile.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Worker Panel */}
            <div className="bg-[#F8FAF8] rounded-3xl p-6 sm:p-8 border border-emerald-100 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF6EE] text-[#087F5B] flex items-center justify-center shrink-0">
                  <HardHat className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[#087F5B] uppercase tracking-wide">
                    {language === 'ta' ? 'தொழிலாளர் பார்வை' : language === 'hi' ? 'श्रमिक का दृष्टिकोण' : 'The Workforce View'}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900">
                    {language === 'ta' ? 'தொழிலாளர்களின் அன்றாட சவால்கள்' : language === 'hi' ? 'श्रमिकों की दैनिक चुनौतियाँ' : 'Worker Daily Challenges'}
                  </h3>
                </div>
              </div>

              <ul className="space-y-3.5 text-xs sm:text-sm text-gray-700">
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 font-bold shrink-0">✗</span>
                  <span><strong>{language === 'ta' ? 'விடுபட்ட வருகைப் பதிவுகள்:' : language === 'hi' ? 'अनुपस्थित उपस्थिति रिकॉर्ड:' : 'Missing attendance records:'}</strong> {language === 'ta' ? 'மேற்பார்வையாளர் மஸ்டரில் குறிக்கத் தவறினால் தொழிலாளியிடம் ஆதாரம் இருப்பதில்லை.' : language === 'hi' ? 'साइट सुपरवाइजर द्वारा मस्टर रोल में दर्ज न करने पर श्रमिक के पास कोई प्रमाण नहीं रहता।' : 'When site supervisors forget to mark a half-day or full shift in the contractor book, workers have zero proof.'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 font-bold shrink-0">✗</span>
                  <span><strong>{language === 'ta' ? 'தவறான ஊதியக் கணக்கீடு:' : language === 'hi' ? 'गलत मजदूरी गणना:' : 'Unpaid or miscalculated wages:'}</strong> {language === 'ta' ? 'மனக்கணக்கு மற்றும் தோராயக் கழிவுகளால் கூடுதல் நேர ஊதியம் தவறவிடப்படுகிறது.' : language === 'hi' ? 'मौखिक हिसाब और मनमानी कटौतियों से ओवरटाइम का भुगतान छूट जाता है।' : 'Mental arithmetic and floating point deductions often overlook overtime hours or overtime multipliers.'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 font-bold shrink-0">✗</span>
                  <span><strong>{language === 'ta' ? 'மொழி & எழுத்தறிவுத் தடைகள்:' : language === 'hi' ? 'भाषा एवं साक्षरता की बाधाएं:' : 'Language & literacy barriers:'}</strong> {language === 'ta' ? 'ஆங்கிலம் அல்லது இந்தியில் எழுத முடியாததால் புலம்பெயர் தொழிலாளர்களால் பதிவு செய்ய முடிவதில்லை.' : language === 'hi' ? 'स्थानीय भाषा न जानने के कारण प्रवासी श्रमिक अपनी दैनिक हाजिरी दर्ज नहीं कर पाते।' : 'Inability to write in English or Hindi leaves interstate migrant workers unable to record daily entries.'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 font-bold shrink-0">✗</span>
                  <span><strong>{language === 'ta' ? 'காகித டைரி பராமரிப்பு சிரமம்:' : language === 'hi' ? 'व्यक्तिगत रिकॉर्ड बनाए रखने में कठिनाई:' : 'Difficulty maintaining personal records:'}</strong> {language === 'ta' ? 'கட்டுமான தளங்களில் காகித டைரிகள் மழையிலோ தூசியிலோ நனைந்து கிழிகின்றன.' : language === 'hi' ? 'निर्माण स्थलों पर कागजी डायरियां बारिश या धूल से खराब हो जाती हैं।' : 'Paper pocket diaries get lost, rain-soaked, or torn on dusty construction sites.'}</span>
                </li>
              </ul>

              <div className="pt-4 border-t border-emerald-200/60 text-xs font-semibold text-[#087F5B] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'ta'
                    ? 'குரல் ஒர்க் தமிழ் & இந்தியில் உடனடி ஒலி வாசிப்புடன் கூடிய தனிப்பட்ட குரல் டைரியை வழங்குகிறது.'
                    : language === 'hi'
                    ? 'कुरल वर्क तमिल और हिन्दी में तत्काल ऑडियो रीडबैक के साथ स्वतंत्र वॉयस डायरी प्रदान करता है।'
                    : 'KURAL WORK provides an independent sovereign voice diary in Tamil & Hindi with instant audio readback.'}
                </span>
              </div>
            </div>

            {/* Contractor Panel */}
            <div className="bg-[#FAF8F2] rounded-3xl p-6 sm:p-8 border border-[#D8D2C4] space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white border border-[#D8D2C4] text-[#102B46] flex items-center justify-center shrink-0">
                  <Building className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[#102B46] uppercase tracking-wide">
                    {language === 'ta' ? 'முதலாளி பார்வை' : language === 'hi' ? 'नियोक्ता का दृष्टिकोण' : 'The Employer View'}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900">
                    {language === 'ta' ? 'ஒப்பந்ததாரர்களின் நிர்வாக சவால்கள்' : language === 'hi' ? 'ठेकेदारों की प्रबंधन चुनौतियाँ' : 'Contractor Management Challenges'}
                  </h3>
                </div>
              </div>

              <ul className="space-y-3.5 text-xs sm:text-sm text-gray-700">
                <li className="flex items-start gap-2.5">
                  <span className="text-amber-700 font-bold shrink-0">✗</span>
                  <span><strong>{language === 'ta' ? 'கைமுறை தொழிலாளர் ஒருங்கிணைப்பு:' : language === 'hi' ? 'मैन्युअल कार्यबल समन्वय:' : 'Manual workforce coordination:'}</strong> {language === 'ta' ? 'பல தளங்களில் மாறும் தொழிலாளர்களை மென்பொருள் இன்றி நிர்வகிக்கும் சிரமம்.' : language === 'hi' ? 'बिना सॉफ्टवेयर के कई कार्यस्थलों पर दर्जनों अस्थायी श्रमिकों का हिसाब रखना।' : 'Tracking 20 to 50 rotating casual workers across multiple ongoing site locations without dedicated software.'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-amber-700 font-bold shrink-0">✗</span>
                  <span><strong>{language === 'ta' ? 'வருகை & சம்பளப் பிழைகள்:' : language === 'hi' ? 'उपस्थिति व पेरोल मानवीय त्रुटियाँ:' : 'Attendance & payroll human errors:'}</strong> {language === 'ta' ? 'அதிக பணிச்சுமையால் காகித மஸ்டர் ரோலில் மனிதப் பிழைகள் ஏற்படுகின்றன.' : language === 'hi' ? 'अत्यधिक कार्यभार के कारण हाथ से लिखे मस्टर रोल में गलतियाँ हो जाती हैं।' : 'Overworked site supervisors make inadvertent omissions on handwritten paper muster rolls.'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-amber-700 font-bold shrink-0">✗</span>
                  <span><strong>{language === 'ta' ? 'ரசீது இல்லாத பண முன்பணம்:' : language === 'hi' ? 'अनौपचारिक नकद अग्रिम:' : 'Tracking informal cash advances:'}</strong> {language === 'ta' ? 'தளத்தில் அவசர முன்பணம் கொடுக்கும் போது ரசீதுகள் பெறப்படுவதில்லை.' : language === 'hi' ? 'साइट पर नकद दिए गए आपातकालीन अग्रिम की कोई हस्ताक्षरित रसीद नहीं होती।' : 'When emergency advances are given in cash at the worksite, receipts are rarely signed, leading to month-end friction.'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-amber-700 font-bold shrink-0">✗</span>
                  <span><strong>{language === 'ta' ? 'இருமொழி முரண்பாடுகள்:' : language === 'hi' ? 'भाषा अंतर से पैदा होने वाला तनाव:' : 'Cross-lingual workplace friction:'}</strong> {language === 'ta' ? 'வெவ்வேறு தாய்மொழி பேசும் தொழிலாளர்களுக்கு ஊதியக் கழிவுகளை விளக்குவது கடினம்.' : language === 'hi' ? 'विभिन्न भाषा बोलने वाले श्रमिकों को कटौतियों को समझाना कठिन होता है।' : 'Explaining complex deductions or attendance discrepancies to workers who speak different mother tongues.'}</span>
                </li>
              </ul>

              <div className="pt-4 border-t border-[#D8D2C4] text-xs font-semibold text-[#102B46] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'ta'
                    ? 'குரல் ஒர்க் ஒப்பந்ததாரர்களுக்கு டிஜிட்டல் மஸ்டர் ரோல், QR சேர்க்கை மற்றும் AI மொழிபெயர்ப்பு சமரசத்தை வழங்குகிறது.'
                    : language === 'hi'
                    ? 'कुरल वर्क ठेकेदारों को स्वचालित मस्टर रोल, डिजिटल क्यूआर ऑनबोर्डिंग और एआई अनुवाद सुलह प्रदान करता है।'
                    : 'KURAL WORK gives contractors automated muster rolls, digital QR worker onboarding, and AI translation mediation.'}
                </span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4 — HOW KURAL WORK WORKS
          ===================================================================== */}
      <section id="how-it-works" className="w-full bg-[#F8FAF8] py-14 sm:py-20 border-b border-gray-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#087F5B] bg-[#EBF6EE] px-3.5 py-1 rounded-full border border-[#C8E6C9]">
              {language === 'ta' ? 'செயல்முறை அமைப்பு' : language === 'hi' ? 'कार्यप्रणाली संरचना' : 'WORKFLOW ARCHITECTURE'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-black text-[#102B46]">
              {language === 'ta' ? 'குரல் பதிவிலிருந்து சரிபார்க்கப்பட்ட கணக்கு வரை' : language === 'hi' ? 'आवाज़ से लेकर सत्यापित रिकॉर्ड तक' : 'From Voice to Verified Records'}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              {language === 'ta'
                ? 'எங்கள் 5-படி நெறிமுறை எளிய தாய்மொழிப் பேச்சை சட்டரீதியாக தணிக்கை செய்யக்கூடிய பைசா துல்லிய கணக்குகளாக மாற்றுகிறது.'
                : language === 'hi'
                ? 'हमारा 5-चरणीय प्रोटोकॉल स्वाभाविक मातृभाषा आवाज़ को कानूनी रूप से ऑडिट योग्य सटीक पैसे के लेज़र में बदलता है।'
                : 'Our 5-step protocol transforms natural spoken Indian languages into structured, legally auditable integer-paise ledgers.'}
            </p>
          </div>

          {/* Connected 5-step Workflow */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            
            {/* Step 1 */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3 relative">
              <div className="w-9 h-9 rounded-xl bg-[#087F5B] text-white font-bold flex items-center justify-center text-sm">
                1
              </div>
              <h4 className="font-bold text-gray-900 text-sm">
                {language === 'ta' ? '1. பேசுங்கள்' : language === 'hi' ? '1. बोलिए' : '1. Speak'}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {language === 'ta'
                  ? 'தினசரி வேலை, கூடுதல் நேரம் அல்லது முன்பணத்தை உங்கள் தாய்மொழியில் இயல்பாக பேசுங்கள்.'
                  : language === 'hi'
                  ? 'दैनिक कार्य, अतिरिक्त समय या नकद अग्रिम को अपनी भाषा में सहजता से रिकॉर्ड करें।'
                  : 'Record daily work, overtime hours, or cash advances using natural spoken voice.'}
              </p>
              <div className="text-[10px] text-emerald-800 bg-emerald-50 p-2 rounded border border-emerald-100 font-mono">
                {language === 'ta'
                  ? '“இன்று 8 மணி நேரம் வேலை செய்தேன்”'
                  : language === 'hi'
                  ? '“आज मैंने 8 घंटे काम किया”'
                  : '“Worked 8 hours full shift today”'}
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3 relative">
              <div className="w-9 h-9 rounded-xl bg-[#102B46] text-white font-bold flex items-center justify-center text-sm">
                2
              </div>
              <h4 className="font-bold text-gray-900 text-sm">
                {language === 'ta' ? '2. புரிதல்' : language === 'hi' ? '2. समझ' : '2. Understand'}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {language === 'ta'
                  ? 'AI எஞ்சின் தேதி, வேலை நேரம் (முழு/அரை நாள்) மற்றும் முன்பணத் தொகையைப் பிரித்தெடுக்கிறது.'
                  : language === 'hi'
                  ? 'एआई इंजन तारीख, उपस्थिति स्थिति और अग्रिम राशि को सही ढंग से समझता है।'
                  : 'Speech-to-intent engine accurately extracts target date, attendance status, and advance amounts.'}
              </p>
              <div className="text-[10px] text-blue-800 bg-blue-50 p-2 rounded border border-blue-100 font-mono">
                Extracted: 2026-11-24, Full Shift
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3 relative">
              <div className="w-9 h-9 rounded-xl bg-amber-700 text-white font-bold flex items-center justify-center text-sm">
                3
              </div>
              <h4 className="font-bold text-gray-900 text-sm">
                {language === 'ta' ? '3. உறுதிப்படுத்துதல்' : language === 'hi' ? '3. पुष्टि' : '3. Confirm'}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {language === 'ta'
                  ? 'கண்டறியப்பட்ட தகவலை பயனர் தாய்மொழியில் ஒலி வடிவில் வாசித்து உறுதி செய்கிறது.'
                  : language === 'hi'
                  ? 'सिस्टम निकाले गए डेटा को उपयोगकर्ता की मातृभाषा में पढ़कर पुष्टि करता है।'
                  : 'System reads back the extracted data in the user\'s mother tongue before saving.'}
              </p>
              <div className="text-[10px] text-amber-900 bg-amber-50 p-2 rounded border border-amber-200 font-mono">
                {language === 'ta'
                  ? 'ஒலி வாசிப்பு: “சரி என்று கூறுங்கள்”'
                  : language === 'hi'
                  ? 'ऑडियो संकेत: “हाँ बोलकर पुष्टि करें”'
                  : 'Audio Prompt: “Say Confirm to verify”'}
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3 relative">
              <div className="w-9 h-9 rounded-xl bg-purple-700 text-white font-bold flex items-center justify-center text-sm">
                4
              </div>
              <h4 className="font-bold text-gray-900 text-sm">
                {language === 'ta' ? '4. பதிவு' : language === 'hi' ? '4. दर्ज करना' : '4. Record'}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {language === 'ta'
                  ? 'உறுதிப்படுத்தப்பட்ட பதிவு துல்லியமான பைசாவில் டிஜிட்டல் பதிவேட்டில் எழுதப்படுகிறது.'
                  : language === 'hi'
                  ? 'पुष्टीकृत रिकॉर्ड सटीक पैसे में डिजिटल लेज़र में सुरक्षित किया जाता है।'
                  : 'Confirmed record is written to the user\'s sovereign ledger in exact integer paise.'}
              </p>
              <div className="text-[10px] text-purple-900 bg-purple-50 p-2 rounded border border-purple-100 font-mono">
                Stored: 80,000 paise (₹800.00)
              </div>
            </div>

            {/* Step 5 */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3 relative">
              <div className="w-9 h-9 rounded-xl bg-[#087F5B] text-white font-bold flex items-center justify-center text-sm">
                5
              </div>
              <h4 className="font-bold text-gray-900 text-sm">
                {language === 'ta' ? '5. சமரசம்' : language === 'hi' ? '5. समाधान' : '5. Reconcile'}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {language === 'ta'
                  ? 'தொழிலாளர் மற்றும் ஒப்பந்ததாரர் பதிவுகளை ஒப்பிட்டு வேறுபாடுகளை உடனுக்குடன் சுட்டிக்காட்டுகிறது.'
                  : language === 'hi'
                  ? 'श्रमिक और ठेकेदार के रिकॉर्ड की तुलना कर अंतर को तुरंत उजागर करता है।'
                  : 'Deterministic comparison engine links worker and contractor records, flagging variances.'}
              </p>
              <div className="text-[10px] text-emerald-900 bg-emerald-50 p-2 rounded border border-emerald-200 font-mono">
                AI Detective: Nov 24 & Nov 25 flagged
              </div>
            </div>

          </div>

          <div className="p-4 bg-white rounded-xl border border-gray-200 text-xs text-gray-500 leading-relaxed text-center max-w-2xl mx-auto">
            <strong>Important Transparency Notice:</strong> User voice confirmation records a sovereign self-reported claim. It serves as empirical personal evidence and does not constitute independent physical biometrics or automatic legal proof of attendance.
          </div>

        </div>
      </section>

      {/* =====================================================================
          SECTION 5 — PLATFORM FEATURES (BENTO GRID)
          ===================================================================== */}
      <section id="features" className="w-full bg-white py-14 sm:py-20 border-b border-gray-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#087F5B] bg-[#EBF6EE] px-3.5 py-1 rounded-full border border-[#C8E6C9]">
              CORE INNOVATIONS
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-black text-[#102B46]">
              Powerful Features. Simple Experience.
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Engineered with prominent emphasis on our primary breakthroughs: AI Wage Detective and Multilingual Voice AI.
            </p>
          </div>

          {/* Premium Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Bento Card 1: AI Wage Detective (Large 7 cols) */}
            <div className="md:col-span-7 bg-[#102B46] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 relative overflow-hidden">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 bg-[#E6C687]/20 text-[#E6C687] px-3 py-1 rounded-full text-xs font-bold border border-[#E6C687]/30">
                  <Search className="w-3.5 h-3.5" />
                  <span>Flagship Innovation</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white">
                  AI Wage Detective
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-lg">
                  Automated root-cause discrepancy engine that moves beyond superficial subtraction. It cross-compares dates, shift durations, overtime multipliers, and advances to pinpoint the exact days where records diverge.
                </p>
                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs font-mono space-y-1 text-emerald-300">
                  <div>• Worker Claimed: 15 Days (₹12,000 gross - ₹5,000 adv = ₹7,000)</div>
                  <div>• Contractor Muster: 13 Days (₹10,400 gross - ₹5,000 adv = ₹5,400)</div>
                  <div className="text-[#E6C687] font-bold">• Discrepancy Found: ₹1,600 on Nov 24 & Nov 25</div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-white/10 text-xs font-bold text-[#E6C687]">
                <Link href="/detective" className="hover:underline flex items-center gap-1.5">
                  <span>Explore Detective Analysis</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="text-gray-400 font-normal">Deterministic Engine</span>
              </div>
            </div>

            {/* Bento Card 2: Multilingual Voice AI (5 cols) */}
            <div className="md:col-span-5 bg-[#087F5B] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 bg-emerald-400/20 text-emerald-100 px-3 py-1 rounded-full text-xs font-bold border border-emerald-300/30">
                  <Mic className="w-3.5 h-3.5" />
                  <span>Voice-First Architecture</span>
                </div>
                <h3 className="text-2xl font-black text-white">
                  Multilingual Voice AI
                </h3>
                <p className="text-xs sm:text-sm text-emerald-50 leading-relaxed">
                  Indian accent-trained speech processing supporting Tamil, Hindi, English, Tanglish, and Hinglish. Designed specifically for low-literacy users without typing requirements.
                </p>
                <div className="space-y-1.5 text-xs text-emerald-100">
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-200" />
                    <span>Real-time Audio Waveform Feedback</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-200" />
                    <span>Native Readback in Indian Accents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-200" />
                    <span>Two-Factor Spoken Confirmation</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-emerald-600 flex items-center justify-between text-xs font-bold">
                <button
                  onClick={() => setIsVoiceOpen(true)}
                  className="text-white hover:underline flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Launch Voice Assistant</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bento Card 3: Smart Attendance & Dual Ledgers (4 cols) */}
            <div className="md:col-span-4 bg-[#FAF8F2] rounded-3xl p-6 border border-[#D8D2C4] flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-[#102B46]">
                  <Calendar className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-bold text-gray-900">Smart Attendance Ledgers</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Independent worker-owned diary entries remain private. Contractors maintain separate muster rolls without ability to overwrite worker logs.
                </p>
              </div>
              <Link href="/worker" className="text-xs font-bold text-[#087F5B] hover:underline flex items-center gap-1">
                <span>View Worker Diary</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Bento Card 4: Multilingual AI Mediation (4 cols) */}
            <div className="md:col-span-4 bg-[#FAF8F2] rounded-3xl p-6 border border-[#D8D2C4] flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-blue-700">
                  <Scale className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-bold text-gray-900">Bilingual AI Mediation</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Neutral communication room translating Tamil worker statements to Hindi for contractors, with 1-click settlement ratification.
                </p>
              </div>
              <Link href="/reconciliation" className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1">
                <span>Open Mediation Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Bento Card 5: Grievance Assistant & Passport (4 cols) */}
            <div className="md:col-span-4 bg-[#FAF8F2] rounded-3xl p-6 border border-[#D8D2C4] flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-amber-700">
                  <Landmark className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-bold text-gray-900">Grievance Assistant & Passport</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Automatically generates structured Form IX petitions for labour conciliation and creates portable skill passports.
                </p>
              </div>
              <Link href="/grievance" className="text-xs font-bold text-amber-800 hover:underline flex items-center gap-1">
                <span>Draft Form IX Claim</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6 — INTERACTIVE WAGE DETECTIVE (LIVE CALCULATOR)
          ===================================================================== */}
      <section id="detective-demo" className="w-full bg-[#FAF8F2] py-14 sm:py-20 border-b border-[#D8D2C4] scroll-mt-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#087F5B] bg-[#EBF6EE] px-3.5 py-1 rounded-full border border-[#C8E6C9]">
              {language === 'ta' ? 'நேரடி மாதிரி எஞ்சின்' : language === 'hi' ? 'लाइव डेमो इंजन' : 'LIVE DEMONSTRATION ENGINE'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-black text-[#102B46]">
              {language === 'ta' ? 'AI ஊதிய புலனாய்வு மாதிரியை அனுபவிக்கவும்' : language === 'hi' ? 'एआई वेज डिटेक्टिव का अनुभव लें' : 'Experience AI Wage Detective'}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              {language === 'ta'
                ? 'எங்கள் நிதி சமரச அல்காரிதத்தை இங்கேயே சோதிக்கவும். வேலை நாட்கள், கூலி விகிதம் மற்றும் முன்பணத்தை மாற்றி நிகழ்நேர கணக்கீட்டைப் பார்க்கவும்.'
                : language === 'hi'
                ? 'हमारे वित्तीय सुलह एल्गोरिदम का यहीं परीक्षण करें। नीचे दिए गए दिन, मजदूरी दर और अग्रिम बदलकर रीयल-टाइम गणना देखें।'
                : 'Test our deterministic financial reconciliation algorithm right here. Modify the days, wage rates, and cash advances below to see real-time balance calculations.'}
            </p>
          </div>

          {/* Calculator Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-md space-y-8">
            
            {/* Input Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">
                  {language === 'ta' ? 'தொழிலாளர் பதிவு செய்த நாட்கள்' : language === 'hi' ? 'श्रमिक द्वारा दर्ज दिन' : 'Worker Days Recorded'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={workerDays}
                    onChange={(e) => setWorkerDays(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
                  />
                  <span className="text-xs text-gray-500 font-semibold">{language === 'ta' ? 'நாட்கள்' : language === 'hi' ? 'दिन' : 'Days'}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">
                  {language === 'ta' ? 'ஒப்பந்ததாரர் பதிவு செய்த நாட்கள்' : language === 'hi' ? 'ठेकेदार द्वारा दर्ज दिन' : 'Contractor Days Recorded'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={contractorDays}
                    onChange={(e) => setContractorDays(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#102B46]"
                  />
                  <span className="text-xs text-gray-500 font-semibold">{language === 'ta' ? 'நாட்கள்' : language === 'hi' ? 'दिन' : 'Days'}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">
                  {language === 'ta' ? 'தினசரி கூலி (₹)' : language === 'hi' ? 'दैनिक मजदूरी (₹)' : 'Daily Wage (₹)'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="50"
                    min="100"
                    value={dailyWage}
                    onChange={(e) => setDailyWage(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
                  />
                  <span className="text-xs text-gray-500 font-semibold">{language === 'ta' ? '₹/நாள்' : language === 'hi' ? '₹/दिन' : '₹/day'}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">
                  {language === 'ta' ? 'பெற்ற முன்பணம் (₹)' : language === 'hi' ? 'प्राप्त अग्रिम (₹)' : 'Advance Received (₹)'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="500"
                    min="0"
                    value={advanceAmount}
                    onChange={(e) => setAdvanceAmount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
                  />
                  <span className="text-xs text-gray-500 font-semibold">₹</span>
                </div>
              </div>

            </div>

            {/* Live Calculation Results Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-gray-100">
              
              {/* Worker Side */}
              <div className="p-5 bg-[#EBF6EE] rounded-2xl border border-[#C8E6C9] space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#087F5B]">
                  <span>{language === 'ta' ? 'தொழிலாளர் கோரும் நிலுவை' : language === 'hi' ? 'श्रमिक द्वारा दावाकृत शेष' : 'Worker Claimed Balance'}</span>
                  <HardHat className="w-4 h-4" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-[#102B46] font-mono">
                  ₹{(workerBalancePaise / 100).toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-gray-600">
                  {language === 'ta' ? 'மொத்தம்' : language === 'hi' ? 'सकल' : 'Gross'}: ₹{(workerGrossPaise / 100).toLocaleString('en-IN')} − {language === 'ta' ? 'முன்பணம்' : language === 'hi' ? 'अग्रिम' : 'Advance'}: ₹{(advancePaise / 100).toLocaleString('en-IN')}
                </div>
              </div>

              {/* Contractor Side */}
              <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#102B46]">
                  <span>{language === 'ta' ? 'ஒப்பந்ததாரர் மஸ்டர் நிலுவை' : language === 'hi' ? 'ठेकेदार मस्टर शेष' : 'Contractor Muster Balance'}</span>
                  <Building className="w-4 h-4" />
                </div>
                <div className="text-2xl sm:text-3xl font-black text-[#102B46] font-mono">
                  ₹{(contractorBalancePaise / 100).toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-gray-600">
                  {language === 'ta' ? 'மொத்தம்' : language === 'hi' ? 'सकल' : 'Gross'}: ₹{(contractorGrossPaise / 100).toLocaleString('en-IN')} − {language === 'ta' ? 'முன்பணம்' : language === 'hi' ? 'अग्रिम' : 'Advance'}: ₹{(advancePaise / 100).toLocaleString('en-IN')}
                </div>
              </div>

              {/* Discrepancy Status */}
              <div className={`p-5 rounded-2xl border space-y-2 ${
                discrepancyPaise === 0
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{language === 'ta' ? 'சமரச நிலை' : language === 'hi' ? 'समाधान स्थिति' : 'Reconciliation Status'}</span>
                  {discrepancyPaise === 0 ? (
                    <BadgeCheck className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                  )}
                </div>
                <div className="text-2xl sm:text-3xl font-black font-mono">
                  {discrepancyPaise === 0 ? '₹0.00' : `₹${(discrepancyPaise / 100).toLocaleString('en-IN')}`}
                </div>
                <div className="text-[11px] font-semibold">
                  {discrepancyPaise === 0
                    ? (language === 'ta' ? 'பதிவுகள் பொருந்தின: 100% ஒப்புதல்' : language === 'hi' ? 'रिकॉर्ड मेल खा गए: 100% सहमति' : 'Records Matched: 100% Agreement')
                    : (language === 'ta' ? `முரண்பாடு: ${daysDifference} நாள் வேறுபாடு கண்டறியப்பட்டது` : language === 'hi' ? `विसंगति: ${daysDifference} दिन का अंतर पाया गया` : `Discrepancy: ${daysDifference} day(s) variance detected`)}
                </div>
              </div>

            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                onClick={resetCalculator}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'ta' ? 'கணக்கை மீட்டமை' : language === 'hi' ? 'गणना रीसेट करें' : 'Reset Calculation'}</span>
              </button>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-gray-500 font-mono hidden sm:inline">
                  {language === 'ta' ? 'பைசா துல்லியக் கணக்கீடு' : language === 'hi' ? 'सटीक पैसे की गणना' : 'Deterministic paise math • Zero floating drift'}
                </span>
                <Link
                  href="/detective"
                  className="px-5 py-2.5 bg-[#102B46] hover:bg-[#183d63] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <span>{language === 'ta' ? 'முழு AI ஊதிய புலனாய்வு தளத்தைத் திறக்க' : language === 'hi' ? 'पूर्ण एआई वेज डिटेक्टिव कार्यक्षेत्र खोलें' : 'Explore Full Investigation'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="text-[11px] text-gray-400 text-center font-mono">
              Sample simulation data. This calculator runs locally in your browser without requiring login or external API keys.
            </div>

          </div>

        </div>
      </section>

      {/* =====================================================================
          SECTION 7 — MULTILINGUAL VOICE SUPPORT
          ===================================================================== */}
      <section id="languages" className="w-full bg-white py-14 sm:py-20 border-b border-gray-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#087F5B] bg-[#EBF6EE] px-3.5 py-1 rounded-full border border-[#C8E6C9]">
              VOICE RECOGNITION MATRIX
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-black text-[#102B46]">
              India Speaks. KURAL Listens.
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              We respect the linguistic diversity of India&apos;s daily-wage labour force. Spoken regional phonetics, code-switching, and mixed dialects are parsed with high accuracy.
            </p>
          </div>

          {/* Languages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Tamil */}
            <div className="bg-[#FAF8F2] rounded-3xl p-6 border border-[#D8D2C4] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#087F5B] uppercase tracking-wider">Primary Language</span>
                <span className="text-xs bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-full font-bold">100% Supported</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900">
                தமிழ் (Tamil) & Tanglish
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Native Tamil and Tanglish code-mixing. Handles colloquial construction terms such as &ldquo;முழு நாள்&rdquo;, &ldquo;அரை நாள்&rdquo;, &ldquo;முன்பணம்&rdquo;, and &ldquo;இன்னைக்கு work பண்ணேன்&rdquo;.
              </p>
              <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs text-gray-700 font-mono space-y-1">
                <span className="text-[10px] text-gray-400 block uppercase font-bold">Example Voice Command:</span>
                &ldquo;ரவி இன்னைக்கு முழு நாள் வேலை செய்தார், 500 ரூபாய் அட்வான்ஸ் கொடுத்தேன்&rdquo;
              </div>
            </div>

            {/* Hindi */}
            <div className="bg-[#FAF8F2] rounded-3xl p-6 border border-[#D8D2C4] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#102B46] uppercase tracking-wider">Primary Language</span>
                <span className="text-xs bg-blue-100 text-blue-900 px-2.5 py-0.5 rounded-full font-bold">100% Supported</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900">
                हिन्दी (Hindi) & Hinglish
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Native Devanagari and Hinglish phonetic parsing. Recognizes site terms such as &ldquo;हाजिरी&rdquo;, &ldquo;पूरा दिन&rdquo;, &ldquo;आधा दिन&rdquo;, &ldquo;एडवांस&rdquo;, and &ldquo;आज मैंने पूरा दिन काम किया&rdquo;.
              </p>
              <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs text-gray-700 font-mono space-y-1">
                <span className="text-[10px] text-gray-400 block uppercase font-bold">Example Voice Command:</span>
                &ldquo;आज मैंने पूरा दिन काम किया और पांच सौ रुपये एडवांस लिए&rdquo;
              </div>
            </div>

            {/* English (Indian Accent) */}
            <div className="bg-[#FAF8F2] rounded-3xl p-6 border border-[#D8D2C4] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Universal Fallback</span>
                <span className="text-xs bg-gray-200 text-gray-800 px-2.5 py-0.5 rounded-full font-bold">100% Supported</span>
              </div>
              <h3 className="text-2xl font-black text-gray-900">
                English (India)
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Indian-accented English with robust tolerance for noisy background environments, site machinery hums, and dual-action commands.
              </p>
              <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs text-gray-700 font-mono space-y-1">
                <span className="text-[10px] text-gray-400 block uppercase font-bold">Example Voice Command:</span>
                &ldquo;Mark full attendance for Ravi today and record 500 rupees advance&rdquo;
              </div>
            </div>

          </div>

          {/* Test Voice Assistant Trigger */}
          <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-200 text-center max-w-xl mx-auto space-y-3">
            <h4 className="font-bold text-[#102B46] text-sm">
              Ready to test spoken commands on your microphone?
            </h4>
            <p className="text-xs text-gray-600">
              Click below to launch the voice recorder. If no microphone permission or API key is available, an editable text fallback is instantly provided.
            </p>
            <button
              onClick={() => setIsVoiceOpen(true)}
              className="px-6 py-3 bg-[#087F5B] hover:bg-[#066549] text-white rounded-xl text-xs font-bold shadow-md inline-flex items-center gap-2 cursor-pointer transition-all"
            >
              <Mic className="w-4 h-4 text-emerald-200" />
              <span>Try Voice Assistant Live</span>
            </button>
          </div>

        </div>
      </section>

      {/* =====================================================================
          SECTION 8 — TRUST AND TRANSPARENCY
          ===================================================================== */}
      <section className="w-full bg-[#FAF8F2] py-14 sm:py-20 border-b border-[#D8D2C4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#102B46] bg-white px-3.5 py-1 rounded-full border border-gray-300">
              SECURITY & ETHICAL ARCHITECTURE
            </span>
            <h2 className="text-3xl sm:text-4xl font-sans font-black text-[#102B46]">
              Built on Trust. Designed for Everyone.
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              We believe in non-custodial wage records, absolute user privacy, and total financial transparency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#EBF6EE] text-[#087F5B] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Sovereign Data Ownership</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Worker records belong exclusively to the worker. Contractors cannot edit, modify, or delete a worker&apos;s diary entries. Both parties maintain separate ledgers.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Row Level Security (RLS)</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Supabase PostgreSQL database policies cryptographically isolate multi-tenant user data based on verified Clerk authentication tokens.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
                <IndianRupee className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Integer Paise Financial Math</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                All calculations are executed in integer paise (₹1 = 100 paise) using deterministic TypeScript algorithms. We never use LLMs to perform arithmetic calculations.
              </p>
            </div>

          </div>

          {/* Honest Boundaries Disclaimer Box */}
          <div className="p-4 bg-white rounded-2xl border border-amber-200 text-xs text-amber-950 leading-relaxed max-w-3xl mx-auto space-y-1">
            <strong>Statutory Boundary Notice:</strong> KURAL WORK is an independent technology prototype developed for the Scaler Hackathon. We do not claim official government affiliation, legal certification, or guaranteed recovery of disputed amounts. Our system provides structured records to assist mutual settlement or formal conciliation.
          </div>

        </div>
      </section>

      {/* =====================================================================
          SECTION 9 — FINAL CALL TO ACTION
          ===================================================================== */}
      <section className="w-full bg-[#102B46] text-white py-16 sm:py-24 clear-both">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E6C687] bg-white/10 px-3.5 py-1.5 rounded-full border border-white/20">
            {language === 'ta' ? 'குரல் வழி இந்தியா' : language === 'hi' ? 'आवाज़ पर चलता भारत' : 'India Runs on Voice'}
          </span>
          <h2 className="text-4xl sm:text-5xl font-sans font-black tracking-tight leading-tight">
            {language === 'ta' ? (
              <>
                ஒவ்வொரு குரலும் முக்கியம். <br />
                <span className="text-[#087F5B]">ஒவ்வொரு ரூபாயும் பெறுமதி.</span>
              </>
            ) : language === 'hi' ? (
              <>
                हर आवाज़ ज़रूरी है। <br />
                <span className="text-[#087F5B]">हर रुपया मायने रखता है।</span>
              </>
            ) : (
              <>
                Every Voice Counts. <br />
                <span className="text-[#087F5B]">Every Rupee Matters.</span>
              </>
            )}
          </h2>
          <p className="text-sm sm:text-base text-gray-300 max-w-xl mx-auto leading-relaxed">
            {language === 'ta'
              ? 'இந்தியாவின் உழைக்கும் வர்க்கத்திற்கான வெளிப்படையான ஊதிய மேலாண்மை அனுபவம்.'
              : language === 'hi'
              ? 'भारत के कार्यबल के लिए अधिक पारदर्शी और सुलभ मजदूरी प्रबंधन अनुभव।'
              : 'Building a more transparent and accessible wage management experience for India\'s workforce.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/sign-in"
              className="px-8 py-3.5 bg-[#087F5B] hover:bg-[#066549] active:scale-95 text-white rounded-xl text-sm font-bold shadow-lg transition-all border border-emerald-600 cursor-pointer flex items-center gap-2"
            >
              <LogIn className="w-4 h-4 text-emerald-200" />
              <span>{language === 'ta' ? 'குரல் ஒர்க் உள்நுழைவு' : language === 'hi' ? 'कुरल वर्क में लॉगिन करें' : 'Login to KURAL WORK'}</span>
            </Link>

            <Link
              href="/detective"
              className="px-8 py-3.5 bg-white hover:bg-gray-100 active:scale-95 text-[#102B46] rounded-xl text-sm font-bold shadow-md transition-all cursor-pointer flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#087F5B]" />
              <span>{language === 'ta' ? 'நேரடி மாதிரி காட்சி' : language === 'hi' ? 'लाइव डेमो देखें' : 'Try Live Demo'}</span>
            </Link>
          </div>

          <div className="text-xs text-gray-400 pt-4">
            {language === 'ta'
              ? 'பதிவு செய்யாமல் நேரடி மாதிரி காட்சியை உடனடியாக சோதிக்கலாம்.'
              : language === 'hi'
              ? 'बिना पंजीकरण के लाइव डेमो एक्सेस उपलब्ध है।'
              : 'Demo access remains available without registration or credit card requirements.'}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 10 — FOOTER
          ===================================================================== */}
      <footer className="w-full bg-[#0B1E32] text-gray-400 py-12 border-t border-gray-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            
            {/* Col 1: Brand & Purpose */}
            <div className="space-y-3">
              <Link href="/" className="inline-block">
                <div className="relative h-10 w-48 bg-white/10 p-1.5 rounded-lg border border-white/10">
                  <Image
                    src="/kural-work-logo.png"
                    alt="KURAL WORK Logo"
                    fill
                    sizes="192px"
                    className="object-contain object-left px-2"
                  />
                </div>
              </Link>
              <p className="text-gray-400 leading-relaxed text-xs">
                A voice-first digital infrastructure for India&apos;s informal workforce. Bridging communication, attendance, and wage transparency across languages.
              </p>
              <div className="text-[11px] text-gray-500 font-mono">
                Built for Scaler × Wispr Flow Hackathon 2026
              </div>
            </div>

            {/* Col 2: Quick Navigation */}
            <div className="space-y-2.5">
              <h5 className="font-bold text-white text-xs uppercase tracking-wider">Navigation</h5>
              <ul className="space-y-1.5">
                <li><a href="#hero" className="hover:text-white transition-colors">Home</a></li>
                <li><a href="#why-kural" className="hover:text-white transition-colors">Why KURAL WORK</a></li>
                <li><a href="#perspectives" className="hover:text-white transition-colors">Worker & Contractor Views</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Platform Features</a></li>
                <li><a href="#detective-demo" className="hover:text-white transition-colors">Live Wage Detective</a></li>
              </ul>
            </div>

            {/* Col 3: Portal Access */}
            <div className="space-y-2.5">
              <h5 className="font-bold text-white text-xs uppercase tracking-wider">Portals & Tools</h5>
              <ul className="space-y-1.5">
                <li><Link href="/sign-in" className="text-emerald-400 font-bold hover:underline">Unified Login & Portals</Link></li>
                <li><Link href="/detective" className="hover:text-white transition-colors">AI Wage Detective</Link></li>
                <li><Link href="/reconciliation" className="hover:text-white transition-colors">Bilingual Mediation Room</Link></li>
                <li><Link href="/grievance" className="hover:text-white transition-colors">Grievance Assistant (Form IX)</Link></li>
                <li><Link href="/passport" className="hover:text-white transition-colors">Digital Work Passport</Link></li>
                <li><Link href="/report" className="hover:text-white transition-colors">Printable Form VII Statement</Link></li>
              </ul>
            </div>

            {/* Col 4: Project Info & Policies */}
            <div className="space-y-2.5">
              <h5 className="font-bold text-white text-xs uppercase tracking-wider">Project Information</h5>
              <ul className="space-y-1.5">
                <li><Link href="/report" className="hover:text-white transition-colors">Form VII Wage Statement</Link></li>
                <li><span className="text-gray-400">Zero-Cost Prototype Budget (₹0)</span></li>
                <li><span className="text-gray-400">Supabase & Local JSON Compatible</span></li>
                <li><span className="text-gray-400">Privacy & Sovereign Data Policy</span></li>
                <li><span className="text-gray-400">Deterministic Integer Arithmetic</span></li>
              </ul>
            </div>

          </div>

          <div className="pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-gray-500">
            <div>
              &copy; 2026 KURAL WORK. Independent GovTech & AI Hackathon Prototype.
            </div>
            <div>
              Not affiliated with any official government department.
            </div>
          </div>

        </div>
      </footer>

      {/* Persistent Voice Assistant Modal */}
      <VoiceAssistantModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onActionConfirmed={async () => {
          setIsVoiceOpen(false);
        }}
      />

      {/* Hackathon Welcome Modal (Public landing page, once per session for guests) */}
      <HackathonWelcomeModal />
    </AppLayout>
  );
}
