const express = require('express');
const {
  analyzeResume,
  getResumeHistory,
  getResumeById,
  deleteResume,
} = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.post('/analyze', uploadResume.single('resume'), analyzeResume);
router.get('/history', getResumeHistory);
router.get('/:id', getResumeById);
router.delete('/:id', deleteResume);

module.exports = router;
