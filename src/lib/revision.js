const DEFAULT_INTERVALS = [1, 3, 7, 14];

export function computeNextRevision({
  stepIndex = 0,
  wasCorrect = true,
  importance = 'NORMAL',
  difficulty = 'Medium',
  repeatedMistakes = 0,
}) {
  let nextStep = wasCorrect ? Math.min(stepIndex + 1, DEFAULT_INTERVALS.length - 1) : 0;
  let baseDays = DEFAULT_INTERVALS[nextStep] || 1;

  if (!wasCorrect) {
    baseDays = 1;
  } else {
    if (importance === 'IMPORTANT' && baseDays > 3) baseDays = Math.max(2, Math.floor(baseDays * 0.75));
    if (difficulty === 'Hard' && baseDays > 3) baseDays = Math.max(2, Math.floor(baseDays * 0.8));
    if (repeatedMistakes >= 2) baseDays = Math.min(baseDays, 3);
  }

  const priority =
    (importance === 'IMPORTANT' ? 2 : 0) +
    (repeatedMistakes >= 2 ? 2 : repeatedMistakes === 1 ? 1 : 0) +
    (difficulty === 'Hard' ? 1 : 0);

  const nextReviewDate = new Date(Date.now() + baseDays * 24 * 60 * 60 * 1000);
  return {
    stepIndex: nextStep,
    intervalDays: baseDays,
    nextReviewDate,
    priority: Math.min(5, Math.max(1, priority)),
  };
}
