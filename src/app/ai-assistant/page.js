'use client';

import { useState } from 'react';
import NoteRenderer from '@/components/NoteRenderer';
import { Sparkles, Send, Copy, Check, RotateCcw } from 'lucide-react';

const MODES = [
  'Explain Concept',
  'Solve Step-by-Step',
  'Give Hints Only',
  'Explain Formula',
  'Explain Derivation',
  'Summarize Chapter',
  'AI Practice Questions',
  '7-Day Revision Plan',
];

export default function AiAssistantPage() {
  const [mode, setMode] = useState('Explain Concept');
  const [subject, setSubject] = useState('Physics');
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const [providerLabel, setProviderLabel] = useState('openrouter/free');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const askMentor = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError('');
    setAnswer('');

    try {
      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, subject, mode }),
      });
      const d = await res.json();

      if (!res.ok) {
        throw new Error(d.error || 'AI request failed.');
      }

      setAnswer(d.explanation || d.answer || d.reply || '');
      setProviderLabel(d.provider || 'openrouter/free');
    } catch (err) {
      setError(err.message || 'Unable to reach AI Mentor.');
      setProviderLabel('offline');
    } finally {
      setLoading(false);
    }
  };

  const copyAnswer = async () => {
    if (!answer) return;
    await navigator.clipboard.writeText(answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold flex items-center gap-2.5">
          <Sparkles className="w-7 h-7 text-cyan-400" />
          JEEnastics AI Mentor
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          24/7 Cloud AI Mentor for JEE Main & Advanced. Verify key derivations and numerical answers with standard textbooks.
        </p>
      </div>

      <form onSubmit={askMentor} className="glass-card p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                mode === m
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : 'border-white/15 text-slate-300 hover:bg-white/5'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs font-semibold text-white"
          >
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Mathematics">Mathematics</option>
          </select>

          <div className="rounded-xl bg-navy-900 border border-cyan-500/30 px-3 py-2.5 text-xs font-semibold text-cyan-300 flex items-center justify-between">
            <span>Cloud Engine: Gemma 4 / Free Router</span>
            <span className="text-[11px] text-slate-400">{mode}</span>
          </div>
        </div>

        <textarea
          rows={4}
          required
          placeholder={`Ask any JEE ${subject} question, paste a problem, or enter a chapter name...`}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full rounded-xl bg-navy-900 border border-white/15 p-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary text-xs sm:text-sm"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Generating Explanation...' : 'Ask AI Mentor'}
          </button>

          {(prompt || answer || error) && (
            <button
              type="button"
              onClick={() => {
                setPrompt('');
                setAnswer('');
                setError('');
              }}
              className="btn-secondary text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>
      </form>

      {(answer || error || loading) && (
        <div className="glass-card p-6 space-y-4 border-cyan-500/25">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <span className="px-3 py-1 rounded-lg bg-violet-500/20 border border-violet-400/30 text-violet-200 text-xs font-semibold">
              AI-Generated Explanation (Verify with standard textbooks & official solutions)
            </span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">Model: {providerLabel}</span>
              {answer && (
                <button
                  type="button"
                  onClick={copyAnswer}
                  className="btn-secondary py-1 px-2.5 text-xs"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-cyan-300 animate-pulse">Solving with Cloud AI...</p>
          ) : error ? (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs sm:text-sm text-rose-300">
              {error}
            </div>
          ) : (
            <NoteRenderer content={answer} />
          )}
        </div>
      )}
    </div>
  );
}