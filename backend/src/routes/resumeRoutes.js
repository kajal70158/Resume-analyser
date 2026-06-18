import express from 'express';
import multer from 'multer';
import {
  uploadResume,
  getAllResumes,
  getResumeById,
  deleteResume,
  matchJobDescription,
  getResumeSpellcheck,
  generateCoverLetter
} from '../controllers/resumeController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Configure multer in-memory storage (accept any file type, limit to 10MB)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
  // File type validation is removed to support universal file uploads as requested.
});

// All routes in this router require authentication
router.use(auth);

// Routes
router.post('/upload', upload.single('resume'), uploadResume);
router.get('/', getAllResumes);
router.get('/:id', getResumeById);
router.delete('/:id', deleteResume);
router.post('/:id/match', matchJobDescription);
router.get('/:id/spellcheck', getResumeSpellcheck);
router.post('/:id/coverletter', generateCoverLetter);

export default router;
