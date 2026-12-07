'use client';

import { useEffect, useState } from 'react';
import DriveViewer from '@/components/DriveViewer';
import { FileText, Download, Eye, EyeOff } from 'lucide-react';

export default function SectionDriveShelf({ section, heading = 'Google Drive PDFs & Study Material' }) {
  const [items, setItems] = useState([]);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    fetch(`/api/drive-resources?section=${encodeURIComponent(section)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setItems(d.resources || []))
      .catch(() => setItems([]));
  }, [section]);

  if (items.length === 0) return null;

  const activeItem = items.find((i) => i._id === activeId);

  return (
    <section className="glass-card p-6 space-y-4 border-cyan-500/25">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-cyan-300 flex items-center gap-2">
          <FileText className="w-5 h-5" /> {heading} ({items.length})
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item) => {
          const isOpen = activeId === item._id;
          return (
            <div
              key={item._id}
              className={`p-4 rounded-xl bg-navy-900 border transition flex flex-col justify-between gap-3 ${
                isOpen ? 'border-cyan-400' : 'border-white/10'
              }`}
            >
              <div>
                <p className="text-[11px] font-semibold text-cyan-400 uppercase">
                  {item.subject} • {item.chapter}
                </p>
                <h3 className="font-bold text-sm text-white mt-1">{item.title}</h3>
                {item.description && (
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{item.description}</p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveId(isOpen ? null : item._id)}
                  className="btn-primary py-1.5 px-3 text-xs flex-1 justify-center"
                >
                  {isOpen ? <><EyeOff className="w-3.5 h-3.5" /> Close</> : <><Eye className="w-3.5 h-3.5" /> Read PDF</>}
                </button>
                <a
                  href={item.driveDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary py-1.5 px-3 text-xs"
                  title="Download PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {activeItem && (
        <div className="pt-4 border-t border-white/10">
          <DriveViewer driveUrl={activeItem.driveUrl} title={activeItem.title} />
        </div>
      )}
    </section>
  );
}