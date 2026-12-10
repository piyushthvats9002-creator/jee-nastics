import { NextResponse } from 'next/server';

const MODE_INSTRUCTIONS = {
  EXPLAIN_CONCEPT:
    'Explain the JEE Physics/Chemistry/Mathematics concept clearly from first principles, including intuition, key formulas in LaTeX ($...$ and $$...$$), and common exam traps.',
  SOLVE_STEP_BY_STEP:
    'Solve the given JEE problem step-by-step. Show every formula used, unit check, intermediate calculation, and highlight the final answer clearly.',
  GIVE_HINTS_ONLY:
    'Do NOT reveal the final answer or full solution. Give 2 to 3 progressive conceptual hints so the student can solve the problem independently.',
  EXPLAIN_FORMULA:
    'Break down the formula: define every symbol and its SI unit, state valid conditions/assumptions, and give one short JEE-level application example.',
  EXPLAIN_DERIVATION:
    'Provide a clean, step-by-step mathematical derivation suitable for Class 11/12 and JEE preparation, explaining each physical or algebraic transition.',
  SUMMARIZE_CHAPTER:
    'Create a concise high-yield JEE revision summary covering core concepts, essential formulas, graphs/trends, and must-remember exceptions.',
  AI_PRACTICE_QUESTIONS:
    'Generate 3 original JEE Main/Advanced level practice questions on this topic with options (A–D), followed by a separated Answer Key and brief solutions.',
  '7_DAY_REVISION_PLAN':
    'Create a practical 7-day JEE revision schedule for this topic/chapter with daily theory goals, PYQ targets, and mistake-review checkpoints.',
};

function resolveModeInstruction(rawMode = '') {
  const normalized = String(rawMode)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_');
  return MODE_INSTRUCTIONS[normalized] || MODE_INSTRUCTIONS.EXPLAIN_CONCEPT;
}

async function callOpenRouter({ apiKey, model, systemPrompt, prompt }) {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://jee-nastics.vercel.app',
      'X-Title': 'JEEnastics AI Mentor',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || res.statusText || 'OpenRouter request failed';
    throw new Error(`(${res.status}) ${msg}`);
  }

  const text = data?.choices?.[0]?.message?.content || '';
  if (!text.trim()) {
    throw new Error('Model returned an empty response');
  }

  return {
    text,
    usedModel: data?.model || model,
  };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const prompt = String(body.prompt || body.question || body.message || '').trim();
    const subject = String(body.subject || 'Physics').trim();
    const mode = String(body.mode || 'Explain Concept').trim();

    if (!prompt) {
      return NextResponse.json({ error: 'Please enter a question or topic.' }, { status: 400 });
    }

    const apiKey = (process.env.OPENROUTER_API_KEY || '').trim();
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'OPENROUTER_API_KEY is missing. Add it to .env.local (for local) and Vercel Environment Variables (for live site).',
        },
        { status: 500 }
      );
    }

    const modeGuide = resolveModeInstruction(mode);
    const systemPrompt = [
      `You are the JEEnastics AI Mentor for JEE Main and JEE Advanced (${subject}).`,
      modeGuide,
      'Format equations cleanly using LaTeX ($inline$ or $$block$$) and keep explanations accurate, structured, and exam-focused.',
    ].join('\n');

    const primaryModel = (process.env.OPENROUTER_MODEL || 'google/gemma-4-31b-it:free').trim();
    const candidateModels =
      primaryModel === 'openrouter/free'
        ? ['openrouter/free']
        : [primaryModel, 'openrouter/free'];

    let lastError = 'Unable to generate response';

    for (const model of candidateModels) {
      try {
        const result = await callOpenRouter({
          apiKey,
          model,
          systemPrompt,
          prompt,
        });

        return NextResponse.json({
          ok: true,
          explanation: result.text,
          answer: result.text,
          reply: result.text,
          provider: `openrouter (${result.usedModel})`,
          model: result.usedModel,
        });
      } catch (err) {
        lastError = err.message;
      }
    }

    return NextResponse.json(
      { error: `Free AI providers are temporarily busy: ${lastError}. Please try again in a few seconds.` },
      { status: 502 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Unexpected AI Mentor error.' },
      { status: 500 }
    );
  }
}