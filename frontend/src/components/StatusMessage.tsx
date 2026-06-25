interface StatusMessageProps {
  type: "success" | "error" | "info";
  message: string;
  onClose?: () => void;
}

export function StatusMessage({ type, message, onClose }: StatusMessageProps) {
  const styles = {
    success: {
      bg: "bg-violet-500/10",
      border: "border-violet-500/20",
      text: "text-violet-400",
      iconBg: "bg-violet-500/20",
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M5 13l4 4L19 7"
        />
      ),
    },
    error: {
      bg: "bg-red-500/10",
      border: "border-red-500/20",
      text: "text-red-400",
      iconBg: "bg-red-500/20",
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M6 18L18 6M6 6l12 12"
        />
      ),
    },
    info: {
      bg: "bg-indigo-500/10",
      border: "border-indigo-500/20",
      text: "text-indigo-400",
      iconBg: "bg-indigo-500/20",
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      ),
    },
  };

  const style = styles[type];

  return (
    <div
      className={`${style.bg} ${style.border} border rounded-2xl px-5 py-4 flex items-center justify-between shadow-lg backdrop-blur-sm`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`w-10 h-10 ${style.iconBg} rounded-xl flex items-center justify-center`}
        >
          <svg
            className={`w-5 h-5 ${style.text}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {style.icon}
          </svg>
        </div>
        <p className={`${style.text} text-sm font-medium`}>{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className={`w-8 h-8 rounded-lg ${style.iconBg} hover:bg-opacity-50 flex items-center justify-center ${style.text} transition-all`}
        >
          <svg
            className="w-4 h-4"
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
        </button>
      )}
    </div>
  );
}
