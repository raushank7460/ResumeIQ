const createError = require('./createError');

const SECTION_KEYS = [
  'summary',
  'skills',
  'education',
  'experience',
  'projects',
  'certifications',
  'formatting',
];

const ATS_KEYS = [
  'structure',
  'headings',
  'keywords',
  'readability',
  'consistency',
  'bulletPoints',
  'contactInfo',
  'tablesAndColumns',
];

const DETAIL_KEYS = [
  'professionalSummary',
  'technicalSkills',
  'softSkills',
  'education',
  'workExperience',
  'internshipExperience',
  'projects',
  'certifications',
  'achievements',
  'contactInformation',
  'grammarAndSpelling',
  'resumeFormatting',
];

const toScore = (val, name) => {
  const num = Number(val);
  if (!Number.isFinite(num)) {
    throw createError(`Invalid AI response: "${name}" must be a valid number.`, 502);
  }
  return Math.max(0, Math.min(100, Math.round(num)));
};

const toStringList = (val) =>
  Array.isArray(val) ? val.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean) : [];

const extractJsonFromText = (rawText) => {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw createError('AI service returned an empty response.', 502);
  }

  const fenceMatch = rawText.trim().match(/```(?:json)?\s*([\s\S]*?)```/i);
  const cleaned = fenceMatch ? fenceMatch[1].trim() : rawText.trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        // Fall through
      }
    }
    throw createError('AI service returned malformed JSON. Please try again.', 502);
  }
};

const validateResumeAnalysis = (payload) => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw createError('Invalid AI analysis structure.', 502);
  }

  if (!payload.sectionScores || typeof payload.sectionScores !== 'object') {
    throw createError('Invalid AI response: missing sectionScores.', 502);
  }

  const overallScore = toScore(payload.overallScore, 'overallScore');
  const atsScore = toScore(payload.atsScore, 'atsScore');

  const sectionScores = Object.fromEntries(
    SECTION_KEYS.map((key) => [key, toScore(payload.sectionScores[key], `sectionScores.${key}`)])
  );

  const rawAts = payload.atsDetails || {};
  const atsDetails = {
    notes: toStringList(rawAts.notes),
    ...Object.fromEntries(
      ATS_KEYS.map((key) => [
        key,
        rawAts[key] !== undefined ? toScore(rawAts[key], `atsDetails.${key}`) : atsScore,
      ])
    ),
  };

  const rawDetails = payload.detailedAnalysis || {};
  const detailedAnalysis = Object.fromEntries(
    DETAIL_KEYS.map((key) => [
      key,
      typeof rawDetails[key] === 'string' && rawDetails[key].trim()
        ? rawDetails[key].trim()
        : 'Not prominently detected in the uploaded resume.',
    ])
  );

  const strengths = toStringList(payload.strengths);
  const weaknesses = toStringList(payload.weaknesses);
  const missingInformation = toStringList(payload.missingInformation);
  const grammarIssues = toStringList(payload.grammarIssues);
  const recommendations = toStringList(payload.recommendations);

  if (!strengths.length && !weaknesses.length && !recommendations.length) {
    throw createError('AI response did not include sufficient actionable feedback.', 502);
  }

  return {
    overallScore,
    atsScore,
    sectionScores,
    detailedAnalysis,
    atsDetails,
    strengths,
    weaknesses,
    missingInformation,
    grammarIssues,
    recommendations,
  };
};

module.exports = { extractJsonFromText, validateResumeAnalysis };
