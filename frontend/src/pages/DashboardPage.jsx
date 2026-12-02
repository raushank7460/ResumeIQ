import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileText, Loader2, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { deleteResumeAnalysis, getResumeHistory } from '../services/resumeService';
import { formatDate, getApiErrorMessage } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [totalAnalyzed, setTotalAnalyzed] = useState(0);
  const [latestScore, setLatestScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getResumeHistory();
      setHistory(data.history || []);
      setTotalAnalyzed(data.totalAnalyzed ?? (data.history?.length || 0));
      setLatestScore(data.latestScore ?? null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your analysis history.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = async (id) => {
    setError('');
    setDeletingId(id);
    try {
      await deleteResumeAnalysis(id);
      const updated = history.filter((item) => item._id !== id);
      setHistory(updated);
      setTotalAnalyzed(updated.length);
      setLatestScore(updated.length > 0 ? updated[0].overallScore : null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete analysis report.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            Welcome back, {user?.name || 'User'}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Review your recent resume analysis reports or upload a new resume.
          </p>
        </div>

        <Link
          to="/analyze"
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Analyze New Resume
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Total Resumes Analyzed
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-zinc-900 dark:text-white">
            {totalAnalyzed}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Latest Resume Score
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-zinc-900 dark:text-white">
            {latestScore !== null ? `${latestScore}/100` : '—'}
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Recent Analysis History */}
      <div className="mt-8 rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            Recent Analysis History
          </h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-sm text-zinc-500 dark:text-zinc-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" />
            Loading history...
          </div>
        ) : history.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <FileText className="mx-auto h-8 w-8 text-zinc-400 dark:text-zinc-600" />
            <p className="mt-3 text-sm font-medium text-zinc-900 dark:text-white">
              No resume analyses yet
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Upload your first PDF or DOCX resume to see detailed scores and feedback.
            </p>
            <Link
              to="/analyze"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Analyze Resume
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {history.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 px-6 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-950/50 sm:flex-row sm:items-center transition-colors"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <Link
                      to={`/results/${item._id}`}
                      className="block truncate text-sm font-medium text-zinc-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                    >
                      {item.originalFileName}
                    </Link>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <div className="flex items-center gap-4 text-xs">
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400">Overall: </span>
                      <span className="font-semibold text-zinc-900 dark:text-white">
                        {item.overallScore}/100
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400">ATS: </span>
                      <span className="font-semibold text-zinc-900 dark:text-white">
                        {item.atsScore}/100
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/results/${item._id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      disabled={deletingId === item._id}
                      aria-label={`Delete ${item.originalFileName}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-zinc-700 dark:text-red-400 dark:hover:bg-red-950/40 transition-colors"
                    >
                      {deletingId === item._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
