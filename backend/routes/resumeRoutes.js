const express = require('express');
const {
  analyzeResume,
  getResumeHistory,
  getResumeById,
  deleteResume,
  chatWithResumeAI,
} = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.post('/analyze', uploadResume.single('resume'), analyzeResume);
router.post('/chat', chatWithResumeAI);
router.get('/history', getResumeHistory);
router.get('/:id', getResumeById);
router.delete('/:id', deleteResume);

module.exports = router;
