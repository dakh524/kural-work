'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { Volume2, Sparkles, RotateCcw } from 'lucide-react';

export function GovernmentTopBar({ onResetDemo }: { onResetDemo?: () => void }) {
  const { language, setLanguage, supportedLanguages } = useLanguage();
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');

  const adjustFontSize = (size: 'sm' | 'base' | 'lg') => {
    setFontSize(size);
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (size === 'sm') root.style.fontSize = '14px';
      if (size === 'base') root.style.fontSize = '16px';
      if (size === 'lg') root.style.fontSize = '18px';
    }
  };

  return (
    <div className="w-full text-xs font-sans select-none z-50">
      {/* Saffron, White, Green National Design Ribbon */}
      <div className="h-1 w-full flex">
        <div className="flex-1 bg-[#FF9933]" />
        <div className="flex-1 bg-[#FFFFFF] border-y border-gray-200" />
        <div className="flex-1 bg-[#138808]" />
      </div>

      {/* Accessible Top Bar */}
      <div className="bg-[#0F2942] text-white py-1 px-3 sm:px-6 lg:px-8 border-b border-white/10 flex items-center justify-between text-[11px] gap-2">
        {/* Left: Independent GovTech Hackathon Prototype Identification */}
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center gap-1 font-bold text-[#E6C687] text-[10px] tracking-wide uppercase bg-white/10 px-2 py-0.5 rounded border border-white/15 whitespace-nowrap shrink-0">
            <Sparkles className="w-3 h-3 text-[#E6C687]" />
            Independent GovTech
          </span>
          <span className="text-gray-300 text-[11px] font-medium truncate hidden sm:inline">
            Scaler × Wispr Flow Hackathon • India Runs on Voice
          </span>
        </div>

        {/* Right: Accessibility Controls & Voice Readout */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Skip to Main Content */}
          <a
            href="#main-content"
            className="hidden lg:inline hover:underline text-gray-300 hover:text-white text-[10px]"
          >
            Skip to Main
          </a>

          {/* Text Resizer (A- / A / A+) */}
          <div className="flex items-center bg-white/10 rounded px-1.5 py-0.5 gap-1 border border-white/15">
            <button
              onClick={() => adjustFontSize('sm')}
              title="Decrease Font Size"
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                fontSize === 'sm' ? 'bg-[#C5A059] text-[#0F2942]' : 'hover:bg-white/20 text-gray-200'
              }`}
            >
              A-
            </button>
            <button
              onClick={() => adjustFontSize('base')}
              title="Default Font Size"
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                fontSize === 'base' ? 'bg-[#C5A059] text-[#0F2942]' : 'hover:bg-white/20 text-gray-200'
              }`}
            >
              A
            </button>
            <button
              onClick={() => adjustFontSize('lg')}
              title="Increase Font Size"
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                fontSize === 'lg' ? 'bg-[#C5A059] text-[#0F2942]' : 'hover:bg-white/20 text-gray-200'
              }`}
            >
              A+
            </button>
          </div>

          {/* Screen Reader Audio Trigger */}
          <button
            onClick={() => {
              if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const text = language === 'ta'
                  ? 'குரல் ஒர்க். வாய்ஸ் வழி தொழிலாளர் ஊதிய பாதுகாப்பு மற்றும் சமரச தளம்.'
                  : language === 'hi'
                  ? 'कुरल वर्क. वॉयस-फर्स्ट श्रमिक मजदूरी सुरक्षा एवं समाधान मंच.'
                  : 'Kural Work. A multilingual voice-first wage protection and dispute reconciliation platform.';
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
                window.speechSynthesis.speak(utterance);
              }
            }}
            title="Listen to page summary"
            className="flex items-center gap-1 hover:text-[#E6C687] text-gray-300 transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#E6C687]" />
            <span className="hidden md:inline text-[10px]">Audio</span>
          </button>

          {/* Demo Reset */}
          {onResetDemo && (
            <button
              onClick={onResetDemo}
              title="Reset Demo Dataset to 15 vs 13 days"
              className="text-[#E6C687] hover:underline font-bold text-[10px] flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
