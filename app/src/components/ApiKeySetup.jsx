import { useState } from 'react';
import { FiKey, FiExternalLink, FiCheck, FiShield } from 'react-icons/fi';

export default function ApiKeySetup({ onSave, currentKey }) {
  const [key, setKey] = useState(currentKey || '');
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    if (key.trim()) {
      onSave(key.trim());
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  if (currentKey) {
    return (
      <div className="glass-card p-4 animate-slide-up">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiShield className="text-emerald-400" />
            <span className="text-xs text-slate-400">
              API Key: <span className="text-slate-300">••••{currentKey.slice(-4)}</span>
            </span>
          </div>
          <button
            onClick={() => onSave('')}
            className="text-xs text-slate-500 hover:text-red-400 transition-colors"
          >
            Change Key
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card glow-border p-6 animate-slide-up">
      <div className="flex items-center gap-2 mb-3">
        <FiKey className="text-amber-400" />
        <h3 className="text-sm font-semibold text-white">API Key Required</h3>
      </div>

      <p className="text-xs text-slate-400 mb-4 leading-relaxed">
        This app uses{' '}
        <a
          href="https://www.alphavantage.co/support/#api-key"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400 hover:text-blue-300 inline-flex items-center gap-0.5"
        >
          Alpha Vantage <FiExternalLink className="text-[10px]" />
        </a>{' '}
        for live stock data. Get a free API key in seconds — no credit card needed.
      </p>

      <form onSubmit={handleSave} className="flex gap-2">
        <input
          type="text"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="Paste your API key here"
          className="flex-1 px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-sm placeholder-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all"
        />
        <button
          type="submit"
          disabled={!key.trim()}
          className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-slate-700 disabled:to-slate-700 text-white text-sm font-semibold rounded-lg transition-all shadow-lg shadow-blue-500/20"
        >
          {saved ? <FiCheck /> : 'Save'}
        </button>
      </form>

      <p className="text-[10px] text-slate-600 mt-2">
        Your key is stored locally in your browser and never sent to any server other than Alpha Vantage.
      </p>
    </div>
  );
}
