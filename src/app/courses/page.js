'use client';

import Link from 'next/link';
import SectionDriveShelf from '@/components/SectionDriveShelf';
import { BookOpen, ArrowRight } from 'lucide-react';

const SUBJECT_TRACKS = [
  {
    subject: 'Physics',
    tagline: 'Mechanics, Electrodynamics, Optics & Modern Physics',
    description:
      'Concept-first derivations, formula sheets, and multi-concept JEE Main & Advanced problem sets.',
  },
  {
    subject: 'Chemistry',
    tagline: 'Physical, Organic & Inorganic Chemistry',
    description:
      'Reaction mechanisms, NCERT line-by-line highlights, thermodynamics, and equilibrium drills.',
  },
  {
    subject: 'Mathematics',
    tagline: 'Calculus, Algebra, Coordinate Geometry & Vectors',
    description:
      'Step-by-step problem solving, graphical intuition, and high-weightage JEE PYQ practice.',
  },
];

export default function CoursesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
          Structured JEE Curriculum
        </p>
        <h1 className="text-3xl font-extrabold mt-1">
          Courses & Subject Study Modules
        </h1>
      </div>

      {/* Google Drive Course Modules & Study Material */}
      <SectionDriveShelf
        section="COURSES"
        heading="Course Modules & Study Material (Google Drive)"
      />

      {/* Subject Study Tracks */}
      <div className="grid md:grid-cols-3 gap-5">
        {SUBJECT_TRACKS.map((track) => (
          <div
            key={track.subject}
            className="glass-card p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-cyan-400">
                <span className="text-xs font-bold uppercase tracking-wider">
                  JEE 2028 Track
                </span>
                <BookOpen className="w-4 h-4" />
              </div>
              <h2 className="text-2xl font-extrabold text-white">
                {track.subject}
              </h2>
              <p className="text-xs font-semibold text-cyan-300">
                {track.tagline}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                {track.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
              <Link
                href="/short-notes"
                className="btn-secondary py-2 px-3 text-xs justify-center"
              >
                Notes
              </Link>
              <Link
                href="/pyqs"
                className="btn-primary py-2 px-3 text-xs justify-center"
              >
                PYQs <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}