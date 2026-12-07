import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { checkRateLimit } from '@/lib/rateLimit';
import { aiAssistSchema } from '@/lib/validators';
import { runAITask } from '@/lib/ai';

const MODE_PROMPTS = {
  EXPLAIN_CONCEPT: 'Explain this JEE concept clearly from first principles with intuition, key conditions, and one worked example:',
  SOLVE_STEP_BY_STEP: 'Solve this JEE question step by step, clearly stating the law/formula used in each step and highlighting common traps:',
  HINT_ONLY: 'Do NOT reveal the full answer. Provide only 2 progressive conceptual hints so the student can solve it independently:',
  EXPLAIN_FORMULA: 'Break down this formula: state what every variable means, units, domain of validity, and edge cases in JEE:',
  EXPLAIN_DERIVATION: 'Provide a clean, logical JEE-level derivation with assumptions clearly highlighted:',
  SUMMARIZE_CHAPTER: 'Create a high-yield revision summary (core laws, must-remember exceptions, and common JEE problem archetypes):',
  GENERATE_PRACTICE: 'Generate 2 ORIGINAL AI-CREATED practice questions (clearly labeled [AI-Generated Practice — NOT an Official PYQ]) with step-by-step solutions on:',
  REVISION_PLAN: 'Build a realistic, focused 7-day JEE revision schedule targeting:',
};

export async function POST(req) {
  try {
    const actor = await getCurrentActor();
    if (!checkRateLimit(`ai:${actor.actorId}`, 15, 60_000).allowed) {
      return NextResponse.json({ error: 'Rate limit reached (15 AI requests/minute). Please pause briefly.' }, { status: 429 });
    }
    const body = await req.json();
    const parsed = aiAssistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid AI request' }, { status: 400 });
    }

    const prefix = MODE_PROMPTS[parsed.data.mode] || '';
    const subjectLine = parsed.data.subject ? `Subject: ${parsed.data.subject}\n` : '';
    const fullPrompt = `${subjectLine}${prefix}\n\n${parsed.data.prompt}`;

    const task = parsed.data.mode === 'HINT_ONLY' ? 'fast_hint' : 'general';
    const result = await runAITask({
      task,
      prompt: fullPrompt,
      providerPreference: parsed.data.providerPreference,
    });

    return NextResponse.json({
      answer: result.text,
      provider: result.provider,
      model: result.model,
      cached: Boolean(result.cached),
      isAIGenerated: true,
      label: 'AI-Generated Explanation (Verify with standard textbooks & official solutions)',
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
