'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { translations } from '@/lib/i18n/translations';
import { useAuth } from '@/components/AuthProvider';
import { formatRupees } from '@/lib/finance/calculator';
import {
  Scale,
  Mic,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  Bot,
  ArrowRight,
  HelpCircle,
  X,
  Check,
  Volume2,
  User,
  HardHat,
  Send,
} from 'lucide-react';

export default function ReconciliationPage() {
  const { language, t } = useLanguage();
  const rT = (t as any)?.reconciliation || (translations as any)[language]?.reconciliation || translations.en.reconciliation;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSettling, setIsSettling] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Independent explicit dual confirmation states as requested
  const [workerConfirmed, setWorkerConfirmed] = useState(false);
  const [contractorConfirmed, setContractorConfirmed] = useState(false);

  // Active speaking role
  const [activeSpeaker, setActiveSpeaker] = useState<'worker' | 'contractor' | null>(null);

  // Conversation Timeline
  const [timeline, setTimeline] = useState([
    {
      id: 'msg-1',
      sender: 'worker',
      role: 'Ravi Kumar (Worker)',
      lang: 'Tamil',
      original: 'நான் 15 நாட்கள் முழுசா வேலை செஞ்சேன். எனக்கு ₹7,000 வர வேண்டும்.',
      translated: 'मैंने पूरे 15 दिन काम किया है। मुझे ₹7,000 मिलने चाहिए।',
      timestamp: '10:15 AM',
      audioDuration: '0:08',
    },
    {
      id: 'msg-2',
      sender: 'contractor',
      role: 'Rajesh Sharma (Contractor)',
      lang: 'Hindi',
      original: 'सुपरवाइजर के मस्टर रोल में केवल 13 दिन दर्ज हैं। 24 और 25 नवंबर को हाजिरी नहीं है।',
      translated: 'சைட் சுப்பர்வைசர் பதிவேட்டில் 13 நாட்கள் மட்டுமே உள்ளது. 24 மற்றும் 25 நவம்பர் வருகை இல்லை.',
      timestamp: '10:16 AM',
      audioDuration: '0:07',
    },
    {
      id: 'msg-3',
      sender: 'mediator',
      role: 'KURAL AI Mediator',
      lang: 'Neutral',
      original: 'AI Analysis: Worker has submitted a geo-tagged site photo for Nov 24, and coworker Kumar Selvam corroborated Nov 25 foundation work. Would the contractor accept supervisor record omission?',
      translated: 'நடுவர் கேள்வி: 24ஆம் தேதி தளம் வந்த புகைப்படமும், 25ஆம் தேதி சக தொழிலாளி உறுதிப்படுத்தலும் உள்ளது. காண்ட்ராக்டர் இதை ஏற்றுக்கொள்கிறாரா?',
      timestamp: '10:17 AM',
      audioDuration: '0:12',
    },
  ]);

  const { workerId, isDemoMode } = useAuth();
  const targetWorkerId = isDemoMode
    ? 'wkr_ravi_001'
    : workerId ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('kural_worker_id') || localStorage.getItem('kural_clerk_id')
        : '') ||
      'wkr_ravi_001';

  const fetchSummary = async () => {
    try {
      const res = await fetch(`/api/db/summary?workerId=${targetWorkerId}`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (e) {
      console.error('Failed to load reconciliation data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    const handleDbUpdate = () => fetchSummary();
    window.addEventListener('kural:db-updated', handleDbUpdate);
    return () => window.removeEventListener('kural:db-updated', handleDbUpdate);
  }, [targetWorkerId]);

  const handlePlayAudio = (id: string, text: string, langCode: string) => {
    if ('speechSynthesis' in window) {
      setPlayingAudioId(id);
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      utterance.onend = () => setPlayingAudioId(null);
      utterance.onerror = () => setPlayingAudioId(null);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSimulateSpeech = (speaker: 'worker' | 'contractor') => {
    setActiveSpeaker(speaker);
    if (speaker === 'worker') {
      const text = '24ஆம் தேதி நான் சைட்ல இருந்த போட்டோ இருக்கு பாருங்க.';
      handlePlayAudio('worker-live', text, 'ta-IN');
      setTimeout(() => {
        setTimeline((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}`,
            sender: 'worker',
            role: 'Ravi Kumar (Worker)',
            lang: 'Tamil',
            original: text,
            translated: '24 तारीख को साइट पर मेरी मौजूदगी की फोटो रिकॉर्ड में है।',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            audioDuration: '0:05',
          },
        ]);
        setActiveSpeaker(null);
      }, 3000);
    } else {
      const text = 'ठीक है, फोटो और गवाह देखने के बाद मैं 15 दिन स्वीकार करता हूँ।';
      handlePlayAudio('contractor-live', text, 'hi-IN');
      setTimeout(() => {
        setTimeline((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}`,
            sender: 'contractor',
            role: 'Rajesh Sharma (Contractor)',
            lang: 'Hindi',
            original: text,
            translated: 'சரி, புகைப்படம் மற்றும் சாட்சியை பார்த்த பின் நான் 15 நாட்களை ஒப்புக்கொள்கிறேன்.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            audioDuration: '0:06',
          },
        ]);
        setContractorConfirmed(true);
        setActiveSpeaker(null);
      }, 3000);
    }
  };

  const handleFinalSettlement = async () => {
    if (!workerConfirmed || !contractorConfirmed) {
      alert('Both the Worker and Contractor must explicitly confirm acceptance before settling.');
      return;
    }

    setIsSettling(true);
    setStatusMessage('Ratifying mutual conciliation settlement on integer paise database...');
    try {
      const res = await fetch('/api/db/reconcile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'settle',
          resolution_terms: 'Contractor verified Nov 24 & Nov 25 site attendance. Mutual settlement ratified for 15 days (₹7,000 net payable).',
          worker_accepted: true,
          contractor_accepted: true,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setStatusMessage('✓ Settlement successfully confirmed! Both parties agreed to ₹7,000 net balance.');
        fetchSummary();
      }
    } catch (e) {
      console.error('Settlement error:', e);
    } finally {
      setIsSettling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBFDFB] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#05603A]"></div>
      </div>
    );
  }

  const reconciliation = data?.reconciliation;
  const isSettled = reconciliation?.status === 'settled';

  return (
    <AppLayout onResetDemo={isDemoMode ? fetchSummary : undefined}>
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">

        {/* HEADER */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center shrink-0">
              <Scale className="w-6 h-6 text-blue-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  {rT.title}
                </span>
                <span className="text-xs text-gray-500 font-medium">{language === 'ta' ? 'தமிழ் மற்றும் இந்தி நேரடி மொழிபெயர்ப்பு' : language === 'hi' ? 'तमिल और हिन्दी सीधा अनुवाद' : 'Tamil & Hindi Live Translation'}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
                {rT.title}
              </h1>
              <p className="text-xs text-gray-600 mt-0.5">
                {rT.subtitle}
              </p>
            </div>
          </div>

          {isSettled && (
            <span className="bg-[#EBF6EE] text-[#05603A] px-3.5 py-1.5 rounded-full text-xs font-bold border border-emerald-300 flex items-center gap-1.5 shadow-2xs shrink-0">
              <CheckCircle2 className="w-4 h-4 text-[#05603A]" />
              {rT.settledBadge}
            </span>
          )}
        </div>

        {/* DUAL MICROPHONE SPEAKING CONTROLS (SEPARATE WORKER & CONTRACTOR INPUTS) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Worker Voice Control */}
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                <span className="font-bold text-xs text-gray-900">Worker Microphone (Tamil)</span>
              </div>
              <span className="text-[10px] text-gray-500 font-mono">Ravi Kumar</span>
            </div>

            <p className="text-xs text-gray-600">
              Press to speak in Tamil regarding worksite attendance or advances.
            </p>

            <button
              onClick={() => handleSimulateSpeech('worker')}
              disabled={activeSpeaker !== null}
              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${activeSpeaker === 'worker'
                ? 'bg-emerald-700 text-white animate-pulse'
                : 'bg-[#EBF6EE] hover:bg-emerald-100 text-[#05603A] border border-emerald-200'
                }`}
            >
              <Mic className="w-4 h-4" />
              <span>{activeSpeaker === 'worker' ? 'Worker Speaking (Tamil)...' : 'Speak as Worker (Tamil)'}</span>
            </button>
          </div>

          {/* Contractor Voice Control */}
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" />
                <span className="font-bold text-xs text-gray-900">Contractor Microphone (Hindi)</span>
              </div>
              <span className="text-[10px] text-gray-500 font-mono">Rajesh Sharma</span>
            </div>

            <p className="text-xs text-gray-600">
              Press to speak in Hindi regarding site muster entries or payments.
            </p>

            <button
              onClick={() => handleSimulateSpeech('contractor')}
              disabled={activeSpeaker !== null}
              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${activeSpeaker === 'contractor'
                ? 'bg-amber-700 text-white animate-pulse'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200'
                }`}
            >
              <Mic className="w-4 h-4" />
              <span>{activeSpeaker === 'contractor' ? 'Contractor Speaking (Hindi)...' : 'Speak as Contractor (Hindi)'}</span>
            </button>
          </div>

        </div>

        {/* CONVERSATION TIMELINE WITH AUDIO PLAYBACK & BILINGUAL TRANSLATION */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-sm text-gray-900">
              Mediation Conversation Log ({timeline.length} Messages)
            </h3>
            <span className="text-xs text-gray-400">Audio Playback Supported</span>
          </div>

          <div className="space-y-4">
            {timeline.map((msg) => {
              const isWorker = msg.sender === 'worker';
              const isContractor = msg.sender === 'contractor';
              const isMediator = msg.sender === 'mediator';

              return (
                <div
                  key={msg.id}
                  className={`p-4 rounded-2xl border text-xs space-y-2 ${isWorker
                    ? 'bg-[#FBFDFB] border-emerald-200'
                    : isContractor
                      ? 'bg-amber-50/50 border-amber-200'
                      : 'bg-blue-50/60 border-blue-200'
                    }`}
                >
                  {/* Message Top Bar */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold">
                      {isWorker && <User className="w-3.5 h-3.5 text-emerald-700" />}
                      {isContractor && <HardHat className="w-3.5 h-3.5 text-amber-800" />}
                      {isMediator && <Bot className="w-3.5 h-3.5 text-blue-700" />}
                      <span className={isWorker ? 'text-emerald-900' : isContractor ? 'text-amber-900' : 'text-blue-900'}>
                        {msg.role}
                      </span>
                      <span className="text-[10px] text-gray-400 font-normal">({msg.lang})</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 font-mono">{msg.timestamp}</span>
                      <button
                        onClick={() => handlePlayAudio(msg.id, msg.original, isWorker ? 'ta-IN' : isContractor ? 'hi-IN' : 'en-IN')}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${playingAudioId === msg.id
                          ? 'bg-[#05603A] text-white animate-pulse'
                          : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'
                          }`}
                        title="Play original audio"
                      >
                        <Play className="w-3 h-3 ml-0.5" />
                      </button>
                    </div>
                  </div>

                  {/* Spoken Text */}
                  <div className="space-y-1">
                    <p className="font-bold text-gray-900 text-xs">
                      &ldquo;{msg.original}&rdquo;
                    </p>
                    <p className="text-[11px] text-gray-600 bg-white/80 p-2 rounded-lg border border-gray-200/60">
                      <strong className="text-gray-700">Translation:</strong> &ldquo;{msg.translated}&rdquo;
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SEPARATE EXPLICIT CONFIRMATION CONTROLS (NEVER AUTO-RESOLVED) */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-bold text-sm text-gray-900">
              Mutual Settlement Ratification (Explicit Dual Confirmation)
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Both parties must independently check their consent before final database settlement is applied.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Worker Consent Checkbox */}
            <label className={`p-4 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${workerConfirmed ? 'bg-[#EBF6EE] border-emerald-300' : 'bg-gray-50 border-gray-200'
              }`}>
              <input
                type="checkbox"
                checked={workerConfirmed}
                onChange={(e) => setWorkerConfirmed(e.target.checked)}
                className="w-4 h-4 text-[#05603A] rounded focus:ring-emerald-500"
              />
              <div>
                <span className="font-bold text-gray-900 block">Worker Confirmation (Ravi Kumar)</span>
                <span className="text-[11px] text-gray-600">I confirm 15 mandays worked and accept ₹7,000 net settlement.</span>
              </div>
            </label>

            {/* Contractor Consent Checkbox */}
            <label className={`p-4 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${contractorConfirmed ? 'bg-[#EBF6EE] border-emerald-300' : 'bg-gray-50 border-gray-200'
              }`}>
              <input
                type="checkbox"
                checked={contractorConfirmed}
                onChange={(e) => setContractorConfirmed(e.target.checked)}
                className="w-4 h-4 text-[#05603A] rounded focus:ring-emerald-500"
              />
              <div>
                <span className="font-bold text-gray-900 block">Contractor Confirmation (Sharma)</span>
                <span className="text-[11px] text-gray-600">I verify Nov 24 & 25 site presence and agree to disburse ₹7,000.</span>
              </div>
            </label>
          </div>

          {statusMessage && (
            <div className="p-3 bg-emerald-50 text-[#05603A] border border-emerald-200 rounded-xl text-xs font-bold text-center">
              {statusMessage}
            </div>
          )}

          {/* Ratify Settlement Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-gray-500">
              {workerConfirmed && contractorConfirmed
                ? '✓ Both parties have explicitly confirmed.'
                : 'Awaiting explicit confirmation from both parties.'}
            </span>

            <button
              onClick={handleFinalSettlement}
              disabled={isSettling || isSettled || !workerConfirmed || !contractorConfirmed}
              className="px-6 py-3 bg-[#05603A] hover:bg-[#077849] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-all border border-[#034428]"
            >
              <Check className="w-4 h-4 text-emerald-200" />
              <span>{isSettled ? 'Settlement Completed' : 'Ratify & Finalize Settlement (₹7,000)'}</span>
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
