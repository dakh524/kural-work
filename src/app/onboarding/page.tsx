'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import {
  HardHat,
  Building,
  CheckCircle2,
  ArrowRight,
  User,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  Globe,
  Briefcase,
  ChevronRight,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, isLoaded, isSignedIn } = useUser();

  // Step 1: Role Selection ('worker' | 'contractor')
  // Step 2: Complete Profile
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedRole, setSelectedRole] = useState<'worker' | 'contractor'>('worker');

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [language, setLanguage] = useState<'ta' | 'hi' | 'en'>('ta');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [district, setDistrict] = useState('Chennai');
  const [trade, setTrade] = useState('Mason');
  const [dailyWage, setDailyWage] = useState('800');
  const [companyName, setCompanyName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Automatically pre-fill profile from Clerk and check if returning user already has a profile
  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      if (user.fullName) setName(user.fullName);
      else if (user.firstName) setName(user.firstName);
      if (user.primaryEmailAddress?.emailAddress) setEmail(user.primaryEmailAddress.emailAddress);
      if (user.primaryPhoneNumber?.phoneNumber) setPhone(user.primaryPhoneNumber.phoneNumber);

      // Fast check for returning user
      fetch(`/api/auth/profile?clerk_id=${user.id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.exists && data.user) {
            try {
              localStorage.setItem('kural_auth_role', data.user.role);
              localStorage.setItem('kural_user_name', data.user.name);
              localStorage.setItem('kural_clerk_id', user.id);
            } catch (e) {}
            // Redirect directly to dashboard without repeating onboarding
            router.push(data.user.role === 'contractor' ? '/contractor' : '/worker');
          }
        })
        .catch(() => {});
    }
  }, [isLoaded, isSignedIn, user, router]);

  const handleRoleSelect = (role: 'worker' | 'contractor') => {
    setSelectedRole(role);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const clerkId = user?.id || localStorage.getItem('kural_clerk_id') || `usr_${Date.now()}`;
    const userName = name.trim() || user?.fullName || (selectedRole === 'worker' ? 'Worker User' : 'Contractor User');

    try {
      localStorage.setItem('kural_auth_role', selectedRole);
      localStorage.setItem('kural_user_name', userName);
      localStorage.setItem('kural_clerk_id', clerkId);
      localStorage.removeItem('kural_is_demo');

      const res = await fetch('/api/auth/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clerk_id: clerkId,
          role: selectedRole,
          name: userName,
          email: email.trim() || user?.primaryEmailAddress?.emailAddress || '',
          phone: phone.trim() || user?.primaryPhoneNumber?.phoneNumber || '',
          trade: selectedRole === 'worker' ? trade : 'Contractor',
          company_name: selectedRole === 'contractor' ? companyName.trim() : '',
          preferred_language: language,
        }),
      });

      const data = await res.json();
      if (data?.success && data?.profile?.id) {
        if (selectedRole === 'worker') {
          localStorage.setItem('kural_worker_id', data.profile.id);
        } else {
          localStorage.setItem('kural_contractor_id', data.profile.id);
        }
      }
    } catch (e) {
      console.error('Error saving profile:', e);
    }

    setTimeout(() => {
      if (selectedRole === 'worker') {
        router.push('/worker');
      } else {
        router.push('/contractor');
      }
    }, 200);
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] flex flex-col justify-center items-center p-4 selection:bg-emerald-200">
      <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-xl space-y-8">
        
        {/* Step Indicator */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <Link href="/" className="inline-block relative h-10 w-44">
            <Image
              src="/kural-work-logo.png"
              alt="KURAL WORK Logo"
              fill
              className="object-contain object-left"
              priority
            />
          </Link>
          <span className="text-[11px] font-bold tracking-wider text-gray-400 uppercase">
            STEP {step} OF 2
          </span>
        </div>

        {/* STEP 1: WELCOME & ROLE SELECTION */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="font-sans font-black text-3xl sm:text-4xl text-[#102B46] tracking-tight">
                Welcome to KURAL WORK
              </h1>
              <p className="text-sm text-gray-500 font-medium">
                How would you like to use KURAL WORK?
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              
              {/* Card 1: I'm a Worker */}
              <div
                onClick={() => handleRoleSelect('worker')}
                className="group bg-white rounded-3xl border-2 border-gray-200 hover:border-[#087F5B] hover:shadow-lg transition-all p-6 text-center space-y-4 cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="relative h-44 w-full mx-auto rounded-2xl overflow-hidden bg-gray-50/50 flex items-center justify-center">
                    <Image
                      src="/avatar-worker.png"
                      alt="I'm a Worker"
                      fill
                      className="object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#087F5B] transition-colors">
                      I&apos;m a Worker
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      Record my work, track wages and raise concerns.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRoleSelect('worker')}
                  className="w-full py-3 bg-[#087F5B] hover:bg-[#066549] text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Select Worker</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Card 2: I'm a Contractor */}
              <div
                onClick={() => handleRoleSelect('contractor')}
                className="group bg-white rounded-3xl border-2 border-gray-200 hover:border-[#102B46] hover:shadow-lg transition-all p-6 text-center space-y-4 cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="relative h-44 w-full mx-auto rounded-2xl overflow-hidden bg-gray-50/50 flex items-center justify-center">
                    <Image
                      src="/avatar-contractor.png"
                      alt="I'm a Contractor"
                      fill
                      className="object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#102B46] transition-colors">
                      I&apos;m a Contractor
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      Manage my workforce, attendance and payments.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRoleSelect('contractor')}
                  className="w-full py-3 bg-[#102B46] hover:bg-[#183d63] text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Select Contractor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          </div>
        )}

        {/* STEP 2: PROFILE SETUP */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#087F5B] uppercase tracking-wider">
                  ROLE: {selectedRole.toUpperCase()}
                </span>
                <h2 className="font-sans font-black text-2xl text-[#102B46]">
                  Complete Your Profile
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs text-gray-500 hover:text-gray-900 flex items-center gap-1 cursor-pointer font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change Role</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
                />
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
                />
              </div>

              {/* Mobile Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
                />
              </div>

              {/* Preferred Language */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Preferred Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
                >
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="en">English</option>
                </select>
              </div>

              {/* State */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">State</label>
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
                >
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Kerala">Kerala</option>
                  <option value="Telangana">Telangana</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Delhi NCR">Delhi NCR</option>
                  <option value="Bihar">Bihar</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                </select>
              </div>

              {/* District / City */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">District / City</label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Chennai, Bengaluru"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
                />
              </div>

              {/* Role-Specific Fields */}
              {selectedRole === 'worker' ? (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 block">Trade / Skill</label>
                    <select
                      value={trade}
                      onChange={(e) => setTrade(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
                    >
                      <option value="Mason">Mason (கட்டுமான மேஸ்திரி)</option>
                      <option value="Carpenter">Carpenter (தச்சர்)</option>
                      <option value="Electrician">Electrician (எலக்ட்ரீஷியன்)</option>
                      <option value="Plumber">Plumber (பிளம்பர்)</option>
                      <option value="Painter">Painter (பெயிண்டர்)</option>
                      <option value="Helper">Helper / General Labor (உதவியாளர்)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 block">Standard Daily Wage (₹)</label>
                    <input
                      type="number"
                      value={dailyWage}
                      onChange={(e) => setDailyWage(e.target.value)}
                      placeholder="800"
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#087F5B]"
                    />
                  </div>
                </>
              ) : (
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Company / Agency Name</label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Sharma Construction & Infrastructure"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#102B46]"
                  />
                </div>
              )}

            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-[#087F5B] hover:bg-[#066549] text-white rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Saving Profile...</span>
                ) : (
                  <>
                    <span>Complete Setup & Enter Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
