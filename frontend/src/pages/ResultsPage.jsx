import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Info,
  Lightbulb,
  Loader2,
  Plus,
  SpellCheck,
  XCircle,
} from 'lucide-react';
import { getResumeAnalysisById } from '../services/resumeService';
import { formatDate, getApiErrorMessage, getScoreBadgeText } from '../utils/formatters';
import ProgressBar from '../components/ProgressBar';

const SECTION_LABELS = [
  { key: 'summary', label: 'Summary' },
  { key: 'skills', label: 'Skills' },
  { key: 'education', label: 'Education' },
  { key: 'experience', label: 'Experience' },
  { key: 'projects', label: 'Projects' },
  { key: 'certifications', label: 'Certifications' },
  { key: 'formatting', label: 'Formatting' },
];

const ATS_CRITERIA_LABELS = [
  { key: 'structure', label: 'ATS-Friendly Structure' },
  { key: 'headings', label: 'Standard Section Headings' },
  { key: 'keywords', label: 'Keyword Usage' },
  { key: 'readability', label: 'Readability' },
  { key: 'consistency', label: 'Formatting Consistency' },
  { key: 'bulletPoints', label: 'Bullet Point Structure' },
  { key: 'contactInfo', label: 'Contact Information' },
  { key: 'tablesAndColumns', label: 'Tables & Columns Compatibility' },
];

const DETAILED_LABELS = [
  { key: 'professionalSummary', label: 'Professional Summary' },
  { key: 'technicalSkills', label: 'Technical Skills' },
  { key: 'softSkills', label: 'Soft Skills' },
  { key: 'education', label: 'Education' },
  { key: 'workExperience', label: 'Work Experience' },
  { key: 'internshipExperience', label: 'Internship Experience' },
  { key: 'projects', label: 'Projects' },
  { key: 'certifications', label: 'Certifications' },
  { key: 'achievements', label: 'Achievements' },
  { key: 'contactInformation', label: 'Contact Information' },
  { key: 'grammarAndSpelling', label: 'Grammar & Spelling' },
  { key: 'resumeFormatting', label: 'Resume Formatting' },
];

function FeedbackCard({ title, items, icon: Icon, emptyMessage }) {
  const list = Array.isArray(items) ? items : [];

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center gap-2.5">
        <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <h2 className="text-base font-semibold text-zinc-900 dark:text-white">{title}</h2>
      </div>
      {list.length > 0 ? (
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          {list.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">{emptyMessage}</p>
      )}
    </div>
  );
}

export default function ResultsPage() {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadAnalysis = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getResumeAnalysisById(id);
        if (active) {
          setAnalysis(data.analysis);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Could not load this resume analysis report.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAnalysis();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm text-zinc-600 dark:text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" />
          <span>Loading analysis report...</span>
        </div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/50 dark:bg-red-950/40">
          <p className="text-sm font-medium text-red-700 dark:text-red-300">
            {error || 'Analysis report not found.'}
          </p>
          <Link
            to="/dashboard"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Top Action Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <Link
          to="/analyze"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Analyze Another Resume
        </Link>
      </div>

      {/* Top Section: Metadata & Primary Scores */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-white break-all">
                {analysis.originalFileName}
              </h1>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Analyzed on {formatDate(analysis.createdAt)}
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
            Rating: {getScoreBadgeText(analysis.overallScore)}
          </span>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <ProgressBar
              label="Overall Resume Score"
              score={analysis.overallScore}
              sublabel="Combined quality score across content, clarity, and structure."
            />
          </div>
          <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <ProgressBar
              label="ATS Compatibility Score"
              score={analysis.atsScore}
              sublabel="Estimated evaluation of ATS parsing and formatting compatibility."
            />
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
          <span>
            Note: The ATS Compatibility Score is an estimated evaluation based on standard resume
            structure, headings, keyword usage, and readability — not a guarantee of selection.
          </span>
        </div>
      </div>

      {/* Resume Score Section */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            Resume Section Scores
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Individual scores across key resume sections.
          </p>
          <div className="mt-5 space-y-4">
            {SECTION_LABELS.map(({ key, label }) => (
              <ProgressBar
                key={key}
                label={label}
                score={analysis.sectionScores?.[key] ?? 0}
              />
            ))}
          </div>
        </div>

        {/* ATS Compatibility Breakdown */}
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            ATS Compatibility Breakdown
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Estimated evaluation across core ATS parsing factors.
          </p>
          <div className="mt-5 space-y-4">
            {ATS_CRITERIA_LABELS.map(({ key, label }) => (
              <ProgressBar
                key={key}
                label={label}
                score={analysis.atsDetails?.[key] ?? analysis.atsScore}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Feedback Cards */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <FeedbackCard
          title="Strengths"
          items={analysis.strengths}
          icon={CheckCircle2}
          emptyMessage="No specific strengths recorded."
        />
        <FeedbackCard
          title="Weaknesses"
          items={analysis.weaknesses}
          icon={XCircle}
          emptyMessage="No major weaknesses identified."
        />
        <FeedbackCard
          title="Missing Information"
          items={analysis.missingInformation}
          icon={AlertCircle}
          emptyMessage="No critical missing sections detected."
        />
        <FeedbackCard
          title="Grammar & Spelling Issues"
          items={analysis.grammarIssues}
          icon={SpellCheck}
          emptyMessage="No grammar or spelling issues detected."
        />
      </div>

      {/* Improvement Suggestions */}
      <div className="mt-6">
        <FeedbackCard
          title="Improvement Suggestions"
          items={analysis.recommendations}
          icon={Lightbulb}
          emptyMessage="No additional recommendations."
        />
      </div>

      {/* Section-by-Section Observations */}
      {analysis.detailedAnalysis && (
        <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            Section-by-Section Analysis
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {DETAILED_LABELS.map(({ key, label }) => (
              <div
                key={key}
                className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  {label}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {analysis.detailedAnalysis[key] || 'No details available.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
