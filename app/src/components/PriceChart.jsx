import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { FiTrendingUp } from 'react-icons/fi';
import { formatPrice } from '../utils/format';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="bg-slate-800/95 backdrop-blur-sm border border-slate-700 rounded-xl p-3 shadow-2xl">
      <p className="text-xs text-slate-400 mb-1">{label}</p>
      <p className="text-lg font-bold text-white">{formatPrice(data.price)}</p>
      <div className="flex gap-3 mt-1 text-xs text-slate-400">
        <span>H: <span className="text-emerald-400">{formatPrice(data.high)}</span></span>
        <span>L: <span className="text-red-400">{formatPrice(data.low)}</span></span>
      </div>
    </div>
  );
}

export default function PriceChart({ data, symbol, upperThreshold, lowerThreshold }) {
  const { minPrice, maxPrice, isPositive, gradientId } = useMemo(() => {
    if (!data.length) return { minPrice: 0, maxPrice: 0, isPositive: true, gradientId: 'chartGrad' };
    const prices = data.map((d) => d.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const padding = (max - min) * 0.1 || 1;
    const positive = data[data.length - 1].price >= data[0].price;
    return {
      minPrice: min - padding,
      maxPrice: max + padding,
      isPositive: positive,
      gradientId: `chartGrad-${positive ? 'up' : 'down'}`,
    };
  }, [data]);

  if (!data.length) {
    return (
      <div className="glass-card p-6 flex items-center justify-center h-80">
        <div className="text-center text-slate-500">
          <FiTrendingUp className="text-4xl mx-auto mb-3 text-slate-600" />
          <p className="text-sm">Search for a stock to see the intraday chart</p>
        </div>
      </div>
    );
  }

  const upper = parseFloat(upperThreshold);
  const lower = parseFloat(lowerThreshold);
  const strokeColor = isPositive ? '#34d399' : '#f87171';
  const fillColor = isPositive ? '#34d399' : '#f87171';

  return (
    <div className="glass-card p-6 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FiTrendingUp className={isPositive ? 'text-emerald-400' : 'text-red-400'} />
          <h3 className="text-sm font-semibold text-white">
            {symbol} — Intraday Price
          </h3>
        </div>
        <span className="text-xs text-slate-500">5-min intervals</span>
      </div>

      <ResponsiveContainer width="100%" height={350}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={fillColor} stopOpacity={0.3} />
              <stop offset="100%" stopColor={fillColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis
            dataKey="time"
            stroke="#475569"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: '#1e293b' }}
            interval="preserveStartEnd"
            minTickGap={50}
          />
          <YAxis
            domain={[minPrice, maxPrice]}
            stroke="#475569"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `$${v.toFixed(0)}`}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* Threshold reference lines */}
          {!isNaN(upper) && upper > 0 && (
            <ReferenceLine
              y={upper}
              stroke="#f59e0b"
              strokeDasharray="6 4"
              strokeWidth={2}
              label={{
                value: `Upper: $${upper.toFixed(2)}`,
                fill: '#f59e0b',
                fontSize: 11,
                position: 'right',
              }}
            />
          )}
          {!isNaN(lower) && lower > 0 && (
            <ReferenceLine
              y={lower}
              stroke="#ef4444"
              strokeDasharray="6 4"
              strokeWidth={2}
              label={{
                value: `Lower: $${lower.toFixed(2)}`,
                fill: '#ef4444',
                fontSize: 11,
                position: 'right',
              }}
            />
          )}

          <Area
            type="monotone"
            dataKey="price"
            stroke={strokeColor}
            strokeWidth={2.5}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={{
              r: 5,
              fill: strokeColor,
              stroke: '#0f172a',
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
