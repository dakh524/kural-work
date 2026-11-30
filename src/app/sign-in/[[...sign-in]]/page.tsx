'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { SignIn } from '@clerk/nextjs';
import { isClerkConfigured } from '@/lib/auth/clerkConfig';
import { HardHat, User, ArrowRight, ShieldCheck, ArrowLeft, KeyRound, Sparkles } from 'lucide-react';

export default function SignInPage() {
  const router = useRouter();
  const hasClerk = isClerkConfigured();
  const [authTab, setAuthTab] = useState<'portal' | 'clerk'>(hasClerk ? 'clerk' : 'portal');

  const handlePortalLogin = (role: 'worker' | 'contractor') => {
    try {
      localStorage.removeItem('kural_is_demo');
      localStorage.setItem('kural_auth_role', role);
    } catch (e) {}
    router.push('/onboarding');
  };

  const handleTryDemo = () => {
    try {
      localStorage.setItem('kural_is_demo', 'true');
      localStorage.setItem('kural_auth_role', 'worker');
      localStorage.removeItem('kural_clerk_id');
      localStorage.removeItem('kural_worker_id');
      localStorage.removeItem('kural_contractor_id');
      localStorage.removeItem('kural_user_name');
    } catch (e) {}
    router.push('/detective');
  };

  return (
    <div className="min-h-screen bg-[#0E131F] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md space-y-6">
        
        {/* Sleek Dark Card Spec Matching User Mockup */}
        <div className="bg-[#18181B] text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-800 space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-1.5">
            <h1 className="font-sans font-black text-2xl tracking-wide text-white">
              KURAL WORK
            </h1>
            <p className="text-xs text-gray-400 font-medium">
              Every Voice Counts. Every Rupee Matters.
            </p>
          </div>

          {authTab === 'portal' || !hasClerk ? (
            <>
              {/* Role Actions */}
              <div className="space-y-3 pt-1">
                {/* Worker Login */}
                <button
                  onClick={() => handlePortalLogin('worker')}
                  className="w-full py-3.5 px-4 rounded-xl border border-gray-700 hover:border-emerald-500 bg-gray-900/60 hover:bg-gray-800/90 transition-all cursor-pointer flex items-center justify-center gap-2.5 font-bold text-sm text-gray-100 group shadow-xs"
                >
                  <User className="w-4 h-4 text-gray-400 group-hover:text-emerald-400 transition-colors" />
                  <span>Worker Login</span>
                </button>

                {/* Contractor Login */}
                <button
                  onClick={() => handlePortalLogin('contractor')}
                  className="w-full py-3.5 px-4 rounded-xl border border-gray-700 hover:border-[#E6C687] bg-gray-900/60 hover:bg-gray-800/90 transition-all cursor-pointer flex items-center justify-center gap-2.5 font-bold text-sm text-gray-100 group shadow-xs"
                >
                  <HardHat className="w-4 h-4 text-gray-400 group-hover:text-[#E6C687] transition-colors" />
                  <span>Contractor Login</span>
                </button>
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-gray-800" />
              </div>

              {/* Try Live Demo (Explicit Guest Demo Environment) */}
              <button
                onClick={handleTryDemo}
                className="w-full py-3 px-4 rounded-xl bg-gray-900/90 hover:bg-black border border-gray-800 hover:border-gray-700 transition-all cursor-pointer text-center space-y-0.5 group shadow-inner"
              >
                <span className="font-bold text-sm text-white block group-hover:text-emerald-300 transition-colors">
                  Try Live Demo
                </span>
                <span className="text-[11px] text-gray-400 block font-normal">
                  No registration required
                </span>
              </button>
            </>
          ) : (
            <div className="flex justify-center pt-2">
              <SignIn
                routing="path"
                path="/sign-in"
                signUpUrl="/sign-up"
                fallbackRedirectUrl="/onboarding"
              />
            </div>
          )}

          {/* Toggle between Clerk and Quick Portal if Clerk is active */}
          {hasClerk && (
            <div className="pt-2 text-center border-t border-gray-800/80">
              <button
                onClick={() => setAuthTab(authTab === 'portal' ? 'clerk' : 'portal')}
                className="text-xs text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                {authTab === 'portal' ? 'Switch to Clerk Sign-In (Google / Email) →' : '← Switch to One-Click Portal Login'}
              </button>
            </div>
          )}
        </div>

        {/* Back Link */}
        <div className="text-center pt-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Landing Page</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
