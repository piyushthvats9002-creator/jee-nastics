import { v2 as cloudinary } from 'cloudinary';

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB safety limit
const ALLOWED_MIME = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

export function validateUploadFile(file) {
  if (!file) return 'No file uploaded';
  if (file.size > MAX_BYTES) return 'File exceeds 10 MB limit';
  if (file.type && !ALLOWED_MIME.has(file.type)) {
    return `Unsupported file type: ${file.type}`;
  }
  return null;
}

export async function uploadToCloudStorage(buffer, filename, mimeType) {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return { url: '', storedExternally: false, note: 'Cloudinary not configured; text extracted directly.' };
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const resourceType = mimeType.startsWith('image/') ? 'image' : 'raw';
  const base64 = `data:${mimeType};base64,${buffer.toString('base64')}`;
  const res = await cloudinary.uploader.upload(base64, {
    folder: 'jeenastics_uploads',
    resource_type: resourceType,
    public_id: `${Date.now()}_${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`,
  });
  return { url: res.secure_url, storedExternally: true };
}
