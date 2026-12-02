import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 transition-colors duration-200">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="max-w-sm">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white">
                <FileText className="h-3.5 w-3.5" />
              </span>
              <span>CareerFit</span>
            </Link>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              AI-powered resume analysis to help you improve your resume quality.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            <Link to="/" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
              Home
            </Link>
            <Link
              to="/analyze"
              className="hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
              Analyze Resume
            </Link>
            <Link
              to="/privacy"
              className="hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
          Copyright &copy; 2026 CareerFit. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
