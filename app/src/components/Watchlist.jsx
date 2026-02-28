import { useState, useEffect } from 'react';
import { FiStar, FiPlus, FiX, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { fetchQuote } from '../utils/api';
import { formatPrice, formatPercent } from '../utils/format';

export default function Watchlist({ onSelect, currentSymbol }) {
  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem('dtt-watchlist');
    return saved ? JSON.parse(saved) : ['AAPL', 'MSFT', 'GOOGL'];
  });
  const [quotes, setQuotes] = useState({});

  useEffect(() => {
    localStorage.setItem('dtt-watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    const loadQuotes = async () => {
      for (const sym of watchlist) {
        try {
          const q = await fetchQuote(sym);
          setQuotes((prev) => ({ ...prev, [sym]: q }));
        } catch {
          // skip failed quotes
        }
      }
    };
    if (watchlist.length > 0) loadQuotes();
  }, [watchlist]);

  const addToWatchlist = () => {
    if (currentSymbol && !watchlist.includes(currentSymbol)) {
      setWatchlist((prev) => [...prev, currentSymbol]);
    }
  };

  const removeFromWatchlist = (sym) => {
    setWatchlist((prev) => prev.filter((s) => s !== sym));
    setQuotes((prev) => {
      const next = { ...prev };
      delete next[sym];
      return next;
    });
  };

  return (
    <div className="glass-card p-5 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FiStar className="text-yellow-400" />
          <h3 className="text-sm font-semibold text-white">Watchlist</h3>
        </div>
        {currentSymbol && !watchlist.includes(currentSymbol) && (
          <button
            onClick={addToWatchlist}
            className="flex items-center gap-1 px-2.5 py-1 text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg hover:bg-blue-500/20 transition-all"
          >
            <FiPlus className="text-xs" />
            Add {currentSymbol}
          </button>
        )}
      </div>

      {watchlist.length === 0 ? (
        <p className="text-xs text-slate-600 text-center py-4">
          Your watchlist is empty. Search for a stock and add it here.
        </p>
      ) : (
        <div className="space-y-1.5">
          {watchlist.map((sym) => {
            const q = quotes[sym];
            const isPositive = q && q.change >= 0;
            return (
              <div
                key={sym}
                className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-all hover:bg-slate-800/60 ${
                  sym === currentSymbol ? 'bg-slate-800/80 border border-blue-500/20' : ''
                }`}
                onClick={() => onSelect(sym)}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${isPositive ? 'bg-emerald-400' : q ? 'bg-red-400' : 'bg-slate-600'}`} />
                  <span className="text-sm font-semibold text-white">{sym}</span>
                </div>
                <div className="flex items-center gap-3">
                  {q ? (
                    <>
                      <span className="text-sm text-white font-medium">{formatPrice(q.price)}</span>
                      <span className={`flex items-center gap-0.5 text-xs font-medium ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isPositive ? <FiTrendingUp /> : <FiTrendingDown />}
                        {formatPercent(q.changePercent)}
                      </span>
                    </>
                  ) : (
                    <div className="skeleton w-16 h-4" />
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFromWatchlist(sym); }}
                    className="text-slate-600 hover:text-red-400 transition-colors p-0.5"
                  >
                    <FiX className="text-xs" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
