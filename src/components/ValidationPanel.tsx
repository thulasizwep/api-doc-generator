"use client";

import { ValidationResult } from "@/lib/validation";

interface Props {
  result: ValidationResult;
}

export default function ValidationPanel({ result }: Props) {
  const { score, issues } = result;
  const errors = issues.filter((i) => i.level === "error").length;
  const warnings = issues.filter((i) => i.level === "warning").length;
  const infos = issues.filter((i) => i.level === "info").length;

  const scoreColor =
    score >= 90
      ? "text-green-600 dark:text-green-400"
      : score >= 70
      ? "text-yellow-600 dark:text-yellow-400"
      : "text-red-600 dark:text-red-400";

  const ringColor =
    score >= 90 ? "#16a34a" : score >= 70 ? "#ca8a04" : "#dc2626";

  return (
    <section className="mt-8 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          Quality Validation
        </h2>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className={`text-2xl font-bold ${scoreColor}`}>{score}</div>
            <div className="text-[10px] uppercase tracking-wide text-neutral-400">
              Score
            </div>
          </div>
          <svg width="48" height="48" viewBox="0 0 48 48" className="-rotate-90">
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="text-neutral-200 dark:text-neutral-800"
            />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke={ringColor}
              strokeWidth="4"
              strokeDasharray={`${(score / 100) * 125.6} 125.6`}
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      <div className="mb-3 flex gap-4 text-xs">
        <span className="text-red-600 dark:text-red-400">
          {errors} error{errors !== 1 ? "s" : ""}
        </span>
        <span className="text-yellow-600 dark:text-yellow-400">
          {warnings} warning{warnings !== 1 ? "s" : ""}
        </span>
        <span className="text-neutral-500">
          {infos} suggestion{infos !== 1 ? "s" : ""}
        </span>
      </div>

      {issues.length === 0 ? (
        <p className="text-sm text-green-600 dark:text-green-400">
          ✓ All checks passed. Your API config looks clean.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {issues.map((issue, i) => (
            <li
              key={i}
              className={`flex items-start gap-2 rounded-md px-3 py-2 text-xs ${
                issue.level === "error"
                  ? "bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300"
                  : issue.level === "warning"
                  ? "bg-yellow-50 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300"
                  : "bg-neutral-50 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400"
              }`}
            >
              <span className="mt-0.5 font-bold uppercase">
                {issue.level === "error" ? "✕" : issue.level === "warning" ? "⚠" : "ℹ"}
              </span>
              <span>{issue.message}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}