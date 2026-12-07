import mammoth from 'mammoth';
import Papa from 'papaparse';
import { runAITask } from '@/lib/ai';

export async function extractDocumentText(buffer, filename, mimeType) {
  const lower = filename.toLowerCase();

  if (mimeType === 'application/pdf' || lower.endsWith('.pdf')) {
    const pdfParse = (await import('pdf-parse')).default;
    const data = await pdfParse(buffer);
    return { text: data.text || '', method: 'pdf-parse' };
  }

  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    lower.endsWith('.docx')
  ) {
    const res = await mammoth.extractRawText({ buffer });
    return { text: res.value || '', method: 'mammoth' };
  }

  if (mimeType === 'text/csv' || lower.endsWith('.csv')) {
    const raw = buffer.toString('utf-8');
    const parsed = Papa.parse(raw, { header: true, skipEmptyLines: true });
    return { text: raw, rows: parsed.data, method: 'papaparse' };
  }

  if (mimeType === 'application/json' || lower.endsWith('.json')) {
    const raw = buffer.toString('utf-8');
    return { text: raw, json: JSON.parse(raw), method: 'json' };
  }

  if (mimeType.startsWith('text/') || lower.endsWith('.txt') || lower.endsWith('.md')) {
    return { text: buffer.toString('utf-8'), method: 'plain-text' };
  }

  return {
    text: '',
    method: 'unsupported-ocr-needed',
    warning: 'Scanned image or binary format uploaded. Use manual review or paste OCR text before publishing.',
  };
}

export async function structureContentDraft({ text, intendedType, subject, chapter, rows, json }) {
  const flags = [];

  if (rows && Array.isArray(rows) && rows.length > 0) {
    const questions = rows.map((r, idx) => {
      if (!r.correctAnswer) {
        flags.push({ severity: 'warning', message: `Row ${idx + 1} is missing correctAnswer.` });
      }
      return {
        questionNumber: r.questionNumber || String(idx + 1),
        statement: r.statement || r.question || '',
        questionType: r.questionType || 'MCQ_SINGLE',
        options: [r.optionA, r.optionB, r.optionC, r.optionD].filter(Boolean),
        correctAnswer: r.correctAnswer || '',
        solution: r.solution || '',
        difficulty: r.difficulty || 'Medium',
        year: r.year ? Number(r.year) : null,
        subject: r.subject || subject,
        chapter: r.chapter || chapter,
      };
    });
    return {
      detectedType: intendedType,
      draft: { kind: 'QUESTIONS', questions },
      validationFlags: flags,
    };
  }

  if (json && Array.isArray(json)) {
    return {
      detectedType: intendedType,
      draft: { kind: 'QUESTIONS', questions: json },
      validationFlags: flags,
    };
  }

  if (!text || text.trim().length < 20) {
    flags.push({
      severity: 'error',
      message: 'Extracted text is empty or too short. If this is a scanned PDF/image, please review and enter text manually.',
    });
    return {
      detectedType: intendedType,
      draft: { kind: 'SHORT_NOTE', title: `${chapter} Notes`, contentHTML: '<p>Paste or edit your content here.</p>', formulas: [] },
      validationFlags: flags,
    };
  }

  const chunk = text.slice(0, 7500);
  if (text.length > 7500) {
    flags.push({
      severity: 'info',
      message: `Document is large (${text.length} chars). First 7,500 chars structured for review; split remaining chapters if needed.`,
    });
  }

  if (['PYQ_BANK', 'MOCK_TEST', 'PRACTICE_BANK'].includes(intendedType)) {
    const prompt = `Extract questions strictly from the owner-provided text below.
CRITICAL RULES:
- Preserve exact meaning and mathematical expressions.
- NEVER invent missing answer keys, years, or official exam labels. Leave correctAnswer as "" if not explicitly present.
- Return STRICT JSON: { "questions": [ { "questionNumber": "", "statement": "", "questionType": "MCQ_SINGLE|NUMERICAL", "options": ["..."], "correctAnswer": "", "solution": "", "year": null, "difficulty": "Medium" } ] }

TEXT:
${chunk}`;

    const aiRes = await runAITask({ task: 'content_structuring', prompt, jsonMode: true, useCache: false });
    try {
      const parsed = JSON.parse(aiRes.text);
      const questions = Array.isArray(parsed.questions) ? parsed.questions : [];
      questions.forEach((q, i) => {
        if (!q.correctAnswer) {
          flags.push({ severity: 'warning', message: `Question ${q.questionNumber || i + 1} has no answer key — verify manually before publishing.` });
        }
      });
      return { detectedType: intendedType, draft: { kind: 'QUESTIONS', questions }, validationFlags: flags };
    } catch {
      flags.push({ severity: 'warning', message: 'AI JSON structuring failed; raw extracted text preserved for manual editing.' });
      return { detectedType: intendedType, draft: { kind: 'RAW', rawText: chunk }, validationFlags: flags };
    }
  }

  if (intendedType === 'MIND_MAP') {
    const prompt = `Convert the owner-provided chapter notes into a hierarchical mind map.
Return STRICT JSON: { "title": "${chapter} Mind Map", "nodes": [{ "id": "1", "data": { "label": "Topic" }, "position": { "x": 250, "y": 50 } }], "edges": [{ "id": "e1-2", "source": "1", "target": "2" }] }
TEXT:
${chunk}`;
    const aiRes = await runAITask({ task: 'content_structuring', prompt, jsonMode: true, useCache: false });
    try {
      const parsed = JSON.parse(aiRes.text);
      return { detectedType: 'MIND_MAP', draft: { kind: 'MIND_MAP', ...parsed }, validationFlags: flags };
    } catch {
      flags.push({ severity: 'warning', message: 'Could not auto-build mind map nodes; use the visual editor.' });
      return { detectedType: 'MIND_MAP', draft: { kind: 'MIND_MAP', title: chapter, nodes: [], edges: [] }, validationFlags: flags };
    }
  }

  // Default: Short Notes / Detailed Notes / Formula Sheet
  const prompt = `Format the owner-provided JEE study material into clean semantic HTML (h1, h2, h3, p, ul, li, strong, em, table, div.formula-box, div.concept-box, div.warning-box).
Preserve ALL formulas and meaning without inventing external facts.
Return STRICT JSON: { "title": "...", "contentHTML": "...", "formulas": [{ "name": "...", "latex": "...", "note": "..." }] }
TEXT:
${chunk}`;
  const aiRes = await runAITask({ task: 'content_structuring', prompt, jsonMode: true, useCache: false });
  try {
    const parsed = JSON.parse(aiRes.text);
    return {
      detectedType: intendedType,
      draft: {
        kind: 'SHORT_NOTE',
        title: parsed.title || `${chapter} — ${subject}`,
        contentHTML: parsed.contentHTML || `<p>${chunk.replace(/\n/g, '</p><p>')}</p>`,
        formulas: Array.isArray(parsed.formulas) ? parsed.formulas : [],
      },
      validationFlags: flags,
    };
  } catch {
    return {
      detectedType: intendedType,
      draft: {
        kind: 'SHORT_NOTE',
        title: `${chapter} — ${subject}`,
        contentHTML: `<p>${chunk.replace(/\n/g, '</p><p>')}</p>`,
        formulas: [],
      },
      validationFlags: flags,
    };
  }
}
