'use client';

import React, { useState } from 'react';
import { Activity, ShieldCheck, ChevronDown, ChevronUp, Cpu, Mic, Database, Clock, Radio } from 'lucide-react';

export interface VoiceDiagnosticsData {
  micPermission: 'granted' | 'denied' | 'prompt' | 'unknown';
  micVolume: number; // 0 to 100
  recordingDurationMs: number;
  audioSizeBytes: number;
  audioMimeType: string;
  activeProvider: string;
  transcriptionLatencyMs: number;
  rawTranscript: string;
  detectedLanguage: string;
  extractedActions: any[];
  executionStatus: 'idle' | 'executing' | 'persisted' | 'failed';
  persistenceResult?: string;
  errorMessage?: string | null;
}

interface VoiceDiagnosticsPanelProps {
  data: VoiceDiagnosticsData;
}

export function VoiceDiagnosticsPanel({ data }: VoiceDiagnosticsPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-2xl bg-gray-50 overflow-hidden text-xs">
      {/* Header Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-between text-gray-700 font-bold cursor-pointer select-none"
      >
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-[#05603A]" />
          <span>Voice Diagnostics & Engine Telemetry</span>
          <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-mono">
            {data.activeProvider || 'Idle'}
          </span>
        </div>
        {isOpen ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
      </button>

      {/* Expanded Diagnostics Body */}
      {isOpen && (
        <div className="p-4 space-y-3 bg-white font-mono text-[11px] border-t border-gray-200">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            
            {/* Mic Permission */}
            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] uppercase text-gray-400 font-bold block">Mic Status</span>
              <span className={`font-bold ${data.micPermission === 'granted' ? 'text-emerald-700' : 'text-amber-700'}`}>
                {data.micPermission.toUpperCase()}
              </span>
            </div>

            {/* Input Volume */}
            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] uppercase text-gray-400 font-bold block">Mic Level (RMS)</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-900">{data.micVolume}%</span>
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${data.micVolume}%` }}
                    className="h-full bg-emerald-500 transition-all duration-75"
                  />
                </div>
              </div>
            </div>

            {/* Latency */}
            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] uppercase text-gray-400 font-bold block">STT Latency</span>
              <span className="font-bold text-blue-700">
                {data.transcriptionLatencyMs > 0 ? `${data.transcriptionLatencyMs} ms` : '—'}
              </span>
            </div>

            {/* Audio Size */}
            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] uppercase text-gray-400 font-bold block">Audio Size</span>
              <span className="font-bold text-gray-700">
                {data.audioSizeBytes > 0 ? `${Math.round(data.audioSizeBytes / 1024)} KB` : '0 KB'}
              </span>
            </div>

          </div>

          {/* Details Row */}
          <div className="space-y-1.5 pt-1 text-gray-700">
            <div>
              <span className="font-bold text-gray-500">Active STT Provider: </span>
              <span className="font-semibold text-emerald-800">{data.activeProvider || 'None'}</span>
            </div>

            <div>
              <span className="font-bold text-gray-500">Audio MIME: </span>
              <span className="text-gray-600">{data.audioMimeType || 'audio/webm;codecs=opus'}</span>
            </div>

            {data.rawTranscript && (
              <div className="bg-gray-50 p-2 rounded-lg border border-gray-200">
                <span className="font-bold text-gray-500 block text-[10px] uppercase">Raw Transcript:</span>
                <span className="text-gray-900 font-sans text-xs">{data.rawTranscript}</span>
              </div>
            )}

            {data.extractedActions && data.extractedActions.length > 0 && (
              <div className="bg-gray-50 p-2 rounded-lg border border-gray-200">
                <span className="font-bold text-gray-500 block text-[10px] uppercase">
                  Extracted Actions ({data.extractedActions.length}):
                </span>
                <pre className="text-[10px] text-gray-800 overflow-x-auto whitespace-pre-wrap">
                  {JSON.stringify(data.extractedActions, null, 2)}
                </pre>
              </div>
            )}

            <div>
              <span className="font-bold text-gray-500">Backend Execution: </span>
              <span
                className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                  data.executionStatus === 'persisted'
                    ? 'bg-emerald-100 text-emerald-800'
                    : data.executionStatus === 'failed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                {data.executionStatus.toUpperCase()}
              </span>
              {data.persistenceResult && (
                <span className="ml-2 text-gray-600 text-[10px]">{data.persistenceResult}</span>
              )}
            </div>

            {data.errorMessage && (
              <div className="p-2 bg-red-50 text-red-700 border border-red-200 rounded-lg text-[10px]">
                {data.errorMessage}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
