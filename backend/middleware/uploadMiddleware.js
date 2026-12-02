const path = require('path');
const multer = require('multer');
const createError = require('../utils/createError');

const ALLOWED_EXT = new Set(['.pdf', '.docx']);
const ALLOWED_MIME = new Set([
  'application/pdf',
  'application/x-pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const uploadResume = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();

    if (!ALLOWED_EXT.has(ext) || !ALLOWED_MIME.has(mime)) {
      return cb(createError('Invalid file type. Only PDF and DOCX files are supported.', 400), false);
    }

    return cb(null, true);
  },
});

module.exports = { uploadResume };
