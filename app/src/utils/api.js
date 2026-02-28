import axios from 'axios';

// Uses the free Twelve Data API for real-time and intraday stock data.
// Free tier: 8 requests/minute, 800/day. No API key needed for basic quotes.
const TWELVE_DATA_BASE = 'https://api.twelvedata.com';
// Fallback: Alpha Vantage demo key for basic functionality
const ALPHA_VANTAGE_BASE = 'https://www.alphavantage.co/query';
const AV_API_KEY = 'demo';

// Primary: Twelve Data (no key needed for limited use)
export async function fetchQuote(symbol) {
  try {
    const { data } = await axios.get(`${TWELVE_DATA_BASE}/quote`, {
      params: { symbol, interval: '1min' },
      timeout: 8000,
    });

    if (data.code && data.code !== 200) {
      throw new Error(data.message || 'API error');
    }

    return {
      symbol: data.symbol,
      name: data.name,
      price: parseFloat(data.close),
      open: parseFloat(data.open),
      high: parseFloat(data.high),
      low: parseFloat(data.low),
      previousClose: parseFloat(data.previous_close),
      change: parseFloat(data.change),
      changePercent: parseFloat(data.percent_change),
      volume: parseInt(data.volume, 10),
      exchange: data.exchange,
      timestamp: data.datetime,
    };
  } catch (err) {
    console.warn('Twelve Data failed, trying Alpha Vantage:', err.message);
    return fetchQuoteAV(symbol);
  }
}

async function fetchQuoteAV(symbol) {
  const { data } = await axios.get(ALPHA_VANTAGE_BASE, {
    params: {
      function: 'GLOBAL_QUOTE',
      symbol,
      apikey: AV_API_KEY,
    },
    timeout: 8000,
  });

  const q = data['Global Quote'];
  if (!q || !q['05. price']) {
    throw new Error('No data found for this symbol');
  }

  const price = parseFloat(q['05. price']);
  const prevClose = parseFloat(q['08. previous close']);
  const change = price - prevClose;

  return {
    symbol: q['01. symbol'],
    name: q['01. symbol'],
    price,
    open: parseFloat(q['02. open']),
    high: parseFloat(q['03. high']),
    low: parseFloat(q['04. low']),
    previousClose: prevClose,
    change,
    changePercent: prevClose ? (change / prevClose) * 100 : 0,
    volume: parseInt(q['06. volume'], 10),
    exchange: 'US',
    timestamp: q['07. latest trading day'],
  };
}

export async function fetchIntraday(symbol) {
  try {
    const { data } = await axios.get(`${TWELVE_DATA_BASE}/time_series`, {
      params: {
        symbol,
        interval: '5min',
        outputsize: 78, // full trading day at 5min intervals
        format: 'JSON',
      },
      timeout: 10000,
    });

    if (data.code && data.code !== 200) {
      throw new Error(data.message || 'API error');
    }

    if (!data.values || data.values.length === 0) {
      throw new Error('No intraday data');
    }

    return data.values
      .map((point) => ({
        time: point.datetime.split(' ')[1] || point.datetime,
        price: parseFloat(point.close),
        high: parseFloat(point.high),
        low: parseFloat(point.low),
        open: parseFloat(point.open),
        volume: parseInt(point.volume, 10),
      }))
      .reverse(); // chronological order
  } catch (err) {
    console.warn('Twelve Data intraday failed, trying AV:', err.message);
    return fetchIntradayAV(symbol);
  }
}

async function fetchIntradayAV(symbol) {
  const { data } = await axios.get(ALPHA_VANTAGE_BASE, {
    params: {
      function: 'TIME_SERIES_INTRADAY',
      symbol,
      interval: '5min',
      apikey: AV_API_KEY,
    },
    timeout: 10000,
  });

  const timeSeries = data['Time Series (5min)'];
  if (!timeSeries) {
    throw new Error('No intraday data available');
  }

  return Object.entries(timeSeries)
    .map(([datetime, values]) => ({
      time: datetime.split(' ')[1],
      price: parseFloat(values['4. close']),
      high: parseFloat(values['2. high']),
      low: parseFloat(values['3. low']),
      open: parseFloat(values['1. open']),
      volume: parseInt(values['5. volume'], 10),
    }))
    .reverse();
}

export async function searchSymbols(query) {
  try {
    const { data } = await axios.get(`${TWELVE_DATA_BASE}/symbol_search`, {
      params: { symbol: query, outputsize: 8 },
      timeout: 5000,
    });

    if (data.data) {
      return data.data
        .filter((item) => item.country === 'United States' || item.exchange?.includes('NYSE') || item.exchange?.includes('NASDAQ'))
        .slice(0, 6)
        .map((item) => ({
          symbol: item.symbol,
          name: item.instrument_name,
          type: item.instrument_type,
          exchange: item.exchange,
        }));
    }
    return [];
  } catch {
    return [];
  }
}
