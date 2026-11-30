'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import {
  Mic,
  Scale,
  IndianRupee,
  ShieldCheck,
  Smartphone,
  HeartHandshake,
  Briefcase,
  ExternalLink,
  PhoneCall,
  CheckCircle2,
  Info,
  X,
  FileText,
  ChevronRight,
  Sparkles,
  Building,
  UserCheck,
  AlertCircle,
} from 'lucide-react';

interface GovernmentWelfareCentreProps {
  mode?: 'worker' | 'contractor';
  onOpenVoiceAssistant?: () => void;
}

interface MinimumWageTrade {
  trade: string;
  tradeTa: string;
  tradeHi: string;
  category: 'Unskilled' | 'Semi-Skilled' | 'Skilled' | 'Highly Skilled';
  dailyWageTn: number;
  dailyWageCentral: number;
  monthlyWageTn: number;
}

const MINIMUM_WAGE_DATABASE: MinimumWageTrade[] = [
  {
    trade: 'Construction Mason (Grade I)',
    tradeTa: 'கொத்தனார் (முதல் தரம்)',
    tradeHi: 'राजमिस्त्री (ग्रेड 1)',
    category: 'Skilled',
    dailyWageTn: 850,
    dailyWageCentral: 915,
    monthlyWageTn: 22100,
  },
  {
    trade: 'Construction Helper / Mazdoor',
    tradeTa: 'கட்டுமான உதவியாளர் / சித்தாள்',
    tradeHi: 'निर्माण सहायक / मजदूर',
    category: 'Unskilled',
    dailyWageTn: 620,
    dailyWageCentral: 736,
    monthlyWageTn: 16120,
  },
  {
    trade: 'Carpenter & Shuttering Specialist',
    tradeTa: 'தச்சர் / சட்டரிங் பணியாளர்',
    tradeHi: 'बढ़ई / शटरिंग विशेषज्ञ',
    category: 'Skilled',
    dailyWageTn: 860,
    dailyWageCentral: 915,
    monthlyWageTn: 22360,
  },
  {
    trade: 'Bar Bender & Steel Fixer',
    tradeTa: 'கம்பி வளைப்பாளர் (பார்பெண்டர்)',
    tradeHi: 'बार बेंडर / स्टील फिक्सर',
    category: 'Semi-Skilled',
    dailyWageTn: 760,
    dailyWageCentral: 816,
    monthlyWageTn: 19760,
  },
  {
    trade: 'Building Painter & Finisher',
    tradeTa: 'கட்டிட வர்ணம் பூசுபவர் (பெயிண்டர்)',
    tradeHi: 'पेंटर / फिनिशर',
    category: 'Semi-Skilled',
    dailyWageTn: 780,
    dailyWageCentral: 816,
    monthlyWageTn: 20280,
  },
  {
    trade: 'Site Electrician / Plumber',
    tradeTa: 'மின் பணியாளர் / குழாய் பணியாளர்',
    tradeHi: 'इलेक्ट्रीशियन / प्लंबर',
    category: 'Skilled',
    dailyWageTn: 880,
    dailyWageCentral: 915,
    monthlyWageTn: 22880,
  },
  {
    trade: 'Earthwork Excavator / Operator',
    tradeTa: 'மண் தோண்டுபவர் / எந்திர இயக்குனர்',
    tradeHi: 'मशीन ऑपरेटर / खुदाई कर्मी',
    category: 'Highly Skilled',
    dailyWageTn: 980,
    dailyWageCentral: 1035,
    monthlyWageTn: 25480,
  },
];

