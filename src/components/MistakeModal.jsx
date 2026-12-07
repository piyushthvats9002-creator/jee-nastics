'use client';

import { useState } from 'react';
import { AlertTriangle, Sparkles, CheckCircle2, X } from 'lucide-react';

const CATEGORIES = [
  'Conceptual mistake',
  'Formula forgotten',
  'Calculation error',
  'Misunderstanding the question',
  'Wrong approach',
  'Time-management issue',
  'Incorrect assumption',
  'Guessing',
  'Other',
];

export default function MistakeModal({ question, sourceType = 'PYQ', onClose, onSaved }) {
  const [explanation, setExplanation] = useState('');
  const [category, setCategory] = useState('Conceptual mistake');
  const [importance, setImportance] = useState('NORMAL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savedResult, setSavedResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/mistakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: question._id || question.questionId,
          sourceType,
          studentExplanation: explanation,
          category,
          importance,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save mistake');
      setSavedResult(data);
      if (onSaved) onSaved(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-card max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-lg">What mistake did you make in this question?</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!savedResult ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/5 p-3 rounded-xl">
              {question.statement?.slice(0, 220)}
            </p>

            <div>
              <label className="block text-sm font-medium mb-1">Describe your mistake in your own words</label>
              <textarea
                required
                minLength={5}
                rows={4}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="e.g., I forgot to include the pseudo-force in the accelerating frame and took g instead of g_eff..."
                className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-300 dark:border-white/15 p-3 text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Mistake Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-300 dark:border-white/15 p-2.5 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Priority Marking</label>
                <div className="flex gap-2">
                  {['NORMAL', 'IMPORTANT'].map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setImportance(lvl)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-semibold border transition ${
                        importance === lvl
                          ? lvl === 'IMPORTANT'
                            ? 'bg-rose-500/20 border-rose-500 text-rose-400'
                            : 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                          : 'border-slate-300 dark:border-white/15'
                      }`}
                    >
                      {lvl === 'IMPORTANT' ? 'Important Mistake' : 'Normal Mistake'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && <p className="text-sm text-rose-400">{error}</p>}

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary">
                <Sparkles className="w-4 h-4" />
                {loading ? 'Analyzing with AI...' : 'Save & Analyze Mistake'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-5 h-5" />
              Saved to My Mistake Notebook & Smart Revision Scheduled!
            </div>
            <div className="space-y-2.5 text-sm bg-slate-100 dark:bg-navy-900 p-4 rounded-xl border border-white/10">
              <p className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">
                AI Mistake Analysis ({savedResult.mistake?.aiAnalysis?.provider || 'AI'})
              </p>
              <p><strong>What you misunderstood:</strong> {savedResult.mistake?.aiAnalysis?.misunderstood}</p>
              <p><strong>Why approach was incorrect:</strong> {savedResult.mistake?.aiAnalysis?.whyIncorrect}</p>
              <p><strong>Concept to revise:</strong> {savedResult.mistake?.aiAnalysis?.conceptToRevise}</p>
              <p><strong>Remember next time:</strong> {savedResult.mistake?.aiAnalysis?.rememberNextTime}</p>
              <p><strong>Recommended practice:</strong> {savedResult.mistake?.aiAnalysis?.practiceType}</p>
            </div>
            <div className="flex justify-end">
              <button onClick={onClose} className="btn-primary">Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
