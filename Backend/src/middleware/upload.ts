// middleware/upload.ts
import multer from 'multer';

const storage = multer.memoryStorage(); // Store in memory before uploading to Cloudinary

export const upload = multer({ storage });

// For multiple files with specific field names
export const uploadMultiple = multer({ 
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow images and documents
    if (file.fieldname === 'photo') {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Photo must be an image file'));
      }
    } else if (file.fieldname === 'file') {
      // Allow common document types
      const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'image/jpeg',
        'image/png',
        'image/gif'
      ];
      if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('File type not allowed'));
      }
    } else if (file.fieldname === 'cv') {
      // Allow CV file types
      const allowedCVMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
      ];
      if (allowedCVMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('CV must be a PDF, DOC, DOCX, or TXT file'));
      }
    } else {
      cb(null, true);
    }
  }
}).fields([
  { name: 'photo', maxCount: 1 },
  { name: 'file', maxCount: 1 }
]);

// For CV upload specifically
export const uploadCV = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('CV must be a PDF, DOC, DOCX, or TXT file'));
    }
  }
});
