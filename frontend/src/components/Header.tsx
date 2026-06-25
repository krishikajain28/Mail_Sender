interface HeaderProps {
  email: string;
  onDisconnect: () => void;
}

export function Header({ email, onDisconnect }: HeaderProps) {
  return (
    <header className="bg-gray-900/80 backdrop-blur-xl border-b border-gray-800/60 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-linear-to-br from-violet-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight">
              OutreachPilot
            </h1>
            <p className="text-gray-500 text-[10px] uppercase tracking-widest font-semibold">
              Smart Email Outreach
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 bg-gray-800/60 px-3.5 py-2 rounded-xl border border-gray-700/40">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
            </span>
            <span className="text-gray-300 text-sm font-medium">{email}</span>
          </div>
          <button
            onClick={onDisconnect}
            className="flex items-center gap-2 px-3.5 py-2 bg-gray-800/50 hover:bg-red-500/10 border border-gray-700/40 hover:border-red-500/40 text-gray-400 hover:text-red-400 rounded-xl text-sm font-medium transition-all duration-200"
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
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            Disconnect
          </button>
        </div>
      </div>
    </header>
  );
}
