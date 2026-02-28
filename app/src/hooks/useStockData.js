import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchQuote, fetchIntraday } from '../utils/api';

const REFRESH_INTERVAL = 30000; // 30 seconds

export function useStockData() {
  const [symbol, setSymbol] = useState('');
  const [quote, setQuote] = useState(null);
  const [intraday, setIntraday] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);

  const loadData = useCallback(async (sym) => {
    if (!sym) return;
    setLoading(true);
    setError(null);

    try {
      const [quoteData, intradayData] = await Promise.all([
        fetchQuote(sym),
        fetchIntraday(sym),
      ]);
      setQuote(quoteData);
      setIntraday(intradayData);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Failed to fetch stock data');
      setQuote(null);
      setIntraday([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const search = useCallback((sym) => {
    const upper = sym.toUpperCase().trim();
    setSymbol(upper);

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    loadData(upper);

    // Auto-refresh
    intervalRef.current = setInterval(() => {
      loadData(upper);
    }, REFRESH_INTERVAL);
  }, [loadData]);

  const refresh = useCallback(() => {
    if (symbol) loadData(symbol);
  }, [symbol, loadData]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return {
    symbol,
    quote,
    intraday,
    loading,
    error,
    lastUpdated,
    search,
    refresh,
  };
}
