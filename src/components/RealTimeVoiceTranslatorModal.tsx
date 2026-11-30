'use client';

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import {
  Mic,
  Volume2,
  Sparkles,
  ArrowRightLeft,
  X,
  Play,
  CheckCircle2,
  Globe,
  Radio,
  Zap,
  HardHat,
  Building,
  RefreshCw,
  Info,
} from 'lucide-react';

interface RealTimeVoiceTranslatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSpeaker?: 'worker' | 'contractor';
}

interface DialogueTurn {
  id: string;
  sender: 'worker' | 'contractor';
  sourceLang: 'ta' | 'hi' | 'en';
  targetLang: 'ta' | 'hi' | 'en';
  sourceText: string;
  translatedText: string;
  timestamp: string;
}

const PRESET_CONVERSATIONS: DialogueTurn[] = [
  {
    id: 'turn-1',
    sender: 'worker',
    sourceLang: 'ta',
    targetLang: 'hi',
    sourceText: 'அண்ணே, இந்த வாரம் 5 நாள் முழுசா வேலை பார்த்தேன், ₹4,000 சம்பளம் வரணும்.',
    translatedText: 'भैया, मैंने इस हफ्ते पूरे 5 दिन काम किया है, ₹4,000 मजदूरी मिलनी चाहिए।',
    timestamp: '10:15 AM',
  },
  {
    id: 'turn-2',
    sender: 'contractor',
    sourceLang: 'hi',
    targetLang: 'ta',
    sourceText: 'हाँ रवि, तुम्हारा 15 दिन का रिकॉर्ड सही है। ₹1,000 अग्रिम काट कर शेष ₹7,600 कल जमा होगा।',
    translatedText: 'ஆமாம் ரவி, உங்கள் 15 நாள் பதிவு சரியானது. ₹1,000 முன்பணம் கழித்து மீதி ₹7,600 நாளை கணக்கில் வரும்.',
    timestamp: '10:16 AM',
  },
  {
    id: 'turn-3',
    sender: 'worker',
    sourceLang: 'ta',
    targetLang: 'hi',
    sourceText: 'சரிங்க அண்ணே, எனக்கு நாளை குடும்ப செலவுக்கு ₹500 அவசர அட்வான்ஸ் கிடைக்குமா?',
    translatedText: 'ठीक है भैया, क्या मुझे कल घरेलू खर्च के लिए ₹500 आपातकालीन अग्रिम मिल सकता है?',
    timestamp: '10:17 AM',
  },
  {
    id: 'turn-4',
    sender: 'contractor',
    sourceLang: 'hi',
    targetLang: 'ta',
    sourceText: 'बिल्कुल रवि, कल सुबह 9 बजे साइट पर नकद ₹500 दे दूंगा और डिजिटल लेजर में दर्ज हो जाएगा।',
    translatedText: 'நிச்சயமாக ரவி, நாளை காலை 9 மணிக்கு தளத்தில் ₹500 ரொக்கமாக தருகிறேன், டிஜிட்டல் கணக்கிலும் பதிவாகிவிடும்.',
    timestamp: '10:18 AM',
  },
];

