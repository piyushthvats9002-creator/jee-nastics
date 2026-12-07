'use client';

import { useState } from 'react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', category: 'FEEDBACK', subject: '', message: '' });
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setStatus('Thank you! Your message has been sent to the JEEnastics admin dashboard.');
      setForm({ name: '', category: 'FEEDBACK', subject: '', message: '' });
    } else {
      const d = await res.json();
      setStatus(d.error || 'Failed to submit.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="glass-card p-7 space-y-5">
        <h1 className="text-2xl font-extrabold">Contact Us & Issue Reporting</h1>
        <p className="text-sm text-slate-400">Report a question typo, suggest a feature, or share feedback.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input placeholder="Your Display Name (optional)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-3 text-sm" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-3 text-sm">
            <option value="FEEDBACK">General Feedback</option>
            <option value="QUESTION_ISSUE">Report Question / Solution Issue</option>
            <option value="BUG">Report Bug</option>
            <option value="FEATURE">Feature Request</option>
          </select>
          <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-3 text-sm" />
          <textarea required rows={4} placeholder="Describe details..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-3 text-sm" />
          <button type="submit" className="btn-primary w-full">Submit</button>
          {status && <p className="text-sm text-cyan-400">{status}</p>}
        </form>
      </div>
    </div>
  );
}
