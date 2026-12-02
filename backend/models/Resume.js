const mongoose = require('mongoose');

const scoreField = {
  type: Number,
  required: true,
  min: 0,
  max: 100,
};

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  originalFileName: {
    type: String,
    required: true,
    trim: true,
  },
  fileSize: {
    type: Number,
    default: 0,
  },
  overallScore: scoreField,
  atsScore: scoreField,
  sectionScores: {
    summary: scoreField,
    skills: scoreField,
    education: scoreField,
    experience: scoreField,
    projects: scoreField,
    certifications: scoreField,
    formatting: scoreField,
  },
  detailedAnalysis: {
    professionalSummary: { type: String, default: '' },
    technicalSkills: { type: String, default: '' },
    softSkills: { type: String, default: '' },
    education: { type: String, default: '' },
    workExperience: { type: String, default: '' },
    internshipExperience: { type: String, default: '' },
    projects: { type: String, default: '' },
    certifications: { type: String, default: '' },
    achievements: { type: String, default: '' },
    contactInformation: { type: String, default: '' },
    grammarAndSpelling: { type: String, default: '' },
    resumeFormatting: { type: String, default: '' },
  },
  atsDetails: {
    structure: scoreField,
    headings: scoreField,
    keywords: scoreField,
    readability: scoreField,
    consistency: scoreField,
    bulletPoints: scoreField,
    contactInfo: scoreField,
    tablesAndColumns: scoreField,
    notes: { type: [String], default: [] },
  },
  strengths: { type: [String], default: [] },
  weaknesses: { type: [String], default: [] },
  missingInformation: { type: [String], default: [] },
  grammarIssues: { type: [String], default: [] },
  recommendations: { type: [String], default: [] },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Resume', resumeSchema);
