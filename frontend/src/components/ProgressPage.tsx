import { useEffect, useState } from "react";
import { api, type BatchStatus } from "../lib/api";

interface ProgressPageProps {
  batchId: string;
  totalEmails: number;
  emails: string[];
  subject: string;
  skippedEmails: string[];
  onComplete: () => void;
  onBack: () => void;
  onRetry: (failedEmails: string[]) => void;
}

export function ProgressPage({
  batchId,
  totalEmails,
  emails,
  subject,
  skippedEmails,
  onComplete,
  onBack,
  onRetry,
}: ProgressPageProps) {
  const [status, setStatus] = useState<BatchStatus | null>(null);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const interval = setInterval(async () => {
      const data = await api.getBatchStatus(batchId);
      if (data) {
        setStatus(data);
        if (data.pending === 0) {
          setIsComplete(true);
          clearInterval(interval);
        }
      }
    }, 2000);

    // Initial fetch
    api.getBatchStatus(batchId).then(setStatus);

    return () => clearInterval(interval);
  }, [batchId]);

  const sent = status?.sent || 0;
  const failed = status?.failed || 0;
  const pending = status?.pending || totalEmails;
  const progress = ((sent + failed) / totalEmails) * 100;

  // Find current sending email
  const currentIndex = sent + failed;
  const currentEmail = emails[currentIndex];
  const nextEmail = emails[currentIndex + 1];

  // Get failed emails
  const failedEmails =
    status?.emails
      .filter((e) => e.status === "failed")
      .map((e) => ({ recipient: e.recipient, error: e.error })) || [];

  if (isComplete) {
    const skippedCount = skippedEmails.length;
    const sentEmails = status?.emails.filter((e) => e.status === "sent") || [];
    const failedEmailsList =
      status?.emails.filter((e) => e.status === "failed") || [];

    return (
      <div className="h-screen bg-gray-950 flex items-center justify-center p-6 overflow-y-auto">
        <div className="max-w-2xl w-full py-10">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-20 h-20 mx-auto bg-linear-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center shadow-2xl shadow-violet-500/30 mb-6">
              <svg
                className="w-10 h-10 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Campaign Complete
            </h1>
            <p className="text-gray-400">Subject: &quot;{subject}&quot;</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-3 mb-8">
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-4 text-center">
              <div className="text-2xl font-bold text-white mb-1">
                {totalEmails + skippedCount}
              </div>
              <div className="text-gray-500 text-xs font-medium uppercase tracking-wide">
                Total
              </div>
            </div>
            <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4 text-center">
              <div className="text-2xl font-bold text-green-400 mb-1">
                {sent}
              </div>
              <div className="text-green-500/60 text-xs font-medium uppercase tracking-wide">
                Sent
              </div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-center">
              <div className="text-2xl font-bold text-amber-400 mb-1">
                {skippedCount}
              </div>
              <div className="text-amber-500/60 text-xs font-medium uppercase tracking-wide">
                Skipped
              </div>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-center">
              <div className="text-2xl font-bold text-red-400 mb-1">
                {failed}
              </div>
              <div className="text-red-500/60 text-xs font-medium uppercase tracking-wide">
                Failed
              </div>
            </div>
          </div>

          {/* Detailed Results */}
          <div className="bg-gray-900/50 border border-gray-800/60 rounded-2xl overflow-hidden mb-8">
            {/* Sent Emails */}
            {sentEmails.length > 0 && (
              <div>
                <div className="flex items-center gap-2 px-5 py-3 bg-green-500/5 border-b border-gray-800/60">
                  <div className="w-5 h-5 bg-green-500/20 rounded-full flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-green-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <span className="text-green-400 text-sm font-semibold">
                    Sent ({sentEmails.length})
                  </span>
                </div>
                <div className="max-h-40 overflow-y-auto custom-scrollbar">
                  {sentEmails.map((item) => (
                    <div
                      key={item.recipient}
                      className="flex items-center gap-3 px-5 py-2.5 border-b border-gray-800/30 last:border-0"
                    >
                      <svg
                        className="w-3.5 h-3.5 text-green-500/60 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-gray-300 text-sm">
                        {item.recipient}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skipped Emails */}
            {skippedCount > 0 && (
              <div>
                <div className="flex items-center gap-2 px-5 py-3 bg-amber-500/5 border-b border-gray-800/60 border-t border-t-gray-800/60">
                  <div className="w-5 h-5 bg-amber-500/20 rounded-full flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-amber-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01"
                      />
                    </svg>
                  </div>
                  <span className="text-amber-400 text-sm font-semibold">
                    Skipped — Already Sent ({skippedCount})
                  </span>
                </div>
                <div className="max-h-40 overflow-y-auto custom-scrollbar">
                  {skippedEmails.map((email) => (
                    <div
                      key={email}
                      className="flex items-center gap-3 px-5 py-2.5 border-b border-gray-800/30 last:border-0"
                    >
                      <svg
                        className="w-3.5 h-3.5 text-amber-500/60 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                      <span className="text-gray-400 text-sm">{email}</span>
                      <span className="text-amber-500/50 text-xs ml-auto">
                        already in database
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Failed Emails */}
            {failedEmailsList.length > 0 && (
              <div>
                <div className="flex items-center gap-2 px-5 py-3 bg-red-500/5 border-b border-gray-800/60 border-t border-t-gray-800/60">
                  <div className="w-5 h-5 bg-red-500/20 rounded-full flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-red-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </div>
                  <span className="text-red-400 text-sm font-semibold">
                    Failed ({failedEmailsList.length})
                  </span>
                </div>
                <div className="max-h-40 overflow-y-auto custom-scrollbar">
                  {failedEmailsList.map((item) => (
                    <div
                      key={item.recipient}
                      className="flex items-center justify-between px-5 py-2.5 border-b border-gray-800/30 last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <svg
                          className="w-3.5 h-3.5 text-red-500/60 shrink-0"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                        <span className="text-red-300 text-sm">
                          {item.recipient}
                        </span>
                      </div>
                      {item.error && (
                        <span
                          className="text-red-500/50 text-xs max-w-48 truncate"
                          title={item.error}
                        >
                          {item.error}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            {failedEmails.length > 0 && (
              <button
                onClick={() => onRetry(failedEmails.map((e) => e.recipient))}
                className="w-full bg-linear-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700 text-white font-semibold py-4 px-8 rounded-2xl transition-all shadow-xl shadow-red-500/20 flex items-center justify-center gap-3 active:scale-95"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Retry {failedEmails.length} Failed Email
                {failedEmails.length !== 1 ? "s" : ""}
              </button>
            )}

            <button
              onClick={onComplete}
              className="w-full bg-linear-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white font-semibold py-4 px-8 rounded-2xl transition-all shadow-xl shadow-violet-500/20 flex items-center justify-center gap-3 active:scale-95"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
              Send More Emails
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors px-3 py-2 rounded-xl hover:bg-gray-800"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back
          </button>
          <div className="flex items-center gap-3 bg-gray-800/50 px-4 py-2 rounded-xl border border-gray-700/50">
            <div className="w-2 h-2 bg-violet-500 rounded-full animate-pulse shadow-lg shadow-violet-500/50"></div>
            <span className="text-violet-400 font-medium text-sm">
              Sending in progress...
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-10">
          {/* Progress Header */}
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-white mb-2">
              Sending Emails
            </h1>
            <p className="text-gray-400 text-sm mb-1">Subject: "{subject}"</p>
            <p className="text-gray-500">
              {sent + failed} of {totalEmails} emails processed
            </p>
          </div>

          {/* Progress Ring */}
          <div className="flex justify-center mb-10">
            <div className="relative w-52 h-52">
              <svg className="w-52 h-52 transform -rotate-90">
                <circle
                  cx="104"
                  cy="104"
                  r="94"
                  stroke="currentColor"
                  strokeWidth="14"
                  fill="none"
                  className="text-gray-800"
                />
                <circle
                  cx="104"
                  cy="104"
                  r="94"
                  stroke="url(#gradient-progress)"
                  strokeWidth="14"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={591}
                  strokeDashoffset={591 - (591 * progress) / 100}
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient
                    id="gradient-progress"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="50%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-bold text-white">
                  {Math.round(progress)}%
                </span>
                <span className="text-gray-400 text-sm mt-1">Complete</span>
              </div>
            </div>
          </div>

          {/* Current Status */}
          <div className="bg-gray-800/40 backdrop-blur-xl border border-gray-700/50 rounded-3xl p-6 mb-6">
            {currentEmail && (
              <div className="mb-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-3 h-3 bg-violet-500 rounded-full animate-pulse shadow-lg shadow-violet-500/50"></div>
                  <span className="text-violet-400 text-sm uppercase tracking-wide font-medium">
                    Currently Sending
                  </span>
                </div>
                <div className="text-white text-xl font-semibold pl-6">
                  {currentEmail}
                </div>
              </div>
            )}
            {nextEmail && (
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-3 h-3 bg-gray-600 rounded-full"></div>
                  <span className="text-gray-400 text-sm uppercase tracking-wide font-medium">
                    Up Next
                  </span>
                </div>
                <div className="text-gray-300 text-lg pl-6">{nextEmail}</div>
              </div>
            )}
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-800/40 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-5 text-center">
              <div className="text-3xl font-bold text-gray-300 mb-1">
                {pending}
              </div>
              <div className="text-gray-500 text-xs uppercase tracking-wide">
                Pending
              </div>
            </div>
            <div className="bg-violet-500/10 border border-violet-500/20 rounded-2xl p-5 text-center">
              <div className="text-3xl font-bold text-violet-400 mb-1">
                {sent}
              </div>
              <div className="text-violet-500/60 text-xs uppercase tracking-wide">
                Sent
              </div>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 text-center">
              <div className="text-3xl font-bold text-red-400 mb-1">
                {failed}
              </div>
              <div className="text-red-500/60 text-xs uppercase tracking-wide">
                Failed
              </div>
            </div>
          </div>

          {/* Email List */}
          <div className="bg-gray-800/40 backdrop-blur-xl border border-gray-700/50 rounded-3xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-700/50 flex items-center justify-between">
              <h3 className="text-gray-200 font-semibold">Recipients</h3>
              <span className="text-gray-500 text-sm">
                {emails.length} total
              </span>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {emails.map((email, index) => {
                const emailStatus = status?.emails.find(
                  (e) => e.recipient === email,
                );
                const isSent = emailStatus?.status === "sent";
                const isFailed = emailStatus?.status === "failed";
                const isCurrent = index === currentIndex;
                const isPending = !isSent && !isFailed && !isCurrent;

                return (
                  <div
                    key={email}
                    className={`flex items-center justify-between px-6 py-4 border-b border-gray-700/30 last:border-0 ${
                      isCurrent ? "bg-gray-800/50" : ""
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {isSent && (
                        <div className="w-7 h-7 bg-green-500/20 rounded-full flex items-center justify-center ring-1 ring-green-500/50">
                          <svg
                            className="w-4 h-4 text-green-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                      )}
                      {isFailed && (
                        <div className="w-7 h-7 bg-red-500/20 rounded-full flex items-center justify-center ring-1 ring-red-500/50">
                          <svg
                            className="w-4 h-4 text-red-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </div>
                      )}
                      {isCurrent && (
                        <div className="w-7 h-7 bg-violet-500 rounded-full flex items-center justify-center shadow-lg shadow-violet-500/50">
                          <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></div>
                        </div>
                      )}
                      {isPending && (
                        <div className="w-7 h-7 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700">
                          <div className="w-2.5 h-2.5 bg-gray-600 rounded-full"></div>
                        </div>
                      )}
                      <span
                        className={`font-medium ${
                          isSent
                            ? "text-green-300"
                            : isFailed
                              ? "text-red-400"
                              : isCurrent
                                ? "text-violet-400"
                                : "text-gray-500"
                        }`}
                      >
                        {email}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full ${
                        isSent
                          ? "text-green-400 bg-green-500/10 border border-green-500/20"
                          : isFailed
                            ? "text-red-400 bg-red-500/10 border border-red-500/20"
                            : isCurrent
                              ? "text-violet-400 bg-violet-500/10 border border-violet-500/20 animate-pulse"
                              : "text-gray-500 bg-gray-800 border border-gray-700"
                      }`}
                    >
                      {isSent
                        ? "Sent"
                        : isFailed
                          ? "Failed"
                          : isCurrent
                            ? "Sending..."
                            : "Waiting"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Info Note */}
          <div className="mt-6 bg-gray-900/50 border border-gray-700/50 rounded-2xl p-5 flex items-start gap-4">
            <svg
              className="w-5 h-5 text-gray-400 shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-gray-400 text-sm leading-relaxed">
              Emails are being sent with <strong>10 second delays</strong>{" "}
              between each to ensure safe delivery.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
