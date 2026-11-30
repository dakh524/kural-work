'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Mic,
  Square,
  Send,
  Sparkles,
  Bot,
  User,
  Calendar,
  IndianRupee,
  AlertTriangle,
  Scale,
  CheckCircle2,
  Volume2,
  VolumeX,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Check,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useAuth } from './AuthProvider';
import { SpeechRecognitionService } from '@/lib/voice/SpeechRecognitionService';
import { ParsedVoiceResult, SingleParsedAction, parseVoiceIntent } from '@/lib/voice/intentParser';
import { playTone, speakVoiceReply, stopVoiceReply } from '@/lib/voice/audioFeedback';
import { formatRupees } from '@/lib/finance/calculator';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  inputMethod?: 'voice' | 'typed' | 'quick_action';
  actions?: SingleParsedAction[];
  requiresConfirmation?: boolean;
  status?: 'pending_confirmation' | 'executed' | 'cancelled';
}

interface ContractorAssistantPanelProps {
  onRefreshDashboard?: () => void;
}

export function ContractorAssistantPanel({ onRefreshDashboard }: ContractorAssistantPanelProps) {
  const { language } = useLanguage();
  const { contractorId, userName, isDemoMode } = useAuth();

  const effectiveContractorId = isDemoMode
    ? 'cnt_sharma_001'
    : contractorId ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('kural_contractor_id') || localStorage.getItem('kural_clerk_id')
        : '') ||
      'cnt_sharma_001';

  const effectiveName = isDemoMode
    ? 'Rajesh Sharma'
    : userName || 'Contractor';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'assistant',
      text:
        language === 'ta'
          ? `வணக்கம் ${effectiveName}! தொழிலாளர் வருகை, முன்பணம் அல்லது சம்பள முரண்பாடுகளை குரல் அல்லது தட்டச்சு மூலம் பதிவு செய்யலாம்.`
          : language === 'hi'
          ? `नमस्ते ${effectiveName}! श्रमिकों की उपस्थिति, अग्रिम भुगतान या वेतन विसंगति की जांच बोलकर या लिखकर कर सकते हैं।`
          : `Welcome ${effectiveName}! You can manage worker attendance, record cash advances, or query wage discrepancies via voice or text.`,
      timestamp: 'Just now',
    },
  ]);

  const [inputVal, setInputVal] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micVolume, setMicVolume] = useState(0);
  const [activeSpeechProvider, setActiveSpeechProvider] = useState('Sarvam AI & Groq');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);

  const speechServiceRef = useRef<SpeechRecognitionService | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    speechServiceRef.current = new SpeechRecognitionService();
    return () => {
      speechServiceRef.current?.cleanup();
      stopVoiceReply();
    };
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isRecording, isProcessing]);

  // START RECORDING
  const handleStartRecording = async () => {
    if (!speechServiceRef.current) return;
    stopVoiceReply();
    setIsAssistantSpeaking(false);
    setIsRecording(true);
    setRecordingSeconds(0);

    const start = Date.now();
    timerRef.current = setInterval(() => {
      setRecordingSeconds(Math.floor((Date.now() - start) / 1000));
    }, 1000);

    try {
      await speechServiceRef.current.startRecording({
        onVolume: (vol) => setMicVolume(vol),
      });
      playTone('start');
    } catch (e) {
      console.error('Mic start error:', e);
      playTone('error');
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  // STOP RECORDING & PROCESS
  const handleStopRecording = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (!speechServiceRef.current) return;
    playTone('stop');
    setIsRecording(false);
    setIsProcessing(true);

    const langCode = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'auto';
    const result = await speechServiceRef.current.stopAndTranscribe(langCode, 'sarvam-ai');

    if (result.success && result.transcript) {
      setActiveSpeechProvider(result.provider);
      await handleProcessCommand(result.transcript, 'voice');
    } else {
      playTone('error');
      setIsProcessing(false);
      addAssistantMessage(result.error || 'Could not understand speech. Please try speaking again or type your command.');
    }
  };

  // PROCESS COMMAND (VOICE OR TYPED)
  const handleProcessCommand = async (commandText: string, method: 'voice' | 'typed' | 'quick_action') => {
    setIsProcessing(true);

    // Add user message
    const userMsgId = `usr_${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: 'user',
        text: commandText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        inputMethod: method,
      },
    ]);

    let parsed: ParsedVoiceResult | null = null;
    try {
      const res = await fetch('/api/ai/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: commandText,
          language: language === 'ta' ? 'ta' : language === 'hi' ? 'hi' : 'en',
          todayDate: new Date().toISOString().split('T')[0],
        }),
      });

      const json = await res.json();
      if (json.success && json.result) {
        parsed = json.result as ParsedVoiceResult;
      }
    } catch (e: any) {
      console.warn('Contractor Intent API unavailable, falling back to local parser:', e);
    }

    if (!parsed) {
      parsed = parseVoiceIntent(commandText);
    }

    setIsProcessing(false);

    if (parsed) {
      const asstMsgId = `asst_${Date.now()}`;
      const replyText =
        language === 'ta'
          ? parsed.readBackText.ta
          : language === 'hi'
          ? parsed.readBackText.hi
          : parsed.readBackText.en;

      setMessages((prev) => [
        ...prev,
        {
          id: asstMsgId,
          sender: 'assistant',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actions: parsed!.actions,
          requiresConfirmation: parsed!.requiresConfirmation,
          status: parsed!.requiresConfirmation ? 'pending_confirmation' : 'executed',
        },
      ]);

      playTone('reply');
      if (autoSpeak && replyText) {
        const langTag = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
        speakVoiceReply(replyText, langTag, {
          onStart: () => setIsAssistantSpeaking(true),
          onEnd: () => setIsAssistantSpeaking(false),
        });
      }
    } else {
      playTone('error');
      addAssistantMessage('Could not parse command. You can say: "Mark Ravi present today" or "Ravi advance 500".');
    }
  };

  const addAssistantMessage = (text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `asst_${Date.now()}`,
        sender: 'assistant',
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  // CONFIRM AND EXECUTE DATABASE ACTIONS
  const handleExecuteActions = async (msgId: string, actions: SingleParsedAction[]) => {
    try {
      for (const act of actions) {
        if (act.type === 'RECORD_ATTENDANCE') {
          await fetch('/api/db/attendance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              worker_id: act.workerId || 'wkr_ravi_001',
              contractor_id: effectiveContractorId,
              date: act.date || new Date().toISOString().split('T')[0],
              status: act.status || 'full',
              hours_worked: act.status === 'half' ? 4 : 8,
              reporter_role: 'contractor',
              confirmation_status: 'confirmed',
              notes: 'Contractor Assistant Entry',
            }),
          });
        } else if (act.type === 'RECORD_ADVANCE') {
          await fetch('/api/db/advances', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              worker_id: act.workerId || 'wkr_ravi_001',
              contractor_id: effectiveContractorId,
              date: act.date || new Date().toISOString().split('T')[0],
              amount_paise: act.amountPaise || 50000,
              reporter_role: 'contractor',
              confirmation_status: 'confirmed',
              notes: 'Contractor Cash Advance at Site',
            }),
          });
        }
      }

      // Mark message status as executed
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, status: 'executed' } : m))
      );

      // Trigger global event
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('kural:db-updated'));
      }
      if (onRefreshDashboard) onRefreshDashboard();

      const savedMsg =
        language === 'ta'
          ? 'வெற்றிகரமாக தளப் பதிவேட்டில் பதிவு செய்யப்பட்டது!'
          : language === 'hi'
          ? 'सफलतापूर्वक साइट रजिस्टर में दर्ज कर लिया गया!'
          : 'Successfully recorded in the contractor muster roll and persistent ledger!';

      addAssistantMessage(savedMsg);
      playTone('success');
      if (autoSpeak) {
        const langTag = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
        speakVoiceReply(savedMsg, langTag, {
          onStart: () => setIsAssistantSpeaking(true),
          onEnd: () => setIsAssistantSpeaking(false),
        });
      }
    } catch (e) {
      playTone('error');
      addAssistantMessage('Failed to execute actions to database.');
    }
  };

  const handleCancelAction = (msgId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, status: 'cancelled' } : m))
    );
    addAssistantMessage('Action cancelled.');
  };

  const handleSendTyped = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    const txt = inputVal.trim();
    setInputVal('');
    handleProcessCommand(txt, 'typed');
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-xs flex flex-col h-[520px] overflow-hidden">
      
      {/* Header */}
      <div className="px-5 py-3.5 bg-[#0F2942] text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#05603A] text-white flex items-center justify-center">
            <Bot className="w-4 h-4 text-emerald-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-xs">KURAL AI Contractor Assistant</h3>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.2 rounded">
                Voice & Text
              </span>
            </div>
            <p className="text-[10px] text-gray-300">
              Sarvam AI (saaras:v3) • Groq Intent • Deterministic Paise Math
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setAutoSpeak((prev) => {
                const next = !prev;
                if (!next) {
                  stopVoiceReply();
                  setIsAssistantSpeaking(false);
                }
                return next;
              });
            }}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border transition-colors cursor-pointer ${
              autoSpeak
                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30 hover:bg-emerald-500/30'
                : 'bg-white/10 text-gray-300 border-white/15 hover:bg-white/20'
            }`}
            title={autoSpeak ? 'Auto Voice Reply ON' : 'Auto Voice Reply OFF'}
          >
            {autoSpeak ? <Volume2 className={`w-3.5 h-3.5 ${isAssistantSpeaking ? 'animate-pulse' : ''}`} /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{autoSpeak ? (isAssistantSpeaking ? 'Speaking...' : 'Voice Reply ON') : 'Muted'}</span>
          </button>

          <span className="text-[10px] text-[#E6C687] font-mono font-bold hidden sm:inline">
            Active Provider: {activeSpeechProvider}
          </span>
        </div>
      </div>

      {/* Quick Action Chips Bar */}
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center gap-2 overflow-x-auto shrink-0 select-none no-scrollbar">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0">
          Quick Actions:
        </span>
        {[
          { label: 'Mark Ravi present today', cmd: 'Mark Ravi present today' },
          { label: 'Ravi advance ₹500', cmd: 'ரவிக்கு ஐநூறு ரூபாய் முன்பணம் கொடுத்தேன்' },
          { label: 'Check Ravi Discrepancy', cmd: 'ரவி சம்பளத்தில் எவ்வளவு வித்தியாசம் இருக்கிறது?' },
          { label: 'Pending Wages', cmd: 'Show all pending salary payments' },
        ].map((q, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleProcessCommand(q.cmd, 'quick_action')}
            className="px-2.5 py-1 bg-white hover:bg-emerald-50 hover:text-[#05603A] border border-gray-200 rounded-lg text-[11px] font-semibold text-gray-700 shrink-0 transition-colors cursor-pointer"
          >
            {q.label}
          </button>
        ))}
      </div>

      {/* Chat Messages Log */}
      <div ref={chatScrollRef} className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FAFBFB] text-xs">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-1.5 mb-1 px-1">
              <span className="text-[10px] text-gray-400 font-bold">
                {m.sender === 'user' ? 'Rajesh Sharma (Contractor)' : 'KURAL AI'}
              </span>
              <span className="text-[10px] text-gray-400">• {m.timestamp}</span>
              {m.inputMethod === 'voice' && (
                <span className="bg-red-50 text-red-700 text-[9px] px-1.5 py-0.2 rounded font-bold">
                  Voice
                </span>
              )}
            </div>

            <div
              className={`p-3.5 rounded-2xl max-w-[85%] leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-[#0F2942] text-white rounded-br-xs'
                  : 'bg-white text-gray-900 border border-gray-200 shadow-2xs rounded-bl-xs'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.text}</p>

              {/* Action Cards inside Assistant Message */}
              {m.actions && m.actions.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-gray-100 pt-2 text-left">
                  <span className="text-[10px] font-bold text-gray-500 uppercase block">
                    Recognized Actions ({m.actions.length}):
                  </span>

                  {m.actions.map((act, i) => (
                    <div
                      key={i}
                      className="p-2.5 bg-[#EBF6EE] rounded-xl border border-emerald-200 flex items-center justify-between text-xs text-gray-800"
                    >
                      <div className="flex items-center gap-2">
                        {act.type === 'RECORD_ATTENDANCE' ? (
                          <Calendar className="w-4 h-4 text-[#05603A]" />
                        ) : act.type === 'RECORD_ADVANCE' ? (
                          <IndianRupee className="w-4 h-4 text-amber-700" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-purple-700" />
                        )}
                        <div>
                          <span className="font-bold text-gray-900 block">{act.description}</span>
                          <span className="text-[10px] text-gray-500">
                            Worker: {act.workerName || 'Ravi Kumar'} • Date: {act.date || 'Today'}
                          </span>
                        </div>
                      </div>

                      {act.amountRupees && (
                        <span className="font-mono font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">
                          ₹{act.amountRupees}
                        </span>
                      )}
                    </div>
                  ))}

                  {/* Confirmation Buttons */}
                  {m.requiresConfirmation && m.status === 'pending_confirmation' && (
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleExecuteActions(m.id, m.actions!)}
                        className="flex-1 py-1.5 bg-[#05603A] hover:bg-[#077849] active:scale-95 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Confirm & Persist</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancelAction(m.id)}
                        className="py-1.5 px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {m.status === 'executed' && (
                    <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 pt-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Action confirmed and persisted to database.</span>
                    </div>
                  )}

                  {m.status === 'cancelled' && (
                    <span className="text-[11px] text-gray-400 italic block pt-1">
                      Action was cancelled.
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="flex items-center gap-2 text-gray-500 text-xs py-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#05603A]" />
            <span>Analyzing speech with Sarvam AI & Groq...</span>
          </div>
        )}
      </div>

      {/* Recording Visualizer Banner */}
      {isRecording && (
        <div className="px-4 py-2.5 bg-red-50 border-t border-red-200 flex items-center justify-between text-xs text-red-700 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
            <span className="font-bold">Listening... ({recordingSeconds}s)</span>
            <div className="w-20 h-2 bg-red-200 rounded-full overflow-hidden">
              <div
                style={{ width: `${micVolume}%` }}
                className="h-full bg-red-600 transition-all duration-75"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleStopRecording}
            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            <Square className="w-3 h-3 fill-current" />
            <span>Stop & Send</span>
          </button>
        </div>
      )}

      {/* Input Bar */}
      <form onSubmit={handleSendTyped} className="p-3 bg-white border-t border-gray-200 flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={isRecording ? handleStopRecording : handleStartRecording}
          title={isRecording ? 'Stop Recording' : 'Speak voice command'}
          className={`p-2.5 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
            isRecording
              ? 'bg-red-600 text-white animate-pulse'
              : 'bg-[#EBF6EE] text-[#05603A] hover:bg-emerald-200'
          }`}
        >
          <Mic className="w-4 h-4" />
        </button>

        <input
          type="text"
          placeholder="Speak or type command (e.g. 'ரவிக்கு ஐநூறு ரூபாய் முன்பணம் கொடுத்தேன்')..."
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#05603A]"
        />

        <button
          type="submit"
          disabled={!inputVal.trim()}
          className="px-4 py-2.5 bg-[#0F2942] hover:bg-[#1a3d60] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}
