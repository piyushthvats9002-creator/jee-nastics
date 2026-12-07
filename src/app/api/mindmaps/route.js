'use client';

import { useEffect, useState } from 'react';
import SectionDriveShelf from '@/components/SectionDriveShelf';
import MindMapCanvas from '@/components/MindMapCanvas';
import { GitBranch } from 'lucide-react';

export default function MindMapsPage() {
  const [mindMaps, setMindMaps] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/mindmaps', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : fetch('/api/mind-maps', { cache: 'no-store' }).then((res) => (res.ok ? res.json() : {}))))
      .then((d) => {
        const list = d.mindMaps || d.mindmaps || [];
        setMindMaps(list);
        if (list.length > 0) setSelectedId(list[0]._id);
      })
      .catch(() => setMindMaps([]))
      .finally(() => setLoading(false));
  }, []);

  const activeMap = mindMaps.find((m) => m._id === selectedId) || mindMaps[0];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
          Visual Concept Maps
        </p>
        <h1 className="text-3xl font-extrabold mt-1">
          Interactive Chapter Mind Maps
        </h1>
      </div>

      {/* Google Drive Mind Map PDFs */}
      <SectionDriveShelf
        section="MIND_MAPS"
        heading="High-Resolution Mind Map PDFs (Google Drive)"
      />

      {/* Interactive Mind Maps */}
      {loading ? (
        <p className="text-sm text-slate-400">Loading mind maps...</p>
      ) : mindMaps.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-slate-400">
          No interactive mind maps published yet.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {mindMaps.map((m) => (
              <button
                key={m._id}
                type="button"
                onClick={() => setSelectedId(m._id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                  activeMap?._id === m._id
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                    : 'border-white/15 hover:bg-white/5'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                {m.title} ({m.subject})
              </button>
            ))}
          </div>

          {activeMap && (
            <div className="glass-card p-5 space-y-3">
              <div>
                <p className="text-xs font-bold text-cyan-400 uppercase">
                  {activeMap.subject} • {activeMap.chapter}
                </p>
                <h2 className="text-xl font-bold text-white">{activeMap.title}</h2>
              </div>
              <div className="rounded-2xl overflow-hidden border border-white/10">
                <MindMapCanvas
                  nodes={activeMap.nodes || []}
                  edges={activeMap.edges || []}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}