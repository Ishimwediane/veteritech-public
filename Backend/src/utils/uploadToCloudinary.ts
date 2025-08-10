import cloudinary from "../config/cloudinary";

export const uploadToCloudinary = async (fileBuffer: Buffer, folder = 'uploads') => {
  return await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto', // automatically detects pdf, doc, image, etc.
        access_mode: 'public', // makes file publicly accessible
        type: 'upload',        // upload type
        flags: 'attachment',   // forces download instead of display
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
