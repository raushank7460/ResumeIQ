import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileSearch,
  FileUp,
  Gauge,
  Lightbulb,
  SpellCheck,
  Target,
  Wrench,
} from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Upload Your Resume',
    description: 'Upload your PDF or DOCX resume.',
    icon: FileUp,
  },
  {
    step: '02',
    title: 'AI Analysis',
    description: 'AI analyzes your resume content and structure.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Get Your Report',
    description: 'Receive scores, feedback, and improvement suggestions.',
    icon: CheckCircle2,
  },
];

const FEATURES = [
  {
    title: 'AI Resume Analysis',
    description: 'Comprehensive section-by-section evaluation grounded in your actual resume content.',
    icon: FileSearch,
  },
  {
    title: 'ATS Compatibility Score',
    description: 'Estimated evaluation of headings, structure, readability, and formatting for ATS parsers.',
    icon: Target,
  },
  {
    title: 'Resume Quality Score',
    description: 'Clear 0–100 overall and section-wise scoring across summary, experience, projects, and more.',
    icon: Gauge,
  },
  {
    title: 'Skills Analysis',
    description: 'Review how clearly your technical and soft skills are presented and supported.',
    icon: Wrench,
  },
  {
    title: 'Grammar and Spelling Check',
    description: 'Identify typos, tense inconsistencies, and phrasing issues that weaken readability.',
    icon: SpellCheck,
  },
  {
    title: 'Improvement Suggestions',
    description: 'Specific, actionable recommendations to strengthen impact without fabricating content.',
    icon: Lightbulb,
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
            Analyze Your Resume with AI
          </h1>
          <p className="mt-5 text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
            Get instant AI-powered insights into your resume. Discover its strengths, identify
            weaknesses, and improve your ATS compatibility.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/analyze"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 transition-colors sm:w-auto"
            >
              Analyze My Resume
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex w-full items-center justify-center rounded-lg border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900 transition-colors sm:w-auto"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="border-t border-zinc-200 bg-zinc-50/70 py-16 dark:border-zinc-800 dark:bg-zinc-900/40 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
              Three straightforward steps to review your resume.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ step, title, description, icon: Icon }) => (
              <div
                key={step}
                className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold tracking-wider text-zinc-400 dark:text-zinc-500">
                    STEP {step}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-zinc-200 py-16 dark:border-zinc-800 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
              Core Resume Analysis Features
            </h2>
            <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
              Focused insights designed purely to improve your resume.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ title, description, icon: Icon }) => (
              <div
                key={title}
                className="rounded-xl border border-zinc-200 bg-white p-6 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 transition-colors"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call-to-Action Section */}
      <section className="border-t border-zinc-200 bg-zinc-50/70 py-16 dark:border-zinc-800 dark:bg-zinc-900/40 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            Ready to Improve Your Resume?
          </h2>
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
            Upload your PDF or DOCX resume to receive structured scores and actionable feedback.
          </p>
          <div className="mt-7">
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Analyze Resume
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
