import { FiBell, FiBellOff, FiTrash2, FiX, FiArrowUp, FiArrowDown, FiAlertTriangle } from 'react-icons/fi';
import { formatPrice } from '../utils/format';

export default function PriceAlerts({
  upperThreshold,
  setUpperThreshold,
  lowerThreshold,
  setLowerThreshold,
  alerts,
  alertsEnabled,
  setAlertsEnabled,
  clearAlerts,
  dismissAlert,
  currentPrice,
}) {
  return (
    <div className="glass-card p-5 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FiBell className="text-amber-400" />
          <h3 className="text-sm font-semibold text-white">Price Alerts</h3>
        </div>
        <button
          onClick={() => setAlertsEnabled(!alertsEnabled)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            alertsEnabled
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
              : 'bg-slate-800 text-slate-500 border border-slate-700'
          }`}
        >
          {alertsEnabled ? <FiBell className="text-xs" /> : <FiBellOff className="text-xs" />}
          {alertsEnabled ? 'Active' : 'Disabled'}
        </button>
      </div>

      {/* Threshold inputs */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs text-slate-400 mb-1.5">
            <FiArrowUp className="text-amber-400" />
            Upper Threshold
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">$</span>
            <input
              type="number"
              step="0.01"
              value={upperThreshold}
              onChange={(e) => setUpperThreshold(e.target.value)}
              placeholder="0.00"
              className="w-full pl-7 pr-3 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-sm focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all placeholder-slate-600"
            />
          </div>
          {currentPrice && upperThreshold && (
            <p className="text-xs mt-1 text-slate-500">
              {currentPrice >= parseFloat(upperThreshold) ? (
                <span className="text-amber-400">⚠ Price is above threshold</span>
              ) : (
                `${formatPrice(parseFloat(upperThreshold) - currentPrice)} away`
              )}
            </p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs text-slate-400 mb-1.5">
            <FiArrowDown className="text-red-400" />
            Lower Threshold
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">$</span>
            <input
              type="number"
              step="0.01"
              value={lowerThreshold}
              onChange={(e) => setLowerThreshold(e.target.value)}
              placeholder="0.00"
              className="w-full pl-7 pr-3 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white text-sm focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/20 transition-all placeholder-slate-600"
            />
          </div>
          {currentPrice && lowerThreshold && (
            <p className="text-xs mt-1 text-slate-500">
              {currentPrice <= parseFloat(lowerThreshold) ? (
                <span className="text-red-400">⚠ Price is below threshold</span>
              ) : (
                `${formatPrice(currentPrice - parseFloat(lowerThreshold))} away`
              )}
            </p>
          )}
        </div>
      </div>

      {/* Alert history */}
      {alerts.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Alert History ({alerts.length})</span>
            <button
              onClick={clearAlerts}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-400 transition-colors"
            >
              <FiTrash2 className="text-xs" />
              Clear
            </button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`notification-enter flex items-start gap-2 p-2.5 rounded-lg border ${
                  alert.type === 'upper'
                    ? 'bg-amber-500/5 border-amber-500/20'
                    : 'bg-red-500/5 border-red-500/20'
                }`}
              >
                <FiAlertTriangle
                  className={`text-sm mt-0.5 flex-shrink-0 ${
                    alert.type === 'upper' ? 'text-amber-400' : 'text-red-400'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white">{alert.message}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Price: {formatPrice(alert.price)} · {alert.time.toLocaleTimeString()}
                  </p>
                </div>
                <button
                  onClick={() => dismissAlert(alert.id)}
                  className="text-slate-600 hover:text-white transition-colors flex-shrink-0"
                >
                  <FiX className="text-xs" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {alerts.length === 0 && (
        <div className="text-center py-4">
          <FiBell className="text-2xl text-slate-700 mx-auto mb-2" />
          <p className="text-xs text-slate-600">
            Set thresholds above to receive alerts when the price crosses your targets
          </p>
        </div>
      )}
    </div>
  );
}
