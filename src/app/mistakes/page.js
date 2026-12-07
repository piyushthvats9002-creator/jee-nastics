'use client';

import { useEffect, useState } from 'react';
import { useApp } from '@/components/Providers';
import { exportMistakeNotebookPDF } from '@/components/PDFExporter';
import { Download, Trash2, RefreshCw, Star, Search } from 'lucide-react';

export default function MistakesPage() {
  const { actor } = useApp();
  const [mistakes, setMistakes] = useState([]);
  const [subject, setSubject] = useState('All');
  const [importance, setImportance] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [reattemptItem, setReattemptItem] = useState(null);
  const [reattemptAns, setReattemptAns] = useState('');
  const [reattemptResult, setReattemptResult] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ subject, importance, search });
      const res = await fetch(`/api/mistakes?${qs.toString()}`);
      const d = await res.json();
      setMistakes(d.mistakes || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [subject, importance]);

  const toggleImportance = async (m) => {
    const next = m.importance === 'IMPORTANT' ? 'NORMAL' : 'IMPORTANT';
    await fetch(`/api/mistakes/${m._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ importance: next }),
    });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this mistake from your notebook?')) return;
    await fetch(`/api/mistakes/${id}`, { method: 'DELETE' });
    load();
  };

  const submitBlindReattempt = async () => {
    if (!reattemptItem?.questionId?._id || !reattemptAns) return;
    const res = await fetch('/api/pyqs/attempt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: reattemptItem.questionId._id, selectedAnswer: reattemptAns }),
    });
    setReattemptResult(await res.json());
    load();
  };

  const importantCount = mistakes.filter((m) => m.importance === 'IMPORTANT').length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">My Mistake Notebook</h1>
          <p className="text-sm text-slate-400">
            Total Recorded: {mistakes.length} • Important Mistakes: <span className="text-rose-400 font-semibold">{importantCount}</span>
          </p>
        </div>
        <button
          onClick={() => exportMistakeNotebookPDF(mistakes, actor?.displayName || 'JEE Aspirant')}
          disabled={mistakes.length === 0}
          className="btn-primary text-sm"
        >
          <Download className="w-4 h-4" /> Download My Mistake Notebook as PDF
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 flex-1 min-w-[200px] bg-slate-100 dark:bg-navy-900 rounded-xl px-3 py-2 border border-white/10">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            placeholder="Search chapter, concept, or mistake..."
            className="bg-transparent w-full text-sm outline-none"
          />
        </div>
        <select value={subject} onChange={(e) => setSubject(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/10 px-3 py-2 text-xs">
          <option value="All">All Subjects</option><option>Physics</option><option>Chemistry</option><option>Mathematics</option>
        </select>
        <select value={importance} onChange={(e) => setImportance(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/10 px-3 py-2 text-xs">
          <option value="All">All Priority</option><option value="IMPORTANT">Important Only</option><option value="NORMAL">Normal Only</option>
        </select>
        <button onClick={load} className="btn-secondary text-xs">Apply</button>
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
      ) : mistakes.length === 0 ? (
        <div className="glass-card p-10 text-center text-slate-400">
          Your Mistake Notebook is empty. Attempt a PYQ or Mock Test and record any missed question to build your personalized AI revision bank.
        </div>
      ) : (
        <div className="space-y-4">
          {mistakes.map((m) => (
            <div key={m._id} className="glass-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 font-semibold">{m.subject} • {m.chapter}</span>
                  <span className="px-2 py-0.5 rounded bg-white/10">{m.category}</span>
                  {m.recurrenceCount > 1 && (
                    <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-semibold">
                      Recurring ({m.recurrenceCount}x)
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300">{m.revisionStatus}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setReattemptItem(m); setReattemptAns(''); setReattemptResult(null); }}
                    className="btn-primary text-xs py-1.5 px-3"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Blind Reattempt
                  </button>
                  <button onClick={() => toggleImportance(m)} className="p-2 rounded-lg border border-white/10 hover:bg-white/10" title="Toggle Important">
                    <Star className={`w-4 h-4 ${m.importance === 'IMPORTANT' ? 'text-amber-400 fill-amber-400' : 'text-slate-400'}`} />
                  </button>
                  <button onClick={() => handleDelete(m._id)} className="p-2 rounded-lg border border-white/10 hover:text-rose-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm font-medium">{m.questionSnapshot}</p>
              <div className="grid md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <p className="font-bold text-amber-400 mb-1">Your Recorded Mistake</p>
                  <p>{m.studentExplanation}</p>
                </div>
                <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 space-y-1">
                  <p className="font-bold text-cyan-400">AI Mistake Diagnosis</p>
                  <p><strong>Concept:</strong> {m.aiAnalysis?.conceptToRevise || '-'}</p>
                  <p><strong>Remember Next Time:</strong> {m.aiAnalysis?.rememberNextTime || '-'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* BLIND REATTEMPT MODAL: Hides old mistake until solved! */}
      {reattemptItem && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-2xl w-full p-6 space-y-4">
            <h3 className="font-bold text-lg">Blind Reattempt — Previous Mistake Hidden</h3>
            <p className="text-xs text-cyan-400">Solve independently first. Your old mistake note will be revealed only after you submit.</p>
            <p className="text-sm">{reattemptItem.questionId?.statement || reattemptItem.questionSnapshot}</p>

            {!reattemptResult ? (
              <div className="space-y-3">
                {(reattemptItem.questionId?.options || []).length > 0 ? (
                  <div className="space-y-2">
                    {reattemptItem.questionId.options.map((opt, idx) => {
                      const lbl = String.fromCharCode(65 + idx);
                      return (
                        <button
                          key={idx}
                          onClick={() => setReattemptAns(lbl)}
                          className={`w-full text-left p-3 rounded-xl border text-sm ${
                            reattemptAns === lbl ? 'bg-cyan-500/20 border-cyan-400' : 'border-white/15'
                          }`}
                        >
                          <strong>{lbl}.</strong> {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    value={reattemptAns}
                    onChange={(e) => setReattemptAns(e.target.value)}
                    placeholder="Enter answer"
                    className="w-full rounded-xl bg-navy-900 border border-white/15 p-3 text-sm"
                  />
                )}
                <div className="flex justify-end gap-2">
                  <button onClick={() => setReattemptItem(null)} className="btn-secondary text-sm">Cancel</button>
                  <button onClick={submitBlindReattempt} disabled={!reattemptAns} className="btn-primary text-sm">Submit Reattempt</button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <p className={`font-bold ${reattemptResult.isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {reattemptResult.isCorrect ? 'Solved Correctly!' : `Incorrect. Correct Answer: ${reattemptResult.correctAnswer}`}
                </p>
                <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/30 text-xs space-y-1">
                  <p className="font-bold text-violet-300">Previous Mistake Revealed:</p>
                  <p>{reattemptItem.studentExplanation}</p>
                  <p className="text-slate-300">
                    {reattemptResult.isCorrect
                      ? 'Great improvement — you did NOT repeat the old mistake!'
                      : 'Repeated mistake detected — next revision automatically rescheduled.'}
                  </p>
                </div>
                <button onClick={() => setReattemptItem(null)} className="btn-primary text-sm">Close</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
