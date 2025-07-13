// middleware/upload.ts
import multer from 'multer';

const storage = multer.memoryStorage(); // Store in memory before uploading to Cloudinary

export const upload = multer({ storage });
