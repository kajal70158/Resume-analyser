import Resume from '../models/resume.js';
import { parseResumeFile } from '../services/parserService.js';
import { analyzeResumeText } from '../services/aiService.js';
import { auditTextSpelling } from '../services/spellCheckService.js';
import { generateCoverLetterText } from '../services/coverLetterService.js';

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileBuffer = req.file.buffer;
    const mimeType = req.file.mimetype;
    const originalName = req.file.originalname;
    const userId = req.user.id; // From auth middleware

    console.log(`📂 Processing upload for user ${userId}: ${originalName} (${mimeType})`);

    // 1. Parse text from document (supports universal uploader)
    const extractedText = await parseResumeFile(fileBuffer, mimeType);
    
    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract text from the file. Please check file format.' });
    }

    // 2. Perform AI / rule-based analysis
    const analysisResults = await analyzeResumeText(extractedText);

    // 3. Save to database bound to user
    const newResume = await Resume.create({
      userId,
      name: originalName,
      text: extractedText,
      score: analysisResults.score,
      metrics: analysisResults.metrics,
      analysis: analysisResults.analysis,
      skills: analysisResults.skills,
      jdKeywordsMatch: analysisResults.jdKeywordsMatch
    });

    console.log(`💾 Saved analysis results for user ${userId}. ID: ${newResume._id}`);

    return res.status(201).json(newResume);
  } catch (error) {
    console.error('❌ Error uploading resume:', error);
    return res.status(500).json({ error: error.message || 'Server error during upload' });
  }
};

export const getAllResumes = async (req, res) => {
  try {
    const userId = req.user.id; // Only fetch resumes belonging to current user
    const resumes = await Resume.find({ userId });
    return res.status(200).json(resumes);
  } catch (error) {
    console.error('❌ Error fetching resumes:', error);
    return res.status(500).json({ error: 'Server error fetching resumes list' });
  }
};

export const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Protect resource access
    if (resume.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You do not own this resume.' });
    }

    return res.status(200).json(resume);
  } catch (error) {
    console.error('❌ Error fetching resume by id:', error);
    return res.status(500).json({ error: 'Server error fetching resume details' });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Protect resource access
    if (resume.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You do not own this resume.' });
    }

    await Resume.findByIdAndDelete(req.params.id);
    console.log(`🗑️ Deleted resume ID: ${req.params.id}`);
    return res.status(200).json({ message: 'Resume deleted successfully', id: req.params.id });
  } catch (error) {
    console.error('❌ Error deleting resume:', error);
    return res.status(500).json({ error: 'Server error deleting resume' });
  }
};

export const matchJobDescription = async (req, res) => {
  try {
    const { id } = req.params;
    const { jobDescription } = req.body;

    if (!jobDescription || jobDescription.trim().length === 0) {
      return res.status(400).json({ error: 'Job description text is required' });
    }

    const resume = await Resume.findById(id);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Protect resource access
    if (resume.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You do not own this resume.' });
    }

    console.log(`🎯 Matching resume ID ${id} against Job Description...`);

    // Perform analysis with the job description
    const analysisResults = await analyzeResumeText(resume.text, jobDescription);

    // Update resume in database with new JD matching metrics
    const updatedResume = await Resume.findByIdAndUpdate(id, {
      'metrics.jdMatch': analysisResults.metrics.jdMatch,
      jdKeywordsMatch: analysisResults.jdKeywordsMatch,
      'analysis.improvements': analysisResults.analysis.improvements
    });

    return res.status(200).json({
      _id: id,
      name: resume.name,
      jdMatch: analysisResults.metrics.jdMatch,
      jdKeywordsMatch: analysisResults.jdKeywordsMatch,
      improvements: analysisResults.analysis.improvements
    });
  } catch (error) {
    console.error('❌ Error matching job description:', error);
    return res.status(500).json({ error: error.message || 'Server error matching job description' });
  }
};

export const getResumeSpellcheck = async (req, res) => {
  try {
    const { id } = req.params;
    const resume = await Resume.findById(id);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Protect resource access
    if (resume.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You do not own this resume.' });
    }

    console.log(`🔍 Auditing spelling & grammar for resume ID ${id}...`);
    const spellingIssues = await auditTextSpelling(resume.text);

    return res.status(200).json({
      _id: id,
      name: resume.name,
      issues: spellingIssues
    });
  } catch (error) {
    console.error('❌ Error during spelling audit:', error);
    return res.status(500).json({ error: error.message || 'Server error running spellcheck' });
  }
};

export const generateCoverLetter = async (req, res) => {
  try {
    const { id } = req.params;
    const { company, role } = req.body;

    const resume = await Resume.findById(id);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Protect resource access
    if (resume.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied. You do not own this resume.' });
    }

    console.log(`✉️ Generating Cover Letter for resume ID ${id}...`);
    const coverLetter = await generateCoverLetterText(resume.text, company, role);

    return res.status(200).json({
      _id: id,
      name: resume.name,
      coverLetter
    });
  } catch (error) {
    console.error('❌ Error generating cover letter:', error);
    return res.status(500).json({ error: error.message || 'Server error generating cover letter' });
  }
};
