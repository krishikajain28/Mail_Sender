import { useState } from "react";
import { api, parseEmails } from "../lib/api";

export function AddEmailForm() {
  const [emails, setEmails] = useState("");
  const [subject, setSubject] = useState("");
  const [sentBy, setSentBy] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<
    { email: string; success: boolean; message: string }[]
  >([]);

  const validEmails = parseEmails(emails);

  const handleSubmit = async () => {
    if (validEmails.length === 0) return;

    setLoading(true);
    setResults([]);

    const newResults: { email: string; success: boolean; message: string }[] =
      [];

    for (const email of validEmails) {
      try {
        const res = await api.addEmailToDb(
          email,
          subject || undefined,
          sentBy || undefined,
        );
        newResults.push({ email, success: res.success, message: res.message });
      } catch {
        newResults.push({ email, success: false, message: "Request failed" });
      }
    }

    setResults(newResults);
    setLoading(false);

    const allSuccess = newResults.every((r) => r.success);
    if (allSuccess) {
      setEmails("");
    }
  };

  const successCount = results.filter((r) => r.success).length;
  const failCount = results.filter((r) => !r.success).length;

  return (
    <div className="space-y-4">
      {/* Emails */}
      <div className="group">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2 transition-colors group-focus-within:text-violet-400">
          <svg
            className="w-4 h-4 text-violet-500/70 group-focus-within:text-violet-400 transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
          Email Addresses
        </label>
        <textarea
          value={emails}
          onChange={(e) => setEmails(e.target.value)}
          disabled={loading}
          rows={4}
          placeholder="Enter email addresses separated by commas or new lines&#10;e.g., john@company.com, sarah@business.com"
          className="w-full bg-gray-900/50 hover:bg-gray-900/80 border border-gray-700 hover:border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 resize-none transition-all disabled:opacity-50 text-sm leading-relaxed"
        />
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-gray-500 font-medium">
            Separate multiple emails with commas or new lines
          </p>
          {validEmails.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-400 bg-violet-500/10 border border-violet-500/20 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse"></span>
              {validEmails.length} email{validEmails.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      {/* Subject (optional) */}
      <div className="group">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2 transition-colors group-focus-within:text-violet-400">
          <svg
            className="w-4 h-4 text-violet-500/70 group-focus-within:text-violet-400 transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
            />
          </svg>
          Subject
          <span className="text-gray-500 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          disabled={loading}
          placeholder="e.g., Product catalogue sent"
          className="w-full bg-gray-900/50 hover:bg-gray-900/80 border border-gray-700 hover:border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all disabled:opacity-50 text-sm font-medium"
        />
      </div>

      {/* Sent By (optional) */}
      <div className="group">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2 transition-colors group-focus-within:text-violet-400">
          <svg
            className="w-4 h-4 text-violet-500/70 group-focus-within:text-violet-400 transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          Sent By
          <span className="text-gray-500 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={sentBy}
          onChange={(e) => setSentBy(e.target.value)}
          disabled={loading}
          placeholder="Your name (e.g., Sagar)"
          className="w-full bg-gray-900/50 hover:bg-gray-900/80 border border-gray-700 hover:border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all disabled:opacity-50 text-sm font-medium"
        />
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-3 text-sm">
            {successCount > 0 && (
              <span className="text-green-400 font-medium">
                ✓ {successCount} added
              </span>
            )}
            {failCount > 0 && (
              <span className="text-red-400 font-medium">
                ✗ {failCount} failed
              </span>
            )}
          </div>
          <div className="max-h-40 overflow-y-auto space-y-1.5 custom-scrollbar">
            {results.map((r, i) => (
              <div
                key={i}
                className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${
                  r.success
                    ? "bg-green-500/10 border-green-500/20 text-green-400"
                    : "bg-red-500/10 border-red-500/20 text-red-400"
                }`}
              >
                <span>{r.success ? "✓" : "✗"}</span>
                <span className="font-medium">{r.email}</span>
                <span className="text-gray-500 ml-auto">{r.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={loading || validEmails.length === 0}
        className="w-full group bg-linear-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white font-bold py-3 px-5 rounded-xl transition-all duration-300 shadow-xl shadow-violet-500/20 hover:shadow-violet-500/40 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-3 ring-1 ring-white/20"
      >
        {loading ? (
          <>
            <svg
              className="animate-spin w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Adding to Database...</span>
          </>
        ) : (
          <>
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span>
              Add{" "}
              {validEmails.length > 0
                ? `${validEmails.length} Email${validEmails.length !== 1 ? "s" : ""}`
                : "Emails"}{" "}
              to Database
            </span>
          </>
        )}
      </button>
    </div>
  );
}
