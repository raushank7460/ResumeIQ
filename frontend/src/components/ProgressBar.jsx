export default function ProgressBar({ label, score, sublabel }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-zinc-800 dark:text-zinc-200">{label}</span>
        <span className="font-semibold tabular-nums text-zinc-900 dark:text-white">
          {safeScore}/100
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div
          className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
          style={{ width: `${safeScore}%` }}
        />
      </div>
      {sublabel && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{sublabel}</p>
      )}
    </div>
  );
}
