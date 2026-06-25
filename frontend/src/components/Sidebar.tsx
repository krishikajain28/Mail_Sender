export function Sidebar() {
  return (
    <div className="space-y-4">
      {/* How It Works */}
      <div className="bg-gray-900/40 backdrop-blur-xl border border-gray-800/50 rounded-3xl p-6 shadow-xl ring-1 ring-white/5 hover:border-gray-700/50 transition-all duration-300">
        <h3 className="text-sm font-semibold text-white mb-5 flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20">
            <svg
              className="w-4 h-4 text-violet-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          How It Works
        </h3>
        <ul className="space-y-4">
          <li className="flex items-start gap-3 group">
            <span className="w-6 h-6 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-violet-500/20 group-hover:scale-110 transition-all duration-300">
              1
            </span>
            <p className="text-sm text-gray-300 group-hover:text-gray-200 transition-colors">
              Add recipient emails
            </p>
          </li>
          <li className="flex items-start gap-3 group">
            <span className="w-6 h-6 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-violet-500/20 group-hover:scale-110 transition-all duration-300">
              2
            </span>
            <p className="text-sm text-gray-300 group-hover:text-gray-200 transition-colors">
              Write subject & body
            </p>
          </li>
          <li className="flex items-start gap-3 group">
            <span className="w-6 h-6 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-violet-500/20 group-hover:scale-110 transition-all duration-300">
              3
            </span>
            <p className="text-sm text-gray-300 group-hover:text-gray-200 transition-colors">
              Send & track progress
            </p>
          </li>
        </ul>
      </div>

      {/* Features */}
      

      {/* Limits */}
      <div className="bg-gray-800/40 border border-gray-700/50 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <svg
            className="w-4 h-4 text-gray-400"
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
          <h3 className="text-sm font-semibold text-gray-300">Daily Limits</h3>
        </div>
        <div className="text-sm text-gray-400">
          Gmail: ~500/day • Workspace: ~2000/day
        </div>
      </div>
    </div>
  );
}
