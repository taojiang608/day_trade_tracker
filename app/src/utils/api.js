import axios from 'axios';

// Alpha Vantage — free key at https://www.alphavantage.co/support/#api-key
// Free tier: 25 requests/day. Sufficient for day-trading a few symbols.
const AV_BASE = 'https://www.alphavantage.co/query';

export function getApiKey() {
  return localStorage.getItem('dtt-av-api-key') || '';
}

export function setApiKey(key) {
  localStorage.setItem('dtt-av-api-key', key.trim());
}

function requireKey() {
  const key = getApiKey();
  if (!key) throw new Error('API key not set. Please enter your Alpha Vantage API key.');
  return key;
}

function handleAVErrors(data) {
  if (data['Error Message']) {
    throw new Error('Invalid symbol or API error');
  }
  if (data['Note']) {
    throw new Error('API rate limit reached (25/day). Please wait or use a different key.');
  }
  if (data['Information']) {
    throw new Error('API rate limit reached. Please wait a minute and try again.');
  }
}

export async function fetchQuote(symbol) {
  const apikey = requireKey();

  const { data } = await axios.get(AV_BASE, {
    params: { function: 'GLOBAL_QUOTE', symbol, apikey },
    timeout: 10000,
  });

  handleAVErrors(data);

  const q = data['Global Quote'];
  if (!q || !q['05. price']) {
    throw new Error(`No data found for symbol "${symbol}"`);
  }

  const price = parseFloat(q['05. price']);
  const prevClose = parseFloat(q['08. previous close']);
  const change = parseFloat(q['09. change']);
  const changePercent = parseFloat(q['10. change percent']);

  return {
    symbol: q['01. symbol'],
    name: q['01. symbol'],
    price,
    open: parseFloat(q['02. open']),
    high: parseFloat(q['03. high']),
    low: parseFloat(q['04. low']),
    previousClose: prevClose,
    change,
    changePercent,
    volume: parseInt(q['06. volume'], 10),
    exchange: 'US',
    timestamp: q['07. latest trading day'],
  };
}

export async function fetchIntraday(symbol) {
  const apikey = requireKey();

  const { data } = await axios.get(AV_BASE, {
    params: {
      function: 'TIME_SERIES_INTRADAY',
      symbol,
      interval: '5min',
      outputsize: 'full',
      apikey,
    },
    timeout: 12000,
  });

  handleAVErrors(data);

  const timeSeries = data['Time Series (5min)'];
  if (!timeSeries) {
    throw new Error('No intraday data available. Market may be closed.');
  }

  // Get only today's data points
  const entries = Object.entries(timeSeries);
  if (entries.length === 0) {
    throw new Error('No intraday data available');
  }

  const todayDate = entries[0][0].split(' ')[0];

  return entries
    .filter(([datetime]) => datetime.startsWith(todayDate))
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
  const apikey = getApiKey();
  if (!apikey) return [];

  try {
    const { data } = await axios.get(AV_BASE, {
      params: { function: 'SYMBOL_SEARCH', keywords: query, apikey },
      timeout: 5000,
    });

    const matches = data['bestMatches'];
    if (!matches) return [];

    return matches
      .filter((m) => m['4. region'] === 'United States')
      .slice(0, 6)
      .map((m) => ({
        symbol: m['1. symbol'],
        name: m['2. name'],
        type: m['3. type'],
        exchange: m['8. currency'],
      }));
  } catch {
    return [];
  }
}
