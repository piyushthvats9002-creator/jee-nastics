'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import NoteRenderer from '@/components/NoteRenderer';
import { parseGoogleDriveLink } from '@/lib/googleDrive';
import Link from 'next/link';
import { ArrowLeft, Bookmark, Download, ExternalLink } from 'lucide-react';

export default function NoteDetailPage() {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');

    fetch(`/api/notes/${id}`, { cache: 'no-store' })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok || !d.note) {
          throw new Error(d.error || 'Note could not be loaded.');
        }
        setNote(d.note);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load note.');
        setNote(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const bookmarkNote = async () => {
    if (!note) return;
    await fetch('/api/bookmarks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemType: 'NOTE',
        itemId: note._id,
        title: note.title,
        subject: note.subject,
        chapter: note.chapter,
      }),
    });
    alert('Note bookmark toggled!');
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-400">
        Loading note...
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-rose-400 font-semibold">{error || 'Note not found.'}</p>
        <Link href="/short-notes" className="btn-secondary text-xs inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Notes
        </Link>
      </div>
    );
  }

  const parsedDrive = note.drivePreviewUrl
    ? {
        previewUrl: note.drivePreviewUrl,
        downloadUrl: note.driveDownloadUrl,
        viewUrl: note.driveUrl,
      }
    : parseGoogleDriveLink(note.driveUrl);

  return (
    <article className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/short-notes" className="btn-secondary text-xs">
          <ArrowLeft className="w-4 h-4" /> Back to Notes
        </Link>
        <button onClick={bookmarkNote} className="btn-secondary text-xs">
          <Bookmark className="w-4 h-4" /> Bookmark
        </button>
      </div>

      <div className="glass-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cyan-400 uppercase">
              {note.subject} • {note.chapter} • v{note.version || 1}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{note.title}</h1>
          </div>

          {parsedDrive && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={parsedDrive.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-xs"
              >
                <Download className="w-4 h-4" /> Download PDF
              </a>
              <a
                href={parsedDrive.viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs"
              >
                <ExternalLink className="w-4 h-4" /> Open in Drive
              </a>
            </div>
          )}
        </div>

        {note.contentHTML && note.contentHTML.trim() && (
          <NoteRenderer content={note.contentHTML} />
        )}

        {parsedDrive && (
          <div className="rounded-2xl overflow-hidden border border-white/15 bg-navy-950">
            <iframe
              src={parsedDrive.previewUrl}
              title={note.title}
              className="w-full h-[78vh] border-0"
              allow="autoplay"
            />
          </div>
        )}

        {(note.formulas || []).length > 0 && (
          <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
            <h2 className="text-xl font-bold text-cyan-400">Key Formulas</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {note.formulas.map((f, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-navy-900 border border-cyan-500/20">
                  <p className="font-semibold text-sm">{f.name}</p>
                  <div className="text-cyan-300 text-sm mt-1">
                    <NoteRenderer content={`$$${f.latex}$$`} />
                  </div>
                  {f.note && <p className="text-[11px] text-slate-400 mt-1">{f.note}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}