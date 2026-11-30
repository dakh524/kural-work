# KURAL WORK — Development Status & Hackathon Verification

**Tagline:** Every Voice Counts. Every Rupee Matters.  
**Hackathon:** Scaler × Wispr Flow — India Runs on Voice Hackathon  
**Target Category:** Voice AI, Worker Empowerment, Financial Transparency and Social Impact  
**Total Development & Prototype Operating Budget:** ₹0 (100% Zero-Cost Policy compliant)

---

## 1. Executive Summary & Completed Features

All mandatory Round 2 hackathon requirements and core project features have been fully implemented and verified:

### A. Voice-First Architecture (Press → Speak → Understand → Read Back → Confirm → Execute)
- Global persistent voice assistant accessible across the worker portal.
- Real-time audio waveform visualizer and speech-to-intent parsing.
- Native speech synthesis readback (Tamil, Hindi, English).
- Explicit 2-factor voice/touch confirmation step before any record is committed.
- Prevention of duplicate attendance and financial double-counting.

### B. Core Innovations Implemented
1. **Sarvam AI Multilingual Speech Integration (`/api/voice/stt` & `/api/voice/tts`)**:
   - Sarvam AI `saaras:v3` for high-precision Indian-accented speech-to-text across Tamil, Hindi, Tanglish, Hinglish, and English.
   - Sarvam AI `bulbul:v3` for natural Indian voice text-to-speech (`kavitha`, `aditya`, `simran`).
   - Browser Web Speech API & SpeechSynthesis available as seamless zero-cost fallbacks.
2. **Groq LLM Intelligence Engine (`openai/gpt-oss-120b`)**:
   - Zero Gemini dependencies.
   - Groq `openai/gpt-oss-120b` for multilingual intent extraction (`/api/ai/intent`).
   - Groq `openai/gpt-oss-120b` for cross-lingual wage dispute mediation (`/api/ai/mediate`).
   - Fallback to local deterministic regex/keyword parser.
3. **Voice Agreement Lock (`/worker`)**:
   - Captures spoken employment terms (Daily wage, standard hours, payment frequency).
   - Versioned history (`ver_01`, `ver_02`) with immutable audit trails.
   - Self-reported vs. Mutually confirmed status badges.
4. **Independent Dual Ledgers (`/contractor` & `/worker`)**:
   - Worker-first architecture: worker records attendance and advances independently even if contractor does not register.
   - Dual ledgers compared automatically without bias.
5. **AI Wage Detective (`/detective`)**:
   - Deterministic root-cause investigation (not just subtraction).
   - Identifies exact conflicting dates: Nov 24 & Nov 25.
   - Displays worker stance vs. contractor muster roll status.
   - Missing information checklist (Site supervisor logbook verification).
6. **Multilingual Mediation & Reconciliation Engine (`/reconciliation`)**:
   - Cross-lingual dialogue: Tamil worker statement translated to Hindi for the contractor; Hindi contractor response translated to Tamil for the worker.
   - One-click contractor resolution action: "Accept Worker 15 Days (हाजिरी स्वीकार करें)".
   - Deterministically amends records, drops discrepancy to ₹0, and updates status to "Mutually Settled".
7. **Voice-to-Government Bridge (`/grievance`)**:
   - Converts voice grievances into structured formal dispute claims.
   - Direct links to official portals: SAMADHAN, e-Shram, and Ministry of Labour & Employment.
   - Strictly respects legal boundaries: independent preparation tool, non-governmental.
8. **Digital Work Passport (`/passport`)**:
   - Portable worker identity with verified trade skills (Masonry, Plastering, Bricklaying, Conduit Prep).
   - Privacy controls: Toggle to hide private dispute history on public credentials.
9. **Official Wage & Attendance Printable Statement (`/report`)**:
   - High-resolution print-ready CSS (`@media print`) for instant browser "Save as PDF" / Print on mobile and desktop.

---

## 2. Deterministic Financial Intelligence Engine

- **Strict Integer-Paise Standard:** All currency calculations use 1 Rupee = 100 integer paise to completely eliminate floating-point rounding errors.
- **Zero Arithmetic Hallucination:** All gross wages, deductions, and balances are computed by deterministic TypeScript algorithms, never by LLMs.
- **Validated Formulas:**
  - Full Day: $1 \times \text{Daily Wage}$
  - Half Day: $\lfloor \text{Daily Wage} / 2 \rfloor$
  - Overtime: $\text{Hours} \times (\text{Daily Wage} / \text{Standard Hours}) \times \text{Multiplier}$
  - Outstanding: $\text{Gross} - \text{Advances} - \text{Paid Salary}$

---

## 3. Automated Test Suite Results

Test script: `npm test` (`scripts/test-engine.ts`)
- **Total Tests:** 22
- **Passed:** 22 (100%)
- **Failed:** 0

