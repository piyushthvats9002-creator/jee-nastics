'use client';

import { useEffect, useState } from 'react';
import SectionDriveShelf from '@/components/SectionDriveShelf';
import { HelpCircle, CheckCircle2 } from 'lucide-react';

export default function PyqsPage() {
  const [questions, setQuestions] = useState([]);
  const [subject, setSubject] = useState('All');
  const [revealed, setRevealed] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/questions', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : fetch('/api/pyqs', { cache: 'no-store' }).then((res) => (res.ok ? res.json() : {}))))
      .then((d) => setQuestions(d.questions || d.pyqs || []))
      .catch(() => setQuestions([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = questions.filter(
    (q) => subject === 'All' || q.subject === subject
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
          Previous Year Questions
        </p>
        <h1 className="text-3xl font-extrabold mt-1">
          JEE Main & Advanced PYQ Bank
        </h1>
      </div>

      {/* Google Drive PYQ PDFs */}
      <SectionDriveShelf
        section="PYQS"
        heading="Chapterwise & Yearwise PYQ PDFs (Google Drive)"
      />

      {/* Subject Filter */}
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

      {/* Interactive PYQs from Database */}
      {loading ? (
        <p className="text-sm text-slate-400">Loading PYQs...</p>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-slate-400">
          No interactive PYQs published for this subject yet.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((q, idx) => {
            const isShown = !!revealed[q._id];
            return (
              <div key={q._id} className="glass-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-cyan-400">
                    Q{idx + 1}. {q.subject} • {q.chapter}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-300">
                    {q.examType || 'JEE'} {q.year ? `• ${q.year}` : ''} • {q.difficulty || 'Medium'}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-white leading-relaxed">
                  {q.statement}
                </p>

                {(q.options || []).length > 0 && (
                  <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                    {q.options.map((opt, i) => {
                      const label = String.fromCharCode(65 + i);
                      return (
                        <div
                          key={i}
                          className="p-3 rounded-xl bg-navy-900 border border-white/10 text-slate-200"
                        >
                          <strong className="text-cyan-400 mr-2">({label})</strong>
                          {opt}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealed((prev) => ({ ...prev, [q._id]: !prev[q._id] }))
                    }
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    {isShown ? 'Hide Answer & Solution' : 'Show Answer & Solution'}
                  </button>
                </div>

                {isShown && (
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-1.5">
                    <p className="font-bold text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Correct Answer: {q.correctAnswer}
                    </p>
                    {q.solution && (
                      <p className="text-slate-200 leading-relaxed">{q.solution}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}