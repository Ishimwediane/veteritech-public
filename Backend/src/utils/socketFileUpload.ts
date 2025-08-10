// In socketFileUpload.ts

import { uploadToCloudinary } from './uploadToCloudinary';
// ✅ Import the 'path' module to work with file extensions
import path from 'path';
// ✅ Import a utility to convert MIME type to file extension
import mime from 'mime-types';

export interface FileUploadData {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

// ✅ HELPER FUNCTION: Ensures the filename has a valid extension
const ensureFileExtension = (filename: string, mimetype: string): string => {
  const originalExt = path.extname(filename);
  if (originalExt) {
    // Filename already has an extension, return it as is.
    return filename;
  }
  
  // Filename is missing an extension, so we add one based on its MIME type.
  const extension = mime.extension(mimetype);
  if (extension) {
    return `${filename}.${extension}`;
  }

  // Fallback if MIME type is unknown (very rare)
  return filename;
};


export const handleSocketFileUpload = async (
  fileData: FileUploadData,
  folder: string
): Promise<{ url: string; fileName:string; fileSize: number }> => {
  try {
    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (fileData.size > maxSize) {
      throw new Error('File size too large. Maximum size is 10MB');
    }

    // Validate file type
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const allowedFileTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      // ... other allowed types
      ...allowedImageTypes
    ];

    if (!allowedFileTypes.includes(fileData.mimetype)) {
      throw new Error('File type not allowed');
    }

    // Determine resource type for Cloudinary
    const getResourceType = (mimetype: string): 'auto' | 'image' | 'video' | 'raw' => {
      if (mimetype.startsWith('image/')) return 'image';
      if (mimetype.startsWith('video/')) return 'video';
      if (mimetype.startsWith('audio/')) return 'video'; // Cloudinary uses 'video' for audio
      return 'raw'; // For documents, PDFs, etc.
    };

    // ✅ FIX: Get a filename that is guaranteed to have an extension.
    const safeFileName = ensureFileExtension(fileData.originalname, fileData.mimetype);

    // Upload to Cloudinary with appropriate resource type
    const resourceType = getResourceType(fileData.mimetype);
    const result: any = await uploadToCloudinary(fileData.buffer, folder, resourceType);
    
    // ✅ FIX: Use the new 'safeFileName' in the transformation URL.
    const downloadUrl = result.secure_url.replace(
      '/upload/',
      `/upload/fl_attachment:${encodeURIComponent(safeFileName)}/`
    );
    
    return {
      url: downloadUrl,
      // Return the safe filename so it's stored correctly in the database
      fileName: safeFileName, 
      fileSize: fileData.size
    };
  } catch (error) {
    console.error("!!! Critical Error in handleSocketFileUpload !!!");
    console.error("Raw error object from Cloudinary upload:", error);
    const errorMessage = typeof error === 'object' && error !== null 
      ? (error as any).message || JSON.stringify(error) 
      : String(error);
    throw new Error(`Upload to Cloudinary failed: ${errorMessage}`);
  }
};

export const validateFileType = (mimetype: string, fieldName: string): boolean => {
  // ... (this function remains unchanged)
  if (fieldName === 'photo') {
    return mimetype.startsWith('image/');
  } else if (fieldName === 'file') {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'text/csv',
      'application/zip',
      'application/x-rar-compressed',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp'
    ];
    return allowedTypes.includes(mimetype);
  }
  return false;
};