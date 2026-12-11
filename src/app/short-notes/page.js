'use client';

import { useEffect, useState } from 'react';
import NoteRenderer from '@/components/NoteRenderer';
import { BookOpen, Search, ExternalLink, FileText, X } from 'lucide-react';

const SUBJECTS = ['All', 'Physics', 'Chemistry', 'Mathematics'];
const EXAMS = ['All', 'JEE Mains + Advanced', 'JEE Main', 'JEE Advanced'];

export default function ShortNotesPage() {
  const [notes, setNotes] = useState([]);
  const [subject, setSubject] = useState('All');
  const [exam, setExam] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeNote, setActiveNote] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = new URLSearchParams();
    if (subject !== 'All') params.set('subject', subject);
    if (exam !== 'All') params.set('exam', exam);
    if (search.trim()) params.set('search', search.trim());

    fetch(`/api/notes?${params.toString()}`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.notes)) {
          setNotes(data.notes);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [subject, exam, search]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold flex items-center gap-2.5">
          <BookOpen className="w-7 h-7 text-cyan-400" />
          JEE Short Notes & Formula Sheets
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Free high-yield revision notes and Google Drive PDFs for JEE Main, JEE Advanced, and combined preparation.
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Subject Filter */}
          <div className="flex flex-wrap gap-1.5">
            {SUBJECTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSubject(s)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  subject === s
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                    : 'border-white/15 text-slate-300 hover:bg-white/5'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Exam Category Filter */}
          <div className="flex flex-wrap gap-1.5">
            {EXAMS.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setExam(ex)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  exam === ex
                    ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                    : 'border-white/15 text-slate-300 hover:bg-white/5'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by chapter or topic name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl bg-navy-900 border border-white/15 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Notes Grid */}
      {loading ? (
        <p className="text-sm text-cyan-300 animate-pulse">Loading notes...</p>
      ) : notes.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-slate-400">
          No notes found for the selected filter yet.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {notes.map((note) => (
            <div
              key={note._id}
              className="glass-card p-5 flex flex-col justify-between gap-4 border-white/10 hover:border-cyan-400/35 transition"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-lg bg-cyan-500/15 text-cyan-300 text-[10px] font-bold">
                    {note.subject}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-violet-500/20 text-violet-200 text-[10px] font-bold">
                    {note.exam}
                  </span>
                </div>

                <p className="text-[11px] font-medium text-slate-400">{note.chapter}</p>
                <h2 className="text-base font-bold text-white leading-snug">{note.title}</h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                {note.content && (
                  <button
                    type="button"
                    onClick={() => setActiveNote(note)}
                    className="btn-primary py-1.5 px-3 text-xs"
                  >
                    <FileText className="w-3.5 h-3.5" /> Read Notes
                  </button>
                )}

                {note.driveUrl && (
                  <a
                    href={note.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Open PDF
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Note Reader Modal */}
      {activeNote && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveNote(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl bg-[#0b1120] border border-cyan-500/35 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-bold">
                    {activeNote.subject}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-200 text-[10px] font-bold">
                    {activeNote.exam}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-white">{activeNote.title}</h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveNote(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <NoteRenderer content={activeNote.content} />
          </div>
        </div>
      )}
    </div>
  );
}