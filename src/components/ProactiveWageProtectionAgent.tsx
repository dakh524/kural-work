'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Search,
  Bell,
  Scale,
  CalendarCheck,
  TrendingDown,
  Info,
  Check,
} from 'lucide-react';

interface ProactiveWageProtectionAgentProps {
  mode: 'worker' | 'contractor';
  onOpenDetective?: () => void;
  onOpenReconciliation?: () => void;
}

export function ProactiveWageProtectionAgent({
  mode,
}: ProactiveWageProtectionAgentProps) {
  const { language } = useLanguage();
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanned, setLastScanned] = useState('2 minutes ago');
  const [auditMessage, setAuditMessage] = useState<string | null>(null);

  const handleRunAudit = () => {
    setIsScanning(true);
    setAuditMessage(null);
    setTimeout(() => {
      setIsScanning(false);
      setLastScanned('Just now');
      setAuditMessage(
        language === 'ta'
          ? 'முன்கூட்டியே AI தணிக்கை நிறைவுற்றது: 2 நாட்கள் வரவிருக்கும் முரண்பாடுகள் அடையாளம் காணப்பட்டு எச்சரிக்கை அனுப்பப்பட்டுள்ளது.'
          : language === 'hi'
          ? 'प्रोएक्टिव AI ऑडिट पूर्ण: 2 दिनों की संभावित विसंगति समय रहते पहचान ली गई है।'
          : 'Proactive AI Audit Complete: 2 missing days flagged preemptively before payroll cycle close.'
      );
    }, 1500);
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-5">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#0F2942] bg-gradient-to-br from-[#0F2942] to-[#05603A] text-white flex items-center justify-center shrink-0 shadow-xs">
            <ShieldAlert className="w-6 h-6 text-[#E6C687]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-sans font-black text-base sm:text-lg text-gray-900">
                {language === 'ta'
                  ? 'முன்கூட்டியே சம்பளப் பாதுகாப்பு ஏஜென்ட்'
                  : language === 'hi'
                  ? 'प्रोएक्टिव मजदूरी सुरक्षा एजेंट'
                  : 'Proactive Wage Protection Agent'}
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-[#05603A] border border-emerald-300 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>Autonomous Active</span>
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {language === 'ta'
                ? 'புகார் வருவதற்கு முன்பே விடுபட்ட வருகை, தாமதமான சம்பளம் மற்றும் தேவையற்ற பிடித்தங்களை தானாக கண்டறிந்து தீர்க்கிறது.'
                : language === 'hi'
                ? 'शिकायत दर्ज होने से पहले ही अनुपस्थित हाजिरी, बकाया भुगतान और अवांछित कटौती की पहचान कर अलर्ट करता है।'
                : 'Identifies missing attendance, overdue payouts, and unusual deductions before complaints arise.'}
            </p>
          </div>
        </div>

        <button
          onClick={handleRunAudit}
          disabled={isScanning}
          className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[#05603A] rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 self-start sm:self-auto shrink-0 shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'Auditing Ledgers...' : 'Run Proactive Scan'}</span>
        </button>
      </div>

      {auditMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-[#05603A] text-xs font-bold rounded-xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{auditMessage}</span>
        </div>
      )}

      {/* 3 PROACTIVE DETECTION PILLARS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* PILLAR 1: MISSING ATTENDANCE EARLY WARNING */}
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-900 flex items-center gap-1.5">
                <CalendarCheck className="w-4 h-4 text-amber-600" />
                <span>
                  {language === 'ta' ? 'விடுபட்ட வருகை கண்டறிதல்' : language === 'hi' ? 'अनुपस्थित हाजिरी की पहचान' : 'Missing Attendance Detection'}
                </span>
              </span>
              <span className="text-[10px] font-black uppercase bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">
                Early Alert
              </span>
            </div>
            <p className="text-xs text-amber-950 font-medium leading-relaxed">
              {mode === 'worker'
                ? (language === 'ta'
                    ? 'நவ 24 & நவ 25: உங்கள் வாய்ஸ் பதிவில் வேலை உள்ளது, ஆனால் காண்ட்ராக்டர் பட்டியலில் இன்னும் பதியப்படவில்லை. சம்பள நாள் வருமுன் முன்கூட்டியே எச்சரிக்கப்பட்டுள்ளது.'
                    : language === 'hi'
                    ? '24 व 25 नवंबर: आपकी वॉयस डायरी में हाजिरी दर्ज है, लेकिन ठेकेदार के मास्टर रोल में नहीं। वेतन चक्र बंद होने से पहले अलर्ट जारी किया गया।'
                    : 'Nov 24 & Nov 25: Present in worker voice ledger, but unconfirmed on contractor muster roll. Flagged 6 days before cycle close.')
                : (language === 'ta'
                    ? 'நவ 24 & நவ 25: தொழிலாளி ரவி குமார் வருகை பதிவு செய்யவில்லை என காட்டியுள்ளது. தகராறு ஏற்படுவதற்கு முன் சரிபார்க்கவும்.'
                    : language === 'hi'
                    ? '24 व 25 नवंबर: श्रमिक रवि कुमार की हाजिरी मास्टर रोल में छूट गई है। विवाद से बचने के लिए अभी सत्यापन करें।'
                    : 'Nov 24 & Nov 25: Worker voice claim exists, but missing from supervisor muster roll. Reconcile now to prevent dispute.')}
            </p>
          </div>
          <Link
            href="/detective"
            className="text-[11px] font-bold text-amber-900 hover:text-amber-950 flex items-center gap-1 mt-1 group"
          >
            <span>{language === 'ta' ? 'விவரங்களை ஆராய்க' : language === 'hi' ? 'साक्ष्य देखें' : 'Examine Discrepancy Evidence'}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* PILLAR 2: OVERDUE PAYOUT WARNING */}
        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-blue-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>
                  {language === 'ta' ? 'தாமத சம்பள தடுப்பு' : language === 'hi' ? 'बकाया भुगतान रोकथाम' : 'Overdue Payout Prevention'}
                </span>
              </span>
              <span className="text-[10px] font-black uppercase bg-blue-200 text-blue-900 px-2 py-0.5 rounded-full">
                Scheduled
              </span>
            </div>
            <p className="text-xs text-blue-950 font-medium leading-relaxed">
              {language === 'ta'
                ? 'நவம்பர் மாத சம்பள கணக்கு ₹8,600 நவ 30-க்குள் செலுத்தப்பட வேண்டும். ஊதிய வழங்கல் சட்டத்தின்படி தானியங்கி நினைவூட்டல் செயல்படுத்தப்பட்டுள்ளது.'
                : language === 'hi'
                ? 'नवंबर माह की मजदूरी ₹8,600 30 नवंबर तक देय है। वेतन भुगतान अधिनियम के तहत स्वतः अनुस्मारक सक्रिय है।'
                : 'Cycle balance of ₹8,600 due on Nov 30. Preemptive reminder triggered to prevent statutory delayed wage violations.'}
            </p>
          </div>
          <span className="text-[11px] font-bold text-blue-800 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
            <span>{language === 'ta' ? 'தானியங்கி நினைவூட்டல் தயார்' : language === 'hi' ? 'रिमाइंडर शेड्यूल सक्रिय' : 'Auto-Reminder Scheduled'}</span>
          </span>
        </div>

        {/* PILLAR 3: UNUSUAL DEDUCTION GUARD */}
        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>
                  {language === 'ta' ? 'அங்கீகரிக்கப்படாத பிடித்தம் தடுப்பு' : language === 'hi' ? 'अवांछित कटौती सुरक्षा' : 'Unauthorized Deduction Guard'}
                </span>
              </span>
              <span className="text-[10px] font-black uppercase bg-emerald-200 text-[#05603A] px-2 py-0.5 rounded-full">
                100% Protected
              </span>
            </div>
            <p className="text-xs text-emerald-950 font-medium leading-relaxed">
              {language === 'ta'
                ? 'ஊதிய ஒப்பந்தத்தில் இல்லாத எந்தவொரு அபராதமும் அல்லது தன்னிச்சையான பிடித்தங்களும் பதிவாகவில்லை. சட்டம் பிரிவு 7 முழுமையாக பொருந்துகிறது.'
                : language === 'hi'
                ? 'अनुबंध से बाहर कोई जुर्माना या अनाधिकृत कटौती नहीं पाई गई। धारा 7 वेतन अधिनियम के तहत पूर्ण सुरक्षा।'
                : 'Zero unauthorized deductions detected. All debits correspond to verified worker cash advance receipts.'}
            </p>
          </div>
          <span className="text-[11px] font-bold text-[#05603A] flex items-center gap-1">
            <Check className="w-3.5 h-3.5" />
            <span>{language === 'ta' ? 'சட்டப்பூர்வ வரம்பு உறுதி' : language === 'hi' ? 'वैधानिक सुरक्षा मान्य' : 'Statutory Deductions Verified'}</span>
          </span>
        </div>

      </div>

      {/* FOOTER AUDIT STATUS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>
            {language === 'ta'
              ? `கடைசியாக தானாக தணிக்கை செய்யப்பட்டது: ${lastScanned}`
              : language === 'hi'
              ? `अंतिम स्वतः ऑडिट: ${lastScanned}`
              : `Last autonomous scan: ${lastScanned}`}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/reconciliation"
            className="text-[#05603A] font-bold hover:underline flex items-center gap-1"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>
              {language === 'ta'
                ? 'முன்கூட்டியே சமரசம் செய்க'
                : language === 'hi'
                ? 'समय रहते सुलझाएं'
                : 'Preemptive Reconciliation'}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
