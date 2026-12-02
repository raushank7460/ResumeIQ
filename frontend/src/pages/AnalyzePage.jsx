import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Loader2, Upload, X } from 'lucide-react';
import { analyzeResumeFile } from '../services/resumeService';
import { formatFileSize, getApiErrorMessage } from '../utils/formatters';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

export default function AnalyzePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  const validateAndSelectFile = (selectedFile) => {
    setError('');
    if (!selectedFile) return;

    const lowerName = selectedFile.name.toLowerCase();
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

    if (!hasValidExt) {
      setFile(null);
      setError('Invalid file format. Please upload a PDF (.pdf) or Word (.docx) file.');
      return;
    }

    if (selectedFile.size === 0) {
      setFile(null);
      setError('The selected file appears to be empty.');
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setError('File size exceeds the 5 MB limit. Please upload a smaller file.');
      return;
    }

    setFile(selectedFile);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    validateAndSelectFile(selected);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!analyzing) setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (analyzing) return;

    const droppedFile = e.dataTransfer.files?.[0];
    validateAndSelectFile(droppedFile);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select a PDF or DOCX resume before analyzing.');
      return;
    }

    setError('');
    setAnalyzing(true);

    try {
      const data = await analyzeResumeFile(file);
      navigate(`/results/${data.analysis._id}`);
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Unable to analyze resume right now. Please try again.')
      );
      setAnalyzing(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          Analyze Your Resume
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Upload your resume in PDF or DOCX format to receive an AI quality review and estimated ATS
          score.
        </p>
      </div>

      <div className="mt-8 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !analyzing && fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !analyzing) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
              : 'border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-600'
          } ${analyzing ? 'pointer-events-none opacity-60' : ''}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <Upload className="h-5 w-5" />
          </div>
          <p className="mt-4 text-sm font-medium text-zinc-900 dark:text-white">
            Drag and drop your resume here, or click to browse
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Supported formats: PDF, DOCX (max 5 MB)
          </p>
        </div>

        {file && (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex min-w-0 items-center gap-3">
              <FileText className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">
                  {file.name}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {formatFileSize(file.size)}
                </p>
              </div>
            </div>
            {!analyzing && (
              <button
                type="button"
                onClick={handleRemoveFile}
                aria-label="Remove uploaded file"
                className="ml-3 rounded-md p-1.5 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </div>
        )}

        {analyzing && (
          <div className="mt-5 flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
            <span>
              Extracting text and analyzing your resume with AI. This usually takes a few seconds...
            </span>
          </div>
        )}

        <div className="mt-6">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!file || analyzing}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            {analyzing && <Loader2 className="h-4 w-4 animate-spin" />}
            {analyzing ? 'Analyzing Resume...' : 'Analyze Resume'}
          </button>
        </div>
      </div>
    </div>
  );
}
