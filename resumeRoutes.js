const { scoreResume } = require('./aiService');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');
const express = require('express');
const multer = require('multer');
const path = require('path');
const pool = require('./db');
const authMiddleware = require('./authMiddleware');

const router = express.Router();

// tell multer where to save files and what to name them
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // save into the uploads folder we created
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName); // e.g. 1721539200-resume.pdf, avoids overwriting files with the same name
  }
});

// only allow pdf and docx files
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.pdf', '.docx'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and DOCX files are allowed'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

// POST /api/resume/upload
async function extractTextFromFile(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase();

  if (ext === '.pdf') {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text.replace(/\u0000/g, '');
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value.replace(/\u0000/g, '');
  }

  return '';
}
router.post('/upload', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { target_role } = req.body;
    const userId = req.user.userId;

    const extractedText = await extractTextFromFile(req.file.path, req.file.originalname);

    // NEW: send extracted text to Groq for scoring
    const aiResult = await scoreResume(extractedText, target_role);

    const result = await pool.query(
      `INSERT INTO resumes (user_id, file_name, file_path, target_role, extracted_text, ats_strength, strength_score, strength_reasons)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, file_name, target_role, ats_strength, strength_score, strength_reasons, created_at`,
      [
        userId,
        req.file.originalname,
        req.file.path,
        target_role,
        extractedText,
        aiResult.strength,
        aiResult.score,
        JSON.stringify(aiResult.reasons)
      ]
    );

    res.status(201).json({
      message: 'Resume uploaded and analyzed successfully',
      resume: result.rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong', error: err.message });
  }
});

module.exports = router;