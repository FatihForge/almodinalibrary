import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary';

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export interface UploadedFileResult {
  url: string;
  storage: 'cloudinary' | 'local';
}

export const uploadImageFile = async (
  file: Express.Multer.File,
  folder = 'al-madina-library'
): Promise<UploadedFileResult> => {
  if (isCloudinaryConfigured) {
    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
        },
        (err, res) => {
          if (err || !res) {
            reject(err || new Error('Cloudinary upload failed'));
            return;
          }
          resolve({ secure_url: res.secure_url });
        }
      );
      stream.end(file.buffer);
    });

    return { url: result.secure_url, storage: 'cloudinary' };
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const ext = MIME_TO_EXT[file.mimetype] || '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(UPLOAD_DIR, filename);

  await fs.writeFile(fullPath, file.buffer);
  return { url: `/uploads/${filename}`, storage: 'local' };
};
