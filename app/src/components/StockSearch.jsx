import { useState, useEffect, useRef } from 'react';
import { FiSearch, FiTrendingUp, FiX } from 'react-icons/fi';
import { searchSymbols } from '../utils/api';

const POPULAR = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA', 'META', 'SPY'];

export default function StockSearch({ onSearch, loading }) {
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (input.length < 1) {
      setSuggestions([]);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const results = await searchSymbols(input);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [input]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onSearch(input.trim());
      setShowSuggestions(false);
    }
  };

  const handleSelect = (sym) => {
    setInput(sym);
    onSearch(sym);
    setShowSuggestions(false);
  };

  return (
    <div className="glass-card p-5 animate-slide-up">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value.toUpperCase())}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              placeholder="Enter stock symbol (e.g., AAPL)"
              className="w-full pl-12 pr-10 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm font-medium tracking-wider"
            />
            {input && (
              <button
                type="button"
                onClick={() => { setInput(''); setSuggestions([]); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
              >
                <FiX />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-6 py-3.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 active:scale-95 text-sm"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Track'
            )}
          </button>
        </div>

        {/* Autocomplete dropdown */}
        {showSuggestions && (
          <div className="absolute z-50 top-full left-0 right-0 mt-2 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-2xl animate-fade-in">
            {suggestions.map((s) => (
              <button
                key={s.symbol}
                type="button"
                onClick={() => handleSelect(s.symbol)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-700/50 transition-colors text-left"
              >
                <div>
                  <span className="text-white font-semibold text-sm">{s.symbol}</span>
                  <span className="text-slate-400 text-xs ml-2">{s.name}</span>
                </div>
                <span className="text-xs text-slate-500 bg-slate-700/50 px-2 py-0.5 rounded">{s.exchange}</span>
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Popular tickers */}
      <div className="mt-4 flex items-center gap-2 flex-wrap">
        <span className="text-xs text-slate-500 flex items-center gap-1">
          <FiTrendingUp className="text-blue-400" /> Popular:
        </span>
        {POPULAR.map((sym) => (
          <button
            key={sym}
            onClick={() => handleSelect(sym)}
            className="px-3 py-1 text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700/50 hover:border-blue-500/30 transition-all"
          >
            {sym}
          </button>
        ))}
      </div>
    </div>
  );
}
