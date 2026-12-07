'use client';

import { useState } from 'react';
import { Sparkles, Send } from 'lucide-react';

const MODES = [
  { id: 'EXPLAIN_CONCEPT', label: 'Explain Concept' },
  { id: 'SOLVE_STEP_BY_STEP', label: 'Solve Step-by-Step' },
  { id: 'HINT_ONLY', label: 'Give Hints Only' },
  { id: 'EXPLAIN_FORMULA', label: 'Explain Formula' },
  { id: 'EXPLAIN_DERIVATION', label: 'Explain Derivation' },
  { id: 'SUMMARIZE_CHAPTER', label: 'Summarize Chapter' },
  { id: 'GENERATE_PRACTICE', label: 'AI Practice Questions' },
  { id: 'REVISION_PLAN', label: '7-Day Revision Plan' },
];

export default function AIAssistantPage() {
  const [mode, setMode] = useState('EXPLAIN_CONCEPT');
  const [subject, setSubject] = useState('Physics');
  const [providerPreference, setProviderPreference] = useState('auto');
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAsk = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, subject, prompt, providerPreference }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI request failed');
      setResponse(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold flex items-center gap-2">
          <Sparkles className="w-7 h-7 text-cyan-400" /> JEEnastics Dual-AI Mentor
        </h1>
        <p className="text-sm text-slate-400">
          Powered by server-side Google Gemini + Groq with automatic fallback. All AI outputs are clearly labeled.
        </p>
      </div>

      <form onSubmit={handleAsk} className="glass-card p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <button
              type="button"
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                mode === m.id ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'border-white/15'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <select value={subject} onChange={(e) => setSubject(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-xs">
            <option>Physics</option><option>Chemistry</option><option>Mathematics</option>
          </select>
          <select value={providerPreference} onChange={(e) => setProviderPreference(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-xs">
            <option value="auto">Provider: Auto (Gemini + Groq Fallback)</option>
            <option value="gemini">Prefer Google Gemini</option>
            <option value="groq">Prefer Groq (Ultra-Fast)</option>
          </select>
        </div>

        <textarea
          required
          rows={4}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask about rotational dynamics, SN1 vs SN2, definite integrals, or paste a problem for hints..."
          className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-3 text-sm"
        />

        {error && <p className="text-sm text-rose-400">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary text-sm">
          <Send className="w-4 h-4" /> {loading ? 'Thinking...' : 'Ask AI Mentor'}
        </button>
      </form>

      {response && (
        <div className="glass-card p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between text-xs border-b border-white/10 pb-2">
            <span className="px-2.5 py-0.5 rounded bg-violet-500/20 text-violet-300 font-semibold">{response.label}</span>
            <span className="text-slate-400">Provider: {response.provider} ({response.model})</span>
          </div>
          <div className="whitespace-pre-wrap text-sm leading-relaxed">{response.answer}</div>
        </div>
      )}
    </div>
  );
}
