'use client';

import { useEffect, useState } from 'react';
import { HardDrive, RefreshCw, ExternalLink, Trash2 } from 'lucide-react';

export default function AdminDriveManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState('');

  const loadDriveLinks = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/drive-resources', { cache: 'no-store' });
      const data = await res.json();
      const list = data.resources || data.driveResources || data.items || [];
      if (Array.isArray(list)) {
        setItems(list);
      }
    } catch {
      // Keep existing list on network hiccup
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDriveLinks();
  }, []);

  const handleDelete = async (item) => {
    if (deletingId) return;
    const confirmed = window.confirm(`Delete "${item.title}" permanently?`);
    if (!confirmed) return;

    setDeletingId(item._id);
    try {
      const res = await fetch(`/api/drive-resources?id=${encodeURIComponent(item._id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setItems((prev) => prev.filter((x) => x._id !== item._id));
      }
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-cyan-400" />
          <h2 className="font-bold text-lg">
            Published Google Drive Links ({items.length})
          </h2>
        </div>

        <button
          type="button"
          onClick={loadDriveLinks}
          disabled={loading}
          className="btn-secondary py-1.5 px-3 text-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {loading && items.length === 0 ? (
        <p className="text-xs text-slate-400">Loading Google Drive links...</p>
      ) : items.length === 0 ? (
        <p className="text-xs text-slate-500">No Google Drive links published yet.</p>
      ) : (
        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {items.map((item) => (
            <div
              key={item._id}
              className="p-3.5 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-bold text-white truncate">{item.title}</p>
                <p className="text-slate-400">
                  <span className="text-cyan-400 font-semibold">{item.sectionLabel}</span> •{' '}
                  {item.subject} • {item.chapter} •{' '}
                  <span className="text-violet-300">{item.exam}</span>
                </p>
                {item.description && (
                  <p className="text-[11px] text-slate-500 truncate">
                    Note: {item.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={item.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary py-1.5 px-2.5 text-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open
                </a>

                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  disabled={deletingId === item._id}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-xs font-semibold transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {deletingId === item._id ? '...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}