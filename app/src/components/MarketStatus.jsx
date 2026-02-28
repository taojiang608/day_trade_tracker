import { useMemo } from 'react';
import { FiSun, FiMoon, FiClock } from 'react-icons/fi';

export default function MarketStatus() {
  const { isOpen, status, icon, color, nextEvent } = useMemo(() => {
    const now = new Date();
    const et = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));
    const hours = et.getHours();
    const minutes = et.getMinutes();
    const day = et.getDay();
    const time = hours * 60 + minutes;

    const marketOpen = 9 * 60 + 30; // 9:30 AM ET
    const marketClose = 16 * 60;     // 4:00 PM ET
    const preMarket = 4 * 60;        // 4:00 AM ET
    const afterHours = 20 * 60;      // 8:00 PM ET

    if (day === 0 || day === 6) {
      return {
        isOpen: false,
        status: 'Weekend — Closed',
        icon: FiMoon,
        color: 'text-slate-400',
        nextEvent: 'Opens Monday 9:30 AM ET',
      };
    }

    if (time >= marketOpen && time < marketClose) {
      const remaining = marketClose - time;
      const h = Math.floor(remaining / 60);
      const m = remaining % 60;
      return {
        isOpen: true,
        status: 'Market Open',
        icon: FiSun,
        color: 'text-emerald-400',
        nextEvent: `Closes in ${h}h ${m}m`,
      };
    }

    if (time >= preMarket && time < marketOpen) {
      return {
        isOpen: false,
        status: 'Pre-Market',
        icon: FiClock,
        color: 'text-amber-400',
        nextEvent: 'Opens at 9:30 AM ET',
      };
    }

    if (time >= marketClose && time < afterHours) {
      return {
        isOpen: false,
        status: 'After Hours',
        icon: FiMoon,
        color: 'text-purple-400',
        nextEvent: 'After-hours until 8:00 PM ET',
      };
    }

    return {
      isOpen: false,
      status: 'Market Closed',
      icon: FiMoon,
      color: 'text-slate-400',
      nextEvent: 'Opens at 9:30 AM ET',
    };
  }, []);

  const Icon = icon;

  return (
    <div className="glass-card p-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg ${isOpen ? 'bg-emerald-500/15' : 'bg-slate-800'} flex items-center justify-center`}>
            <Icon className={`text-sm ${color}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-semibold ${color}`}>{status}</span>
              {isOpen && <div className="pulse-dot bg-emerald-400" />}
            </div>
            <p className="text-xs text-slate-500">{nextEvent}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">NYSE / NASDAQ</p>
          <p className="text-xs text-slate-600">
            {new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit' })} ET
          </p>
        </div>
      </div>
    </div>
  );
}
