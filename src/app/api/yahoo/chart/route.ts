import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol") || "";
  const range = req.nextUrl.searchParams.get("range") || "5d";
  const interval = req.nextUrl.searchParams.get("interval") || "1d";
  const period1 = req.nextUrl.searchParams.get("period1") || "";
  const period2 = req.nextUrl.searchParams.get("period2") || "";

  if (!symbol) return NextResponse.json({ chart: { result: null } }, { status: 400 });

  let url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}`;
  if (period1 && period2) {
    url += `&period1=${period1}&period2=${period2}`;
  } else {
    url += `&range=${range}`;
  }

  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) return NextResponse.json({ chart: { result: null } }, { status: res.status });
  const data = await res.json();
  return NextResponse.json(data);
}
