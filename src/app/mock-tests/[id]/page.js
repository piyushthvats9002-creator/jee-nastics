'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import MistakeModal from '@/components/MistakeModal';
import { Clock, Flag, CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';

export default function CBTExamPage() {
  const { id } = useParams();
  const [test, setTest] = useState(null);
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState({});
  const [marked, setMarked] = useState({});
  const [timePerQ, setTimePerQ] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(3600);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [mistakeTarget, setMistakeTarget] = useState(null);
  const totalElapsedRef = useRef(0);

  useEffect(() => {
    fetch(`/api/tests/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.test) {
          setTest(d.test);
          setSecondsLeft((d.test.durationMinutes || 60) * 60);
        }
      });
  }, [id]);

  // Countdown + per-question timer
  useEffect(() => {
    if (!started || result || !test) return;
    const timer = setInterval(() => {
      totalElapsedRef.current += 1;
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          submitExam();
          return 0;
        }
        return prev - 1;
      });
      const q = test.questions[currentIdx];
      if (q) {
        setTimePerQ((prev) => ({ ...prev, [q._id]: (prev[q._id] || 0) + 1 }));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [started, result, test, currentIdx]);

  // Autosave every 30s
  useEffect(() => {
    if (!started || result || !test) return;
    const saver = setInterval(() => {
      fetch(`/api/tests/${id}/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'AUTOSAVE',
          responses,
          timePerQuestion: timePerQ,
          markedForReview: marked,
          totalTimeSeconds: totalElapsedRef.current,
        }),
      }).catch(() => {});
    }, 30000);
    return () => clearInterval(saver);
  }, [started, result, test, responses, timePerQ, marked, id]);

  const submitExam = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/tests/${id}/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'SUBMIT',
          responses,
          timePerQuestion: timePerQ,
          markedForReview: marked,
          totalTimeSeconds: totalElapsedRef.current,
        }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setSubmitting(false);
    }
  };

  if (!test) return <div className="max-w-5xl mx-auto px-4 py-12 text-center text-slate-400">Loading CBT examination...</div>;

  // RESULT DASHBOARD + TEST REPLAY
  if (result) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="glass-card p-6">
          <h1 className="text-2xl font-extrabold">Test Result & Deep Analytics — {test.title}</h1>
          <div className="grid sm:grid-cols-5 gap-4 mt-5">
            <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
              <p className="text-xs text-slate-400">Total Score</p>
              <p className="text-2xl font-black text-cyan-400">{result.score} / {result.maxScore}</p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
              <p className="text-xs text-slate-400">Accuracy</p>
              <p className="text-2xl font-black text-emerald-400">{result.accuracy}%</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs text-slate-400">Correct / Wrong / Skip</p>
              <p className="text-lg font-bold mt-1">{result.correctCount} / {result.incorrectCount} / {result.unattemptedCount}</p>
            </div>
            <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/30">
              <p className="text-xs text-slate-400">Est. Practice Percentile*</p>
              <p className="text-2xl font-black text-violet-400">{result.estimatedPercentile}%ile</p>
            </div>
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
              <p className="text-xs text-slate-400">Silly / Guessing Flags</p>
              <p className="text-lg font-bold mt-1 text-amber-400">
                {result.analytics?.sillyMistakes?.length || 0} / {result.analytics?.guessingFlags?.length || 0}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">* {result.analytics?.percentileDisclaimer}</p>
        </div>

        {/* Question-by-Question Test Replay + AI Mistake Recording */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Test Replay & AI Mistake Analyser</h2>
          {(result.detailedAnswers || []).map((ans, idx) => (
            <div key={ans.questionId} className="glass-card p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold">Q{idx + 1} • {ans.subject} — {ans.chapter} ({ans.difficulty})</span>
                <span className={`px-2.5 py-0.5 rounded-full font-semibold ${
                  ans.status === 'CORRECT' ? 'bg-emerald-500/20 text-emerald-400' :
                  ans.status === 'INCORRECT' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-500/20 text-slate-400'
                }`}>
                  {ans.status} ({ans.marksAwarded >= 0 ? `+${ans.marksAwarded}` : ans.marksAwarded}) • {ans.timeSpentSeconds}s
                </span>
              </div>
              <p className="text-sm">{ans.statement}</p>
              <div className="text-xs text-slate-400">
                Your Answer: <strong className="text-white">{ans.selectedAnswer || 'Unattempted'}</strong> • Correct Answer: <strong className="text-emerald-400">{ans.correctAnswer}</strong>
              </div>
              {ans.solution && (
                <div className="text-xs bg-slate-100 dark:bg-navy-900 p-3 rounded-xl border border-white/10">
                  <strong>Solution:</strong> {ans.solution}
                </div>
              )}
              {ans.status !== 'CORRECT' && (
                <button
                  onClick={() => setMistakeTarget(ans)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:underline pt-1"
                >
                  <AlertTriangle className="w-3.5 h-3.5" /> Record Mistake & Analyze with AI
                </button>
              )}
            </div>
          ))}
        </div>

        {mistakeTarget && (
          <MistakeModal question={mistakeTarget} sourceType="MOCK_TEST" onClose={() => setMistakeTarget(null)} />
        )}
      </div>
    );
  }

  // INSTRUCTIONS SCREEN
  if (!started) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="glass-card p-8 space-y-5">
          <h1 className="text-2xl font-extrabold">{test.title}</h1>
          <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2">
            <p><strong>Exam Pattern:</strong> {test.examType.replace('_', ' ')} • {test.questions.length} Questions • {test.durationMinutes} Minutes</p>
            <p><strong>Marking Scheme:</strong> MCQ (+{test.markingScheme?.mcqCorrect || 4} / {test.markingScheme?.mcqIncorrect || -1}), Numerical (+{test.markingScheme?.numericalCorrect || 4} / {test.markingScheme?.numericalIncorrect || 0})</p>
            <p><strong>Autosave:</strong> Your responses are automatically saved every 30 seconds.</p>
          </div>
          <button onClick={() => setStarted(true)} className="btn-primary">Begin Computer-Based Test</button>
        </div>
      </div>
    );
  }

  // CBT EXAM INTERFACE
  const q = test.questions[currentIdx];
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 grid lg:grid-cols-4 gap-6">
      <div className="lg:col-span-3 glass-card p-6 flex flex-col justify-between min-h-[520px]">
        <div>
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
            <span className="text-xs font-bold uppercase text-cyan-400">
              Question {currentIdx + 1} of {test.questions.length} • {q.subject} ({q.chapter})
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/15 text-rose-400 font-mono text-sm font-bold">
              <Clock className="w-4 h-4" /> {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          </div>

          <p className="text-base leading-relaxed mb-6">{q.statement}</p>

          {q.questionType === 'NUMERICAL' ? (
            <input
              type="text"
              placeholder="Enter numerical answer..."
              value={responses[q._id] || ''}
              onChange={(e) => setResponses({ ...responses, [q._id]: e.target.value })}
              className="w-full max-w-xs rounded-xl bg-slate-100 dark:bg-navy-900 border border-cyan-500/40 p-3 text-base font-mono"
            />
          ) : (
            <div className="space-y-2.5">
              {(q.options || []).map((opt, idx) => {
                const label = String.fromCharCode(65 + idx);
                const selected = responses[q._id] === label;
                return (
                  <button
                    key={idx}
                    onClick={() => setResponses({ ...responses, [q._id]: label })}
                    className={`w-full text-left p-3.5 rounded-xl border text-sm transition flex gap-3 ${
                      selected
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'border-slate-300 dark:border-white/10 hover:bg-white/5'
                    }`}
                  >
                    <span className="font-bold">{label}.</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-white/10 mt-6">
          <div className="flex gap-2">
            <button onClick={() => setMarked({ ...marked, [q._id]: !marked[q._id] })} className="btn-secondary text-xs">
              <Flag className="w-3.5 h-3.5 text-violet-400" /> {marked[q._id] ? 'Unmark Review' : 'Mark for Review'}
            </button>
            <button
              onClick={() => {
                const next = { ...responses };
                delete next[q._id];
                setResponses(next);
              }}
              className="btn-secondary text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
          <div className="flex gap-2">
            <button disabled={currentIdx === 0} onClick={() => setCurrentIdx((i) => i - 1)} className="btn-secondary text-xs">Previous</button>
            {currentIdx < test.questions.length - 1 ? (
              <button onClick={() => setCurrentIdx((i) => i + 1)} className="btn-primary text-xs">Save & Next</button>
            ) : (
              <button
                onClick={() => { if (confirm('Submit mock test now?')) submitExam(); }}
                className="btn-primary text-xs"
              >
                <CheckCircle2 className="w-4 h-4" /> Submit Test
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Question Navigation Palette */}
      <div className="glass-card p-5 space-y-4">
        <h3 className="font-bold text-sm">Question Palette</h3>
        <div className="grid grid-cols-5 gap-2">
          {test.questions.map((item, idx) => {
            const answered = Boolean(responses[item._id]);
            const isMarked = Boolean(marked[item._id]);
            const cls = isMarked
              ? 'bg-violet-500 text-white'
              : answered
              ? 'bg-emerald-500 text-white'
              : 'bg-slate-200 dark:bg-navy-900 text-slate-400';
            return (
              <button
                key={item._id}
                onClick={() => setCurrentIdx(idx)}
                className={`h-9 rounded-lg text-xs font-bold ${cls} ${idx === currentIdx ? 'ring-2 ring-cyan-400' : ''}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => { if (confirm('Are you sure you want to submit this test?')) submitExam(); }}
          disabled={submitting}
          className="btn-primary w-full text-sm mt-4"
        >
          {submitting ? 'Evaluating...' : 'Finish & Submit Exam'}
        </button>
      </div>
    </div>
  );
}
