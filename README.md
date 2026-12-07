# JEEnastics — AI-Powered JEE Main & Advanced Preparation Platform

**Tagline:** *Your Intelligence. Your Progress. Your IIT Journey.*

JEEnastics is a complete, production-ready, plain-JavaScript Next.js (App Router) educational SaaS ecosystem designed for JEE Main and JEE Advanced students. All student-facing features are 100% free and accessible immediately in Guest Mode without mandatory sign-up.

---

## Key Capabilities
- **Guest Mode + Optional Sync Accounts:** Automatic signed HTTP-only anonymous guest sessions (`src/lib/guest.js`) with optional NextAuth email/password registration for multi-device sync.
- **CBT Mock Test Engine:** Realistic exam interface with countdown timer, question palette, mark for review, autosave, configurable negative marking, Test Replay, silly-mistake & guessing flags, and clearly labeled estimated practice percentile.
- **AI Mistake Analyser & Blind Reattempt:** Students describe mistakes in their own words; Gemini + Groq analyze the conceptual gap and schedule revisions. Old mistakes stay **hidden** during reattempts until submission.
- **Smart Revision Scheduler:** Adaptive spaced repetition (`1d → 3d → 7d → 14d`) weighted by importance, difficulty, and recurrence.
- **My Mistake Notebook + PDF Export:** Filterable personal notebook with client-side printable PDF generation (`jspdf`).
- **JEEnastics Content Studio (Admin Only):** Owner-controlled upload-and-convert pipeline (PDF, DOCX, TXT, MD, CSV, JSON, PNG/JPG), TipTap rich-text short notes editor, React Flow mind map editor, PYQ/Question manager, Mock Test builder, and strict **Review-before-Publish** workflow with content versioning.

---

## Quick Start (Local Development)

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.local.example` to `.env.local` and fill in your free-tier credentials:
   ```bash
   cp .env.local.example .env.local
   ```
3. **(Optional) Load clearly-labeled demo data for testing:**
   ```bash
   npm run seed:demo
   ```
   *(Before production launch, remove all demo records with `npm run clear:demo`.)*
4. **Run production build & start:**
   ```bash
   npm run build
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Free-Tier Services & Storage Limits (Honest Disclosures)
- **MongoDB Atlas (M0 Free Tier):** 512 MB structured storage, shared RAM. Ideal for questions, notes, attempts, mistakes, and revision schedules. Do NOT store large raw PDFs inside MongoDB documents.
- **Vercel (Hobby Free Tier):** Free Next.js hosting with serverless functions (10s–60s execution timeout depending on plan; keep bulk uploads under 10 MB per file).
- **Cloudinary (Free Tier):** 25 monthly credits for external cloud storage of uploaded PDFs, DOCX, and diagrams with CDN delivery.
- **Google Gemini API & Groq API (Free Quotas):** Subject to requests-per-minute and daily token caps; JEEnastics includes server-side caching, per-user rate limiting, and automatic Gemini ↔ Groq fallback.
- **Web Push Notifications:** Free and self-hosted via VAPID keys (`npx web-push generate-vapid-keys`) and `public/sw.js`. Requires explicit student permission.

See `docs/SETUP_AND_SECURITY.md` for complete MongoDB Atlas, AI API, Admin Setup, Content Studio workflows, Vercel deployment, and the Security Audit Checklist.
