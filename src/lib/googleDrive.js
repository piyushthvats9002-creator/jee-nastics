export function parseGoogleDriveLink(rawUrl = '') {
  const url = String(rawUrl || '').trim();
  if (!url) return null;

  let fileId = null;

  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    /\/document\/d\/([a-zA-Z0-9_-]+)/,
    /\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/,
    /\/presentation\/d\/([a-zA-Z0-9_-]+)/,
    /[?&]id=([a-zA-Z0-9_-]+)/,
  ];

  for (const regex of patterns) {
    const match = url.match(regex);
    if (match?.[1]) {
      fileId = match[1];
      break;
    }
  }

  // Fallback if only a raw Google Drive File ID was pasted
  if (!fileId && /^[a-zA-Z0-9_-]{20,}$/.test(url)) {
    fileId = url;
  }

  if (!fileId) return null;

  if (url.includes('docs.google.com/document')) {
    return {
      fileId,
      kind: 'doc',
      previewUrl: `https://docs.google.com/document/d/${fileId}/preview`,
      downloadUrl: `https://docs.google.com/document/d/${fileId}/export?format=pdf`,
      viewUrl: `https://docs.google.com/document/d/${fileId}/view`,
    };
  }

  if (url.includes('docs.google.com/spreadsheets')) {
    return {
      fileId,
      kind: 'sheet',
      previewUrl: `https://docs.google.com/spreadsheets/d/${fileId}/preview`,
      downloadUrl: `https://docs.google.com/spreadsheets/d/${fileId}/export?format=pdf`,
      viewUrl: `https://docs.google.com/spreadsheets/d/${fileId}/view`,
    };
  }

  if (url.includes('docs.google.com/presentation')) {
    return {
      fileId,
      kind: 'slides',
      previewUrl: `https://docs.google.com/presentation/d/${fileId}/preview`,
      downloadUrl: `https://docs.google.com/presentation/d/${fileId}/export/pdf`,
      viewUrl: `https://docs.google.com/presentation/d/${fileId}/view`,
    };
  }

  return {
    fileId,
    kind: 'file',
    previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
    downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
    viewUrl: `https://drive.google.com/file/d/${fileId}/view`,
  };
}