import { NextResponse } from "next/server";

let cached: { rate: number; ts: number } | null = null;
const TTL = 10 * 60 * 1000; // 10分キャッシュ

export async function GET() {
  if (cached && Date.now() - cached.ts < TTL) {
    return NextResponse.json({ rate: cached.rate });
  }

  const res = await fetch(
    "https://query1.finance.yahoo.com/v8/finance/chart/USDJPY=X?interval=1d&range=1d",
    { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" } }
  );

  if (!res.ok) {
    // フォールバック: キャッシュがあればそれを返す、なければ固定値
    return NextResponse.json({ rate: cached?.rate ?? 155 });
  }

  const data = await res.json();
  const rate = data.chart?.result?.[0]?.meta?.regularMarketPrice ?? 155;
  cached = { rate, ts: Date.now() };
  return NextResponse.json({ rate });
}
