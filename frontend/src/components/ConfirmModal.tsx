import { parseEmails } from "../lib/api";

interface ConfirmModalProps {
  emails: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  emails,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const validEmails = parseEmails(emails);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-3xl p-8 max-w-lg w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 bg-violet-500/10 rounded-2xl flex items-center justify-center border border-violet-500/20">
            <svg
              className="w-7 h-7 text-violet-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Confirm Send</h2>
            <p className="text-gray-400 text-sm">Review before sending</p>
          </div>
        </div>

        {/* Recipient Count */}
        <div className="flex items-center gap-3 bg-gray-900/50 border border-gray-700/50 rounded-2xl px-5 py-4 mb-5">
          <div className="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center border border-gray-700">
            <svg
              className="w-5 h-5 text-violet-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
          <div>
            <p className="text-white font-semibold text-lg">
              {validEmails.length} Recipient
              {validEmails.length !== 1 ? "s" : ""}
            </p>
            <p className="text-gray-400 text-sm">Will receive your email</p>
          </div>
        </div>

        {/* Email List */}
        <div className="bg-gray-900/30 rounded-2xl p-4 mb-5 max-h-44 overflow-y-auto border border-gray-700/30">
          <div className="flex flex-wrap gap-2">
            {validEmails.slice(0, 10).map((email, i) => (
              <span
                key={i}
                className="bg-gray-700/50 text-gray-200 px-3 py-1.5 rounded-xl text-sm border border-gray-600"
              >
                {email}
              </span>
            ))}
            {validEmails.length > 10 && (
              <span className="bg-gray-700 text-white px-3 py-1.5 rounded-xl text-sm font-medium border border-gray-600">
                +{validEmails.length - 10} more
              </span>
            )}
          </div>
        </div>

        {/* Warning */}
        <div className="flex items-start gap-3 bg-gray-900/50 border border-gray-700/50 rounded-2xl px-5 py-4 mb-8">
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
            Emails will be sent one by one with <strong>3 second delays</strong>{" "}
            between each. You'll see real-time progress on the next screen.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            onClick={onCancel}
            className="flex-1 bg-gray-700 hover:bg-gray-600 border border-gray-600 text-gray-200 font-medium py-4 px-6 rounded-2xl transition-all duration-200"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-linear-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white font-semibold py-4 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-violet-500/20 flex items-center justify-center gap-2"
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
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
            Start Sending
          </button>
        </div>
      </div>
    </div>
  );
}
