const mongoose = require('mongoose');
const Resume = require('../models/Resume');
const { extractResumeText } = require('../utils/resumeParser');
const { analyzeResumeWithAI, chatWithAI } = require('../utils/aiService');

const analyzeResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF or DOCX resume file.' });
    }

    const resumeText = await extractResumeText(req.file);
    const analysisResult = await analyzeResumeWithAI({
      resumeText,
      fileName: req.file.originalname,
    });

    const analysis = await Resume.create({
      userId: req.user._id,
      originalFileName: req.file.originalname,
      fileSize: req.file.size || 0,
      ...analysisResult,
    });

    return res.status(201).json({
      success: true,
      message: 'Resume analyzed successfully.',
      analysis,
    });
  } catch (err) {
    return next(err);
  }
};

const getResumeHistory = async (req, res, next) => {
  try {
    const history = await Resume.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('originalFileName fileSize overallScore atsScore sectionScores createdAt');

    return res.status(200).json({
      success: true,
      totalAnalyzed: history.length,
      latestScore: history.length > 0 ? history[0].overallScore : null,
      history,
    });
  } catch (err) {
    return next(err);
  }
};

const getResumeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid resume analysis ID.' });
    }

    const analysis = await Resume.findOne({ _id: id, userId: req.user._id });
    if (!analysis) {
      return res.status(404).json({ success: false, message: 'Resume analysis not found.' });
    }

    return res.status(200).json({ success: true, analysis });
  } catch (err) {
    return next(err);
  }
};

const deleteResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid resume analysis ID.' });
    }

    const deleted = await Resume.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Resume analysis not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Analysis deleted successfully.',
      deletedId: id,
    });
  } catch (err) {
    return next(err);
  }
};

const chatWithResumeAI = async (req, res, next) => {
  try {
    const { message, resumeId, history } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    if (message.trim().length > 1000) {
      return res.status(400).json({ success: false, message: 'Message cannot exceed 1000 characters.' });
    }

    let resumeContext = null;
    if (resumeId && mongoose.Types.ObjectId.isValid(resumeId)) {
      resumeContext = await Resume.findOne({ _id: resumeId, userId: req.user._id });
    }

    const reply = await chatWithAI({ message, resumeContext, history });

    return res.status(200).json({ success: true, reply });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  analyzeResume,
  getResumeHistory,
  getResumeById,
  deleteResume,
  chatWithResumeAI,
};
