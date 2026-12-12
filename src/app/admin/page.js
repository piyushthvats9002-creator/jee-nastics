'use client';

import { useEffect, useState } from 'react';
import AdminDeleteButton from '@/components/AdminDeleteButton';
import AdminDriveManager from '@/components/AdminDriveManager';
import Link from 'next/link';
import TipTapEditor from '@/components/TipTapEditor';
import MindMapCanvas from '@/components/MindMapCanvas';
import {
  Upload,
  FileText,
  HelpCircle,
  ClipboardList,
  GitBranch,
  Megaphone,
  ShieldAlert,
  CheckCircle2,
  Eye,
  ExternalLink,
  HardDrive,
} from 'lucide-react';

const TABS = [
  { id: 'UPLOAD', label: 'Upload & Google Drive', icon: Upload },
  { id: 'NOTES', label: 'Short Notes Editor', icon: FileText },
  { id: 'QUESTIONS', label: 'PYQs & Questions', icon: HelpCircle },
  { id: 'TESTS', label: 'Mock Test Builder', icon: ClipboardList },
  { id: 'MINDMAPS', label: 'Mind Maps', icon: GitBranch },
  { id: 'COMMUNITY', label: 'Announcements & Feedback', icon: Megaphone },
];

const SECTION_LABELS = {
  SHORT_NOTES: 'Short Notes',
  DETAILED_NOTES: 'Detailed Notes',
  FORMULA_SHEET: 'Formula Sheets',
  PYQS: 'PYQs',
  MOCK_TESTS: 'Mock Tests',
  MIND_MAPS: 'Mind Maps',
  COURSES: 'Courses',
};

const EXAM_TYPE_MAP = {
  'JEE Main': 'JEE_MAIN',
  'JEE Advanced': 'JEE_ADVANCED',
  'JEE Mains + Advanced': 'JEE_MAIN_ADVANCED',
};

