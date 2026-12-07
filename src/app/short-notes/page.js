'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SectionDriveShelf from '@/components/SectionDriveShelf';
import { FileText, Search, ArrowRight } from 'lucide-react';

export default function ShortNotesPage() {
  const [notes, setNotes] = useState([]);
  const [subject, setSubject] = useState('All');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/notes', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => setNotes(d.notes || d.data || []))
      .catch(() => setNotes([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = notes.filter((n) => {
    const matchSub = subject === 'All' || n.subject === subject;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      n.title?.toLowerCase().includes(q) ||
      n.chapter?.toLowerCase().includes(q);
    return matchSub && matchQ;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
          Revision Library
        </p>
        <h1 className="text-3xl font-extrabold mt-1">
          Short Notes, Detailed Notes & Formula Sheets
        </h1>
      </div>

      {/* Google Drive PDFs for Notes & Formula Sheets */}
      <SectionDriveShelf
        section="SHORT_NOTES"
        heading="Short Notes (Google Drive PDFs)"
      />
      <SectionDriveShelf
        section="DETAILED_NOTES"
        heading="Detailed Notes (Google Drive PDFs)"
      />
      <SectionDriveShelf
        section="FORMULA_SHEET"
        heading="Formula Sheets (Google Drive PDFs)"
      />

      {/* Filter Bar */}
      <div className="glass-card p-4 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', 'Physics', 'Chemistry', 'Mathematics'].map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubject(sub)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                subject === sub
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'border-white/15 hover:bg-white/5'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search chapter or note title..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-900 border border-white/15 text-xs"
          />
        </div>
      </div>

      {/* Published Database Notes */}
      {loading ? (
        <p className="text-sm text-slate-400">Loading notes...</p>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-slate-400">
          No notes found for this filter.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((n) => (
            <Link
              key={n._id}
              href={`/short-notes/${n._id}`}
              className="glass-card p-5 hover:border-cyan-400/50 transition flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase text-cyan-400">
                    {n.subject} • {n.chapter}
                  </span>
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
                <h2 className="font-bold text-base text-white mt-2">{n.title}</h2>
              </div>

              <div className="flex items-center justify-between text-xs text-cyan-300 font-semibold pt-2 border-t border-white/10">
                <span>{n.driveUrl ? 'Open Drive PDF' : 'Read Note'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}