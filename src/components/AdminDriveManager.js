'use client';

import { useEffect, useState } from 'react';
import { Trash2, ExternalLink, HardDrive, RefreshCw } from 'lucide-react';

const SECTION_LABELS = {
  SHORT_NOTES: 'Short Notes',
  DETAILED_NOTES: 'Detailed Notes',
  FORMULA_SHEET: 'Formula Sheets',
  PYQS: 'PYQs',
  MOCK_TESTS: 'Mock Tests',
  MIND_MAPS: 'Mind Maps',
  COURSES: 'Courses',
};

export default function AdminDriveManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const loadDriveLinks = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/drive-resources', { cache: 'no-store' });
      const d = await res.json();
      setItems(d.resources || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDriveLinks();
  }, []);

  const handleDelete = async (item) => {
    const ok = window.confirm(
      `Delete "${item.title}" permanently from ${SECTION_LABELS[item.section] || item.section}?`
    );
    if (!ok) return;

    setDeletingId(item._id);
    try {
      const res = await fetch('/api/admin/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'driveresource', id: item._id }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to delete');
      setItems((prev) => prev.filter((x) => x._id !== item._id));
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="glass-card p-6 space-y-3 border-cyan-500/30">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-cyan-400" />
          Published Google Drive Links ({items.length})
        </h2>
        <button
          type="button"
          onClick={loadDriveLinks}
          className="btn-secondary py-1 px-2.5 text-xs"
          title="Refresh list"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-xs text-slate-400">Loading Google Drive links...</p>
      ) : items.length === 0 ? (
        <p className="text-xs text-slate-500">No Google Drive links published yet.</p>
      ) : (
        <div className="space-y-2 max-h-[360px] overflow-y-auto">
          {items.map((item) => (
            <div
              key={item._id}
              className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0">
                <p className="font-bold text-white truncate">{item.title}</p>
                <p className="text-slate-400">
                  <span className="text-cyan-400 font-semibold">
                    {SECTION_LABELS[item.section] || item.section}
                  </span>{' '}
                  • {item.subject} • {item.chapter}
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {item.description ? `Note: ${item.description}` : 'No description (older test entry)'}
                </p>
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
                  disabled={deletingId === item._id}
                  onClick={() => handleDelete(item)}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-semibold inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {deletingId === item._id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}