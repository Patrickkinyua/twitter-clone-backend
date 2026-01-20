import express from 'express';
import { protectedRoute } from './ProtectedRoute.js';
import multer from 'multer';
import { uploadFile, uploadMultipleFiles, deleteFile } from '../controllers/upload.controller.js';

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    // Accept images and common document formats
    const allowedTypes = /jpeg|jpg|png|gif|webp|pdf|mp4|mov/;
    const mimetype = allowedTypes.test(file.mimetype);
    const extname = allowedTypes.test(file.originalname.toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, PDFs, and videos are allowed.'));
    }
  },
});

// Single file upload
router.post('/single', protectedRoute, upload.single('file'), uploadFile);

// Multiple files upload
router.post('/multiple', protectedRoute, upload.array('files', 5), uploadMultipleFiles);

// Delete file
router.delete('/:public_id', protectedRoute, deleteFile);

export default router;