export default function AdminStudioPage() {
  const [tab, setTab] = useState('UPLOAD');
  const [studio, setStudio] = useState(null);
  const [publishedNotes, setPublishedNotes] = useState([]);
  const [publishedTests, setPublishedTests] = useState([]);
  const [publishedMindMaps, setPublishedMindMaps] = useState([]);
  const [publishedAnnouncements, setPublishedAnnouncements] = useState([]);
  const [driveKey, setDriveKey] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Direct File Upload state
  const [file, setFile] = useState(null);
  const [uploadMeta, setUploadMeta] = useState({
    intendedType: 'SHORT_NOTES',
    subject: 'Physics',
    classLevel: 'Class 11',
    chapter: 'Kinematics',
    topic: '',
    examType: 'JEE_MAIN_ADVANCED',
  });
  const [uploading, setUploading] = useState(false);
  const [reviewJob, setReviewJob] = useState(null);

  // Google Drive Link state
  const [driveForm, setDriveForm] = useState({
    title: '',
    driveUrl: '',
    section: 'SHORT_NOTES',
    subject: 'Physics',
    chapter: '',
    exam: 'JEE Mains + Advanced',
    description: '',
  });
  const [savingDrive, setSavingDrive] = useState(false);

  // Note Editor state
  const [noteForm, setNoteForm] = useState({
    title: '',
    subject: 'Physics',
    classLevel: 'Class 11',
    chapter: '',
    topic: '',
    exam: 'JEE Mains + Advanced',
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
    nodesJson: JSON.stringify(
      [
        { id: '1', data: { label: 'Rotational Mechanics' }, position: { x: 250, y: 20 } },
        { id: '2', data: { label: 'Moment of Inertia (I = Σmr²)' }, position: { x: 80, y: 140 } },
        { id: '3', data: { label: 'Torque (τ = Iα)' }, position: { x: 420, y: 140 } },
      ],
      null,
      2
    ),
    edgesJson: JSON.stringify(
      [
        { id: 'e1-2', source: '1', target: '2' },
        { id: 'e1-3', source: '1', target: '3' },
      ],
      null,
      2
    ),
  });

  // Announcement state
  const [annForm, setAnnForm] = useState({ title: '', body: '', priority: 'NORMAL' });

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const loadStudio = async () => {
    setError('');
    const res = await fetch('/api/admin/studio', { cache: 'no-store' });
    if (res.status === 403) {
      setError('Admin authorization required. Sign in with your admin email.');
      return;
    }
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || 'Failed to load Content Studio');
      return;
    }
    setStudio(d);

    const [adminNotesRes, notesRes, testsRes, mmRes] = await Promise.all([
      fetch('/api/admin/notes', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({})),
      fetch('/api/notes', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({})),
      d.tests || d.mockTests
        ? Promise.resolve(null)
        : fetch('/api/tests', { cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : {}))
            .catch(() => ({})),
      d.mindMaps || d.mindmaps
        ? Promise.resolve(null)
        : fetch('/api/mindmaps', { cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : {}))
            .catch(() => ({})),
    ]);

    const combinedNotes = [
      ...(d.notes || []),
      ...(adminNotesRes?.notes || []),
      ...(notesRes?.notes || notesRes?.data || []),
    ];
    const uniqueNotesMap = new Map();
    combinedNotes.forEach((n) => {
      if (n && n._id && !uniqueNotesMap.has(String(n._id))) {
        uniqueNotesMap.set(String(n._id), n);
      }
    });

    setPublishedNotes(Array.from(uniqueNotesMap.values()));
    setPublishedTests(d.tests || d.mockTests || testsRes?.tests || testsRes?.mockTests || []);
    setPublishedMindMaps(d.mindMaps || d.mindmaps || mmRes?.mindMaps || mmRes?.mindmaps || []);
    setPublishedAnnouncements(d.announcements || []);
    setDriveKey((k) => k + 1);
  };

  useEffect(() => {
    loadStudio();
  }, []);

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

      if (d.publishedDirectly) {
        setReviewJob(null);
        flash('Note uploaded and saved directly to MongoDB database!');
      } else {
        setReviewJob(d.job);
        flash('Document structured into a Review draft.');
      }
      loadStudio();
    } catch (err) {
      flash(err.message);
    } finally {
      setUploading(false);
    }
  };

  const saveDriveLink = async (e) => {
    e.preventDefault();
    setSavingDrive(true);
    try {
      const payload = {
        ...driveForm,
        exam: driveForm.exam,
        category: driveForm.exam,
        examType: EXAM_TYPE_MAP[driveForm.exam] || 'JEE_MAIN_ADVANCED',
        type: driveForm.section === 'MIND_MAPS' ? 'mindmap' : 'short-note',
        content: driveForm.description,
      };

      const res = await fetch('/api/admin/drive-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to link Google Drive file');

      const sectionName = SECTION_LABELS[driveForm.section] || driveForm.section;
      setDriveForm((prev) => ({
        ...prev,
        title: '',
        driveUrl: '',
        chapter: '',
        description: '',
      }));
      flash(`Google Drive file published to ${sectionName} (${driveForm.exam})!`);
      loadStudio();
    } catch (err) {
      flash(err.message);
    } finally {
      setSavingDrive(false);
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
      body: JSON.stringify({
        ...noteForm,
        category: noteForm.exam,
        examType: EXAM_TYPE_MAP[noteForm.exam] || 'JEE_MAIN_ADVANCED',
        content: noteForm.contentHTML || '',
      }),
    });
    const d = await res.json();
    if (res.ok) {
      flash(`Short Note saved & published under ${noteForm.exam}!`);
      loadStudio();
    } else {
      flash(d.error || 'Failed to save Short Note');
    }
  };

  const saveQuestion = async (e) => {
    e.preventDefault();
    const payload = {
      ...qForm,
      year: qForm.year ? Number(qForm.year) : null,
      options:
        qForm.questionType === 'NUMERICAL'
          ? []
          : [qForm.optionA, qForm.optionB, qForm.optionC, qForm.optionD].filter(Boolean),
    };
    const res = await fetch('/api/admin/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const d = await res.json();
    if (res.ok) {
      flash('Question saved to Question Bank!');
      loadStudio();
    } else {
      flash(d.error || 'Failed to save question');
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
    const d = await res.json();
    if (res.ok) {
      flash('Mock Test published!');
      loadStudio();
    } else {
      flash(d.error || 'Failed to publish Mock Test');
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

  const saveAnnouncement = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(annForm),
    });
    if (res.ok) {
      setAnnForm({ title: '', body: '', priority: 'NORMAL' });
      flash('Announcement posted!');
      loadStudio();
    }
  };

  const toggleQuestionInTest = (qId) => {
    setTestForm((prev) => {
      const exists = prev.selectedQuestionIds.includes(qId);
      return {
        ...prev,
        selectedQuestionIds: exists
          ? prev.selectedQuestionIds.filter((id) => id !== qId)
          : [...prev.selectedQuestionIds, qId],
      };
    });
  };

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto" />
        <h1 className="text-2xl font-bold">JEEnastics Content Studio — Restricted</h1>
        <p className="text-sm text-slate-400">{error}</p>
        <Link href="/login" className="btn-primary">
          Sign In as Administrator
        </Link>
      </div>
    );
  }

  const s = studio?.stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Owner-Controlled Educational Ecosystem
          </p>
          <h1 className="text-3xl font-extrabold">JEEnastics Content Studio</h1>
        </div>
        {notice && (
          <span className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
            {notice}
          </span>
        )}
      </div>

      {/* Studio Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          ['Published Notes', Math.max(s.totalPublishedNotes || 0, publishedNotes.length)],
          ['Total Questions', s.totalQuestions || 0],
          ['Authentic PYQs', s.totalPyqs || 0],
          ['Mock Tests', Math.max(s.totalMockTests || 0, publishedTests.length)],
          ['Pending Jobs', s.pendingJobs || 0],
          ['Uploaded Docs', s.totalUploadedDocs || 0],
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
              tab === t.id
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                : 'border-white/15 hover:bg-white/5'
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: UPLOAD & GOOGLE DRIVE LINKS */}
      {tab === 'UPLOAD' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            {/* Google Drive Publisher for All Sections */}
            <form onSubmit={saveDriveLink} className="glass-card p-6 space-y-4 border-cyan-500/35">
              <div className="flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-cyan-400" />
                <h2 className="font-bold text-lg">Publish via Google Drive Link (All Sections)</h2>
              </div>
              <p className="text-xs text-slate-400">
                Upload any PDF to your 15 GB Google Drive, set sharing to{' '}
                <strong className="text-cyan-300">Anyone with the link (Viewer)</strong>, select the target
                section, and paste the link below.
              </p>

              <select
                value={driveForm.section}
                onChange={(e) => setDriveForm({ ...driveForm, section: e.target.value })}
                className="w-full rounded-xl bg-navy-900 border border-cyan-500/40 p-2.5 text-xs font-semibold text-cyan-300"
              >
                <option value="SHORT_NOTES">Target Section: Short Notes</option>
                <option value="DETAILED_NOTES">Target Section: Detailed Notes</option>
                <option value="FORMULA_SHEET">Target Section: Formula Sheets</option>
                <option value="PYQS">Target Section: PYQs</option>
                <option value="MOCK_TESTS">Target Section: Mock Tests</option>
                <option value="MIND_MAPS">Target Section: Mind Maps</option>
                <option value="COURSES">Target Section: Courses</option>
              </select>

              <input
                required
                placeholder="Title (e.g., Rotational Motion Complete Notes)"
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
                  value={driveForm.exam}
                  onChange={(e) => setDriveForm({ ...driveForm, exam: e.target.value })}
                  className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
                >
                  <option value="JEE Mains + Advanced">JEE Mains + Advanced</option>
                  <option value="JEE Main">JEE Main</option>
                  <option value="JEE Advanced">JEE Advanced</option>
                </select>
              </div>

              <textarea
                rows={2}
                placeholder="Optional short description or instructions for students..."
                value={driveForm.description}
                onChange={(e) => setDriveForm({ ...driveForm, description: e.target.value })}
                className="w-full rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
              />

              <button type="submit" disabled={savingDrive} className="btn-primary w-full text-sm">
                {savingDrive ? 'Publishing Google Drive Link...' : 'Publish Google Drive Material'}
              </button>
            </form>

            {/* Direct Markdown / Text File Uploader */}
            <form onSubmit={handleUploadConvert} className="glass-card p-6 space-y-4">
              <h2 className="font-bold text-lg">Direct Markdown / Text File Upload</h2>
              <p className="text-xs text-slate-400">
                Upload .md or .txt notes directly into MongoDB Atlas without truncation.
              </p>
              <input
                type="file"
                required
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-cyan-500/20 file:text-cyan-300"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <select
                  value={uploadMeta.intendedType}
                  onChange={(e) => setUploadMeta({ ...uploadMeta, intendedType: e.target.value })}
                  className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
                >
                  <option value="SHORT_NOTES">Short Notes</option>
                  <option value="DETAILED_NOTES">Detailed Notes</option>
                  <option value="FORMULA_SHEET">Formula Sheet</option>
                  <option value="PYQ_BANK">PYQ Question Bank</option>
                  <option value="MOCK_TEST">Mock Test</option>
                  <option value="PRACTICE_BANK">Practice Question Bank</option>
                  <option value="MIND_MAP">Mind Map</option>
                </select>
                <select
                  value={uploadMeta.subject}
                  onChange={(e) => setUploadMeta({ ...uploadMeta, subject: e.target.value })}
                  className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
                >
                  <option>Physics</option>
                  <option>Chemistry</option>
                  <option>Mathematics</option>
                </select>
                <input
                  placeholder="Chapter (e.g., Electrostatics)"
                  value={uploadMeta.chapter}
                  onChange={(e) => setUploadMeta({ ...uploadMeta, chapter: e.target.value })}
                  className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
                />
                <select
                  value={uploadMeta.examType}
                  onChange={(e) => setUploadMeta({ ...uploadMeta, examType: e.target.value })}
                  className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
                >
                  <option value="JEE_MAIN_ADVANCED">JEE Mains + Advanced</option>
                  <option value="JEE_MAIN">JEE Main</option>
                  <option value="JEE_ADVANCED">JEE Advanced</option>
                  <option value="PRACTICE">Practice</option>
                </select>
              </div>
              <button type="submit" disabled={uploading} className="btn-secondary w-full text-sm">
                {uploading ? 'Uploading & Publishing...' : 'Upload & Publish Note Directly'}
              </button>
            </form>
          </div>

          <div className="space-y-6">
            {/* Manage & Delete Google Drive Links */}
            <AdminDriveManager key={driveKey} />

            {/* Processing History & Review Queue */}
            <div className="glass-card p-6 space-y-3">
              <h2 className="font-bold text-lg">Uploaded File History</h2>
              <div className="space-y-2 max-h-[320px] overflow-y-auto">
                {(studio?.jobs || []).map((j) => (
                  <div
                    key={j._id}
                    className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold truncate">{j.filename}</p>
                      <p className="text-slate-400">
                        {j.subject} • {j.chapter} • {j.intendedType} •{' '}
                        <strong className="text-cyan-400">{j.status}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setReviewJob(j)}
                        className="btn-secondary py-1 px-2.5 text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" /> Review
                      </button>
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
                  <p className="text-xs text-slate-500">No uploaded files yet.</p>
                )}
              </div>
            </div>
          </div>

          {reviewJob && (
            <div className="lg:col-span-2 glass-card p-6 space-y-4 border-cyan-500/40">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg">Review Draft: {reviewJob.filename}</h3>
                <button
                  onClick={() => approveAndPublishJob(reviewJob)}
                  className="btn-primary text-xs"
                >
                  <CheckCircle2 className="w-4 h-4" /> Approve & Publish to JEEnastics
                </button>
              </div>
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
            <div className="grid sm:grid-cols-5 gap-3">
              <input
                required
                placeholder="Note Title"
                value={noteForm.title}
                onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
              />
              <select
                value={noteForm.subject}
                onChange={(e) => setNoteForm({ ...noteForm, subject: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
              >
                <option>Physics</option>
                <option>Chemistry</option>
                <option>Mathematics</option>
              </select>
              <select
                value={noteForm.exam}
                onChange={(e) => setNoteForm({ ...noteForm, exam: e.target.value })}
                className="rounded-xl bg-navy-900 border border-cyan-500/40 p-2.5 text-xs text-cyan-300"
              >
                <option value="JEE Mains + Advanced">JEE Mains + Advanced</option>
                <option value="JEE Main">JEE Main</option>
                <option value="JEE Advanced">JEE Advanced</option>
              </select>
              <input
                required
                placeholder="Chapter"
                value={noteForm.chapter}
                onChange={(e) => setNoteForm({ ...noteForm, chapter: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
              />
              <select
                value={noteForm.status}
                onChange={(e) => setNoteForm({ ...noteForm, status: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
              >
                <option value="published">Publish Immediately</option>
                <option value="draft">Save as Draft</option>
              </select>
            </div>
            <TipTapEditor
              initialHTML={noteForm.contentHTML}
              onChange={({ html, json }) =>
                setNoteForm((prev) => ({ ...prev, contentHTML: html, contentJSON: json }))
              }
            />
            <button type="submit" className="btn-primary text-sm">
              Save Short Note
            </button>
          </form>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-bold text-lg">Published Short Notes ({publishedNotes.length})</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {publishedNotes.map((n) => (
                <div
                  key={n._id}
                  className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">{n.title}</p>
                    <p className="text-slate-400">
                      {n.subject} • {n.chapter} •{' '}
                      <span className="text-violet-300">{n.exam || 'JEE Mains + Advanced'}</span> •{' '}
                      <span className="text-cyan-400">
                        {n.driveUrl ? 'Google Drive PDF' : n.status || 'published'}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {n.driveUrl ? (
                      <a
                        href={n.driveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary py-1.5 px-2.5 text-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Open PDF
                      </a>
                    ) : (
                      <Link
                        href={`/short-notes/${n._id}`}
                        className="btn-secondary py-1.5 px-2.5 text-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> View
                      </Link>
                    )}
                    <AdminDeleteButton
                      type="note"
                      id={n._id}
                      label={n.title}
                      onDeleted={() => handleAfterDelete('Short note')}
                    />
                  </div>
                </div>
              ))}
              {publishedNotes.length === 0 && (
                <p className="text-xs text-slate-500">No published notes yet.</p>
              )}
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
              <select
                value={qForm.subject}
                onChange={(e) => setQForm({ ...qForm, subject: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              >
                <option>Physics</option>
                <option>Chemistry</option>
                <option>Mathematics</option>
              </select>
              <input
                required
                placeholder="Chapter"
                value={qForm.chapter}
                onChange={(e) => setQForm({ ...qForm, chapter: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
              <select
                value={qForm.examType}
                onChange={(e) => setQForm({ ...qForm, examType: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              >
                <option value="JEE_MAIN">JEE Main</option>
                <option value="JEE_ADVANCED">JEE Advanced</option>
                <option value="JEE_MAIN_ADVANCED">JEE Mains + Advanced</option>
                <option value="PRACTICE">Practice</option>
              </select>
              <input
                placeholder="Year (only if authentic PYQ)"
                value={qForm.year}
                onChange={(e) => setQForm({ ...qForm, year: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
            </div>
            <textarea
              required
              rows={3}
              placeholder="Question statement..."
              value={qForm.statement}
              onChange={(e) => setQForm({ ...qForm, statement: e.target.value })}
              className="w-full rounded-xl bg-navy-900 border border-white/15 p-3 text-sm"
            />
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <input
                placeholder="Option A"
                value={qForm.optionA}
                onChange={(e) => setQForm({ ...qForm, optionA: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
              <input
                placeholder="Option B"
                value={qForm.optionB}
                onChange={(e) => setQForm({ ...qForm, optionB: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
              <input
                placeholder="Option C"
                value={qForm.optionC}
                onChange={(e) => setQForm({ ...qForm, optionC: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
              <input
                placeholder="Option D"
                value={qForm.optionD}
                onChange={(e) => setQForm({ ...qForm, optionD: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <input
                required
                placeholder="Correct Answer (A/B/C/D or number)"
                value={qForm.correctAnswer}
                onChange={(e) => setQForm({ ...qForm, correctAnswer: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
              <select
                value={qForm.difficulty}
                onChange={(e) => setQForm({ ...qForm, difficulty: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
              <label className="flex items-center gap-2 px-3 rounded-xl bg-navy-900 border border-white/15">
                <input
                  type="checkbox"
                  checked={qForm.isAuthenticPYQ}
                  onChange={(e) => setQForm({ ...qForm, isAuthenticPYQ: e.target.checked })}
                />
                Verified Authentic PYQ
              </label>
            </div>
            <textarea
              rows={2}
              placeholder="Step-by-step solution..."
              value={qForm.solution}
              onChange={(e) => setQForm({ ...qForm, solution: e.target.value })}
              className="w-full rounded-xl bg-navy-900 border border-white/15 p-3 text-xs"
            />
            <button type="submit" className="btn-primary text-sm">
              Save Question
            </button>
          </form>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-bold text-lg">
              Question Bank ({(studio?.questions || []).length})
            </h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {(studio?.questions || []).map((q) => (
                <div
                  key={q._id}
                  className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{q.statement}</p>
                    <p className="text-slate-400">
                      {q.subject} • {q.chapter} • Ans: {q.correctAnswer}
                    </p>
                  </div>
                  <AdminDeleteButton
                    type="question"
                    id={q._id}
                    label={q.chapter || 'Question'}
                    onDeleted={() => handleAfterDelete('Question')}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MOCK TEST BUILDER */}
      {tab === 'TESTS' && (
        <div className="space-y-6">
          <form onSubmit={saveMockTest} className="glass-card p-6 space-y-4">
            <h2 className="font-bold text-lg">Build & Publish CBT Mock Test</h2>
            <div className="grid sm:grid-cols-4 gap-3 text-xs">
              <input
                required
                placeholder="Mock Test Title"
                value={testForm.title}
                onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
              <select
                value={testForm.examType}
                onChange={(e) => setTestForm({ ...testForm, examType: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              >
                <option value="JEE_MAIN">JEE Main</option>
                <option value="JEE_ADVANCED">JEE Advanced</option>
                <option value="JEE_MAIN_ADVANCED">JEE Mains + Advanced</option>
              </select>
              <input
                type="number"
                min={5}
                max={300}
                placeholder="Duration (mins)"
                value={testForm.durationMinutes}
                onChange={(e) => setTestForm({ ...testForm, durationMinutes: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
              <button type="submit" className="btn-primary text-xs justify-center">
                Publish Mock Test ({testForm.selectedQuestionIds.length} Qs)
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto border border-white/10 rounded-xl p-3 bg-navy-950">
              <p className="text-xs font-semibold text-cyan-300">
                Select Questions from Question Bank:
              </p>
              {(studio?.questions || []).map((q) => (
                <label
                  key={q._id}
                  className="flex items-start gap-2 p-2 rounded-lg hover:bg-white/5 text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={testForm.selectedQuestionIds.includes(q._id)}
                    onChange={() => toggleQuestionInTest(q._id)}
                    className="mt-0.5"
                  />
                  <span>
                    <strong className="text-cyan-400">[{q.subject}]</strong> {q.statement}
                  </span>
                </label>
              ))}
            </div>
          </form>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-bold text-lg">Published Mock Tests ({publishedTests.length})</h2>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {publishedTests.map((t) => (
                <div
                  key={t._id}
                  className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">{t.title}</p>
                    <p className="text-slate-400">
                      {t.examType} • {t.durationMinutes} mins • {(t.questions || []).length} Qs
                    </p>
                  </div>
                  <AdminDeleteButton
                    type="test"
                    id={t._id}
                    label={t.title}
                    onDeleted={() => handleAfterDelete('Mock test')}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MIND MAPS */}
      {tab === 'MINDMAPS' && (
        <div className="space-y-6">
          <form onSubmit={saveMindMap} className="glass-card p-6 space-y-4">
            <h2 className="font-bold text-lg">Create Interactive Mind Map</h2>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <input
                required
                placeholder="Mind Map Title"
                value={mmForm.title}
                onChange={(e) => setMmForm({ ...mmForm, title: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
              <select
                value={mmForm.subject}
                onChange={(e) => setMmForm({ ...mmForm, subject: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              >
                <option>Physics</option>
                <option>Chemistry</option>
                <option>Mathematics</option>
              </select>
              <input
                required
                placeholder="Chapter"
                value={mmForm.chapter}
                onChange={(e) => setMmForm({ ...mmForm, chapter: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-2.5"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs font-mono">
              <textarea
                rows={6}
                value={mmForm.nodesJson}
                onChange={(e) => setMmForm({ ...mmForm, nodesJson: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-3"
              />
              <textarea
                rows={6}
                value={mmForm.edgesJson}
                onChange={(e) => setMmForm({ ...mmForm, edgesJson: e.target.value })}
                className="rounded-xl bg-navy-900 border border-white/15 p-3"
              />
            </div>
            <button type="submit" className="btn-primary text-sm">
              Publish Mind Map
            </button>
          </form>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-bold text-lg">Published Mind Maps ({publishedMindMaps.length})</h2>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {publishedMindMaps.map((m) => (
                <div
                  key={m._id}
                  className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">{m.title}</p>
                    <p className="text-slate-400">
                      {m.subject} • {m.chapter}
                    </p>
                  </div>
                  <AdminDeleteButton
                    type="mindmap"
                    id={m._id}
                    label={m.title}
                    onDeleted={() => handleAfterDelete('Mind map')}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: ANNOUNCEMENTS & FEEDBACK */}
      {tab === 'COMMUNITY' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <form onSubmit={saveAnnouncement} className="glass-card p-6 space-y-4">
              <h2 className="font-bold text-lg">Post Platform Announcement</h2>
              <input
                required
                placeholder="Announcement Title"
                value={annForm.title}
                onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                className="w-full rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
              />
              <textarea
                required
                rows={3}
                placeholder="Announcement details..."
                value={annForm.body}
                onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })}
                className="w-full rounded-xl bg-navy-900 border border-white/15 p-2.5 text-xs"
              />
              <button type="submit" className="btn-primary text-xs">
                Post Announcement
              </button>
            </form>

            <div className="glass-card p-6 space-y-3">
              <h2 className="font-bold text-lg">
                Announcements ({publishedAnnouncements.length})
              </h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {publishedAnnouncements.map((a) => (
                  <div
                    key={a._id}
                    className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{a.title}</p>
                      <p className="text-slate-400">{a.body}</p>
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
          </div>

          <div className="glass-card p-6 space-y-3">
            <h2 className="font-bold text-lg">
              Student Feedback & Error Reports ({(studio?.feedback || []).length})
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {(studio?.feedback || []).map((f) => (
                <div
                  key={f._id}
                  className="p-3 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-cyan-300">{f.category || 'Feedback'}</p>
                    <p className="text-slate-200 mt-0.5">{f.message}</p>
                  </div>
                  <AdminDeleteButton
                    type="feedback"
                    id={f._id}
                    label="Feedback entry"
                    onDeleted={() => handleAfterDelete('Feedback')}
                  />
                </div>
              ))}
              {(studio?.feedback || []).length === 0 && (
                <p className="text-xs text-slate-500">No student feedback submitted yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}