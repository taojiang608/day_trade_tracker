import { useState, useCallback } from 'react';
import Header from './components/Header';
import StockSearch from './components/StockSearch';
import StockPrice from './components/StockPrice';
import PriceChart from './components/PriceChart';
import PriceAlerts from './components/PriceAlerts';
import Watchlist from './components/Watchlist';
import MarketStatus from './components/MarketStatus';
import ApiKeySetup from './components/ApiKeySetup';
import { useStockData } from './hooks/useStockData';
import { useAlerts } from './hooks/useAlerts';
import { getApiKey, setApiKey } from './utils/api';

function App() {
  const [apiKey, setApiKeyState] = useState(getApiKey());
  const { symbol, quote, intraday, loading, error, lastUpdated, search, refresh } = useStockData();

  const handleApiKeySave = useCallback((key) => {
    setApiKey(key);
    setApiKeyState(key);
  }, []);
  const {
    upperThreshold,
    setUpperThreshold,
    lowerThreshold,
    setLowerThreshold,
    alerts,
    alertsEnabled,
    setAlertsEnabled,
    clearAlerts,
    dismissAlert,
  } = useAlerts(quote);

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      {/* Background gradient effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto">
        <Header lastUpdated={lastUpdated} />

        <main className="p-4 md:p-6 space-y-5">
          {/* API Key Setup */}
          <ApiKeySetup onSave={handleApiKeySave} currentKey={apiKey} />

          {/* Search */}
          <StockSearch onSearch={search} loading={loading} />

          {/* Error display */}
          {error && (
            <div className="glass-card p-4 border-red-500/30 animate-slide-up">
              <div className="flex items-center gap-2 text-red-400">
                <span className="text-sm">❌ {error}</span>
              </div>
            </div>
          )}

          {/* Main content grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left column: Price + Chart */}
            <div className="lg:col-span-2 space-y-5">
              <StockPrice quote={quote} loading={loading} onRefresh={refresh} />
              <PriceChart
                data={intraday}
                symbol={symbol}
                upperThreshold={upperThreshold}
                lowerThreshold={lowerThreshold}
              />
            </div>

            {/* Right column: Alerts + Watchlist + Market Status */}
            <div className="space-y-5">
              <MarketStatus />
              <PriceAlerts
                upperThreshold={upperThreshold}
                setUpperThreshold={setUpperThreshold}
                lowerThreshold={lowerThreshold}
                setLowerThreshold={setLowerThreshold}
                alerts={alerts}
                alertsEnabled={alertsEnabled}
                setAlertsEnabled={setAlertsEnabled}
                clearAlerts={clearAlerts}
                dismissAlert={dismissAlert}
                currentPrice={quote?.price}
              />
              <Watchlist onSelect={search} currentSymbol={symbol} />
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="text-center py-6 text-xs text-slate-600 border-t border-slate-800/50 mt-8">
          Day Trade Tracker · Real-time US Stock Market Data · Auto-refreshes every 30s
        </footer>
      </div>

      {/* Floating alert notifications */}
      {alerts.length > 0 && alerts[0] && (
        <div className="fixed top-4 right-4 z-50 max-w-sm">
          {alerts.slice(0, 3).map((alert) => (
            <div
              key={alert.id}
              className={`notification-enter mb-2 p-4 rounded-xl border shadow-2xl backdrop-blur-sm ${
                alert.type === 'upper'
                  ? 'bg-amber-500/10 border-amber-500/30 alert-pulse'
                  : 'bg-red-500/10 border-red-500/30 alert-pulse'
              }`}
            >
              <div className="flex items-start gap-2">
                <span className="text-lg">{alert.type === 'upper' ? '📈' : '📉'}</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-white">{alert.message}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{alert.time.toLocaleTimeString()}</p>
                </div>
                <button
                  onClick={() => dismissAlert(alert.id)}
                  className="text-slate-500 hover:text-white text-sm"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
