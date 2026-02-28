import axios from 'axios';

// Yahoo Finance via Vite dev proxy (no API key needed).
// The proxy in vite.config.js rewrites /api/yahoo/* to query2.finance.yahoo.com/*
// to bypass CORS restrictions in the browser.
const YAHOO_BASE = '/api/yahoo';

export async function fetchQuote(symbol) {
  const { data } = await axios.get(`${YAHOO_BASE}/v8/finance/chart/${symbol}`, {
    params: { interval: '1d', range: '2d' },
    timeout: 10000,
  });

  const result = data?.chart?.result?.[0];
  if (!result) {
    throw new Error(`No data found for symbol "${symbol}"`);
  }

  const meta = result.meta;
  const price = meta.regularMarketPrice;
  const prevClose = meta.chartPreviousClose ?? meta.previousClose;
  const change = price - prevClose;
  const changePercent = prevClose ? (change / prevClose) * 100 : 0;

  return {
    symbol: meta.symbol,
    name: meta.longName || meta.shortName || meta.symbol,
    price,
    open: meta.regularMarketDayHigh != null ? result.indicators?.quote?.[0]?.open?.slice(-1)[0] ?? price : price,
    high: meta.regularMarketDayHigh ?? price,
    low: meta.regularMarketDayLow ?? price,
    previousClose: prevClose,
    change,
    changePercent,
    volume: meta.regularMarketVolume ?? 0,
    exchange: meta.fullExchangeName || meta.exchangeName || 'US',
    timestamp: new Date(meta.regularMarketTime * 1000).toISOString(),
  };
}

export async function fetchIntraday(symbol) {
  const { data } = await axios.get(`${YAHOO_BASE}/v8/finance/chart/${symbol}`, {
    params: { interval: '5m', range: '1d', includePrePost: false },
    timeout: 10000,
  });

  const result = data?.chart?.result?.[0];
  if (!result || !result.timestamp || result.timestamp.length === 0) {
    throw new Error('No intraday data available. Market may be closed.');
  }

  const timestamps = result.timestamp;
  const quote = result.indicators.quote[0];

  return timestamps
    .map((ts, i) => {
      const closePrice = quote.close[i];
      if (closePrice == null) return null;
      const date = new Date(ts * 1000);
      return {
        time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
        price: closePrice,
        high: quote.high[i] ?? closePrice,
        low: quote.low[i] ?? closePrice,
        open: quote.open[i] ?? closePrice,
        volume: quote.volume[i] ?? 0,
      };
    })
    .filter(Boolean);
}

export async function searchSymbols(query) {
  try {
    const { data } = await axios.get(`${YAHOO_BASE}/v1/finance/search`, {
      params: { q: query, quotesCount: 8, newsCount: 0 },
      timeout: 5000,
    });

    if (!data.quotes) return [];

    return data.quotes
      .filter((q) => q.exchDisp?.includes('NYSE') || q.exchDisp?.includes('NASDAQ') || q.exchDisp?.includes('NMS') || q.exchange === 'NMS' || q.exchange === 'NYQ')
      .slice(0, 6)
      .map((q) => ({
        symbol: q.symbol,
        name: q.shortname || q.longname || q.symbol,
        type: q.quoteType,
        exchange: q.exchDisp || q.exchange,
      }));
  } catch {
    return [];
  }
}
