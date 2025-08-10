import cloudinary from "../config/cloudinary";

export const uploadToCloudinary = async (fileBuffer: Buffer, folder = 'uploads', resourceType: 'auto' | 'image' | 'video' | 'raw' = 'auto') => {
  return await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType, // use specified resource type or auto-detect
        access_mode: 'public', // makes file publicly accessible
        type: 'upload',        // upload type
        format: 'auto',        // preserve original format
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};
