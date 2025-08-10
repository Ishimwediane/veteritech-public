import { uploadToCloudinary } from './uploadToCloudinary';

export interface FileUploadData {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export const handleSocketFileUpload = async (
  fileData: FileUploadData,
  folder: string
): Promise<{ url: string; fileName: string; fileSize: number }> => {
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
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'text/csv',
      'application/zip',
      'application/x-rar-compressed',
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

    // Upload to Cloudinary with appropriate resource type
    const resourceType = getResourceType(fileData.mimetype);
    const result: any = await uploadToCloudinary(fileData.buffer, folder, resourceType);
    
    // Create download URL with attachment flag for direct download
    const downloadUrl = result.secure_url.replace(
      '/upload/',
      `/upload/fl_attachment:${encodeURIComponent(fileData.originalname)}/`
    );
    
    return {
      url: downloadUrl,
      fileName: fileData.originalname,
      fileSize: fileData.size
    };
  } catch (error) {
    throw new Error(`File upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const validateFileType = (mimetype: string, fieldName: string): boolean => {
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