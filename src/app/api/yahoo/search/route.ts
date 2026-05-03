import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").replace(/[\s　]+/g, " ").trim();
  if (!q) return NextResponse.json({ quotes: [] });

  const url = `https://query2.finance.yahoo.com/v6/finance/autocomplete?query=${encodeURIComponent(q)}&region=JP&lang=ja-JP`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    },
  });

  if (!res.ok) {
    return NextResponse.json({ quotes: [] });
  }

  const data = await res.json();
  const results = data.ResultSet?.Result || [];

  // v1 search APIと同じ形式に変換
  const quotes = results
    .filter((r: Record<string, string>) => r.type === "S")
    .map((r: Record<string, string>) => ({
      symbol: r.symbol,
      shortname: r.name,
      longname: r.name,
      exchange: r.exch,
      exchDisp: r.exchDisp,
      quoteType: "EQUITY",
    }));

  return NextResponse.json({ quotes });
}
