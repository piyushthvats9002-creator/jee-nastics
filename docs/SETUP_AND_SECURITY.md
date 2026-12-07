# JEEnastics — Setup, Operations & Security Guide

## 1. MongoDB Atlas Setup (Free M0)
1. Create a free account at https://cloud.mongodb.com and deploy a free **M0** cluster.
2. Under **Database Access**, create a database user with Read/Write permissions.
3. Under **Network Access**, allow access from your IP (or `0.0.0.0/0` for Vercel serverless functions).
4. Copy the connection string into `MONGODB_URI` in `.env.local`.

## 2. Gemini + Groq AI API Setup
- **Gemini:** Visit https://aistudio.google.com/app/apikey → Create API Key → paste into `GEMINI_API_KEY`.
- **Groq:** Visit https://console.groq.com/keys → Create API Key → paste into `GROQ_API_KEY`.
- Both APIs are called **strictly on the server** (`src/lib/ai/`). Keys are never exposed to the browser.

## 3. Admin Panel & Content Studio Setup
1. Add your admin email to `ADMIN_EMAILS=you@example.com` in `.env.local`.
2. Visit `/login` → Register using that exact email and a strong password (min 8 chars).
3. The server automatically assigns `role: 'admin'` based on `ADMIN_EMAILS`. Navigate to `/admin` to access the **JEEnastics Content Studio**.
4. **Adding PYQs / Short Notes / Mind Maps:**
   - Use **Upload & Convert** to upload PDF, DOCX, CSV, JSON, or Markdown files. Every job stops at `REVIEW` with validation flags (e.g., missing answer keys) so you can verify before clicking **Approve & Publish**.
   - Use **Short Notes Editor** (TipTap) to format headings, tables, Formula Boxes, Concept Boxes, and Warning Boxes.
   - Use **Mind Maps** to publish interactive React Flow diagrams.

## 4. Vercel Deployment
1. Push your repository to GitHub (verify `.env.local` is ignored by `.gitignore`).
2. Import the repository at https://vercel.com/new.
3. Add all variables from `.env.local.example` under **Project Settings → Environment Variables**.
4. Update `NEXT_PUBLIC_APP_URL` and `NEXTAUTH_URL` to your `https://<your-app>.vercel.app` domain.
5. Deploy! Your site runs 24/7 in the cloud without keeping your laptop on.

## 5. Security Audit Checklist
- [x] `.env.local` excluded in `.gitignore`; zero hardcoded secrets in source code.
- [x] Server-side role-based access control (`requireAdmin()`) — never trusts client-supplied roles.
- [x] Signed HTTP-only `jeenastics_guest` cookie using HMAC-SHA256 + `crypto.timingSafeEqual`.
- [x] Passwords hashed with `bcryptjs` (12 salt rounds).
- [x] Zod input validation + prompt-injection filtering + XSS sanitization (`src/lib/validators.js`).
- [x] API rate limiting (`src/lib/rateLimit.js`) on registration and AI endpoints.
- [x] Security HTTP headers configured in `next.config.mjs` (CSP, X-Frame-Options, nosniff, Referrer-Policy).
- [x] Student data export (`/api/guest?export=true`) and full data/account deletion (`DELETE /api/guest`).
