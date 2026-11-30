# KURAL WORK — Every Voice Counts. Every Rupee Matters.

> **Scaler × Wispr Flow — India Runs on Voice Hackathon**  
> **Product Category:** Voice AI, Worker Empowerment, Financial Transparency, and Social Impact.  
> **Product Type:** Mobile-first Responsive Web Application.  
> **Budget:** Mandatory ₹0 Zero-Cost Architecture (100% Free & Open-Source).

---

## 1. Problem Statement

India has an informal workforce of over 450 million workers, including construction workers, migrant labourers, painters, electricians, plumbers, and agricultural daily-wage earners.

They face severe systemic hurdles:
- **Unwritten verbal employment agreements** with zero digital documentation.
- **Missing or inaccurate handwritten attendance muster rolls**.
- **Delayed and unpaid wages** with no organized evidence during disputes.
- **Language barriers** between migrant workers and local contractors.
- **Limited digital and text literacy**, making conventional enterprise payroll software inaccessible.
- **Inability to access formal grievance mechanisms** like the Ministry of Labour's SAMADHAN portal.

Existing software focuses on employer-side workforce tracking and compliance. **KURAL WORK** flips this paradigm with a **Worker-First, Contractor-Optional** voice platform.

---

## 2. Core Solution & The KURAL Interaction Model

A voice-first platform where informal workers manage their entire wage and employment journey by speaking naturally in their mother tongue.

The primary interaction flow is:
$$\text{Press} \longrightarrow \text{Speak} \longrightarrow \text{Understand} \longrightarrow \text{Read Back} \longrightarrow \text{Confirm} \longrightarrow \text{Execute}$$

**Voice is the primary foundation of the product, not an afterthought.**

---

## 3. Key Innovations

1. **Voice Agreement Lock (`/worker`)**:
   - Spoken wage agreements (Daily wage, standard hours, payment cycle) locked into immutable, versioned digital records.
   - Read back to workers in native speech (Tamil, Hindi, English).
2. **Independent Dual Ledgers (`/contractor` & `/worker`)**:
   - The worker owns and maintains their ledger independently. Contractor registration is strictly optional.
3. **AI Wage Detective (`/detective`)**:
   - Does not merely subtract amounts. Investigates records to pinpoint root causes: missing dates, rate variances, advance mismatches.
4. **Multilingual Mediation & Reconciliation Engine (`/reconciliation`)**:
   - A Tamil-speaking worker and Hindi-speaking contractor understand the same dispute in their own language. Facilitates mutual voluntary settlement.
5. **Voice-to-Government Bridge (`/grievance`)**:
   - Converts voice grievances into structured, formal complaint drafts compatible with SAMADHAN and e-Shram.
6. **Digital Work Passport (`/passport`)**:
   - Portable, worker-owned trade skill and attendance credential with granular privacy controls.
7. **Printable / Downloadable Statement (`/report`)**:
   - High-fidelity print-to-PDF report with detailed itemized attendance and wage reconciliation.

---

## 4. Real-World Demonstration Scenario

Implemented as a fully interactive dataset:

| Dimension | Worker (Ravi Kumar — Tamil) | Contractor (Sharma Construction — Hindi) |
|---|---|---|
| **Reported Days** | 15 Working Days | 13 Working Days |
| **Agreed Wage** | ₹800 / day | ₹800 / day |
| **Gross Wages** | ₹12,000 | ₹10,400 |
| **Advance Deducted** | ₹5,000 (Nov 15) | ₹5,000 (Nov 15) |
| **Pending Wage** | **₹7,000** | **₹5,400** |
| **Detected Discrepancy** | \multicolumn{2}{c|}{**₹1,600 Mismatch (Conflicting dates: Nov 24 & Nov 25)**} |

In the Reconciliation Center, the contractor can review Ravi's notes, verify supervisor confirmation, and click **"Accept Worker 15 Days"**, instantly bringing the discrepancy to ₹0 and achieving mutual settlement!

---

