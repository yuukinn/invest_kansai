import { NextRequest, NextResponse } from "next/server";
import { parse } from "node-html-parser";

export interface CalendarEvent {
  date: string;
  time: string;
  country: string;
  name: string;
  importance: number;
  forecast: string;
  result: string;
  previous: string;
}

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date") || "";
  const url = date
    ? `https://www.gaikaex.com/gaikaex/mark/calendar/index.php?date=${date}`
    : "https://www.gaikaex.com/gaikaex/mark/calendar/";

  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) return NextResponse.json({ events: [] }, { status: res.status });

  const html = await res.text();
  const root = parse(html);
  const tbody = root.querySelector(".tableA01 table tbody");
  if (!tbody) return NextResponse.json({ events: [] });

  const rows = tbody.querySelectorAll("tr");
  const events: CalendarEvent[] = [];
  let currentDate = "";

  for (const row of rows) {
    const tds = row.querySelectorAll("td");
    if (tds.length === 0) continue;

    let offset = 0;
    const dateCell = row.querySelector("td.date");
    if (dateCell) {
      currentDate = dateCell.text.replace(/\s+/g, " ").trim().split(" ")[0] || "";
      offset = 1;
    }

    if (tds.length - offset < 6) continue;

    const time = tds[offset].text.trim();
    const country = tds[offset + 1].querySelector("img")?.getAttribute("alt") || tds[offset + 1].text.trim();
    const name = tds[offset + 2].text.trim();
    const importanceText = tds[offset + 3].text.trim();
    const importance = (importanceText.match(/★/g) || []).length;
    const forecast = tds[offset + 4].text.trim();
    const result = tds[offset + 5].text.trim();
    const previous = tds[offset + 6]?.text.replace(/\s+/g, " ").trim() || "";

    if (!name || name === "") continue;

    events.push({ date: currentDate, time, country, name, importance, forecast, result, previous });
  }

  return NextResponse.json({ events });
}
