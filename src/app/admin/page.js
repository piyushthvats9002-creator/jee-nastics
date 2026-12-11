'use client';

import { useEffect, useState } from 'react';
import { useApp } from '@/components/Providers';
import {
  ShieldCheck,
  Link2,
  FileText,
  Megaphone,
  Trash2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

const SUBJECTS = ['Physics', 'Chemistry', 'Mathematics'];
const EXAMS = ['JEE Mains + Advanced', 'JEE Main', 'JEE Advanced'];

export default function AdminStudioPage() {
  const { actor } = useApp();
  const [tab, setTab] = useState('drive');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Google Drive Link State
  const [driveTitle, setDriveTitle] = useState('');
  const [driveSubject, setDriveSubject] = useState('Physics');
  const [driveChapter, setDriveChapter] = useState('');
  const [driveExam, setDriveExam] = useState('JEE Mains + Advanced');
  const [driveUrl, setDriveUrl] = useState('');
  const [driveType, setDriveType] = useState('short-note');

  // Text / Markdown Note State
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState('Physics');
  const [noteChapter, setNoteChapter] = useState('');
  const [noteExam, setNoteExam] = useState('JEE Mains + Advanced');
  const [noteContent, setNoteContent] = useState('');

  // Announcement State
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annPriority, setAnnPriority] = useState('NORMAL');

  // Lists
  const [notesList, setNotesList] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const showToast = (msg, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setStatusMsg('');
    } else {
      setStatusMsg(msg);
      setErrorMsg('');
    }
    setTimeout(() => {
      setStatusMsg('');
      setErrorMsg('');
    }, 4000);
  };

  const loadData = async () => {
    try {
      const [notesRes, annRes] = await Promise.all([
        fetch('/api/admin/notes', { cache: 'no-store' }),
        fetch('/api/announcements', { cache: 'no-store' }),
      ]);
      const notesData = await notesRes.json();
      const annData = await annRes.json();
      if (Array.isArray(notesData.notes)) setNotesList(notesData.notes);
      if (Array.isArray(annData.announcements)) setAnnouncements(annData.announcements);
    } catch {
      // Ignore load errors
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveDriveLink = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/drive-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: driveTitle,
          subject: driveSubject,
          chapter: driveChapter || 'General',
          exam: driveExam,
          driveUrl,
          type: driveType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save Drive link');

      setDriveTitle('');
      setDriveChapter('');
      setDriveUrl('');
      showToast(`Saved "${data.item?.title}" under ${driveExam}`);
      loadData();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublishNote = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: noteTitle,
          subject: noteSubject,
          chapter: noteChapter || 'General',
          exam: noteExam,
          content: noteContent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish note');

      setNoteTitle('');
      setNoteChapter('');
      setNoteContent('');
      showToast(`Published "${data.note?.title}" under ${noteExam}`);
      loadData();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: annTitle,
          body: annBody,
          priority: annPriority,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post announcement');

      setAnnTitle('');
      setAnnBody('');
      showToast('Announcement posted to Notification Bell!');
      loadData();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      const res = await fetch(`/api/admin/notes?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setNotesList((prev) => prev.filter((item) => item._id !== id));
        showToast('Resource deleted.');
      }
    } catch {
      showToast('Could not delete resource.', true);
    }
  };

  if (actor && actor.isAdmin === false) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="text-2xl font-bold text-rose-400">Admin Access Required</h1>
        <p className="text-sm text-slate-400">
          Please sign in with your configured admin email to access JEEnastics Content Studio.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
          <ShieldCheck className="w-7 h-7 text-violet-400" />
          JEEnastics Admin Content Studio
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Publish Google Drive PDFs, written notes, and announcements under JEE Main, JEE Advanced, or JEE Mains + Advanced.
        </p>
      </div>

      {/* Status Toast */}
      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs sm:text-sm text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs sm:text-sm text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('drive')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-2 ${
            tab === 'drive'
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
              : 'border-white/15 text-slate-300 hover:bg-white/5'
          }`}
        >
          <Link2 className="w-4 h-4" /> Google Drive PDF Link
        </button>

        <button
          type="button"
          onClick={() => setTab('notes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-2 ${
            tab === 'notes'
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
              : 'border-white/15 text-slate-300 hover:bg-white/5'
          }`}
        >
          <FileText className="w-4 h-4" /> Write Text / LaTeX Note
        </button>

        <button
          type="button"
          onClick={() => setTab('announcements')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-2 ${
            tab === 'announcements'
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
              : 'border-white/15 text-slate-300 hover:bg-white/5'
          }`}
        >
          <Megaphone className="w-4 h-4" /> Announcements
        </button>
      </div>

      {/* TAB 1: Google Drive Link Uploader */}
      {tab === 'drive' && (
        <form onSubmit={handleSaveDriveLink} className="glass-card p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Add Google Drive Study PDF</h2>

          <div className="grid sm:grid-cols-3 gap-3">
            <select
              value={driveSubject}
              onChange={(e) => setDriveSubject(e.target.value)}
              className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs font-semibold text-white"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={driveExam}
              onChange={(e) => setDriveExam(e.target.value)}
              className="rounded-xl bg-navy-900 border border-cyan-500/40 p-2.5 text-xs font-semibold text-cyan-300"
            >
              {EXAMS.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>

            <select
              value={driveType}
              onChange={(e) => setDriveType(e.target.value)}
              className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs font-semibold text-white"
            >
              <option value="short-note">Short Notes PDF</option>
              <option value="detailed-note">Detailed Notes PDF</option>
              <option value="mindmap">Mind Map PDF</option>
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Chapter Name (e.g., Rotational Motion)"
              value={driveChapter}
              onChange={(e) => setDriveChapter(e.target.value)}
              className="rounded-xl bg-navy-900 border border-white/15 p-3 text-xs text-white placeholder:text-slate-500"
            />
            <input
              type="text"
              required
              placeholder="Resource Title (e.g., Complete Rotational Dynamics Formula Sheet)"
              value={driveTitle}
              onChange={(e) => setDriveTitle(e.target.value)}
              className="rounded-xl bg-navy-900 border border-white/15 p-3 text-xs text-white placeholder:text-slate-500"
            />
          </div>

          <input
            type="url"
            required
            placeholder="Paste Google Drive Share Link (https://drive.google.com/file/d/.../view)"
            value={driveUrl}
            onChange={(e) => setDriveUrl(e.target.value)}
            className="w-full rounded-xl bg-navy-900 border border-white/15 p-3 text-xs text-white placeholder:text-slate-500"
          />

          <button type="submit" disabled={submitting} className="btn-primary text-xs">
            {submitting ? 'Saving...' : `Publish to ${driveExam}`}
          </button>
        </form>
      )}

      {/* TAB 2: Write Text / LaTeX Note */}
      {tab === 'notes' && (
        <form onSubmit={handlePublishNote} className="glass-card p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Write Text / LaTeX Short Note</h2>

          <div className="grid sm:grid-cols-2 gap-3">
            <select
              value={noteSubject}
              onChange={(e) => setNoteSubject(e.target.value)}
              className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs font-semibold text-white"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={noteExam}
              onChange={(e) => setNoteExam(e.target.value)}
              className="rounded-xl bg-navy-900 border border-cyan-500/40 p-2.5 text-xs font-semibold text-cyan-300"
            >
              {EXAMS.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Chapter Name (e.g., Electrostatics)"
              value={noteChapter}
              onChange={(e) => setNoteChapter(e.target.value)}
              className="rounded-xl bg-navy-900 border border-white/15 p-3 text-xs text-white placeholder:text-slate-500"
            />
            <input
              type="text"
              required
              placeholder="Note Title (e.g., Gauss Law & Applications)"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              className="rounded-xl bg-navy-900 border border-white/15 p-3 text-xs text-white placeholder:text-slate-500"
            />
          </div>

          <textarea
            rows={8}
            required
            placeholder="Write your notes here using Markdown and LaTeX ($F = ma$ or $$\oint \vec{E}\cdot d\vec{A} = \frac{q_{in}}{\varepsilon_0}$$)..."
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            className="w-full rounded-xl bg-navy-900 border border-white/15 p-3 text-xs text-white placeholder:text-slate-500"
          />

          <button type="submit" disabled={submitting} className="btn-primary text-xs">
            {submitting ? 'Publishing...' : `Publish Note to ${noteExam}`}
          </button>
        </form>
      )}

      {/* TAB 3: Announcements */}
      {tab === 'announcements' && (
        <form onSubmit={handlePostAnnouncement} className="glass-card p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Post Platform Announcement</h2>

          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Announcement Title"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              className="sm:col-span-2 rounded-xl bg-navy-900 border border-white/15 p-3 text-xs text-white placeholder:text-slate-500"
            />
            <select
              value={annPriority}
              onChange={(e) => setAnnPriority(e.target.value)}
              className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs font-semibold text-white"
            >
              <option value="NORMAL">Normal Priority</option>
              <option value="HIGH">High Priority (Important)</option>
            </select>
          </div>

          <textarea
            rows={4}
            required
            placeholder="Write announcement message for all students..."
            value={annBody}
            onChange={(e) => setAnnBody(e.target.value)}
            className="w-full rounded-xl bg-navy-900 border border-white/15 p-3 text-xs text-white placeholder:text-slate-500"
          />

          <button type="submit" disabled={submitting} className="btn-primary text-xs">
            {submitting ? 'Posting...' : 'Publish Announcement'}
          </button>
        </form>
      )}

      {/* Published Notes & Drive Links Table */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="text-base font-bold text-white">
          Published Notes & Drive PDFs ({notesList.length})
        </h2>

        {notesList.length === 0 ? (
          <p className="text-xs text-slate-400">No notes published yet.</p>
        ) : (
          <div className="divide-y divide-white/10">
            {notesList.map((item) => (
              <div
                key={item._id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-bold">
                      {item.subject}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 text-[10px] font-bold">
                      {item.exam}
                    </span>
                    <span className="text-[11px] text-slate-400">{item.chapter}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-white">{item.title}</p>
                </div>

                <div className="flex items-center gap-2">
                  {item.driveUrl && (
                    <a
                      href={item.driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary py-1 px-2.5 text-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Drive
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteNote(item._id)}
                    className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}