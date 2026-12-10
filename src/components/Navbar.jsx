'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import NotificationBell from '@/components/NotificationBell';
import { useState } from 'react';
import { useApp } from './Providers';
import { Sun, Moon, Menu, X, Sparkles, User, ShieldCheck } from 'lucide-react';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/courses', label: 'Courses' },
  { href: '/mock-tests', label: 'Mock Tests' },
  { href: '/pyqs', label: 'PYQs' },
  { href: '/short-notes', label: 'Short Notes' },
  { href: '/mind-maps', label: 'Mind Maps' },
  { href: '/mistakes', label: 'Mistakes' },
  { href: '/revisions', label: 'Revisions' },
  { href: '/ai-assistant', label: 'AI Assistant' },
  { href: '/contact', label: 'Contact Us' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme, actor } = useApp();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-navy-950/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 flex items-center justify-center text-white font-black shadow-lg shadow-cyan-500/20">
            J
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight gradient-text">JEEnastics</span>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-1 text-sm">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 py-1.5 rounded-lg font-medium transition ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {actor?.isAdmin && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30"
            >
              <ShieldCheck className="w-4 h-4" /> Studio
            </Link>
          )}

          <NotificationBell />

          <button
            onClick={toggleTheme}
            aria-label="Toggle color mode"
            className="p-2 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <User className="w-4 h-4 text-cyan-500" />
            <span className="max-w-[110px] truncate">
              {actor?.displayName || (actor?.actorType === 'student' ? 'Profile' : 'Guest Mode')}
            </span>
          </Link>

          <button
            onClick={() => setOpen(!open)}
            className="xl:hidden p-2 rounded-xl border border-slate-200 dark:border-white/10"
            aria-label="Toggle menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="xl:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-navy-900 px-4 py-3 grid grid-cols-2 gap-2">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-100 dark:hover:bg-white/5"
            >
              {item.label}
            </Link>
          ))}
          {actor?.isAdmin && (
            <Link href="/admin" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg text-sm font-semibold text-violet-400">
              Admin Content Studio
            </Link>
          )}
          <Link href="/login" onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg text-sm font-semibold text-cyan-400 flex items-center gap-1">
            <Sparkles className="w-4 h-4" /> Sync Account
          </Link>
        </div>
      )}
    </header>
  );
}