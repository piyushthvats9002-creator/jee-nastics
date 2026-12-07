import Link from 'next/link';
import {
  Brain, Target, Flame, BookOpen, GitBranch, Sparkles,
  CheckCircle2, ArrowRight, BarChart3, Clock, ShieldCheck, Layers
} from 'lucide-react';

const FEATURES = [
  { icon: Target, title: 'CBT Mock Test Engine', desc: 'Authentic JEE Main & Advanced exam interface with countdown timer, palette, autosave, and configurable negative marking.', href: '/mock-tests' },
  { icon: Brain, title: 'AI Mistake Analyser', desc: 'Write why you missed a question in your own words. AI diagnoses the conceptual gap and hides old notes when you reattempt.', href: '/mistakes' },
  { icon: Flame, title: 'Smart Revision Scheduler', desc: 'Adaptive spaced repetition (1d → 3d → 7d → 14d) that prioritizes Important Mistakes and recurring errors automatically.', href: '/revisions' },
  { icon: BookOpen, title: 'Structured Short Notes', desc: 'Clean, searchable chapter notes with formula boxes, concept callouts, and dark/light reading modes.', href: '/short-notes' },
  { icon: GitBranch, title: 'Interactive Mind Maps', desc: 'Zoom, pan, and trace formula connections and chapter prerequisites visually with React Flow.', href: '/mind-maps' },
  { icon: Sparkles, title: 'Dual-AI Study Mentor', desc: 'Powered by Google Gemini + Groq with automatic fallback for hints, derivations, and step-by-step solutions.', href: '/ai-assistant' },
];

const FAQS = [
  { q: 'Do I need to sign up or pay to use JEEnastics?', a: 'No. Every student-facing feature is 100% free and works immediately in Guest Mode without giving your email, phone number, or password.' },
  { q: 'How does Guest Mode save my progress?', a: 'JEEnastics creates a signed, HTTP-only anonymous guest session stored in MongoDB Atlas. If you clear cookies or switch devices, create an optional free account anytime to sync across devices.' },
  { q: 'Are PYQs fabricated by AI?', a: 'Never. All PYQs and official course materials are uploaded and verified by the platform owner through the JEEnastics Content Studio. Any AI-generated practice questions are explicitly labeled.' },
  { q: 'How does the AI Mistake Analyser prevent spoilers during reattempts?', a: 'When you reattempt a question from your Mistake Notebook or PYQs, JEEnastics keeps your old mistake hidden until you submit your new answer—then compares both attempts.' },
];

