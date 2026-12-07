'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';

export default function TipTapEditor({ initialHTML = '<p>Start writing structured JEE notes...</p>', onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Image,
      Link.configure({ openOnClick: false }),
    ],
    content: initialHTML,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      if (onChange) onChange({ html: ed.getHTML(), json: ed.getJSON() });
    },
  });

  if (!editor) return <div className="p-4 text-sm text-slate-400">Loading rich-text editor...</div>;

  const insertBox = (cls, label) => {
    editor.chain().focus().insertContent(`<div class="${cls}"><p><strong>${label}:</strong> Write here...</p></div><p></p>`).run();
  };

  return (
    <div className="border border-slate-300 dark:border-white/15 rounded-2xl overflow-hidden bg-white dark:bg-navy-900">
      <div className="flex flex-wrap gap-1.5 p-2.5 border-b border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-navy-800 text-xs">
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className="px-2 py-1 rounded bg-white/10 hover:bg-cyan-500/20">H1</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className="px-2 py-1 rounded bg-white/10 hover:bg-cyan-500/20">H2</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className="px-2 py-1 rounded bg-white/10 hover:bg-cyan-500/20">H3</button>
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className="px-2 py-1 rounded bg-white/10 font-bold">B</button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className="px-2 py-1 rounded bg-white/10 italic">I</button>
        <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} className="px-2 py-1 rounded bg-white/10 underline">U</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHighlight().run()} className="px-2 py-1 rounded bg-amber-500/20 text-amber-300">Highlight</button>
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className="px-2 py-1 rounded bg-white/10">• List</button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className="px-2 py-1 rounded bg-white/10">1. List</button>
        <button type="button" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} className="px-2 py-1 rounded bg-white/10">Table</button>
        <button type="button" onClick={() => editor.chain().focus().setHorizontalRule().run()} className="px-2 py-1 rounded bg-white/10">Separator</button>
        <button type="button" onClick={() => insertBox('formula-box', 'Formula')} className="px-2 py-1 rounded bg-cyan-500/20 text-cyan-300">+ Formula Box</button>
        <button type="button" onClick={() => insertBox('concept-box', 'Key Concept')} className="px-2 py-1 rounded bg-violet-500/20 text-violet-300">+ Concept Box</button>
        <button type="button" onClick={() => insertBox('warning-box', 'Common Trap')} className="px-2 py-1 rounded bg-amber-500/20 text-amber-300">+ Warning Box</button>
      </div>
      <div className="p-4 min-h-[260px] prose-jeenastics">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
