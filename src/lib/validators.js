import { z } from 'zod';

export function sanitizeText(input = '') {
  return String(input)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

export function sanitizePromptInput(input = '') {
  return sanitizeText(input)
    .replace(/ignore (all )?previous instructions/gi, '[filtered]')
    .replace(/system prompt/gi, '[filtered]')
    .slice(0, 4000);
}

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().min(1).max(60).optional(),
});

export const guestUpdateSchema = z.object({
  displayName: z.string().max(60).optional(),
  dailyStudyGoalMinutes: z.number().min(15).max(720).optional(),
  targetExam: z.enum(['JEE Main + Advanced', 'JEE Main', 'JEE Advanced']).optional(),
  targetYear: z.number().min(2026).max(2032).optional(),
  classLevel: z.enum(['Class 11', 'Class 12', 'Dropper']).optional(),
  dreamCollege: z.string().max(60).optional(),
  aiMentorStyle: z.enum(['DETAILED', 'CONCISE', 'HINTS_FIRST']).optional(),
  focusMode: z.boolean().optional(),
  preferences: z.object({
    theme: z.enum(['dark', 'light']).optional(),
    inAppNotifications: z.boolean().optional(),
    browserPushEnabled: z.boolean().optional(),
    revisionReminders: z.boolean().optional(),
  }).optional(),
});

export const mistakeCreateSchema = z.object({
  questionId: z.string().min(1),
  sourceType: z.enum(['PYQ', 'MOCK_TEST']).default('PYQ'),
  studentExplanation: z.string().min(5, 'Please describe your mistake in your own words').max(2000),
  category: z.enum([
    'Conceptual mistake',
    'Formula forgotten',
    'Calculation error',
    'Misunderstanding the question',
    'Wrong approach',
    'Time-management issue',
    'Incorrect assumption',
    'Guessing',
    'Other',
  ]),
  importance: z.enum(['IMPORTANT', 'NORMAL']).default('NORMAL'),
});

export const feedbackSchema = z.object({
  name: z.string().max(80).optional(),
  category: z.enum(['FEEDBACK', 'BUG', 'QUESTION_ISSUE', 'FEATURE']).default('FEEDBACK'),
  subject: z.string().min(3).max(150),
  message: z.string().min(10).max(2000),
});

export const aiAssistSchema = z.object({
  mode: z.enum([
    'EXPLAIN_CONCEPT',
    'SOLVE_STEP_BY_STEP',
    'HINT_ONLY',
    'EXPLAIN_FORMULA',
    'EXPLAIN_DERIVATION',
    'SUMMARIZE_CHAPTER',
    'GENERATE_PRACTICE',
    'REVISION_PLAN',
  ]),
  subject: z.enum(['Physics', 'Chemistry', 'Mathematics']).optional(),
  prompt: z.string().min(3).max(3000),
  providerPreference: z.enum(['auto', 'gemini', 'groq']).default('auto'),
});