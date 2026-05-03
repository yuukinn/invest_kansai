import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol") || "";
  if (!symbol) return NextResponse.json({ items: [] }, { status: 400 });

  const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(symbol)}&newsCount=5&quotesCount=0`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) return NextResponse.json({ items: [] }, { status: res.status });

  const data = await res.json();
  const items = (data.news || []).map((n: Record<string, unknown>) => ({
    title: n.title || "",
    link: n.link || "",
    publisher: n.publisher || "",
    publishedAt: n.providerPublishTime ? new Date((n.providerPublishTime as number) * 1000).toISOString() : "",
  }));

  return NextResponse.json({ items });
}