export function GovernmentWelfareCentre({
  mode = 'worker',
  onOpenVoiceAssistant,
}: GovernmentWelfareCentreProps) {
  const { language } = useLanguage();

  // Modal States
  const [isWageModalOpen, setIsWageModalOpen] = useState(false);
  const [selectedTradeIndex, setSelectedTradeIndex] = useState(0);
  const [activeSphere, setActiveSphere] = useState<'tn' | 'central'>('tn');

  const [isSchemeModalOpen, setIsSchemeModalOpen] = useState(false);
  const [isAccidentModalOpen, setIsAccidentModalOpen] = useState(false);

  const selectedTrade = MINIMUM_WAGE_DATABASE[selectedTradeIndex];

  const handleVoiceOrbClick = () => {
    if (onOpenVoiceAssistant) {
      onOpenVoiceAssistant();
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const speakText =
        language === 'ta'
          ? 'வணக்கம். அரசு இ-ஷ்ரம் பதிவு, குறைந்தபட்ச கூலி, தொழிலாளர் நல வாரிய உதவிகள் மற்றும் சம்பள புகார்களுக்கு குரல் மூலம் கேட்கலாம்.'
          : language === 'hi'
          ? 'नमस्ते। सरकारी ई-श्रम, न्यूनतम मजदूरी, निर्माण कल्याण बोर्ड एवं वेतन शिकायतों के बारे में आप बोलकर जानकारी प्राप्त कर सकते हैं।'
          : 'Welcome to the Government Welfare Centre. You can ask by voice about e-Shram registration, minimum wages, welfare schemes, or wage complaints.';

      const utterance = new SpeechSynthesisUtterance(speakText);
      utterance.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="space-y-6">
      {/* =========================================================================
          SECTION HEADER
          ========================================================================= */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-sans font-black text-[#102B46] tracking-tight">
          {language === 'ta'
            ? 'குரல் வழி தொழிலாளர் நல மையம்'
            : language === 'hi'
            ? 'वॉयस-सक्षम श्रमिक कल्याण एवं सहायता केंद्र'
            : 'Voice-Powered Worker Welfare Centre'}
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
          {language === 'ta'
            ? 'உங்கள் உரிமைகள். உங்கள் நலத்திட்டங்கள். உங்கள் தாய்மொழியில்.'
            : language === 'hi'
            ? 'आपके अधिकार। आपके लाभ। आपकी भाषा।'
            : 'Your rights. Your benefits. Your language.'}
        </p>
      </div>

      {/* =========================================================================
          CENTRAL VOICE PROMPT CARD (MATCHING USER'S MOCKUP)
          ========================================================================= */}
      <div className="relative rounded-3xl bg-[#0F2942] text-white p-8 sm:p-10 text-center shadow-lg overflow-hidden border border-white/10">
        {/* Subtle Decorative Ambient Glow */}
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-[#E6C687]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center justify-center space-y-4 max-w-lg mx-auto">
          {/* Emerald Voice Orb */}
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-30" />
            <button
              onClick={handleVoiceOrbClick}
              type="button"
              aria-label="Ask about government schemes and rights by voice"
              className="relative z-10 w-20 h-20 rounded-full bg-[#087F5B] hover:bg-[#066549] text-white flex items-center justify-center shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer border-4 border-white/20 group"
            >
              <Mic className="w-8 h-8 text-emerald-100 group-hover:scale-110 transition-transform" />
            </button>
          </div>

          <div className="space-y-1">
            <h3 className="text-lg sm:text-xl font-sans font-bold text-white tracking-wide">
              {language === 'ta'
                ? 'உங்களுக்கு என்ன உதவி வேண்டும்?'
                : language === 'hi'
                ? 'आपको किस प्रकार की सहायता चाहिए?'
                : 'What assistance do you need today?'}
            </h3>
            <p className="text-xs sm:text-sm text-gray-300 font-normal">
              {language === 'ta'
                ? 'உங்கள் தாய்மொழியில் இயல்பாக பேசுங்கள்'
                : language === 'hi'
                ? 'अपनी भाषा में स्वाभाविक रूप से बोलें'
                : 'Speak naturally in your own language'}
            </p>
          </div>

          {/* Supported Language Pills */}
          <div className="flex items-center justify-center gap-2 pt-1 text-xs">
            <span className="px-3 py-1 rounded-full bg-white/10 text-emerald-200 border border-white/15 font-semibold text-[11px]">
              தமிழ்
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-blue-200 border border-white/15 font-semibold text-[11px]">
              हिन्दी
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-amber-200 border border-white/15 font-semibold text-[11px]">
              English
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          VOICE-ENABLED SERVICES GRID (6 CARDS AS SPECIFIED IN MOCKUP)
          ========================================================================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            {language === 'ta'
              ? 'குரல் வழி அரசு சேவைகள்'
              : language === 'hi'
              ? 'वॉयस-सक्षम सरकारी सेवाएँ'
              : 'Voice-enabled services'}
          </span>
          <span className="text-[11px] font-semibold text-[#087F5B] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            {mode === 'contractor' ? 'Statutory Compliance' : 'Official Portals & Schemes'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* CARD 1: AI LABOUR COMPLAINT (SAMADHAN) */}
          <div className="group bg-white hover:bg-emerald-50/20 rounded-2xl p-5 border border-gray-200 hover:border-emerald-400 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EBF6EE] text-[#087F5B] flex items-center justify-center shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={handleVoiceOrbClick}
                className="w-7 h-7 rounded-full bg-gray-50 hover:bg-emerald-100 text-gray-400 hover:text-[#087F5B] flex items-center justify-center transition-colors cursor-pointer"
                title="Speak to record grievance"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-gray-900 group-hover:text-[#087F5B] transition-colors">
                {language === 'ta'
                  ? 'AI தொழிலாளர் குறைதீர்ப்பு (சமாதான்)'
                  : language === 'hi'
                  ? 'एआई श्रम शिकायत (समाधान)'
                  : 'AI Labour Complaint (SAMADHAN)'}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                {language === 'ta'
                  ? 'சம்பள பாக்கி, கூடுதல் நேர ஊதியம், காரணமற்ற பிடித்தம் மற்றும் தாமதமான ஊதியத்திற்கான அதிகாரப்பூர்வ குறைதீர்ப்பு வழிகாட்டி.'
                  : language === 'hi'
                  ? 'बकाया वेतन, ओवरटाइम, अनधिकृत कटौती एवं विलंबित मजदूरी हेतु आधिकारिक सरकारी शिकायत मार्गदर्शन।'
                  : 'Official dispute support for unpaid salary, overtime multipliers, unauthorized deductions, and delayed wages.'}
              </p>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <Link
                href="/grievance"
                className="font-bold text-[#087F5B] hover:underline flex items-center gap-1"
              >
                <span>{language === 'ta' ? 'படிவம் 10 தயாரிக்க' : language === 'hi' ? 'फॉर्म 10 बनाएं' : 'Prepare Claim'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href="https://samadhan.labour.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-800 flex items-center gap-1 font-semibold text-[11px]"
              >
                <span>SAMADHAN Portal</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* CARD 2: MINIMUM WAGE AI & CHECKER */}
          <div className="group bg-white hover:bg-emerald-50/20 rounded-2xl p-5 border border-gray-200 hover:border-emerald-400 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                <IndianRupee className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={handleVoiceOrbClick}
                className="w-7 h-7 rounded-full bg-gray-50 hover:bg-amber-100 text-gray-400 hover:text-amber-800 flex items-center justify-center transition-colors cursor-pointer"
                title="Speak to query minimum wages"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-gray-900 group-hover:text-[#087F5B] transition-colors">
                {language === 'ta'
                  ? 'குறைந்தபட்ச ஊதிய சரிபார்ப்பாளர்'
                  : language === 'hi'
                  ? 'न्यूनतम मजदूरी चेकर'
                  : 'Minimum Wage AI & Checker'}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                {language === 'ta'
                  ? 'தொழில், மாநிலம் மற்றும் திறன் பிரிவு அடிப்படையில் தமிழ்நாடு தொழிலாளர் துறையின் அதிகாரப்பூர்வ குறைந்தபட்ச தினக்கூலி விகிதங்களை அறியவும்.'
                  : language === 'hi'
                  ? 'कार्य, राज्य एवं कौशल श्रेणी के अनुसार श्रम विभाग द्वारा अधिसूचित न्यूनतम दैनिक मजदूरी दरों की जांच करें।'
                  : 'Check statutory minimum wage notifications by occupation, state notification, and skill category (Unskilled to Highly Skilled).'}
              </p>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <button
                onClick={() => setIsWageModalOpen(true)}
                className="font-bold text-[#087F5B] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{language === 'ta' ? 'ஊதிய விகிதங்களை சரிபார்க்க' : language === 'hi' ? 'मजदूरी दरें देखें' : 'Open Wage Checker'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <a
                href="https://labour.tn.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-800 flex items-center gap-1 font-semibold text-[11px]"
              >
                <span>TN Labour Dept</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* CARD 3: AI SCHEME FINDER (TNUWWB) */}
          <div className="group bg-white hover:bg-emerald-50/20 rounded-2xl p-5 border border-gray-200 hover:border-emerald-400 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={handleVoiceOrbClick}
                className="w-7 h-7 rounded-full bg-gray-50 hover:bg-blue-100 text-gray-400 hover:text-blue-800 flex items-center justify-center transition-colors cursor-pointer"
                title="Speak to find welfare schemes"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-gray-900 group-hover:text-[#087F5B] transition-colors">
                {language === 'ta'
                  ? 'கட்டுமான தொழிலாளர் நல வாரியம் (TNUWWB)'
                  : language === 'hi'
                  ? 'तमिलनाडु निर्माण श्रमिक कल्याण बोर्ड (TNUWWB)'
                  : 'Tamil Nadu Construction Workers Welfare Board'}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                {language === 'ta'
                  ? 'மாத ஓய்வூதியம் (₹1,000), குழந்தைகளின் கல்வி உதவித்தொகை, திருமண நிதி (₹20,000), மற்றும் இலவச வீட்டு வசதி திட்ட வழிகாட்டுதல்.'
                  : language === 'hi'
                  ? 'मासिक पेंशन (₹1,000), बच्चों की शिक्षा सहायता, विवाह अनुदान (₹20,000) एवं आवास योजना पंजीकरण मार्गदर्शन।'
                  : 'Pension, children education scholarships, marriage assistance, maternity benefits, and housing scheme guidance.'}
              </p>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <button
                onClick={() => setIsSchemeModalOpen(true)}
                className="font-bold text-[#087F5B] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{language === 'ta' ? 'திட்ட விவரங்களைக் காண்க' : language === 'hi' ? 'योजनाएं देखें' : 'View Scheme Guide'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <a
                href="https://tnuwwb.tn.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-800 flex items-center gap-1 font-semibold text-[11px]"
              >
                <span>tnuwwb.tn.gov.in</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* CARD 4: E-SHRAM ASSISTANT */}
          <div className="group bg-white hover:bg-emerald-50/20 rounded-2xl p-5 border border-gray-200 hover:border-emerald-400 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-800 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={handleVoiceOrbClick}
                className="w-7 h-7 rounded-full bg-gray-50 hover:bg-purple-100 text-gray-400 hover:text-purple-800 flex items-center justify-center transition-colors cursor-pointer"
                title="Speak to ask about e-Shram"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-gray-900 group-hover:text-[#087F5B] transition-colors">
                {language === 'ta'
                  ? 'இ-ஷ்ரம் பதிவு & யுஏஎன் அட்டை'
                  : language === 'hi'
                  ? 'ई-श्रम पंजीकरण एवं यूएएन कार्ड'
                  : 'e-Shram Registration & UAN'}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                {language === 'ta'
                  ? 'முறைசாரா தொழிலாளர்களுக்கான தேசிய தரவுத்தளம். சமூக பாதுகாப்பு பலன்கள் மற்றும் 12-இலக்க UAN அட்டையை பெற நேரடி உதவி.'
                  : language === 'hi'
                  ? 'असंगठित श्रमिकों के लिए राष्ट्रीय डेटाबेस। 12-अंकीय यूएएन कार्ड, सामाजिक सुरक्षा एवं दुर्घटना बीमा लाभ प्राप्त करें।'
                  : 'National Database for Unorganised Workers. Access 12-digit portable UAN card and accidental security benefits.'}
              </p>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <a
                href="https://eshram.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#087F5B] hover:underline flex items-center gap-1"
              >
                <span>{language === 'ta' ? 'அதிகாரப்பூர்வ போர்டல்' : language === 'hi' ? 'आधिकारिक पोर्टल' : 'Official e-Shram Portal'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="tel:14434"
                className="text-purple-800 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-lg border border-purple-200 flex items-center gap-1 font-bold text-[11px]"
              >
                <PhoneCall className="w-3 h-3" />
                <span>Helpdesk: 14434</span>
              </a>
            </div>
          </div>

          {/* CARD 5: ACCIDENT SUPPORT & LEGAL AID */}
          <div className="group bg-white hover:bg-emerald-50/20 rounded-2xl p-5 border border-gray-200 hover:border-emerald-400 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-800 flex items-center justify-center shrink-0">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={handleVoiceOrbClick}
                className="w-7 h-7 rounded-full bg-gray-50 hover:bg-rose-100 text-gray-400 hover:text-rose-800 flex items-center justify-center transition-colors cursor-pointer"
                title="Speak to ask about accident compensation"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-gray-900 group-hover:text-[#087F5B] transition-colors">
                {language === 'ta'
                  ? 'விபத்து இழப்பீடு & சட்ட உதவி'
                  : language === 'hi'
                  ? 'दुर्घटना मुआवजा एवं कानूनी सहायता'
                  : 'Accident Support & Legal Aid'}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                {language === 'ta'
                  ? 'கட்டுமான தள விபத்து மரண இழப்பீடு (₹5 லட்சம்), உடல் ஊன நிவாரணம் (₹1 லட்சம்) மற்றும் மாவட்ட சட்ட உதவி மைய வழிகாட்டுதல்.'
                  : language === 'hi'
                  ? 'साइट दुर्घटना मृत्यु मुआवजा (₹5 लाख), विकलांगता राहत (₹1 लाख) एवं डीएलएसए द्वारा मुफ्त कानूनी सहायता प्रक्रिया।'
                  : 'Worksite accident compensation (up to ₹5,00,000 for fatal injuries), disability relief, and free DLSA legal counsel.'}
              </p>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <button
                onClick={() => setIsAccidentModalOpen(true)}
                className="font-bold text-[#087F5B] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{language === 'ta' ? 'நிவாரண வழிகாட்டி' : language === 'hi' ? 'राहत प्रक्रिया देखें' : 'Compensation Guide'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <a
                href="https://gms.eshram.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-800 flex items-center gap-1 font-semibold text-[11px]"
              >
                <span>Grievance Portal (GMS)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* CARD 6: GOVERNMENT JOB SUPPORT (NCS) */}
          <div className="group bg-white hover:bg-emerald-50/20 rounded-2xl p-5 border border-gray-200 hover:border-emerald-400 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={handleVoiceOrbClick}
                className="w-7 h-7 rounded-full bg-gray-50 hover:bg-teal-100 text-gray-400 hover:text-teal-800 flex items-center justify-center transition-colors cursor-pointer"
                title="Speak to ask about job services"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-gray-900 group-hover:text-[#087F5B] transition-colors">
                {language === 'ta'
                  ? 'அரசு வேலைவாய்ப்பு & திறன் மேம்பாடு (NCS)'
                  : language === 'hi'
                  ? 'सरकारी रोजगार सेवा एवं कौशल विकास (NCS)'
                  : 'National Career Service (NCS)'}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                {language === 'ta'
                  ? 'மத்திய அரசின் தேசிய வேலைவாய்ப்பு தளம். மாற்று வேலை வாய்ப்புகள், தொழிற் பயிற்சி (PMKVY) மற்றும் அங்கீகரிக்கப்பட்ட திறன் சான்றிதழ்கள்.'
                  : language === 'hi'
                  ? 'केंद्र सरकार की राष्ट्रीय करियर सेवा। वैकल्पिक रोजगार के अवसर, अप्रेंटिसशिप एवं पीएमकेवीवाई कौशल विकास मार्गदर्शन।'
                  : 'Ministry of Labour national employment platform offering alternative jobs, verified apprenticeships, and skill upgradation.'}
              </p>
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
              <a
                href="https://www.ncs.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#087F5B] hover:underline flex items-center gap-1"
              >
                <span>{language === 'ta' ? 'NCS போர்டல் திறக்க' : language === 'hi' ? 'एनसीएस पोर्टल खोलें' : 'Open NCS Portal'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-[11px] font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                Free Govt Service
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* =========================================================================
          STATUTORY DISCLAIMER FOOTER (MATCHING MOCKUP)
          ========================================================================= */}
      <div className="text-center pt-2">
        <p className="text-[11px] text-gray-400 font-medium">
          {language === 'ta'
            ? 'அரசு சேவைகளுக்கான அதிகாரப்பூர்வ வழிகாட்டுதலை வழங்கும் சுயாதீன தளம்.'
            : language === 'hi'
            ? 'आधिकारिक सरकारी सेवाओं के लिए मार्गदर्शन प्रदान करने वाला स्वतंत्र मंच।'
            : 'Independent platform providing guidance to official government services.'}
        </p>
      </div>

      {/* =========================================================================
          MODAL 1: MINIMUM WAGE CHECKER CALCULATOR
          ========================================================================= */}
      {isWageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-200 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300">
                  {language === 'ta' ? 'அதிகாரப்பூர்வ ஊதிய அறிவிப்பு' : language === 'hi' ? 'आधिकारिक मजदूरी अधिसूचना' : 'Statutory Wage Schedule'}
                </span>
                <h3 className="text-xl font-bold text-gray-900 mt-1">
                  {language === 'ta' ? 'குறைந்தபட்ச ஊதிய சரிபார்ப்பாளர்' : language === 'hi' ? 'न्यूनतम मजदूरी चेकर' : 'Minimum Wage Calculator'}
                </h3>
              </div>
              <button
                onClick={() => setIsWageModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Jurisdiction Toggle: Tamil Nadu vs Central Sphere */}
            <div className="flex gap-2 p-1.5 bg-gray-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setActiveSphere('tn')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeSphere === 'tn'
                    ? 'bg-[#087F5B] text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {language === 'ta' ? 'தமிழ்நாடு அரசு அட்டவணை' : language === 'hi' ? 'तमिलनाडु राज्य दरें' : 'Tamil Nadu State Rates'}
              </button>
              <button
                type="button"
                onClick={() => setActiveSphere('central')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeSphere === 'central'
                    ? 'bg-[#102B46] text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {language === 'ta' ? 'மத்திய அரசு அட்டவணை' : language === 'hi' ? 'केंद्र सरकार दरें' : 'Central Sphere Rates'}
              </button>
            </div>

            {/* Trade Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 block">
                {language === 'ta' ? 'தொழில் / பணிப் பிரிவு:' : language === 'hi' ? 'कार्य / व्यवसाय श्रेणी:' : 'Select Construction Trade:'}
              </label>
              <select
                value={selectedTradeIndex}
                onChange={(e) => setSelectedTradeIndex(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
              >
                {MINIMUM_WAGE_DATABASE.map((item, index) => (
                  <option key={index} value={index}>
                    {language === 'ta' ? item.tradeTa : language === 'hi' ? item.tradeHi : item.trade} ({item.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Selected Wage Callout */}
            <div className="p-5 rounded-2xl bg-[#EBF6EE] border-2 border-[#C8E6C9] space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#087F5B]">
                <span>
                  {language === 'ta' ? 'சட்டப்பூர்வ குறைந்தபட்ச தினக்கூலி' : language === 'hi' ? 'अधिसूचित न्यूनतम दैनिक मजदूरी' : 'Statutory Daily Wage Standard'}
                </span>
                <span className="bg-[#087F5B] text-white text-[10px] px-2 py-0.5 rounded-full uppercase">
                  {selectedTrade.category}
                </span>
              </div>

              <div className="text-3xl sm:text-4xl font-black text-[#102B46] font-mono">
                ₹{activeSphere === 'tn' ? selectedTrade.dailyWageTn : selectedTrade.dailyWageCentral}
                <span className="text-xs font-normal text-gray-600 ml-2">/ {language === 'ta' ? 'நாள் (8 மணி நேரம்)' : language === 'hi' ? 'दिन (8 घंटे)' : 'day (8 hours)'}</span>
              </div>

              <div className="text-xs text-gray-600 pt-1 border-t border-emerald-200 flex justify-between">
                <span>{language === 'ta' ? 'மாதாந்திர மதிப்பீடு (26 நாட்கள்):' : language === 'hi' ? 'मासिक आधार (26 दिन):' : 'Monthly Basis (26 Days):'}</span>
                <span className="font-bold text-gray-900 font-mono">
                  ₹{((activeSphere === 'tn' ? selectedTrade.dailyWageTn : selectedTrade.dailyWageCentral) * 26).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Legal Notice */}
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-600 space-y-1">
              <strong>{language === 'ta' ? 'சட்ட அறிவிப்பு:' : language === 'hi' ? 'कानूनी नियम:' : 'Legal Provision:'}</strong>
              <p>
                {language === 'ta'
                  ? 'குறைந்தபட்ச ஊதிய சட்டம் 1948 இன் படி, இந்த விகிதத்திற்குக் கீழ் ஊதியம் வழங்குவது சட்டவிரோதமாகும். கூடுதல் நேர வேலைக்கு இருமடங்கு கூலி வழங்கப்பட வேண்டும்.'
                  : language === 'hi'
                  ? 'न्यूनतम मजदूरी अधिनियम 1948 के तहत इससे कम भुगतान करना कानूनी अपराध है। ओवरटाइम कार्य के लिए दोगुना भुगतान देय है।'
                  : 'Under the Minimum Wages Act 1948, paying below the notified rate is prohibited. Overtime work must be compensated at double the normal wage rate.'}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <a
                href="https://labour.tn.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-[#087F5B] hover:bg-[#066549] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <span>{language === 'ta' ? 'அதிகாரப்பூர்வ அரசாணை' : language === 'hi' ? 'आधिकारिक अधिसूचना' : 'Official Gazette'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: TN CONSTRUCTION WORKERS WELFARE BOARD SCHEMES
          ========================================================================= */}
      {isSchemeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-200 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-900 px-2.5 py-0.5 rounded-full border border-blue-300">
                  TNUWWB Guide
                </span>
                <h3 className="text-xl font-bold text-gray-900 mt-1">
                  {language === 'ta' ? 'தமிழ்நாடு கட்டுமான நல வாரிய திட்டங்கள்' : language === 'hi' ? 'तमिलनाडु निर्माण कल्याण बोर्ड योजनाएं' : 'TNUWWB Welfare Schemes Guide'}
                </h3>
              </div>
              <button
                onClick={() => setIsSchemeModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <div className="flex justify-between font-bold text-gray-900">
                  <span>1. {language === 'ta' ? 'மாத ஓய்வூதியம்' : language === 'hi' ? 'मासिक वृद्धावस्था पेंशन' : 'Monthly Pension Scheme'}</span>
                  <span className="text-[#087F5B]">₹1,000 / month</span>
                </div>
                <p className="text-gray-600">
                  {language === 'ta'
                    ? '60 வயது நிறைவடைந்த பதிவு பெற்ற தொழிலாளர்களுக்கு ஆயுள் முழுவதும் மாதாந்திர ஓய்வூதியம்.'
                    : language === 'hi'
                    ? '60 वर्ष पूर्ण करने वाले पंजीकृत निर्माण श्रमिकों के लिए आजीवन मासिक पेंशन।'
                    : 'Lifelong monthly pension for registered construction workers upon completing 60 years of age.'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <div className="flex justify-between font-bold text-gray-900">
                  <span>2. {language === 'ta' ? 'குழந்தைகள் கல்வி உதவித்தொகை' : language === 'hi' ? 'बच्चों की शिक्षा छात्रवृत्ति' : 'Education Assistance for Children'}</span>
                  <span className="text-blue-700">₹1,500 – ₹8,000 / year</span>
                </div>
                <p className="text-gray-600">
                  {language === 'ta'
                    ? '10-ஆம் வகுப்பு, 12-ஆம் வகுப்பு, பட்டப்படிப்பு மற்றும் ஐடிஐ/பாலிடெக்னிக் பயிலும் குழந்தைகளுக்கு ஆண்டுதோறும் கல்வி உதவி.'
                    : language === 'hi'
                    ? 'कक्षा 10, 12, स्नातक एवं आईटीआई/पॉलिटेक्निक में पढ़ने वाले बच्चों के लिए वार्षिक छात्रवृत्ति।'
                    : 'Annual educational financial grants from 10th standard up to professional degree and ITI/Polytechnic courses.'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <div className="flex justify-between font-bold text-gray-900">
                  <span>3. {language === 'ta' ? 'திருமண நிதி உதவி' : language === 'hi' ? 'विवाह सहायता अनुदान' : 'Marriage Financial Assistance'}</span>
                  <span className="text-amber-800">₹20,000</span>
                </div>
                <p className="text-gray-600">
                  {language === 'ta'
                    ? 'தொழிலாளர் அல்லது அவர்களின் மகன்/மகள் திருமணத்திற்கு அரசு வழங்கும் உதவித்தொகை.'
                    : language === 'hi'
                    ? 'पंजीकृत श्रमिक या उनके पुत्र/पुत्री के विवाह हेतु सरकारी अनुदान।'
                    : 'One-time marriage grant payable to registered worker or for their son/daughter marriage.'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <div className="flex justify-between font-bold text-gray-900">
                  <span>4. {language === 'ta' ? 'மகப்பேறு உதவித்தொகை' : language === 'hi' ? 'मातृत्व सहायता' : 'Maternity Assistance'}</span>
                  <span className="text-purple-800">₹6,000 + Delivery Aid</span>
                </div>
                <p className="text-gray-600">
                  {language === 'ta'
                    ? 'பெண் கட்டுமானத் தொழிலாளர்களுக்கு குழந்தை பிறப்பிற்கான நிதி உதவி மற்றும் ஊட்டச்சத்து மானியம்.'
                    : language === 'hi'
                    ? 'महिला निर्माण श्रमिकों के लिए प्रसव सहायता एवं पोषण अनुदान।'
                    : 'Maternity assistance grant and nutritional support for female construction workers.'}
                </p>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-xs text-gray-500">Official Registration: ₹100 renewal every 2 years</span>
              <a
                href="https://tnuwwb.tn.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-[#087F5B] hover:bg-[#066549] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <span>{language === 'ta' ? 'ஆன்லைனில் பதிவு செய்ய' : language === 'hi' ? 'ऑनलाइन आवेदन करें' : 'Apply on Portal'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: ACCIDENT COMPENSATION & RELIEF STEPS
          ========================================================================= */}
      {isAccidentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-200 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-900 px-2.5 py-0.5 rounded-full border border-rose-300">
                  Compensation Protocol
                </span>
                <h3 className="text-xl font-bold text-gray-900 mt-1">
                  {language === 'ta' ? 'கட்டுமான விபத்து இழப்பீடு வழிகாட்டி' : language === 'hi' ? 'साइट दुर्घटना मुआवजा एवं राहत प्रक्रिया' : 'Worksite Accident Relief Protocol'}
                </h3>
              </div>
              <button
                onClick={() => setIsAccidentModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 bg-rose-50 rounded-xl border border-rose-200 space-y-1">
                <span className="font-bold text-rose-900 block text-sm">
                  {language === 'ta' ? 'விபத்து மரண இழப்பீடு' : language === 'hi' ? 'दुर्घटना मृत्यु मुआवजा' : 'Fatal Worksite Accident Aid'}
                </span>
                <div className="text-2xl font-black text-rose-700 font-mono">₹5,00,000</div>
                <p className="text-gray-700">
                  {language === 'ta'
                    ? 'கட்டுமான பணியின் போது விபத்து காரணமாக ஏற்படும் உயிரிழப்புகளுக்கு வாரிசுதாரருக்கு வழங்கப்படும் அவசர இழப்பீடு.'
                    : language === 'hi'
                    ? 'कार्यस्थल पर दुर्घटना से मृत्यु होने पर आश्रितों को देय वैधानिक सहायता।'
                    : 'Immediate statutory grant payable to dependents under TNUWW & BOCW welfare rules.'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <span className="font-bold text-gray-900 block">
                  {language === 'ta' ? 'உடல் உறுப்பு இழப்பு / நிரந்தர ஊனம்' : language === 'hi' ? 'स्थायी विकलांगता राहत' : 'Permanent Disability Relief'}
                </span>
                <div className="text-lg font-black text-gray-800 font-mono">₹1,00,000 – ₹2,50,000</div>
                <p className="text-gray-600">
                  {language === 'ta'
                    ? 'விபத்தினால் ஏற்படும் நிரந்தர அல்லது பகுதி ஊனத்திற்கு மருத்துவக் குழு சான்றளித்தபடி வழங்கப்படும் தொகை.'
                    : language === 'hi'
                    ? 'चिकित्सा बोर्ड के प्रमाणीकरण अनुसार आंशिक या पूर्ण विकलांगता पर देय राहत।'
                    : 'Assistance based on percentage of disability certified by district medical board.'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <span className="font-bold text-gray-900 block">
                  {language === 'ta' ? 'இறுதிச் சடங்கு உதவி' : language === 'hi' ? 'अंतिम संस्कार सहायता' : 'Funeral Expenses Assistance'}
                </span>
                <div className="text-base font-bold text-gray-800 font-mono">₹5,000</div>
                <p className="text-gray-600">
                  {language === 'ta'
                    ? 'உடனடி ஈமச்சடங்கு செலவிற்காக வழங்கப்படும் உடனடி நிதி உதவி.'
                    : language === 'hi'
                    ? 'तत्काल अंतिम संस्कार खर्च के लिए प्रदान की जाने वाली सहायता।'
                    : 'Immediate financial aid disbursed to the family for funeral arrangements.'}
                </p>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 flex items-center justify-between">
              <span>{language === 'ta' ? 'இலவச சட்ட ஆலோசனை உதவி:' : language === 'hi' ? 'मुफ्त कानूनी सहायता:' : 'Free Legal Counsel:'} DLSA Helpline: 15100</span>
              <a href="tel:15100" className="font-bold text-[#087F5B] hover:underline">Call 15100</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
