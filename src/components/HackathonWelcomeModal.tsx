'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { X, ArrowRight, ExternalLink, Info } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useAuth } from '@/components/AuthProvider';
import { translations } from '@/lib/i18n/translations';

const SESSION_KEY = 'kural_hackathon_welcome_seen';
const RAW_REPO_URL =
  process.env.NEXT_PUBLIC_GITHUB_REPO_URL || 'https://github.com/dakh524/kural-work';

function getValidGitHubRepoUrl(rawUrl: string): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'github.com' &&
      segments.length >= 2
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

const TECH_STACK = [
  { name: 'Sarvam AI', logo: '/logos/sarvam.svg' },
  { name: 'Groq AI', logo: '/logos/groq.svg' },
  { name: 'Next.js', logo: '/logos/nextjs.svg' },
  { name: 'TypeScript', logo: '/logos/typescript.svg' },
  { name: 'Supabase', logo: '/logos/supabase.svg' },
  { name: 'Clerk', logo: '/logos/clerk.svg' },
  { name: 'Docker', logo: '/logos/docker.svg' },
  { name: 'GitHub', logo: '/logos/github.svg' },
] as const;

export function HackathonWelcomeModal() {
  const { language, t } = useLanguage();
  const auth = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const exploreBtnRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const mT =
    (t as any)?.hackathonModal ||
    (translations as any)[language]?.hackathonModal ||
    translations.en.hackathonModal;

  const repoUrl = getValidGitHubRepoUrl(RAW_REPO_URL);

  const handleClose = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, 'true');
    } catch {
      // Ignore storage errors in restricted environments
    }
    setIsOpen(false);
    if (previouslyFocusedRef.current && typeof previouslyFocusedRef.current.focus === 'function') {
      previouslyFocusedRef.current.focus();
    }
  }, []);

  // Open automatically once per browser session for unauthenticated landing visitors
  useEffect(() => {
    if (auth.isLoading) return;

    const isAuthenticated = auth.isSignedIn || auth.role !== 'guest' || Boolean(auth.userId);
    if (isAuthenticated) return;

    try {
      const savedRole = localStorage.getItem('kural_auth_role');
      if (savedRole === 'worker' || savedRole === 'contractor') return;

      const alreadySeen = sessionStorage.getItem(SESSION_KEY) === 'true';
      if (alreadySeen) return;

      previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
      sessionStorage.setItem(SESSION_KEY, 'true');
      setIsOpen(true);
    } catch {
      // Fail gracefully in privacy modes without blocking landing page access
    }
  }, [auth.isLoading, auth.isSignedIn, auth.role, auth.userId]);

  // Focus management, Escape handling, and Tab focus trap
  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = window.setTimeout(() => {
      exploreBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#102B46]/55 backdrop-blur-md animate-modal-fade print:hidden"
      onClick={handleClose}
      aria-hidden="false"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="hackathon-welcome-title"
        aria-describedby="hackathon-welcome-desc"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[560px] max-h-[92dvh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-[#C5A059]/35 animate-modal-scale"
      >
        {/* Subtle Top Accent Ribbon */}
        <div className="h-1 w-full bg-gradient-to-r from-[#102B46] via-[#C5A059] to-[#087F5B]" />

        {/* Close Button (Top Right) */}
        <button
          type="button"
          onClick={handleClose}
          aria-label={mT.closeAria}
          className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-[#102B46] flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#087F5B] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Body */}
        <div className="px-5 py-3.5 sm:px-7 sm:py-4 space-y-3">
          {/* Top Badge + Existing Brand Logo */}
          <div className="flex flex-col items-center text-center space-y-2 pt-0.5">
            <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-[#FAF6EC] text-[#8A6A24] border border-[#C5A059]/45 text-[10px] font-extrabold tracking-[0.12em] uppercase">
              {mT.badge}
            </span>

            <div className="relative h-9 sm:h-10 w-40 sm:w-44 overflow-hidden">
              <Image
                src="/kural-work-logo.png"
                alt="KURAL WORK"
                fill
                sizes="176px"
                className="object-contain object-center"
                priority
              />
            </div>
          </div>

          {/* Heading, Tagline & Event Information */}
          <div className="text-center space-y-1">
            <h2
              id="hackathon-welcome-title"
              className="font-sans text-2xl sm:text-[26px] font-black text-[#102B46] tracking-tight leading-tight"
            >
              {mT.heading}
            </h2>
            <p className="text-xs sm:text-[13px] font-bold text-[#087F5B]">
              {mT.tagline}
            </p>
            <div className="pt-1.5 space-y-0.5">
              <p className="text-[11px] sm:text-xs font-medium text-slate-600">
                {mT.eventTitle}
              </p>
              <p className="text-sm sm:text-base font-extrabold text-[#102B46]">
                {mT.eventTheme}
              </p>
              <p className="text-[11px] font-semibold text-slate-500">
                {mT.eventRound}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-100" />

          {/* Description */}
          <p
            id="hackathon-welcome-desc"
            className="text-xs text-slate-600 leading-relaxed text-center max-w-[470px] mx-auto"
          >
            {mT.description}
          </p>

          {/* Powered By Tech Stack Grid */}
          <div className="space-y-2">
            <p className="text-[10px] font-bold tracking-[0.14em] uppercase text-slate-400 text-center">
              {mT.poweredBy}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TECH_STACK.map((tech) => (
                <div
                  key={tech.name}
                  className="bg-white border border-slate-200/90 rounded-xl px-2.5 py-1.5 flex items-center justify-center gap-1.5 shadow-2xs hover:border-[#087F5B]/40 transition-colors"
                >
                  <img
                    src={tech.logo}
                    alt={`${tech.name} logo`}
                    width={16}
                    height={16}
                    className="w-4 h-4 shrink-0 object-contain"
                  />
                  <span className="text-[11px] font-bold text-[#102B46] truncate">
                    {tech.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* GitHub Student Developer Pack Acknowledgement */}
          <div className="bg-[#F7F9FB] border border-slate-200/90 rounded-2xl px-3.5 py-2 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-2xs">
              <img
                src="/logos/github.svg"
                alt="GitHub logo"
                width={18}
                height={18}
                className="w-4.5 h-4.5 object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#102B46] leading-snug">
                {mT.githubPackTitle}
              </p>
              <p className="text-[11px] text-slate-500 leading-snug">
                {mT.githubPackDesc}
              </p>
            </div>
          </div>

          {/* API Credits Notice */}
          {mT.apiNotice && (
            <div className="bg-[#FFFBEB] border border-amber-200/80 rounded-xl px-3 py-2 flex items-start gap-2 text-[10.5px] leading-snug text-amber-950/90">
              <Info className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
              <p>{mT.apiNotice}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 pt-0.5">
            <button
              ref={exploreBtnRef}
              type="button"
              onClick={handleClose}
              className="w-full py-2.5 px-5 bg-[#087F5B] hover:bg-[#066549] active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-900/15 flex items-center justify-center gap-2 transition-all focus:outline-none focus:ring-2 focus:ring-[#087F5B] focus:ring-offset-2 cursor-pointer"
            >
              <span>{mT.exploreBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {repoUrl && (
              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-4 bg-white hover:bg-slate-50 text-[#102B46] border border-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors focus:outline-none focus:ring-2 focus:ring-[#102B46]/30 cursor-pointer"
              >
                <img
                  src="/logos/github.svg"
                  alt=""
                  width={14}
                  height={14}
                  className="w-3.5 h-3.5 object-contain"
                />
                <span>{mT.githubBtn}</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            )}
          </div>

          {/* Footer */}
          <p className="text-[11px] text-slate-400 text-center pt-0.5">
            {mT.footer}
          </p>
        </div>
      </div>
    </div>
  );
}
