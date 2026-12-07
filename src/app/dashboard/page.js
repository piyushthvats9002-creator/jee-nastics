'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid
} from 'recharts';
import { Flame, Trophy, Target, AlertTriangle, CalendarCheck, Sparkles, Play, Clock } from 'lucide-react';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionMins, setSessionMins] = useState(30);
  const [sessionSubject, setSessionSubject] = useState('Physics');
  const [sessionSaved, setSessionSaved] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard', { cache: 'no-store' });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const logStudySession = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/study-sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject: sessionSubject, durationMinutes: Number(sessionMins), activityType: 'PYQ' }),
    });
    if (res.ok) {
      setSessionSaved('Study session logged & XP awarded!');
      load();
      setTimeout(() => setSessionSaved(''), 3000);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-6 animate-pulse">
        <div className="h-24 rounded-2xl bg-slate-200 dark:bg-navy-800" />
        <div className="grid sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-navy-800" />)}
        </div>
      </div>
    );
  }

  const p = data?.profile || {};
  const s = data?.stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Greeting + Level Bar */}
      <div className="glass-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            {p.actorType === 'guest' ? 'Guest Session Active • No Login Needed' : 'Synced Student Account'}
          </p>
          <h1 className="text-3xl font-extrabold mt-1">
            {p.displayName ? `Welcome back, ${p.displayName}!` : 'Welcome back, JEE Aspirant!'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Daily Goal: {p.dailyStudyGoalMinutes || 120} mins • Longest Streak: {p.longestStreak || 0} days
          </p>
        </div>

        <div className="min-w-[260px]">
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span className="text-cyan-400">Level {p.level || 1}</span>
            <span>{p.xp || 0} Total XP ({p.currentLevelXp || 0}/{p.nextLevelXp || 150})</span>
          </div>
          <div className="h-3 rounded-full bg-slate-200 dark:bg-navy-950 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all"
              style={{ width: `${p.progressPercent || 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Comeback Mode Banner */}
      {p.comebackMode?.active && (
        <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-amber-400">Comeback Mode Active</h3>
            <p className="text-sm text-slate-300">
              You took a {p.comebackMode.daysMissed}-day break—no stress! Solve {p.comebackMode.targetQuestionsToday} focused questions today to rebuild your rhythm.
            </p>
          </div>
          <Link href="/pyqs" className="btn-primary text-sm">Start Light Sprint</Link>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs"><span>Current Streak</span><Flame className="w-4 h-4 text-orange-400" /></div>
          <p className="text-3xl font-black mt-2">{p.currentStreak || 0} <span className="text-sm font-normal text-slate-400">days</span></p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs"><span>Overall Accuracy</span><Target className="w-4 h-4 text-cyan-400" /></div>
          <p className="text-3xl font-black mt-2">{s.overallAccuracy || 0}%</p>
          <p className="text-xs text-slate-500 mt-1">{s.totalQuestionsAttempted || 0} questions attempted</p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs"><span>Mock Tests Completed</span><Trophy className="w-4 h-4 text-violet-400" /></div>
          <p className="text-3xl font-black mt-2">{s.totalTestsCompleted || 0}</p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs"><span>Due Revisions / Important</span><CalendarCheck className="w-4 h-4 text-emerald-400" /></div>
          <p className="text-3xl font-black mt-2">{s.dueRevisionsCount || 0} <span className="text-sm font-normal text-rose-400">/ {s.importantMistakesCount || 0} imp</span></p>
        </div>
      </div>

      {/* Prominent Section: What should you study today? */}
      <section className="glass-card p-6 border-cyan-500/30">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <h2 className="text-xl font-bold">What should you study today?</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {(data?.recommendations || []).map((rec, i) => (
            <Link key={i} href={rec.href} className="p-4 rounded-xl bg-slate-100 dark:bg-navy-900/90 border border-slate-200 dark:border-white/10 hover:border-cyan-400/50 transition">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">{rec.type}</span>
              <h3 className="font-semibold mt-1">{rec.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{rec.reason}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Subject-Wise Accuracy (%)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.subjectAccuracy || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="subject" stroke="#94A3B8" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                <Tooltip />
                <Bar dataKey="accuracy" fill="#06B6D4" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Recent Mock Test Performance Trend</h3>
          <div className="h-64">
            {(data?.weeklyPerformance || []).length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.weeklyPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                  <Tooltip />
                  <Line type="monotone" dataKey="accuracy" stroke="#8B5CF6" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                Attempt a mock test to populate your performance graph.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chapter Weakness Heatmap & Mastery */}
      <div className="glass-card p-6">
        <h3 className="font-bold mb-3">Chapter Weakness Heatmap & Mastery Score</h3>
        {(data?.chapterHeatmap || []).length === 0 ? (
          <p className="text-sm text-slate-400">Solve PYQs or Mock Tests to unlock your chapter-wise weakness heatmap.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.chapterHeatmap.map((c) => {
              const color =
                c.accuracy >= 75
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  : c.accuracy >= 50
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                  : 'bg-rose-500/15 border-rose-500/30 text-rose-300';
              return (
                <div key={`${c.subject}-${c.chapter}`} className={`p-3.5 rounded-xl border ${color}`}>
                  <p className="text-[11px] opacity-80">{c.subject}</p>
                  <p className="font-bold text-sm truncate">{c.chapter}</p>
                  <div className="flex justify-between text-xs mt-2">
                    <span>Acc: {c.accuracy}%</span>
                    <span>Mastery: {c.masteryScore}/100</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Voluntary Study Session Tracker + Achievements */}
      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={logStudySession} className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold">Voluntary Study Session Logger</h3>
          </div>
          <p className="text-xs text-slate-400">Track self-reported study blocks honestly to maintain your daily goal.</p>
          <div className="grid grid-cols-2 gap-3">
            <select value={sessionSubject} onChange={(e) => setSessionSubject(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm">
              <option>Physics</option><option>Chemistry</option><option>Mathematics</option><option>Mixed</option>
            </select>
            <input type="number" min={5} max={240} value={sessionMins} onChange={(e) => setSessionMins(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-2.5 text-sm" />
          </div>
          <button type="submit" className="btn-primary text-sm"><Play className="w-4 h-4" /> Log Session</button>
          {sessionSaved && <p className="text-xs text-emerald-400">{sessionSaved}</p>}
        </form>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-3">Unlocked Achievements</h3>
          {(data?.achievements || []).length === 0 ? (
            <p className="text-sm text-slate-400">Complete your first test, record 10 mistakes, or hit a 7-day streak to earn badges.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {data.achievements.map((a) => (
                <span key={a._id} className="px-3 py-1.5 rounded-xl bg-violet-500/15 border border-violet-500/30 text-xs font-semibold text-violet-300">
                  🏆 {a.title}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