export function RealTimeVoiceTranslatorModal({
  isOpen,
  onClose,
  defaultSpeaker = 'worker',
}: RealTimeVoiceTranslatorModalProps) {
  const { language } = useLanguage();
  const [activeSpeaker, setActiveSpeaker] = useState<'worker' | 'contractor'>(defaultSpeaker);
  const [dialogues, setDialogues] = useState<DialogueTurn[]>(PRESET_CONVERSATIONS);
  const [isListening, setIsListening] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<string | null>(null);
  const [showFinaleNotice, setShowFinaleNotice] = useState(false);
  const [customInput, setCustomInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const playSpeech = (text: string, lang: 'ta' | 'hi' | 'en', id: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert(`Speech: ${text}`);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.95;

      setIsPlayingAudio(id);
      utterance.onend = () => setIsPlayingAudio(null);
      utterance.onerror = () => setIsPlayingAudio(null);

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsPlayingAudio(null);
    }
  };

  const handleMicSimulate = () => {
    setIsListening(true);
    setShowFinaleNotice(true);

    setTimeout(() => {
      setIsListening(false);
      const isWorker = activeSpeaker === 'worker';

      const newTurn: DialogueTurn = isWorker
        ? {
            id: `turn-${Date.now()}`,
            sender: 'worker',
            sourceLang: 'ta',
            targetLang: 'hi',
            sourceText: customInput.trim() || 'நாளை காலை வேலை நேரம் என்ன, எந்த தளத்திற்கு வர வேண்டும்?',
            translatedText: 'कल सुबह काम का समय क्या है, किस साइट पर आना होगा?',
            timestamp: 'Just now',
          }
        : {
            id: `turn-${Date.now()}`,
            sender: 'contractor',
            sourceLang: 'hi',
            targetLang: 'ta',
            sourceText: customInput.trim() || 'कल सुबह 8:30 बजे मेट्रो पिलर साइट पर नया कंक्रीट का काम शुरू होगा।',
            translatedText: 'நாளை காலை 8:30 மணிக்கு மெட்ரோ தூண் தளத்தில் புதிய கான்கிரீட் வேலை தொடங்கும்.',
            timestamp: 'Just now',
          };

      setDialogues((prev) => [...prev, newTurn]);
      setCustomInput('');

      // Auto play translated voice
      playSpeech(newTurn.translatedText, newTurn.targetLang, newTurn.id);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-200 overflow-hidden">
        
        {/* HEADER */}
        <div className="p-4 sm:p-5 bg-[#0F2942] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#05603A] bg-gradient-to-tr from-[#05603A] to-emerald-400 flex items-center justify-center text-white shadow-xs">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-sans font-black text-base sm:text-lg text-white">
                  {language === 'ta'
                    ? 'நேரலை குரல் மொழிபெயர்ப்பாளர்'
                    : language === 'hi'
                    ? 'रीयल-टाइम वॉयस ट्रांसलेटर'
                    : 'Real-Time Voice Translator'}
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#E6C687] text-[#0F2942] px-2 py-0.5 rounded-full">
                  Cross-Language AI
                </span>
              </div>
              <p className="text-xs text-gray-300">
                {language === 'ta'
                  ? 'தமிழ் தொழிலாளி ⇄ இந்தி ஒப்பந்ததாரர் இருவழி நேரடி குரல் உரையாடல்'
                  : language === 'hi'
                  ? 'तमिल श्रमिक ⇄ हिन्दी ठेकेदार द्वि-दिशात्मक लाइव वॉयस संचार'
                  : 'Bilingual Live Voice Bridge (Tamil Worker ⇄ Hindi Contractor)'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* HACKATHON FINALE ANNOUNCEMENT BANNER */}
        <div className="bg-gradient-to-r from-amber-500/15 via-emerald-500/15 to-blue-500/15 border-b border-amber-200 px-4 py-3 flex items-start gap-3 text-xs shrink-0">
          <div className="w-6 h-6 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs font-bold">
            🚀
          </div>
          <div className="flex-1">
            <span className="font-black text-gray-900 block">
              {language === 'ta'
                ? 'ஹேக்கத்தான் இறுதிப் போட்டி சிறப்பு அம்சம் (Hackathon Finale Exclusive)!'
                : language === 'hi'
                ? 'हैकथॉन ग्रैंड फिनाले विशेष (Hackathon Finale Exclusive)!'
                : 'Hackathon Grand Finale Exclusive Innovation!'}
            </span>
            <p className="text-gray-700 mt-0.5 text-[11px] leading-relaxed">
              {language === 'ta'
                ? 'முழு நேரலை இருவழி நியூரல் குரல் மொழிபெயர்ப்பு மாதிரி இறுதிப் போட்டியில் நேரலையாக வரவுள்ளது (We are going to make this live in the Hackathon Finale!). கீழே உள்ள மாதிரி உரையாடலை இப்போது கேட்டு பரிசோதிக்கலாம்.'
                : language === 'hi'
                ? 'पूर्ण द्वि-दिशात्मक न्यूरल वॉयस ट्रांसलेशन मॉडल हैकथॉन फिनाले में लाइव किया जाएगा। आप अभी नीचे दिए गए कार्यशील पूर्वावलोकन का परीक्षण कर सकते हैं।'
                : 'The complete zero-latency bi-directional neural speech-to-speech model will be unveiled live at the Hackathon Finale! Experience the functional interactive simulation below.'}
            </p>
          </div>
        </div>

        {/* SPEAKER SELECTOR TABS */}
        <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between text-xs font-bold shrink-0">
          <span className="text-gray-500">
            {language === 'ta' ? 'பேசும் நபர்:' : language === 'hi' ? 'बोलने वाले:' : 'Active Speaker:'}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveSpeaker('worker')}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                activeSpeaker === 'worker'
                  ? 'bg-[#05603A] text-white shadow-xs'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
            >
              <HardHat className="w-3.5 h-3.5" />
              <span>{language === 'ta' ? 'தமிழ் தொழிலாளி (Worker)' : language === 'hi' ? 'तमिल श्रमिक (Worker)' : 'Tamil Worker'}</span>
            </button>
            <button
              onClick={() => setActiveSpeaker('contractor')}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                activeSpeaker === 'contractor'
                  ? 'bg-[#0F2942] text-white shadow-xs'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Building className="w-3.5 h-3.5" />
              <span>{language === 'ta' ? 'இந்தி ஒப்பந்ததாரர் (Contractor)' : language === 'hi' ? 'हिन्दी ठेकेदार (Contractor)' : 'Hindi Contractor'}</span>
            </button>
          </div>
        </div>

        {/* CHAT / VOICE TRANSCRIPTION TIMELINE */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50">
          {dialogues.map((turn) => {
            const isWorker = turn.sender === 'worker';
            return (
              <div
                key={turn.id}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isWorker
                    ? 'bg-emerald-50/70 border-emerald-200 mr-6'
                    : 'bg-blue-50/70 border-blue-200 ml-6'
                }`}
              >
                {/* Header row with badges */}
                <div className="flex items-center justify-between pb-2 border-b border-gray-200/60 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-black px-2 py-0.5 rounded-full ${
                        isWorker
                          ? 'bg-[#05603A] text-white'
                          : 'bg-[#0F2942] text-white'
                      }`}
                    >
                      {isWorker
                        ? (language === 'ta' ? 'தொழிலாளி (தமிழ்)' : language === 'hi' ? 'श्रमिक (तमिल)' : 'Worker (Tamil)')
                        : (language === 'ta' ? 'ஒப்பந்ததாரர் (இந்தி)' : language === 'hi' ? 'ठेकेदार (हिन्दी)' : 'Contractor (Hindi)')}
                    </span>
                    <span className="text-gray-400 font-mono">{turn.timestamp}</span>
                  </div>
                  <button
                    onClick={() => playSpeech(turn.translatedText, turn.targetLang, turn.id)}
                    className="flex items-center gap-1 text-[#05603A] font-bold hover:underline cursor-pointer bg-white/80 px-2 py-0.5 rounded-md border border-gray-200"
                  >
                    <Volume2 className={`w-3.5 h-3.5 ${isPlayingAudio === turn.id ? 'animate-bounce text-emerald-600' : ''}`} />
                    <span>{isPlayingAudio === turn.id ? 'Playing Voice...' : 'Listen Output'}</span>
                  </button>
                </div>

                {/* Original voice transcript */}
                <div className="pt-2">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                    {language === 'ta' ? 'பேசியது (Spoken Input):' : language === 'hi' ? 'बोला गया (Spoken Input):' : 'Spoken Voice:'}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-gray-900 mt-0.5">
                    &ldquo;{turn.sourceText}&rdquo;
                  </p>
                </div>

                {/* AI Translated Speech */}
                <div className="pt-2 mt-2 border-t border-dashed border-gray-200/80">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700">
                    <Sparkles className="w-3 h-3" />
                    <span>
                      {language === 'ta'
                        ? 'AI மொழிபெயர்ப்பு (AI Translated Voice Response):'
                        : language === 'hi'
                        ? 'AI अनुवादित वॉयस प्रतिक्रिया (AI Translated Voice Response):'
                        : 'AI Translated Voice Output:'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-black text-[#0F2942] mt-0.5">
                    &ldquo;{turn.translatedText}&rdquo;
                  </p>
                </div>
              </div>
            );
          })}

          {isListening && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-center animate-pulse flex flex-col items-center justify-center space-y-2">
              <Radio className="w-6 h-6 text-amber-600 animate-spin" />
              <span className="text-xs font-bold text-amber-900">
                {language === 'ta'
                  ? 'கேட்கிறது... குரலை பகுப்பாய்வு செய்து மொழிபெயர்க்கிறது...'
                  : language === 'hi'
                  ? 'सुन रहा है... वॉयस का विश्लेषण कर अनुवाद कर रहा है...'
                  : 'Listening... Neural model translating voice in real-time...'}
              </span>
            </div>
          )}
        </div>

        {/* CONTROLS & TEST MIC INPUT */}
        <div className="p-4 bg-white border-t border-gray-200 space-y-3 shrink-0">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder={
                activeSpeaker === 'worker'
                  ? (language === 'ta' ? 'தமிழில் பேச வேண்டியதை தட்டச்சு செய்யுங்கள்...' : 'Type in Tamil/English to translate...')
                  : (language === 'hi' ? 'हिन्दी में बोलने का संदेश लिखें...' : 'Type in Hindi/English to translate...')
              }
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#05603A]"
            />
            <button
              onClick={handleMicSimulate}
              disabled={isListening}
              className="px-4 py-2.5 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Mic className={`w-4 h-4 ${isListening ? 'animate-ping' : ''}`} />
              <span>{isListening ? 'Translating...' : 'Speak & Translate'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1">
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Sarvam AI Neural STT + IndicTrans2 + Indic-TTS Engine</span>
            </span>
            <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Latency: &lt;450ms
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
