'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SignUp } from '@clerk/nextjs';
import { isClerkConfigured } from '@/lib/auth/clerkConfig';
import { HardHat, User, ArrowLeft } from 'lucide-react';

export default function SignUpPage() {
  const router = useRouter();
  const hasClerk = isClerkConfigured();

  const handlePortalSelect = (role: 'worker' | 'contractor') => {
    try {
      localStorage.setItem('kural_auth_role', role);
    } catch (e) {}
    router.push(role === 'worker' ? '/worker' : '/contractor');
  };

  return (
    <div className="min-h-screen bg-[#0E131F] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md space-y-6">
        
        <div className="bg-[#18181B] text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-800 space-y-6">
          <div className="text-center space-y-1.5">
            <h1 className="font-sans font-black text-2xl tracking-wide text-white">
              KURAL WORK
            </h1>
            <p className="text-xs text-gray-400 font-medium">
              Create an account or select your portal
            </p>
          </div>

          {hasClerk ? (
            <div className="flex justify-center pt-1">
              <SignUp
                routing="path"
                path="/sign-up"
                signInUrl="/sign-in"
                fallbackRedirectUrl="/onboarding"
              />
            </div>
          ) : (
            <>
              <div className="space-y-3 pt-1">
                <button
                  onClick={() => handlePortalSelect('worker')}
                  className="w-full py-3.5 px-4 rounded-xl border border-gray-700 hover:border-emerald-500 bg-gray-900/60 hover:bg-gray-800/90 transition-all cursor-pointer flex items-center justify-center gap-2.5 font-bold text-sm text-gray-100 group shadow-xs"
                >
                  <User className="w-4 h-4 text-gray-400 group-hover:text-emerald-400 transition-colors" />
                  <span>Register as Daily-Wage Worker</span>
                </button>

                <button
                  onClick={() => handlePortalSelect('contractor')}
                  className="w-full py-3.5 px-4 rounded-xl border border-gray-700 hover:border-[#E6C687] bg-gray-900/60 hover:bg-gray-800/90 transition-all cursor-pointer flex items-center justify-center gap-2.5 font-bold text-sm text-gray-100 group shadow-xs"
                >
                  <HardHat className="w-4 h-4 text-gray-400 group-hover:text-[#E6C687] transition-colors" />
                  <span>Register as Contractor / Builder</span>
                </button>
              </div>

              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-gray-800" />
              </div>

              <button
                onClick={() => handlePortalSelect('worker')}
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
          )}

          <div className="pt-2 text-center border-t border-gray-800/80">
            <Link
              href="/sign-in"
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              Already have an account? Sign In →
            </Link>
          </div>
        </div>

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
