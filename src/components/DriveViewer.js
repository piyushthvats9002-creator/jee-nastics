'use client';

import { parseGoogleDriveLink } from '@/lib/googleDrive';
import { Download, ExternalLink } from 'lucide-react';

export default function DriveViewer({ driveUrl, title = 'Study Material', height = 'h-[75vh]' }) {
  const parsed = parseGoogleDriveLink(driveUrl);
  if (!parsed) return null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-cyan-300">{title}</p>
        <div className="flex items-center gap-2">
          <a
            href={parsed.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary py-1.5 px-3 text-xs"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF
          </a>
          <a
            href={parsed.viewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary py-1.5 px-3 text-xs"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open in Drive
          </a>
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden border border-white/15 bg-navy-950">
        <iframe
          src={parsed.previewUrl}
          title={title}
          className={`w-full ${height} border-0`}
          allow="autoplay"
        />
      </div>
    </div>
  );
}