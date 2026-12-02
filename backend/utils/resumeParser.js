const path = require('path');
const mammoth = require('mammoth');
const pdfParse = require('pdf-parse/lib/pdf-parse');
const createError = require('./createError');

const normalizeText = (text) =>
  String(text || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const extractResumeText = async (file) => {
  if (!file?.buffer?.length) {
    throw createError('Uploaded resume file is empty.', 400);
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  let rawText = '';

  try {
    if (ext === '.pdf') {
      const data = await pdfParse(file.buffer);
      rawText = data?.text || '';
    } else if (ext === '.docx') {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      rawText = result?.value || '';
    } else {
      throw createError('Unsupported file format. Only PDF and DOCX files are allowed.', 400);
    }
  } catch (err) {
    if (err.statusCode) throw err;
    throw createError('Failed to parse the resume. Ensure it is a valid PDF or DOCX file.', 400);
  }

  const cleanedText = normalizeText(rawText);
  if (cleanedText.length < 40) {
    throw createError(
      'Could not extract enough readable text. Please upload a text-based PDF or DOCX file.',
      400
    );
  }

  return cleanedText.slice(0, 30000);
};

module.exports = { extractResumeText };
