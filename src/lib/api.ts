import { SearchResult, StockQuote, HistoricalPrice } from "./types";

export async function searchSymbol(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return [];
  const res = await fetch(`/api/yahoo/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error("API通信エラー");
  const data = await res.json();
  return (data.quotes || [])
    .filter((q: Record<string, string>) => q.quoteType === "EQUITY")
    .map((q: Record<string, string>) => ({
      symbol: q.symbol,
      name: q.shortname || q.longname || q.symbol,
      exchange: q.exchange || "",
    }));
}

async function getFxRate(): Promise<number> {
  try {
    const res = await fetch("/api/yahoo/fx");
    if (!res.ok) return 155;
    const data = await res.json();
    return data.rate ?? 155;
  } catch {
    return 155;
  }
}

export async function getQuote(symbol: string): Promise<StockQuote> {
  const res = await fetch(`/api/yahoo/chart?symbol=${encodeURIComponent(symbol)}&range=5d&interval=1d`);
  if (!res.ok) throw new Error("API通信エラー");
  const data = await res.json();
  const result = data.chart?.result?.[0];
  if (!result) throw new Error("株価データが見つかりません");

  const meta = result.meta;
  const closes = result.indicators?.quote?.[0]?.close || [];
  const currency: string = (meta.currency || "JPY").toUpperCase();
  let price = meta.regularMarketPrice ?? closes[closes.length - 1] ?? 0;
  let previousClose = meta.chartPreviousClose ?? meta.previousClose ?? price;

  let priceUsd: number | undefined;
  let changeUsd: number | undefined;

  if (currency === "USD") {
    const rate = await getFxRate();
    priceUsd = price;
    price = price * rate;
    previousClose = previousClose * rate;
  }

  const change = price - previousClose;
  const changePercent = previousClose ? (change / previousClose) * 100 : 0;
  if (priceUsd !== undefined) {
    changeUsd = priceUsd - (previousClose / (price / priceUsd));
  }

  return {
    symbol: meta.symbol,
    name: meta.shortName || meta.longName || symbol,
    price,
    previousClose,
    change,
    changePercent,
    currency,
    priceUsd,
    changeUsd,
  };
}

export async function getQuotes(symbols: string[]): Promise<Map<string, StockQuote>> {
  const map = new Map<string, StockQuote>();
  const results = await Promise.allSettled(symbols.map((s) => getQuote(s)));
  results.forEach((r, i) => {
    if (r.status === "fulfilled") map.set(symbols[i], r.value);
  });
  return map;
}

export async function getHistoricalPrices(
  symbol: string,
  fromDate: Date,
  toDate: Date = new Date()
): Promise<HistoricalPrice[]> {
  const period1 = Math.floor(fromDate.getTime() / 1000);
  const period2 = Math.floor(toDate.getTime() / 1000);
  const res = await fetch(`/api/yahoo/chart?symbol=${encodeURIComponent(symbol)}&period1=${period1}&period2=${period2}&interval=1d`);
  if (!res.ok) throw new Error("API通信エラー");
  const data = await res.json();
  const result = data.chart?.result?.[0];
  if (!result) throw new Error("指定した日付の株価データがありません。別の日付をお試しください。");

  const meta = result.meta;
  const currency: string = (meta.currency || "JPY").toUpperCase();
  const timestamps: number[] = result.timestamp || [];
  const closes: (number | null)[] = result.indicators?.quote?.[0]?.close || [];

  let rate = 1;
  if (currency === "USD") {
    rate = await getFxRate();
  }

  return timestamps
    .map((ts, i) => ({
      date: new Date(ts * 1000).toISOString().split("T")[0],
      close: closes[i] != null ? closes[i]! * rate : 0,
    }))
    .filter((p) => p.close > 0);
}

export async function getRecentPrices(symbol: string, range = "1mo"): Promise<HistoricalPrice[]> {
  const res = await fetch(`/api/yahoo/chart?symbol=${encodeURIComponent(symbol)}&range=${range}&interval=1d`);
  if (!res.ok) throw new Error("API通信エラー");
  const data = await res.json();
  const result = data.chart?.result?.[0];
  if (!result) return [];

  const meta = result.meta;
  const currency: string = (meta.currency || "JPY").toUpperCase();
  const timestamps: number[] = result.timestamp || [];
  const closes: (number | null)[] = result.indicators?.quote?.[0]?.close || [];

  let rate = 1;
  if (currency === "USD") {
    rate = await getFxRate();
  }

  return timestamps
    .map((ts, i) => ({
      date: new Date(ts * 1000).toISOString().split("T")[0],
      close: closes[i] != null ? closes[i]! * rate : 0,
    }))
    .filter((p) => p.close > 0);
}
