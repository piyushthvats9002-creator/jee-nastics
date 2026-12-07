import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-navy-900/80">
      <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8 text-sm">
        <div>
          <h3 className="font-extrabold text-lg gradient-text">JEEnastics</h3>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Your Intelligence. Your Progress. Your IIT Journey. 100% free student-first JEE Main & Advanced preparation ecosystem.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Practice & Tests</h4>
          <ul className="space-y-2 text-slate-600 dark:text-slate-400">
            <li><Link href="/mock-tests" className="hover:text-cyan-400">CBT Mock Tests</Link></li>
            <li><Link href="/pyqs" className="hover:text-cyan-400">PYQ Practice Engine</Link></li>
            <li><Link href="/mistakes" className="hover:text-cyan-400">My Mistake Notebook</Link></li>
            <li><Link href="/revisions" className="hover:text-cyan-400">Smart Revision Scheduler</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Study Resources</h4>
          <ul className="space-y-2 text-slate-600 dark:text-slate-400">
            <li><Link href="/short-notes" className="hover:text-cyan-400">Short Notes & Formulas</Link></li>
            <li><Link href="/mind-maps" className="hover:text-cyan-400">Interactive Mind Maps</Link></li>
            <li><Link href="/ai-assistant" className="hover:text-cyan-400">AI Study Assistant</Link></li>
            <li><Link href="/courses" className="hover:text-cyan-400">Courses & Bookmarks</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Account & Privacy</h4>
          <ul className="space-y-2 text-slate-600 dark:text-slate-400">
            <li><Link href="/profile" className="hover:text-cyan-400">Guest Mode & Data Export</Link></li>
            <li><Link href="/login" className="hover:text-cyan-400">Optional Sync Account</Link></li>
            <li><Link href="/contact" className="hover:text-cyan-400">Contact & Report Issue</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 dark:border-white/10 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} JEEnastics — Built for independent, consistent JEE learners. All student features are permanently free.
      </div>
    </footer>
  );
}
