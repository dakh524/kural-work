'use client';

import React from 'react';

interface WaveformProps {
  isListening: boolean;
}

export function Waveform({ isListening }: WaveformProps) {
  if (!isListening) return null;

  return (
    <div className="flex items-center justify-center gap-1.5 h-10 py-1 my-2">
      {[40, 75, 55, 90, 65, 80, 50, 95, 70, 85, 45, 60].map((h, i) => (
        <span
          key={i}
          className="w-1.5 bg-emerald-500 rounded-full animate-pulse transition-all duration-150"
          style={{
            height: `${h}%`,
            animationDelay: `${(i * 0.08).toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  );
}