export default function HomePage() {
  return (
    <div className="bg-hero-glow">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-500 border border-cyan-500/25 mb-6">
          <Sparkles className="w-3.5 h-3.5" /> 100% Free • No Mandatory Sign-Up • JEE Main & Advanced
        </div>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight max-w-4xl mx-auto leading-tight">
          Your Intelligence. Your Progress. <span className="gradient-text">Your IIT Journey.</span>
        </h1>
        <p className="mt-6 text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          JEEnastics is an AI-powered JEE preparation ecosystem that remembers your mistakes, schedules your revisions, diagnoses weak chapters, and turns every practice session into measurable rank improvement.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/dashboard" className="btn-primary text-base px-7 py-3">
            Start Practicing Free <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/mock-tests" className="btn-secondary text-base px-6 py-3">
            Attempt a CBT Mock Test
          </Link>
          <Link href="/pyqs" className="btn-secondary text-base px-6 py-3">
            Explore PYQs
          </Link>
        </div>
      </section>

      {/* Intro & Feature Showcase */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold">Built for Deep Mastery, Not Endless Scrolling</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Every tool in JEEnastics connects together: a missed mock test question becomes an analyzed mistake, which automatically schedules a spaced revision.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <Link key={f.title} href={f.href} className="glass-card p-6 hover:border-cyan-500/40 transition group">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 flex items-center justify-center text-cyan-400 mb-4">
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg group-hover:text-cyan-400 transition">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Previews: AI Learning, Mock Test, Analytics, Smart Revision */}
      <section className="max-w-7xl mx-auto px-4 py-14 grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-7">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
            <Brain className="w-4 h-4" /> AI Learning & Mistake Intelligence
          </div>
          <h3 className="text-2xl font-bold mt-2">Turn Every Wrong Answer Into a Permanent Strength</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-3">
            After viewing a solution, record your exact mistake in your own words. JEEnastics uses Gemini + Groq to break down what you misunderstood, what to remember next time, and automatically queues a hidden-note reattempt.
          </p>
          <div className="mt-5 p-4 rounded-xl bg-navy-900/90 text-slate-200 border border-white/10 text-xs space-y-2">
            <p className="text-amber-400 font-semibold">Student Note: "Forgot normal reaction component on banked road."</p>
            <p><span className="text-cyan-400 font-semibold">AI Diagnosis:</span> Resolved friction along incline without projecting N sin(θ) toward center of circular track.</p>
            <p><span className="text-emerald-400 font-semibold">Next Revision:</span> Scheduled in 1 day (High Priority)</p>
          </div>
        </div>

        <div className="glass-card p-7">
          <div className="flex items-center gap-2 text-violet-400 text-xs font-bold uppercase tracking-wider">
            <BarChart3 className="w-4 h-4" /> Exam Analytics & Smart Revision
          </div>
          <h3 className="text-2xl font-bold mt-2">See Exactly Where You Lose Marks</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-3">
            Go beyond total score. Inspect speed vs. accuracy, silly mistakes on Easy questions, guessing patterns (&lt;18s wrong attempts), chapter weakness heatmaps, and revision readiness scores.
          </p>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
              <p className="text-xl font-black text-cyan-400">1d → 14d</p>
              <p className="text-xs text-slate-400">Adaptive Intervals</p>
            </div>
            <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
              <p className="text-xl font-black text-violet-400">PDF</p>
              <p className="text-xs text-slate-400">Printable Notebook</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-xl font-black text-emerald-400">Zero</p>
              <p className="text-xs text-slate-400">Mandatory Sign-up</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why JEEnastics & How It Works */}
      <section className="max-w-7xl mx-auto px-4 py-14 grid lg:grid-cols-2 gap-8">
        <div className="glass-card p-7">
          <h2 className="text-2xl font-bold mb-4">Why JEEnastics?</h2>
          <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex gap-2.5"><CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" /> <span><strong>Zero Paywalls:</strong> Every mock test, PYQ, short note, mind map, and AI mistake breakdown is free for students.</span></li>
            <li className="flex gap-2.5"><CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" /> <span><strong>Privacy-First Guest Mode:</strong> Start solving immediately without handing over your email or phone number.</span></li>
            <li className="flex gap-2.5"><CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" /> <span><strong>Authentic Owner-Curated Content:</strong> No fabricated PYQs; AI structures and explains instead of inventing exam history.</span></li>
            <li className="flex gap-2.5"><CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" /> <span><strong>Comeback Mode:</strong> Missed a few days? Get a manageable restart plan instead of harsh streak punishment.</span></li>
          </ul>
        </div>

        <div className="glass-card p-7">
          <h2 className="text-2xl font-bold mb-4">How It Works</h2>
          <ol className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex gap-3"><span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center shrink-0">1</span><span><strong>Attempt:</strong> Practice chapter-wise PYQs or take a timed CBT Mock Test in Guest Mode.</span></li>
            <li className="flex gap-3"><span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center shrink-0">2</span><span><strong>Diagnose:</strong> Write what went wrong in your own words and let the AI Mistake Analyser pinpoint the concept gap.</span></li>
            <li className="flex gap-3"><span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 font-bold flex items-center justify-center shrink-0">3</span><span><strong>Revise:</strong> Follow your daily Smart Revision queue and reattempt blind (without old-mistake spoilers).</span></li>
            <li className="flex gap-3"><span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0">4</span><span><strong>Master:</strong> Track chapter mastery scores, export your Mistake Notebook PDF, and level up consistently.</span></li>
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 py-14">
        <h2 className="text-3xl font-bold text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {FAQS.map((item) => (
            <div key={item.q} className="glass-card p-5">
              <h3 className="font-bold text-base">{item.q}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
