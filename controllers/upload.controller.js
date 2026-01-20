import cloudinary from './config/cloudinary.config.js';
import { Readable } from 'stream';

// Convert buffer to stream for Cloudinary
const bufferToStream = (buffer) => {
  const stream = new Readable();
  stream.push(buffer);
  stream.push(null);
  return stream;
};

// Upload single file to Cloudinary
export const uploadFile = async (req, res) => {
  try {
    if (!req.file && !req.body.file) {
      return res.status(400).json({ message: 'No file provided' });
    }

    // Handle buffer from multer or base64 from frontend
    let fileBuffer;
    if (req.file) {
      // File from multer
      fileBuffer = req.file.buffer;
    } else if (req.body.file) {
      // Base64 from frontend
      fileBuffer = Buffer.from(req.body.file.split(',')[1] || req.body.file, 'base64');
    }

    // Upload to Cloudinary
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'auto', // auto-detect image, video, raw
        folder: 'campusconnect', // folder in Cloudinary
        allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf', 'mp4', 'mov'],
        max_file_size: 10 * 1024 * 1024, // 10MB max
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return res.status(500).json({ 
            message: 'File upload failed',
            error: error.message 
          });
        }

        res.status(200).json({
          message: 'File uploaded successfully',
          url: result.secure_url,
          public_id: result.public_id,
          format: result.format,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
        });
      }
    );

    // Pipe buffer to upload stream
    bufferToStream(fileBuffer).pipe(uploadStream);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Server error during file upload' });
  }
};

// Upload multiple files
export const uploadMultipleFiles = async (req, res) => {
  try {
    const files = req.files || [];
    
    if (files.length === 0 && (!req.body.files || req.body.files.length === 0)) {
      return res.status(400).json({ message: 'No files provided' });
    }

    const uploadPromises = [];
    const fileBuffers = [];

    // Process multer files
    if (files.length > 0) {
      files.forEach((file) => {
        fileBuffers.push(file.buffer);
      });
    } else if (req.body.files && req.body.files.length > 0) {
      // Process base64 files from frontend
      req.body.files.forEach((fileData) => {
        const buffer = Buffer.from(fileData.split(',')[1] || fileData, 'base64');
        fileBuffers.push(buffer);
      });
    }

    // Upload all files in parallel
    for (const buffer of fileBuffers) {
      const uploadPromise = new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'auto',
            folder: 'campusconnect',
            allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf', 'mp4', 'mov'],
            max_file_size: 10 * 1024 * 1024,
          },
          (error, result) => {
            if (error) {
              reject(error);
            } else {
              resolve({
                url: result.secure_url,
                public_id: result.public_id,
                format: result.format,
                width: result.width,
                height: result.height,
                bytes: result.bytes,
              });
            }
          }
        );
        bufferToStream(buffer).pipe(uploadStream);
      });
      uploadPromises.push(uploadPromise);
    }

    const results = await Promise.all(uploadPromises);

    res.status(200).json({
      message: 'Files uploaded successfully',
      files: results,
    });
  } catch (error) {
    console.error('Multiple upload error:', error);
    res.status(500).json({ message: 'Server error during file upload' });
  }
};

// Delete file from Cloudinary
export const deleteFile = async (req, res) => {
  try {
    const { public_id } = req.params;

    if (!public_id) {
      return res.status(400).json({ message: 'Public ID is required' });
    }

    const result = await cloudinary.uploader.destroy(public_id);

    if (result.result === 'ok') {
      res.status(200).json({ message: 'File deleted successfully' });
    } else {
      res.status(404).json({ message: 'File not found' });
    }
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ message: 'Server error during file deletion' });
  }
};
