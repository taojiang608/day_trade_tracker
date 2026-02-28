import { FiActivity, FiClock } from 'react-icons/fi';

export default function Header({ lastUpdated }) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800/50">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <FiActivity className="text-white text-xl" />
          </div>
          <div className="absolute -top-0.5 -right-0.5 pulse-dot bg-green-400 shadow-lg shadow-green-400/50" />
        </div>
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Day Trade Tracker
          </h1>
          <p className="text-xs text-slate-500">Real-time US Stock Market</p>
        </div>
      </div>

      {lastUpdated && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <FiClock className="text-slate-600" />
          <span>Updated {lastUpdated.toLocaleTimeString()}</span>
          <div className="pulse-dot bg-green-500 ml-1" />
        </div>
      )}
    </header>
  );
}
