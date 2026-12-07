'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SectionDriveShelf from '@/components/SectionDriveShelf';
import { ClipboardList, Clock, ArrowRight } from 'lucide-react';

export default function MockTestsPage() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/tests', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : fetch('/api/mock-tests', { cache: 'no-store' }).then((res) => (res.ok ? res.json() : {}))))
      .then((d) => setTests(d.tests || d.mockTests || []))
      .catch(() => setTests([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
          CBT Test Series
        </p>
        <h1 className="text-3xl font-extrabold mt-1">
          JEE Mock Tests & Practice Papers
        </h1>
      </div>

      {/* Google Drive Mock Test Papers & Solutions */}
      <SectionDriveShelf
        section="MOCK_TESTS"
        heading="Downloadable Mock Test Papers & Solutions (Google Drive)"
      />

      {/* Interactive CBT Mock Tests */}
      {loading ? (
        <p className="text-sm text-slate-400">Loading mock tests...</p>
      ) : tests.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-slate-400">
          No interactive CBT mock tests published yet.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tests.map((t) => (
            <div
              key={t._id}
              className="glass-card p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-cyan-400 font-bold uppercase">
                  <span>{t.examType || 'JEE_MAIN'}</span>
                  <ClipboardList className="w-4 h-4" />
                </div>
                <h2 className="font-bold text-lg text-white mt-2">{t.title}</h2>
                <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {t.durationMinutes || 60} mins
                  </span>
                  <span>{(t.questions || []).length} Questions</span>
                </div>
              </div>

              <Link
                href={`/mock-tests/${t._id}`}
                className="btn-primary text-xs justify-center"
              >
                Start CBT Test <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}