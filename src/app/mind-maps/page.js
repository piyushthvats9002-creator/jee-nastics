'use client';

import { useEffect, useState } from 'react';
import MindMapCanvas from '@/components/MindMapCanvas';

export default function MindMapsPage() {
  const [mindMaps, setMindMaps] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [subject, setSubject] = useState('All');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch(`/api/mindmaps?subject=${subject}`)
      .then((r) => r.json())
      .then((d) => {
        setMindMaps(d.mindMaps || []);
        setChapters(d.chapters || []);
        if (d.mindMaps?.length) setSelected(d.mindMaps[0]);
      });
  }, [subject]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Interactive Mind Maps & Concept Dependencies</h1>
          <p className="text-sm text-slate-400">Zoom, pan, and explore chapter hierarchies built with React Flow.</p>
        </div>
        <select value={subject} onChange={(e) => setSubject(e.target.value)} className="rounded-xl bg-white dark:bg-navy-800 border border-white/15 px-3 py-2 text-xs">
          <option value="All">All Subjects</option><option>Physics</option><option>Chemistry</option><option>Mathematics</option>
        </select>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        <div className="space-y-2">
          {mindMaps.map((m) => (
            <button
              key={m._id}
              onClick={() => setSelected(m)}
              className={`w-full text-left p-3.5 rounded-xl border text-sm transition ${
                selected?._id === m._id ? 'bg-cyan-500/20 border-cyan-400' : 'glass-card'
              }`}
            >
              <p className="text-[11px] text-cyan-400">{m.subject}</p>
              <p className="font-bold">{m.title}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-3 space-y-4">
          {selected ? (
            <MindMapCanvas nodes={selected.nodes || []} edges={selected.edges || []} />
          ) : (
            <div className="glass-card p-10 text-center text-slate-400">No mind maps published yet.</div>
          )}

          {/* Concept Dependency Map */}
          {chapters.some((c) => c.prerequisites?.length > 0) && (
            <div className="glass-card p-5">
              <h2 className="font-bold mb-3">Concept Dependency Map (Prerequisites)</h2>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                {chapters.filter((c) => c.prerequisites?.length > 0).map((c) => (
                  <div key={c._id} className="p-3 rounded-xl bg-navy-900 border border-white/10">
                    <p className="font-bold text-cyan-400">{c.name} ({c.subject})</p>
                    <p className="text-slate-400 mt-1">
                      Study first: {c.prerequisites.map((p) => p.chapterName).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
