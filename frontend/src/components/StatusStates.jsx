import React from "react";
import { Loader2, AlertTriangle, RefreshCw } from "lucide-react";

/**
 * Full-panel loading state with an accessible live region so screen
 * readers announce when content is loading.
 */
export function LoadingState({ label = "Loading..." }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-16 text-center animate-fade-in"
    >
      <Loader2 className="h-7 w-7 animate-spin text-blue-700" aria-hidden="true" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}

/**
 * Error state with a retry action. Announced to assistive tech via
 * role="alert" since it represents something that needs attention.
 */
export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-red-50 py-12 text-center animate-fade-in"
    >
      <AlertTriangle className="h-7 w-7 text-red-500" aria-hidden="true" />
      <p className="max-w-sm text-sm font-medium text-red-700">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}

/**
 * Skeleton placeholder card — used while dashboard/cards data is loading,
 * so layout doesn't jump once real content arrives.
 */
export function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="h-12 w-12 rounded-xl bg-slate-200" />
      <div className="mt-5 h-4 w-3/4 rounded bg-slate-200" />
      <div className="mt-3 h-3 w-full rounded bg-slate-100" />
      <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />
      <div className="mt-6 h-9 w-full rounded-lg bg-slate-200" />
    </div>
  );
}

/**
 * Inline button spinner — used inside buttons during submit/async actions.
 */
export function ButtonSpinner({ className = "h-4 w-4" }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />;
}
