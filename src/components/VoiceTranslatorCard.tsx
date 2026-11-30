'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { RealTimeVoiceTranslatorModal } from '@/components/RealTimeVoiceTranslatorModal';
import {
  ArrowRightLeft,
  Sparkles,
  Mic,
  Volume2,
  HardHat,
  Building,
  Zap,
} from 'lucide-react';

interface VoiceTranslatorCardProps {
  speakerMode?: 'worker' | 'contractor';
}

export function VoiceTranslatorCard({ speakerMode = 'worker' }: VoiceTranslatorCardProps) {
  const { language } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="bg-[#0F2942] bg-gradient-to-r from-[#0F2942] via-[#163a5c] to-[#05603A] text-white rounded-3xl p-5 sm:p-6 shadow-sm border border-emerald-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-[#E6C687] shrink-0 border border-white/10 shadow-xs">
            <ArrowRightLeft className="w-6 h-6 animate-pulse" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-sans font-black text-sm sm:text-base text-white">
                {language === 'ta'
                  ? 'நேரலை குரல் மொழிபெயர்ப்பாளர்'
                  : language === 'hi'
                  ? 'रीयल-टाइम वॉयस ट्रांसलेटर'
                  : 'Real-Time Voice Translator'}
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#E6C687] text-[#0F2942] px-2 py-0.5 rounded-full font-sans">
                Innovation • Tamil ⇄ Hindi
              </span>
              <span className="text-[10px] font-bold tracking-wider bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 px-2 py-0.5 rounded-full">
                🚀 Hackathon Finale
              </span>
            </div>
            <p className="text-xs text-white/80 leading-relaxed max-w-xl">
              {language === 'ta'
                ? 'தமிழ் தொழிலாளியும் இந்தி ஒப்பந்ததாரரும் தங்களது சொந்த மொழியில் பேசலாம். AI மொழிபெயர்த்து குரல் மூலம் பதிலளிக்கும். (இறுதிப் போட்டியில் நேரலையாக வரவுள்ளது!)'
                : language === 'hi'
                ? 'तमिल श्रमिक और हिन्दी ठेकेदार अपनी-अपनी भाषा में बोल सकते हैं। AI तुरंत अनुवाद कर दूसरे की भाषा में वॉयस रिस्पॉन्स देगा।'
                : 'Tamil worker and Hindi contractor speak in their own languages. AI translates and gives voice response in the counterpart’s language.'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-[#E6C687] hover:bg-[#d8b570] active:scale-95 text-[#0F2942] rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 cursor-pointer shadow-md"
        >
          <Mic className="w-4 h-4 text-[#0F2942]" />
          <span>
            {language === 'ta'
              ? 'மொழிபெயர்ப்பாளரைத் திற (Preview)'
              : language === 'hi'
              ? 'ट्रांसलेटर खोलें (Preview)'
              : 'Launch Live Translator (Preview)'}
          </span>
        </button>
      </div>

      <RealTimeVoiceTranslatorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultSpeaker={speakerMode}
      />
    </>
  );
}
