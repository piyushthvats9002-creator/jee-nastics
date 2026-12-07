'use client';

import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';

function normalizeContent(raw = '') {
  let text = String(raw);

  // Unwrap TipTap <p> tags when the note contains pasted Markdown or LaTeX
  const hasHtmlP = /<p[\s>]/i.test(text);
  const hasMarkdownOrMath = /(\*\*|#{1,6}\s|\$[^$]+\$|---)/m.test(text);

  if (hasHtmlP && hasMarkdownOrMath) {
    text = text
      .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/?p[^>]*>/gi, '')
      .replace(/&gt;/g, '>')
      .replace(/&lt;/g, '<')
      .replace(/&amp;/g, '&')
      .replace(/&nbsp;/g, ' ');
  }

  return text.trim();
}

export default function NoteRenderer({ content = '' }) {
  const cleanContent = normalizeContent(content);

  return (
    <div className="note-content space-y-4 text-slate-200 leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeRaw, rehypeKatex]}
        components={{
          h1: ({ ...props }) => (
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-6 mb-3 pb-2 border-b border-white/10" {...props} />
          ),
          h2: ({ ...props }) => (
            <h2 className="text-xl sm:text-2xl font-bold text-cyan-300 mt-6 mb-2" {...props} />
          ),
          h3: ({ ...props }) => (
            <h3 className="text-lg font-bold text-violet-300 mt-5 mb-2" {...props} />
          ),
          h4: ({ ...props }) => (
            <h4 className="text-base font-bold text-cyan-400 mt-5 mb-2 uppercase tracking-wide" {...props} />
          ),
          p: ({ ...props }) => (
            <p className="text-sm sm:text-base text-slate-200 leading-7 my-2" {...props} />
          ),
          ul: ({ ...props }) => (
            <ul className="list-disc pl-6 space-y-1.5 my-3 text-sm sm:text-base text-slate-200" {...props} />
          ),
          ol: ({ ...props }) => (
            <ol className="list-decimal pl-6 space-y-2 my-3 text-sm sm:text-base text-slate-200" {...props} />
          ),
          li: ({ ...props }) => (
            <li className="leading-7 marker:text-cyan-400" {...props} />
          ),
          strong: ({ ...props }) => (
            <strong className="font-bold text-white" {...props} />
          ),
          blockquote: ({ ...props }) => (
            <blockquote className="border-l-4 border-cyan-400 bg-cyan-500/10 px-4 py-2.5 rounded-r-xl my-4 text-cyan-100 italic" {...props} />
          ),
          hr: () => <hr className="border-white/15 my-6" />,
          table: ({ ...props }) => (
            <div className="overflow-x-auto my-4 rounded-xl border border-white/10">
              <table className="w-full text-sm text-left border-collapse" {...props} />
            </div>
          ),
          th: ({ ...props }) => (
            <th className="bg-white/10 px-4 py-2.5 font-bold text-cyan-300 border-b border-white/10" {...props} />
          ),
          td: ({ ...props }) => (
            <td className="px-4 py-2.5 border-b border-white/5 text-slate-200" {...props} />
          ),
          pre: ({ ...props }) => (
            <pre
              className="p-4 rounded-xl bg-navy-900 border border-white/10 overflow-x-auto my-4 text-xs font-mono text-cyan-200 [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-inherit [&>code]:rounded-none"
              {...props}
            />
          ),
          code: ({ ...props }) => (
            <code
              className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 text-xs font-mono"
              {...props}
            />
          ),
        }}
      >
        {cleanContent}
      </ReactMarkdown>
    </div>
  );
}