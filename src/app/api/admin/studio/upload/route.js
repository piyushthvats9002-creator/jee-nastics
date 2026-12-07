import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/identity';
import ContentJob from '@/models/ContentJob';
import { validateUploadFile, uploadToCloudStorage } from '@/lib/storage';
import { extractDocumentText, structureContentDraft } from '@/lib/documentParser';

export async function POST(req) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 });

    const formData = await req.formData();
    const file = formData.get('file');
    const intendedType = formData.get('intendedType') || 'SHORT_NOTES';
    const subject = formData.get('subject') || 'Physics';
    const classLevel = formData.get('classLevel') || 'Class 11';
    const chapter = formData.get('chapter') || 'General';
    const topic = formData.get('topic') || '';
    const examType = formData.get('examType') || 'PRACTICE';

    const validationError = validateUploadFile(file);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const job = await ContentJob.create({
      filename: file.name,
      originalMimeType: file.type || 'application/octet-stream',
      fileSize: file.size,
      intendedType,
      subject,
      classLevel,
      chapter,
      topic,
      examType,
      status: 'EXTRACTING',
      createdBy: admin.email || 'admin',
    });

    try {
      const storageRes = await uploadToCloudStorage(buffer, file.name, job.originalMimeType);
      const extracted = await extractDocumentText(buffer, file.name, job.originalMimeType);

      job.storageUrl = storageRes.url || '';
      job.extractedText = extracted.text || '';
      job.status = 'STRUCTURING';
      await job.save();

      const structured = await structureContentDraft({
        text: extracted.text,
        rows: extracted.rows,
        json: extracted.json,
        intendedType,
        subject,
        chapter,
      });

      const flags = [...(structured.validationFlags || [])];
      if (extracted.warning) flags.unshift({ severity: 'warning', message: extracted.warning });
      if (!storageRes.storedExternally) flags.push({ severity: 'info', message: storageRes.note });

      // NEVER auto-publish: move strictly to REVIEW state
      job.detectedType = structured.detectedType;
      job.structuredDraft = structured.draft;
      job.validationFlags = flags;
      job.status = 'REVIEW';
      await job.save();

      return NextResponse.json({ ok: true, job }, { status: 201 });
    } catch (procErr) {
      job.status = 'FAILED';
      job.errorMessage = procErr.message;
      await job.save();
      return NextResponse.json({ error: `Processing failed: ${procErr.message}`, job }, { status: 500 });
    }
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
