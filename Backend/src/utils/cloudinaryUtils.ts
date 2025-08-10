import cloudinary from '../config/cloudinary';

export const generateSignedUrl = (publicId: string, resourceType: string = 'auto') => {
  try {
    // Generate a signed URL that expires in 1 hour
    const timestamp = Math.round(new Date().getTime() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      {
        public_id: publicId,
        timestamp: timestamp,
        type: 'upload',
        resource_type: resourceType
      },
      process.env.CLOUDINARY_API_SECRET!
    );

    return cloudinary.url(publicId, {
      sign_url: true,
      type: 'upload',
      resource_type: resourceType,
      timestamp: timestamp,
      signature: signature
    });
  } catch (error) {
    console.error('Error generating signed URL:', error);
    return null;
  }
};

export const generateDownloadUrl = (publicId: string, fileName: string, resourceType: string = 'auto') => {
  try {
    // Generate base URL first
    const baseUrl = cloudinary.url(publicId, {
      type: 'upload',
      resource_type: resourceType,
      format: 'auto'
    });
    
    // Add attachment flag for direct download
    const downloadUrl = baseUrl.replace(
      '/upload/',
      `/upload/fl_attachment:${encodeURIComponent(fileName)}/`
    );
    
    return downloadUrl;
  } catch (error) {
    console.error('Error generating download URL:', error);
    return null;
  }
};

export const extractPublicIdFromUrl = (url: string): string | null => {
  try {
    // Extract public ID from Cloudinary URL
    // Example: https://res.cloudinary.com/dfe7ue90j/image/upload/v1754816299/chat/files/ya4lmezling8rwjhn3bl.pdf
    const match = url.match(/\/upload\/[^\/]+\/(.+)$/);
    if (match) {
      // Remove file extension for public ID
      return match[1].replace(/\.[^/.]+$/, '');
    }
    return null;
  } catch (error) {
    console.error('Error extracting public ID:', error);
    return null;
  }
};

export const getSecureUrl = (url: string): string => {
  // Ensure URL uses HTTPS
  if (url.startsWith('http://')) {
    return url.replace('http://', 'https://');
  }
  return url;
};
