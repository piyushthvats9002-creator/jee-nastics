'use client';

import { useEffect, useState } from 'react';
import AdminDeleteButton from '@/components/AdminDeleteButton';
import Link from 'next/link';
import TipTapEditor from '@/components/TipTapEditor';
import MindMapCanvas from '@/components/MindMapCanvas';
import {
  Upload, FileText, HelpCircle, ClipboardList, GitBranch,
  Megaphone, ShieldAlert, CheckCircle2, Eye, ExternalLink
} from 'lucide-react';

const TABS = [
  { id: 'UPLOAD', label: 'Upload & Convert', icon: Upload },
  { id: 'NOTES', label: 'Short Notes Editor', icon: FileText },
  { id: 'QUESTIONS', label: 'PYQs & Questions', icon: HelpCircle },
  { id: 'TESTS', label: 'Mock Test Builder', icon: ClipboardList },
  { id: 'MINDMAPS', label: 'Mind Maps', icon: GitBranch },
  { id: 'COMMUNITY', label: 'Chapters, Announcements & Feedback', icon: Megaphone },
];

export default function AdminStudioPage() {
  const [tab, setTab] = useState('UPLOAD');
  const [studio, setStudio] = useState(null);
  const [publishedNotes, setPublishedNotes] = useState([]);
  const [publishedTests, setPublishedTests] = useState([]);
  const [publishedMindMaps, setPublishedMindMaps] = useState([]);
  const [publishedAnnouncements, setPublishedAnnouncements] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Upload & Convert state
  const [file, setFile] = useState(null);
  const [uploadMeta, setUploadMeta] = useState({
    intendedType: 'SHORT_NOTES',
    subject: 'Physics',
    classLevel: 'Class 11',
    chapter: 'Kinematics',
    topic: '',
    examType: 'JEE_MAIN',
  });
  const [uploading, setUploading] = useState(false);
  const [reviewJob, setReviewJob] = useState(null);
  // Google Drive Link state
  const [driveForm, setDriveForm] = useState({
    title: '',
    driveUrl: '',
    subject: 'Physics',
    chapter: '',
    examType: 'JEE_MAIN',
    description: '',
  });
  const [savingDrive, setSavingDrive] = useState(false);

  const saveDriveLink = async (e) => {
    e.preventDefault();
    setSavingDrive(true);
    try {
      const res = await fetch('/api/admin/drive-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(driveForm),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to add Google Drive link');
      setDriveForm({ title: '', driveUrl: '', subject: 'Physics', chapter: '', examType: 'JEE_MAIN', description: '' });
      flash('Google Drive PDF/Note published directly to Short Notes!');
      loadStudio();
    } catch (err) {
      flash(err.message);
    } finally {
      setSavingDrive(false);
    }
  };

  // Note Editor state
  const [noteForm, setNoteForm] = useState({
    title: '',
    subject: 'Physics',
    classLevel: 'Class 11',
    chapter: '',
    topic: '',
    contentHTML: '<h1>Chapter Title</h1><p>Write structured notes here...</p>',
    status: 'published',
  });

  // Manual Question state
  const [qForm, setQForm] = useState({
    subject: 'Physics',
    chapter: '',
    topic: 'General',
    examType: 'JEE_MAIN',
    year: '',
    questionType: 'MCQ_SINGLE',
    statement: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 'A',
    solution: '',
    importantConcept: '',
    difficulty: 'Medium',
    isAuthenticPYQ: false,
    status: 'published',
  });

  // Mock Test Builder state
  const [testForm, setTestForm] = useState({
    title: '',
    examType: 'JEE_MAIN',
    testType: 'CHAPTER',
    durationMinutes: 60,
    selectedQuestionIds: [],
    status: 'published',
  });

  // Mind Map state
  const [mmForm, setMmForm] = useState({
    title: 'Rotational Mechanics Map',
    subject: 'Physics',
    chapter: 'Rotational Motion',
    nodesJson: JSON.stringify([
      { id: '1', data: { label: 'Rotational Mechanics' }, position: { x: 250, y: 20 } },
      { id: '2', data: { label: 'Moment of Inertia (I = Σmr²)' }, position: { x: 80, y: 140 } },
      { id: '3', data: { label: 'Torque (τ = Iα)' }, position: { x: 420, y: 140 } },
    ], null, 2),
    edgesJson: JSON.stringify([
      { id: 'e1-2', source: '1', target: '2' },
      { id: 'e1-3', source: '1', target: '3' },
    ], null, 2),
  });

  // Announcement & Chapter state
  const [annForm, setAnnForm] = useState({ title: '', body: '', priority: 'NORMAL' });
  const [chapForm, setChapForm] = useState({ subject: 'Physics', classLevel: 'Class 11', name: '', topics: '', prereq: '' });

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const loadStudio = async () => {
    setError('');
    const res = await fetch('/api/admin/studio', { cache: 'no-store' });
    if (res.status === 403) {
      setError('Admin authorization required. Sign in with an email listed in ADMIN_EMAILS in .env.local.');
      return;
    }
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || 'Failed to load Content Studio');
      return;
    }
    setStudio(d);

    // Load published lists (uses studio response first, falls back to public endpoints if needed)
    const [notesRes, testsRes, mmRes] = await Promise.all([
      d.notes ? Promise.resolve(null) : fetch('/api/notes', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      (d.tests || d.mockTests) ? Promise.resolve(null) : fetch('/api/tests', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      (d.mindMaps || d.mindmaps) ? Promise.resolve(null) : fetch('/api/mindmaps', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    ]);

    setPublishedNotes(d.notes || notesRes?.notes || notesRes?.data || []);
    setPublishedTests(d.tests || d.mockTests || testsRes?.tests || testsRes?.mockTests || []);
    setPublishedMindMaps(d.mindMaps || d.mindmaps || mmRes?.mindMaps || mmRes?.mindmaps || []);
    setPublishedAnnouncements(d.announcements || []);
  };

  useEffect(() => { loadStudio(); }, []);

  const handleAfterDelete = (label = 'Item') => {
    flash(`${label} deleted permanently.`);
    loadStudio();
  };

  const handleUploadConvert = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      Object.entries(uploadMeta).forEach(([k, v]) => fd.append(k, v));
      const res = await fetch('/api/admin/studio/upload', { method: 'POST', body: fd });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Upload failed');
      setReviewJob(d.job);
      flash('Document extracted and structured into a REVIEW draft. Approve below to publish.');
      loadStudio();
    } catch (err) {
      flash(err.message);
    } finally {
      setUploading(false);
    }
  };

  const approveAndPublishJob = async (job) => {
    const res = await fetch('/api/admin/studio/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId: job._id, editedDraft: job.structuredDraft, publishNow: true }),
    });
    const d = await res.json();
    if (res.ok) {
      flash(`Published ${d.publishedIds?.length || 1} item(s) to student-facing section!`);
      setReviewJob(null);
      loadStudio();
    } else {
      flash(d.error || 'Publish failed');
    }
  };

  const saveShortNote = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noteForm),
    });
    if (res.ok) {
      flash('Short Note saved & published!');
      loadStudio();
    }
  };

  const saveQuestion = async (e) => {
    e.preventDefault();
    const payload = {
      ...qForm,
      year: qForm.year ? Number(qForm.year) : null,
      options: qForm.questionType === 'NUMERICAL' ? [] : [qForm.optionA, qForm.optionB, qForm.optionC, qForm.optionD].filter(Boolean),
    };
    const res = await fetch('/api/admin/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      flash('Question saved to Question Bank!');
      loadStudio();
    }
  };

  const saveMockTest = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/tests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: testForm.title,
        examType: testForm.examType,
        testType: testForm.testType,
        durationMinutes: Number(testForm.durationMinutes),
        questions: testForm.selectedQuestionIds,
        status: testForm.status,
      }),
    });
    if (res.ok) {
      flash('Mock Test published!');
      loadStudio();
    }
  };

  const saveMindMap = async (e) => {
    e.preventDefault();
    try {
      const nodes = JSON.parse(mmForm.nodesJson);
      const edges = JSON.parse(mmForm.edgesJson);
      const res = await fetch('/api/admin/mindmaps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: mmForm.title,
          subject: mmForm.subject,
          chapter: mmForm.chapter,
          nodes,
          edges,
          status: 'published',
        }),
      });
      if (res.ok) {
        flash('Interactive Mind Map published!');
        loadStudio();
      }
    } catch {
      flash('Invalid JSON in Nodes or Edges.');
    }
  };

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto" />
        <h1 className="text-2xl font-bold">JEEnastics Content Studio — Restricted</h1>
        <p className="text-sm text-slate-400">{error}</p>
        <Link href="/login" className="btn-primary">Sign In as Administrator</Link>
      </div>
    );
  }

  const s = studio?.stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-violet-400">Owner-Controlled Educational Ecosystem</p>
          <h1 className="text-3xl font-extrabold">JEEnastics Content Studio</h1>
        </div>
        {notice && <span className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-semibold">{notice}</span>}
      </div>

      {/* Studio Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          ['Uploaded Docs', s.totalUploadedDocs || 0],
          ['Published Notes', s.totalPublishedNotes || 0],
          ['Total Questions', s.totalQuestions || 0],
          ['Authentic PYQs', s.totalPyqs || 0],
          ['Mock Tests', s.totalMockTests || 0],
          ['Pending / Failed', `${s.pendingJobs || 0} / ${s.failedJobs || 0}`],
        ].map(([label, val]) => (
          <div key={label} className="glass-card p-4">
            <p className="text-[11px] text-slate-400">{label}</p>
            <p className="text-xl font-black mt-1">{val}</p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition ${
              tab === t.id ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'border-white/15 hover:bg-white/5'
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: UPLOAD & CONVERT CONTENT */}
      {tab === 'UPLOAD' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <form onSubmit={handleUploadConvert} className="glass-card p-6 space-y-4">
            <h2 className="font-bold text-lg">Upload & Convert Educational Document</h2>
            <p className="text-xs text-slate-400">
              Supports PDF, DOCX, TXT, Markdown, CSV, JSON, PNG, JPG (max 10 MB). Content is NEVER published automatically—every upload goes to Review first.
            </p>
            <input type="file" required onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-cyan-500/20 file:text-cyan-300" />
            <div className="grid sm:grid-cols-2 gap-3">
              <select value={uploadMeta.intendedType} onChange={(e) => setUploadMeta({ ...uploadMeta, intendedType: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs">
                <option value="SHORT_NOTES">Short Notes</option>
                <option value="DETAILED_NOTES">Detailed Notes</option>
                <option value="FORMULA_SHEET">Formula Sheet</option>
                <option value="PYQ_BANK">PYQ Question Bank</option>
                <option value="MOCK_TEST">Mock Test</option>
                <option value="PRACTICE_BANK">Practice Question Bank</option>
                <option value="MIND_MAP">Mind Map</option>
              </select>
              <select value={uploadMeta.subject} onChange={(e) => setUploadMeta({ ...uploadMeta, subject: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs">
                <option>Physics</option><option>Chemistry</option><option>Mathematics</option>
              </select>
              <input placeholder="Chapter (e.g., Electrostatics)" value={uploadMeta.chapter} onChange={(e) => setUploadMeta({ ...uploadMeta, chapter: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs" />
              <select value={uploadMeta.examType} onChange={(e) => setUploadMeta({ ...uploadMeta, examType: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs">
                <option value="JEE_MAIN">JEE Main</option><option value="JEE_ADVANCED">JEE Advanced</option><option value="PRACTICE">Practice</option>
              </select>
            </div>
            <button type="submit" disabled={uploading} className="btn-primary w-full text-sm">
              {uploading ? 'Extracting & Structuring...' : 'Upload & Process into Review Draft'}
            </button>
          </form>
          <form onSubmit={saveDriveLink} className="glass-card p-6 space-y-4 border-cyan-500/30">
            <h2 className="font-bold text-lg">Publish via Google Drive Link (15 GB Free Storage)</h2>
            <p className="text-xs text-slate-400">
              Upload your PDF or note to Google Drive, set sharing to <strong className="text-cyan-300">Anyone with the link (Viewer)</strong>, and paste the link below.
            </p>
            <input
              required
              placeholder="Note / PDF Title (e.g., Rotational Motion Full Notes)"
              value={driveForm.title}
              onChange={(e) => setDriveForm({ ...driveForm, title: e.target.value })}
              className="w-full rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
            />
            <input
              required
              type="url"
              placeholder="Paste Google Drive Share Link (https://drive.google.com/file/d/.../view)"
              value={driveForm.driveUrl}
              onChange={(e) => setDriveForm({ ...driveForm, driveUrl: e.target.value })}
              className="w-full rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
            />
            <div className="grid sm:grid-cols-3 gap-3">
              <select
                value={driveForm.subject}
                onChange={(e) => setDriveForm({ ...driveForm, subject: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
              >
                <option>Physics</option>
                <option>Chemistry</option>
                <option>Mathematics</option>
              </select>
              <input
                required
                placeholder="Chapter (e.g., Electrostatics)"
                value={driveForm.chapter}
                onChange={(e) => setDriveForm({ ...driveForm, chapter: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
              />
              <select
                value={driveForm.examType}
                onChange={(e) => setDriveForm({ ...driveForm, examType: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
              >
                <option value="JEE_MAIN">JEE Main</option>
                <option value="JEE_ADVANCED">JEE Advanced</option>
                <option value="PRACTICE">Practice</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Optional short summary or key instructions for students..."
              value={driveForm.description}
              onChange={(e) => setDriveForm({ ...driveForm, description: e.target.value })}
              className="w-full rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
            />
            <button type="submit" disabled={savingDrive} className="btn-primary w-full text-sm">
              {savingDrive ? 'Linking Google Drive File...' : 'Publish Google Drive Note'}
            </button>
          </form>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-bold text-lg">Processing History & Review Queue</h2>
            <div className="space-y-2 max-h-[380px] overflow-y-auto">
              {(studio?.jobs || []).map((j) => (
                <div key={j._id} className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold">{j.filename}</p>
                    <p className="text-slate-400">{j.subject} • {j.chapter} • {j.intendedType} • <strong className="text-cyan-400">{j.status}</strong></p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => setReviewJob(j)} className="btn-secondary py-1 px-2.5 text-xs"><Eye className="w-3.5 h-3.5" /> Review</button>
                    <AdminDeleteButton
                      type="doc"
                      id={j._id}
                      label={j.filename}
                      onDeleted={() => {
                        if (reviewJob?._id === j._id) setReviewJob(null);
                        handleAfterDelete('Uploaded doc');
                      }}
                    />
                  </div>
                </div>
              ))}
              {(studio?.jobs || []).length === 0 && (
                <p className="text-xs text-slate-500">No uploaded documents yet.</p>
              )}
            </div>
          </div>

          {reviewJob && (
            <div className="lg:col-span-2 glass-card p-6 space-y-4 border-cyan-500/40">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg">Review Draft: {reviewJob.filename}</h3>
                <button onClick={() => approveAndPublishJob(reviewJob)} className="btn-primary text-xs">
                  <CheckCircle2 className="w-4 h-4" /> Approve & Publish to JEEnastics
                </button>
              </div>
              {(reviewJob.validationFlags || []).length > 0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1">
                  <p className="font-bold text-amber-400">Validation Checklist Flags:</p>
                  {reviewJob.validationFlags.map((f, i) => <p key={i}>• [{f.severity}] {f.message}</p>)}
                </div>
              )}
              <pre className="p-4 rounded-xl bg-navy-950 text-xs overflow-auto max-h-80 border border-white/10">
                {JSON.stringify(reviewJob.structuredDraft, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SHORT NOTES RICH-TEXT EDITOR */}
      {tab === 'NOTES' && (
        <div className="space-y-6">
          <form onSubmit={saveShortNote} className="glass-card p-6 space-y-4">
            <h2 className="font-bold text-lg">Create & Publish Short Notes (TipTap Editor)</h2>
            <div className="grid sm:grid-cols-4 gap-3">
              <input required placeholder="Note Title" value={noteForm.title} onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs" />
              <select value={noteForm.subject} onChange={(e) => setNoteForm({ ...noteForm, subject: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs">
                <option>Physics</option><option>Chemistry</option><option>Mathematics</option>
              </select>
              <input required placeholder="Chapter" value={noteForm.chapter} onChange={(e) => setNoteForm({ ...noteForm, chapter: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs" />
              <select value={noteForm.status} onChange={(e) => setNoteForm({ ...noteForm, status: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs">
                <option value="published">Publish Immediately</option><option value="draft">Save as Draft</option>
              </select>
            </div>
            <TipTapEditor
              initialHTML={noteForm.contentHTML}
              onChange={({ html, json }) => setNoteForm((prev) => ({ ...prev, contentHTML: html, contentJSON: json }))}
            />
            <button type="submit" className="btn-primary text-sm">Save Short Note</button>
          </form>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-bold text-lg">Published Short Notes ({publishedNotes.length})</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {publishedNotes.map((n) => (
                <div key={n._id} className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-white">{n.title}</p>
                    <p className="text-slate-400">{n.subject} • {n.chapter} • <span className="text-cyan-400">{n.status || 'published'}</span></p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link href={`/short-notes/${n._id}`} className="btn-secondary py-1.5 px-2.5 text-xs">
                      <ExternalLink className="w-3.5 h-3.5" /> View
                    </Link>
                    <AdminDeleteButton
                      type="note"
                      id={n._id}
                      label={n.title}
                      onDeleted={() => handleAfterDelete('Short note')}
                    />
                  </div>
                </div>
              ))}
              {publishedNotes.length === 0 && <p className="text-xs text-slate-500">No published notes yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PYQ & QUESTION MANAGER */}
      {tab === 'QUESTIONS' && (
        <div className="space-y-6">
          <form onSubmit={saveQuestion} className="glass-card p-6 space-y-4">
            <h2 className="font-bold text-lg">Add Verified Question / Authentic PYQ</h2>
            <div className="grid sm:grid-cols-4 gap-3 text-xs">
              <select value={qForm.subject} onChange={(e) => setQForm({ ...qForm, subject: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5"><option>Physics</option><option>Chemistry</option><option>Mathematics</option></select>
              <input required placeholder="Chapter" value={qForm.chapter} onChange={(e) => setQForm({ ...qForm, chapter: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
              <select value={qForm.examType} onChange={(e) => setQForm({ ...qForm, examType: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5"><option value="JEE_MAIN">JEE Main</option><option value="JEE_ADVANCED">JEE Advanced</option><option value="PRACTICE">Practice</option></select>
              <input placeholder="Year (only if authentic PYQ)" value={qForm.year} onChange={(e) => setQForm({ ...qForm, year: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
            </div>
            <textarea required rows={3} placeholder="Question statement..." value={qForm.statement} onChange={(e) => setQForm({ ...qForm, statement: e.target.value })} className="w-full rounded-xl bg-navy-900 border border-white/15 p-3 text-sm" />
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <input placeholder="Option A" value={qForm.optionA} onChange={(e) => setQForm({ ...qForm, optionA: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
              <input placeholder="Option B" value={qForm.optionB} onChange={(e) => setQForm({ ...qForm, optionB: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
              <input placeholder="Option C" value={qForm.optionC} onChange={(e) => setQForm({ ...qForm, optionC: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
              <input placeholder="Option D" value={qForm.optionD} onChange={(e) => setQForm({ ...qForm, optionD: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
            </div>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <input required placeholder="Correct Answer (A/B/C/D or number)" value={qForm.correctAnswer} onChange={(e) => setQForm({ ...qForm, correctAnswer: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
              <select value={qForm.difficulty} onChange={(e) => setQForm({ ...qForm, difficulty: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5"><option>Easy</option><option>Medium</option><option>Hard</option></select>
              <label className="flex items-center gap-2 px-3">
                <input type="checkbox" checked={qForm.isAuthenticPYQ} onChange={(e) => setQForm({ ...qForm, isAuthenticPYQ: e.target.checked })} />
                Mark as Verified Authentic PYQ
              </label>
            </div>
            <textarea rows={2} placeholder="Detailed Solution..." value={qForm.solution} onChange={(e) => setQForm({ ...qForm, solution: e.target.value })} className="w-full rounded-xl bg-navy-900 border border-white/15 p-3 text-sm" />
            <button type="submit" className="btn-primary text-sm">Publish Question</button>
          </form>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-bold text-lg">Published Questions & PYQs ({(studio?.questions || []).length})</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {(studio?.questions || []).map((q) => (
                <div key={q._id} className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-cyan-400">
                      [{q.subject} • {q.chapter}] {q.isAuthenticPYQ ? `• PYQ ${q.year || ''}` : ''}
                    </p>
                    <p className="text-slate-200 truncate mt-0.5">{q.statement}</p>
                  </div>
                  <div className="shrink-0">
                    <AdminDeleteButton
                      type="question"
                      id={q._id}
                      label={q.statement?.slice(0, 45) || 'this question'}
                      onDeleted={() => handleAfterDelete('Question')}
                    />
                  </div>
                </div>
              ))}
              {(studio?.questions || []).length === 0 && <p className="text-xs text-slate-500">No questions published yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MOCK TEST BUILDER */}
      {tab === 'TESTS' && (
        <div className="space-y-6">
          <form onSubmit={saveMockTest} className="glass-card p-6 space-y-4">
            <h2 className="font-bold text-lg">Create & Publish CBT Mock Test</h2>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <input required placeholder="Test Title" value={testForm.title} onChange={(e) => setTestForm({ ...testForm, title: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
              <select value={testForm.examType} onChange={(e) => setTestForm({ ...testForm, examType: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5"><option value="JEE_MAIN">JEE Main</option><option value="JEE_ADVANCED">JEE Advanced</option></select>
              <input type="number" min={5} max={240} value={testForm.durationMinutes} onChange={(e) => setTestForm({ ...testForm, durationMinutes: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
            </div>
            <p className="text-xs text-slate-400">Select verified questions to include ({testForm.selectedQuestionIds.length} selected):</p>
            <div className="max-h-60 overflow-y-auto space-y-1.5 border border-white/10 rounded-xl p-3">
              {(studio?.questions || []).map((q) => {
                const checked = testForm.selectedQuestionIds.includes(q._id);
                return (
                  <label key={q._id} className="flex items-start gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? testForm.selectedQuestionIds.filter((id) => id !== q._id)
                          : [...testForm.selectedQuestionIds, q._id];
                        setTestForm({ ...testForm, selectedQuestionIds: next });
                      }}
                    />
                    <span><strong>[{q.subject} • {q.chapter}]</strong> {q.statement.slice(0, 120)}</span>
                  </label>
                );
              })}
            </div>
            <button type="submit" disabled={testForm.selectedQuestionIds.length === 0} className="btn-primary text-sm">Publish Mock Test</button>
          </form>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-bold text-lg">Published Mock Tests ({publishedTests.length})</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {publishedTests.map((t) => (
                <div key={t._id} className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-white">{t.title}</p>
                    <p className="text-slate-400">{t.examType} • {t.durationMinutes} mins • {(t.questions || []).length} questions</p>
                  </div>
                  <div className="shrink-0">
                    <AdminDeleteButton
                      type="test"
                      id={t._id}
                      label={t.title}
                      onDeleted={() => handleAfterDelete('Mock test')}
                    />
                  </div>
                </div>
              ))}
              {publishedTests.length === 0 && <p className="text-xs text-slate-500">No published mock tests yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MIND MAP EDITOR */}
      {tab === 'MINDMAPS' && (
        <div className="space-y-6">
          <form onSubmit={saveMindMap} className="glass-card p-6 space-y-4">
            <h2 className="font-bold text-lg">Create & Publish Interactive Mind Map</h2>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <input required value={mmForm.title} onChange={(e) => setMmForm({ ...mmForm, title: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
              <select value={mmForm.subject} onChange={(e) => setMmForm({ ...mmForm, subject: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5"><option>Physics</option><option>Chemistry</option><option>Mathematics</option></select>
              <input required value={mmForm.chapter} onChange={(e) => setMmForm({ ...mmForm, chapter: e.target.value })} className="rounded-xl bg-navy-900 border border-white/15 p-2.5" />
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              <textarea rows={6} value={mmForm.nodesJson} onChange={(e) => setMmForm({ ...mmForm, nodesJson: e.target.value })} className="rounded-xl bg-navy-950 border border-white/15 p-3 font-mono text-xs" />
              <textarea rows={6} value={mmForm.edgesJson} onChange={(e) => setMmForm({ ...mmForm, edgesJson: e.target.value })} className="rounded-xl bg-navy-950 border border-white/15 p-3 font-mono text-xs" />
            </div>
            <button type="submit" className="btn-primary text-sm">Publish Mind Map</button>
          </form>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-bold text-lg">Published Mind Maps ({publishedMindMaps.length})</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {publishedMindMaps.map((m) => (
                <div key={m._id} className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-white">{m.title}</p>
                    <p className="text-slate-400">{m.subject} • {m.chapter}</p>
                  </div>
                  <div className="shrink-0">
                    <AdminDeleteButton
                      type="mindmap"
                      id={m._id}
                      label={m.title}
                      onDeleted={() => handleAfterDelete('Mind map')}
                    />
                  </div>
                </div>
              ))}
              {publishedMindMaps.length === 0 && <p className="text-xs text-slate-500">No published mind maps yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: CHAPTERS, ANNOUNCEMENTS & FEEDBACK */}
      {tab === 'COMMUNITY' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await fetch('/api/admin/announcements', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(annForm) });
                flash('Announcement published!');
                setAnnForm({ title: '', body: '', priority: 'NORMAL' });
                loadStudio();
              }}
              className="glass-card p-6 space-y-3"
            >
              <h2 className="font-bold">Publish Student Announcement</h2>
              <input required placeholder="Title" value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} className="w-full rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs" />
              <textarea required rows={3} placeholder="Message..." value={annForm.body} onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })} className="w-full rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs" />
              <button type="submit" className="btn-primary text-xs">Publish Announcement</button>
            </form>

            <div className="glass-card p-6 space-y-3">
              <h2 className="font-bold">Student Feedback & Reported Issues ({studio?.feedback?.length || 0})</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
                {(studio?.feedback || []).map((f) => (
                  <div key={f._id} className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-cyan-400">[{f.category}] {f.subject}</p>
                      <p className="text-slate-300 mt-1">{f.message}</p>
                    </div>
                    <AdminDeleteButton
                      type="feedback"
                      id={f._id}
                      label={f.subject}
                      onDeleted={() => handleAfterDelete('Feedback')}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {publishedAnnouncements.length > 0 && (
            <div className="glass-card p-6 space-y-3">
              <h2 className="font-bold">Published Announcements ({publishedAnnouncements.length})</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
                {publishedAnnouncements.map((a) => (
                  <div key={a._id} className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-white">{a.title}</p>
                      <p className="text-slate-400 mt-0.5">{a.body}</p>
                    </div>
                    <AdminDeleteButton
                      type="announcement"
                      id={a._id}
                      label={a.title}
                      onDeleted={() => handleAfterDelete('Announcement')}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}