## 5. Technology Stack (Zero-Cost Policy)

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons.
- **Backend:** Next.js Server-Side API Routes, Zod schema validation.
- **Database:** Persistent file-backed transactional database (`data/kural-work-db.json`) preserving data across Docker restarts.
- **Speech-to-Text:** Browser Web Speech API (`SpeechRecognition`) with multi-accent support (`ta-IN`, `hi-IN`, `en-IN`).
- **Text-to-Speech:** Browser `SpeechSynthesis` with native Indian voices.
- **Intelligence:** Deterministic regex & multilingual intent extraction (Tamil script, Tanglish, Hindi script, Hinglish, English) + optional Gemini fallback.
- **Financial Arithmetic:** 100% deterministic integer-paise calculations ($1\text{ Rupee} = 100\text{ paise}$) to avoid floating-point errors.
- **Containerization:** Multi-stage Docker build and Docker Compose.

---

## 6. Quick Start Guide

### Prerequisites
- Node.js 18+ (tested on Node 20 & 24)
- npm 9+
- Docker & Docker Compose (optional for containerized deployment)

### Method A: Local Development (Instant)

```bash
# 1. Clone repository
git clone https://github.com/your-username/kural-work.git
cd kural-work

# 2. Install dependencies
npm install

# 3. Run automated test suite
npm test

# 4. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Method B: Docker Compose (Hackathon Evaluation Standard)

```bash
# Starts standalone application on port 3000 with zero external API keys required
docker compose up --build
```

Access the application at [http://localhost:3000](http://localhost:3000).

---

## 7. Environment Configuration

Copy `.env.example` if you wish to configure optional cloud AI providers:

```bash
cp .env.example .env.local
```

| Variable | Description | Default / Required |
|---|---|---|
| `APP_MODE` | Application mode (`standalone` / `cloud`) | `standalone` (No keys needed) |
| `DATABASE_PATH` | Path to persistent storage | `./data/kural-work-db.json` |
| `SARVAM_API_KEY` | Optional Sarvam AI Voice key | None (Browser speech fallback used) |
| `GEMINI_API_KEY` | Optional Google Gemini key | None (Deterministic parser used) |

---

## 8. Automated Test Suite

Run the 22-test automated verification suite:

```bash
npm test
```

Verifies:
- Integer-paise calculations (gross, overtime, half-day, advances, pending wages).
- Date-by-date discrepancy detection and conflict extraction.
- Multilingual intent extraction across Tamil, Tanglish, Hindi, Hinglish, and English.

---

## 9. Project Structure

```
kural-work/
├── data/
│   └── kural-work-db.json       # Persistent transactional database file
├── scripts/
│   └── test-engine.ts           # 22 automated unit & integration tests
├── src/
│   ├── app/
│   │   ├── api/db/              # Summary, attendance, advances, agreements, reconcile APIs
│   │   ├── contractor/          # Contractor workforce portal & dual ledgers
│   │   ├── detective/           # AI Wage Detective root-cause investigation
│   │   ├── grievance/           # Voice-to-Government Bridge & SAMADHAN draft
│   │   ├── passport/            # Digital Work Passport
│   │   ├── reconciliation/      # Multilingual Mediation & Settlement
│   │   ├── report/              # Printable & downloadable A4 statement
│   │   ├── worker/              # Worker-first voice dashboard
│   │   ├── globals.css          # Styling & print CSS
│   │   ├── layout.tsx           # Root provider layout
│   │   └── page.tsx             # Public landing page
│   ├── components/
│   │   ├── Navbar.tsx           # Navigation, language selector & demo reset
│   │   ├── VoiceAssistantModal.tsx # Global voice orb, live transcript & confirmation
│   │   └── Waveform.tsx         # Real-time microphone audio visualizer
│   └── lib/
│       ├── db/                  # Schema, CRUD, and demo seed data
│       ├── finance/             # Deterministic integer-paise calculator
│       ├── i18n/                # Multilingual translations & LanguageContext
│       └── voice/               # Speech hook & intent parser
├── Dockerfile                   # Multi-stage production container
├── docker-compose.yml           # Compose specification
├── DEVELOPMENT_STATUS.md        # Feature tracking, test logs & demo script
└── README.md
```

---

## 10. Legal & Ethical Boundaries

- **Complementary Tool:** KURAL WORK is an independent technology prototype designed to organize informal employment records. It does not replace legal authorities or official dispute tribunals.
- **Privacy by Default:** Worker records are strictly private. Self-reported records are clearly identified and never misrepresented as certified court evidence.
- **Zero Retaliation Risk:** Contractors are never notified of private grievance drafts or disputes without the worker's explicit consent.

**KURAL WORK — Every Voice Counts. Every Rupee Matters.**