Key assertions verified:
- [x] ₹800 converts to 80,000 paise
- [x] Ravi 15 days @ ₹800 = ₹12,000 Gross
- [x] Advance ₹5,000 deducted = ₹7,000 Pending
- [x] Contractor 13 days @ ₹800 = ₹10,400 Gross
- [x] Contractor advance ₹5,000 deducted = ₹5,400 Pending
- [x] Discrepancy detected = ₹1,600
- [x] Conflicting dates identified: `2026-11-24` and `2026-11-25`
- [x] Half-day calculation (₹400) and Overtime calculation (2 hrs = ₹200)
- [x] Tamil, Tanglish, Hindi, and Hinglish voice intent recognition
- [x] Confirmation commands ("சரி", "हाँ", "Confirm")

---

## 4. Supported Languages & Actual Capabilities

| Language | Code | Interface | Speech Recognition | Speech Synthesis | Intent Parsing |
|---|---|---|---|---|---|
| **Tamil (தமிழ்)** | `ta` | Full | Web Speech API (`ta-IN`) | System Voice (`ta-IN`) | Deterministic Script & Tanglish |
| **Hindi (हिन्दी)** | `hi` | Full | Web Speech API (`hi-IN`) | System Voice (`hi-IN`) | Deterministic Script & Hinglish |
| **English (India)** | `en` | Full | Web Speech API (`en-IN`) | System Voice (`en-IN`) | Deterministic English |
| **Telugu (తెలుగు)** | `te` | Full | Web Speech API (`te-IN`) | System Voice (`te-IN`) | Fallback Engine |
| **Malayalam (മലയാളം)** | `ml` | Full | Web Speech API (`ml-IN`) | System Voice (`ml-IN`) | Fallback Engine |
| **Kannada (ಕನ್ನಡ)** | `kn` | Full | Web Speech API (`kn-IN`) | System Voice (`kn-IN`) | Fallback Engine |
| **Marathi (मराठी)** | `mr` | Full | Web Speech API (`mr-IN`) | System Voice (`mr-IN`) | Fallback Engine |
| **Bengali (বাংলা)** | `bn` | Full | Web Speech API (`bn-IN`) | System Voice (`bn-IN`) | Fallback Engine |

---

## 5. Zero-Cost Policy & Standalone Guarantee

- **Operating Budget:** ₹0 spent.
- **Standalone Execution:** Starts with zero API keys or configuration files.
- **Persistent Storage:** Persistent file-backed transactional database (`data/kural-work-db.json`) preserving records across container restarts.
- **Optional Extensions:** Compatible with Gemini API (`GEMINI_API_KEY`) and Sarvam AI (`SARVAM_API_KEY`), but neither is required to launch or operate the system.

---

## 6. Three-Minute Hackathon Demonstration Script

1. **0:00 - 0:30 (The Problem & The Voice Mission):**
   - Introduce KURAL WORK: India runs on voice, but 450M informal workers rely on unwritten verbal agreements and handwritten muster rolls.
   - Show the Landing Page (`/`) with the core interaction model: **Press → Speak → Understand → Confirm → Execute**.
2. **0:30 - 1:15 (The Worker Experience & Voice-First Logging):**
   - Switch language to Tamil (`தமிழ்`).
   - Open Worker Portal (`/worker`).
   - Click the central microphone: speak *"Innaiku full day velai senjen"* or click the quick command.
   - Listen to the native Tamil readback: *"இன்று முழு நாள் வருகை பதிவு செய்யலாமா?"*
   - Confirm action: see attendance added to the personal diary.
   - Show the 3 financial cards: ₹12,000 Gross - ₹5,000 Advance = ₹7,000 Pending.
3. **1:15 - 1:45 (The Wage Discrepancy & AI Wage Detective):**
   - Highlight the alert: Contractor records only 13 days (₹5,400 pending), creating a ₹1,600 gap.
   - Click **AI Wage Detective** (`/detective`).
   - Show that it pinpoints the exact 2 missing dates: Nov 24 & Nov 25, along with worker notes and supervisor muster roll gap.
4. **1:45 - 2:30 (Cross-Language Mediation & Settlement):**
   - Navigate to **Reconciliation Center** (`/reconciliation`).
   - Show the bilingual bridge: Tamil worker note translated into Hindi for Contractor Rajesh Sharma.
   - As the contractor, click **"Accept Worker 15 Days (हाजिरी स्वीकार करें)"**.
   - Watch the discrepancy drop to ₹0, attendance update, and the settlement celebration trigger.
5. **2:30 - 3:00 (Worker Protection & Reports):**
   - Show the **Digital Work Passport** (`/passport`) with certified trade skills and privacy toggles.
   - Show the **Voice-to-Government Bridge** (`/grievance`) with SAMADHAN draft and downloadable PDF report (`/report`).
   - Conclude with the tagline: *"Every Voice Counts. Every Rupee Matters."*
