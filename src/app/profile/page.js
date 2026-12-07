'use client';

import { useState, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { Bell, Download, Trash2, Shield, KeyRound, Target, Sparkles } from 'lucide-react';

export default function ProfilePage() {
  const { actor, refreshActor } = useApp();
  const [form, setForm] = useState({
    displayName: '',
    dailyStudyGoalMinutes: 120,
    targetExam: 'JEE Main + Advanced',
    targetYear: 2028,
    classLevel: 'Class 11',
    dreamCollege: 'IIT Bombay',
    aiMentorStyle: 'DETAILED',
    focusMode: false,
  });
  const [msg, setMsg] = useState('');
  const [pushStatus, setPushStatus] = useState('');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    if (actor) {
      setForm({
        displayName: actor.displayName || '',
        dailyStudyGoalMinutes: actor.dailyStudyGoalMinutes || 120,
        targetExam: actor.targetExam || 'JEE Main + Advanced',
        targetYear: actor.targetYear || 2028,
        classLevel: actor.classLevel || 'Class 11',
        dreamCollege: actor.dreamCollege || 'IIT Bombay',
        aiMentorStyle: actor.aiMentorStyle || 'DETAILED',
        focusMode: Boolean(actor.focusMode),
      });
    }
  }, [actor]);

  const targetDate = new Date(`${form.targetYear}-01-22T09:00:00`);
  const daysLeft = Math.max(0, Math.ceil((targetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  const saveProfile = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/guest', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        dailyStudyGoalMinutes: Number(form.dailyStudyGoalMinutes),
        targetYear: Number(form.targetYear),
      }),
    });
    if (res.ok) {
      setMsg('Account & JEE settings saved!');
      refreshActor();
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/auth/password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pwForm),
    });
    const d = await res.json();
    setPwMsg(res.ok ? d.message : d.error || 'Failed to update password');
    if (res.ok) setPwForm({ currentPassword: '', newPassword: '' });
  };

  const enableBrowserPush = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      setPushStatus('Browser Web Push is not supported on this device.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      setPushStatus('Notification permission denied.');
      return;
    }
    const cfg = await fetch('/api/push/subscribe').then((r) => r.json());
    if (!cfg.configured) {
      setPushStatus('Browser permission granted for in-app alerts. Configure VAPID keys in .env.local for closed-browser Web Push.');
      return;
    }
    const reg = await navigator.serviceWorker.register('/sw.js');
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cfg.publicKey });
    await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: sub }),
    });
    setPushStatus('Closed-browser Web Push reminders enabled!');
  };

  const deleteAllData = async () => {
    if (!confirm('Permanently delete your profile, mistakes, attempts, and revision history?')) return;
    await fetch('/api/guest', { method: 'DELETE' });
    if (actor?.actorType === 'student') await signOut({ callbackUrl: '/' });
    else window.location.href = '/';
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="glass-card p-6 border-cyan-500/30 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Target className="w-4 h-4" /> Mission {form.dreamCollege || 'IIT'} • JEE {form.targetYear}
          </p>
          <h1 className="text-2xl font-extrabold mt-1">Account & Study Settings</h1>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black gradient-text">{daysLeft} Days</p>
          <p className="text-xs text-slate-400">Est. until JEE Main {form.targetYear}</p>
        </div>
      </div>

      <form onSubmit={saveProfile} className="glass-card p-6 space-y-4">
        <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-xs">
          <strong className="text-cyan-400">
            Account Type: {actor?.actorType === 'student' ? `Synced Account (${actor.email})` : 'Anonymous Guest Mode'}
          </strong>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Display Name</label>
            <input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} placeholder="e.g., Piyush" className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Dream IIT / College</label>
            <input value={form.dreamCollege} onChange={(e) => setForm({ ...form, dreamCollege: e.target.value })} placeholder="e.g., IIT Bombay" className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Target Exam</label>
            <select value={form.targetExam} onChange={(e) => setForm({ ...form, targetExam: e.target.value })} className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm">
              <option>JEE Main + Advanced</option><option>JEE Main</option><option>JEE Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Target Year & Class</label>
            <div className="grid grid-cols-2 gap-2">
              <select value={form.targetYear} onChange={(e) => setForm({ ...form, targetYear: Number(e.target.value) })} className="rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm">
                {[2027, 2028, 2029, 2030].map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              <select value={form.classLevel} onChange={(e) => setForm({ ...form, classLevel: e.target.value })} className="rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm">
                <option>Class 11</option><option>Class 12</option><option>Dropper</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Daily Study Goal (mins)</label>
            <input type="number" min={15} max={720} value={form.dailyStudyGoalMinutes} onChange={(e) => setForm({ ...form, dailyStudyGoalMinutes: e.target.value })} className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-violet-400" /> AI Mentor Style</label>
            <select value={form.aiMentorStyle} onChange={(e) => setForm({ ...form, aiMentorStyle: e.target.value })} className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm">
              <option value="DETAILED">Detailed First-Principles Teacher</option>
              <option value="CONCISE">Fast & Exam-Focused</option>
              <option value="HINTS_FIRST">Hints First (No Spoilers)</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer text-sm">
          <input type="checkbox" checked={form.focusMode} onChange={(e) => setForm({ ...form, focusMode: e.target.checked })} />
          <span><strong>Distraction-Free Focus Mode</strong> — Hide XP, levels, and gamification badges while studying</span>
        </label>

        <button type="submit" className="btn-primary text-sm">Save All Settings</button>
        {msg && <p className="text-xs text-emerald-400">{msg}</p>}
      </form>

      {actor?.actorType === 'student' && (
        <form onSubmit={changePassword} className="glass-card p-6 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><KeyRound className="w-4 h-4 text-cyan-400" /> Account Security — Change Password</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input required type="password" placeholder="Current Password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm" />
            <input required type="password" minLength={8} placeholder="New Password (min 8 chars)" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm" />
          </div>
          <button type="submit" className="btn-secondary text-xs">Update Password</button>
          {pwMsg && <p className="text-xs text-cyan-400">{pwMsg}</p>}
        </form>
      )}

      <div className="glass-card p-6 space-y-3">
        <h2 className="font-bold flex items-center gap-2"><Bell className="w-4 h-4 text-cyan-400" /> Notifications & Web Push</h2>
        <p className="text-xs text-slate-400">
          In-app notifications work while JEEnastics is open. Closed-browser push notifications require explicit permission plus VAPID keys on the server.
        </p>
        <button onClick={enableBrowserPush} className="btn-secondary text-xs">Enable Browser Revision Reminders</button>
        {pushStatus && <p className="text-xs text-cyan-400">{pushStatus}</p>}
      </div>

      <div className="glass-card p-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <a href="/api/guest?export=true" className="btn-secondary text-xs"><Download className="w-4 h-4" /> Export My Data (JSON)</a>
          {actor?.actorType === 'guest' ? (
            <Link href="/login" className="btn-primary text-xs"><Shield className="w-4 h-4" /> Sign In / Sync Account</Link>
          ) : (
            <button onClick={() => signOut({ callbackUrl: '/' })} className="btn-secondary text-xs">Sign Out</button>
          )}
        </div>
        <button onClick={deleteAllData} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
          <Trash2 className="w-4 h-4" /> Delete My Data
        </button>
      </div>
    </div>
  );
}