'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportMistakeNotebookPDF(mistakes = [], studentName = 'JEE Aspirant') {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setFillColor(7, 11, 25);
  doc.rect(0, 0, 595, 76, 'F');
  doc.setTextColor(6, 182, 212);
  doc.setFontSize(20);
  doc.text('JEEnastics — My Mistake Notebook', 40, 38);
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(10);
  doc.text(`Student: ${studentName || 'Guest'} | Generated: ${new Date().toLocaleDateString()} | Total Mistakes: ${mistakes.length}`, 40, 58);

  const rows = mistakes.map((m, idx) => [
    String(idx + 1),
    `${m.subject}\n${m.chapter}`,
    `${m.category}\n[${m.importance}]`,
    (m.questionSnapshot || '').slice(0, 140),
    `Mistake: ${m.studentExplanation}\nAI Tip: ${m.aiAnalysis?.rememberNextTime || '-'}`,
    `Status: ${m.revisionStatus}\nRepeats: ${m.recurrenceCount || 1}`,
  ]);

  autoTable(doc, {
    startY: 92,
    head: [['#', 'Subject / Chapter', 'Category', 'Question', 'Your Mistake & Key Takeaway', 'Revision']],
    body: rows,
    styles: { fontSize: 8, cellPadding: 5, valign: 'top' },
    headStyles: { fillColor: [13, 20, 43], textColor: [6, 182, 212] },
    columnStyles: { 0: { cellWidth: 24 }, 3: { cellWidth: 130 }, 4: { cellWidth: 170 } },
  });

  doc.save('JEEnastics-Mistake-Notebook.pdf');
}
