import { FiArrowUp, FiArrowDown, FiRefreshCw, FiBarChart2 } from 'react-icons/fi';
import { formatPrice, formatPercent, formatChange, formatNumber } from '../utils/format';

export default function StockPrice({ quote, loading, onRefresh }) {
  if (loading && !quote) {
    return (
      <div className="glass-card p-6 animate-slide-up">
        <div className="flex items-center gap-4">
          <div className="skeleton w-16 h-16 rounded-xl" />
          <div className="flex-1 space-y-3">
            <div className="skeleton w-32 h-6" />
            <div className="skeleton w-48 h-10" />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4 mt-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!quote) return null;

  const isPositive = quote.change >= 0;
  const color = isPositive ? 'text-emerald-400' : 'text-red-400';
  const bgColor = isPositive ? 'bg-emerald-500/10' : 'bg-red-500/10';
  const borderColor = isPositive ? 'border-emerald-500/20' : 'border-red-500/20';

  const stats = [
    { label: 'Open', value: formatPrice(quote.open) },
    { label: 'High', value: formatPrice(quote.high) },
    { label: 'Low', value: formatPrice(quote.low) },
    { label: 'Volume', value: formatNumber(quote.volume) },
  ];

  return (
    <div className="glass-card glow-border p-6 animate-slide-up">
      {/* Main price section */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-xl ${bgColor} border ${borderColor} flex items-center justify-center`}>
            <FiBarChart2 className={`text-2xl ${color}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-white">{quote.symbol}</h2>
              <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-md">{quote.exchange || 'US'}</span>
            </div>
            <p className="text-sm text-slate-400 mt-0.5">{quote.name}</p>
          </div>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all"
          title="Refresh"
        >
          <FiRefreshCw className={`text-lg ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Price display */}
      <div className="mt-5 flex items-end gap-4">
        <span className="text-5xl font-bold text-white tracking-tight">
          {formatPrice(quote.price)}
        </span>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${bgColor} ${color} font-semibold text-sm`}>
          {isPositive ? <FiArrowUp /> : <FiArrowDown />}
          <span>{formatChange(quote.change)}</span>
          <span className="text-xs opacity-75">({formatPercent(quote.changePercent)})</span>
        </div>
      </div>

      {/* Previous close */}
      <p className="text-xs text-slate-500 mt-2">
        Previous Close: {formatPrice(quote.previousClose)}
      </p>

      {/* Stats grid */}
      <div className="grid grid-cols-4 gap-3 mt-5">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-slate-800/40 rounded-xl p-3 text-center">
            <p className="text-xs text-slate-500 mb-1">{stat.label}</p>
            <p className="text-sm font-semibold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Day range bar */}
      <div className="mt-4">
        <div className="flex justify-between text-xs text-slate-500 mb-1.5">
          <span>Day Range</span>
          <span>{formatPrice(quote.low)} — {formatPrice(quote.high)}</span>
        </div>
        <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`absolute h-full rounded-full ${isPositive ? 'bg-gradient-to-r from-emerald-600 to-emerald-400' : 'bg-gradient-to-r from-red-600 to-red-400'}`}
            style={{
              left: '0%',
              width: quote.high !== quote.low
                ? `${((quote.price - quote.low) / (quote.high - quote.low)) * 100}%`
                : '50%',
            }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg border-2 border-blue-500"
            style={{
              left: quote.high !== quote.low
                ? `${((quote.price - quote.low) / (quote.high - quote.low)) * 100}%`
                : '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
