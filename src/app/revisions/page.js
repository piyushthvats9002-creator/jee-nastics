'use client';

import { useEffect, useState } from 'react';
import { CalendarCheck, CheckCircle2, Clock } from 'lucide-react';

export default function RevisionsPage() {
  const [data, setData] = useState({ dueToday: [], upcoming: [], completed: [] });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/revisions', { cache: 'no-store' });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateRev = async (id, payload) => {
    await fetch(`/api/revisions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    load();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold">Smart Revision Scheduler</h1>
        <p className="text-sm text-slate-400">
          Adaptive spaced repetition (1d → 3d → 7d → 14d) tuned to mistake priority, difficulty, and recurrence.
        </p>
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-xl font-bold flex items-center gap-2 text-cyan-400">
              <CalendarCheck className="w-5 h-5" /> Due Today ({data.dueToday.length})
            </h2>
            {data.dueToday.length === 0 ? (
              <div className="glass-card p-6 text-sm text-slate-400">All caught up for today!</div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {data.dueToday.map((r) => (
                  <div key={r._id} className="glass-card p-5 space-y-3">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-cyan-400">{r.subject} • {r.chapter}</span>
                      <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">Priority {r.priority}/5</span>
                    </div>
                    <p className="text-sm">{r.questionId?.statement?.slice(0, 160)}</p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button onClick={() => updateRev(r._id, { action: 'REVIEWED', wasCorrect: true })} className="btn-primary text-xs py-1.5 px-3">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Solved Correctly (Next Interval)
                      </button>
                      <button onClick={() => updateRev(r._id, { action: 'REVIEWED', wasCorrect: false })} className="btn-secondary text-xs py-1.5 px-3 text-amber-400">
                        Missed Again (Reset 1d)
                      </button>
                      <input
                        type="date"
                        onChange={(e) => e.target.value && updateRev(r._id, { action: 'RESCHEDULE', newDate: e.target.value })}
                        className="rounded-lg bg-navy-900 border border-white/15 px-2 py-1 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold flex items-center gap-2 text-violet-400">
              <Clock className="w-5 h-5" /> Upcoming Revisions ({data.upcoming.length})
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {data.upcoming.map((r) => (
                <div key={r._id} className="glass-card p-4 text-xs space-y-1">
                  <p className="font-bold text-sm">{r.chapter} ({r.subject})</p>
                  <p className="text-slate-400">Scheduled: {new Date(r.nextReviewDate).toLocaleDateString()}</p>
                  <p className="text-cyan-400">Interval: {r.intervalDays} day(s)</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
