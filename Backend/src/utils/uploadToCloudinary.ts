import cloudinary from "../config/cloudinary";

export const uploadToCloudinary = async (fileBuffer: Buffer, folder = 'uploads') => {
  return await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto', // automatically detects pdf, doc, image, etc.
        type: 'upload',        // makes file publicly accessible
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};
