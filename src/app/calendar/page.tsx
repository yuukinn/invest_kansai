"use client";

import { useState, useEffect, useCallback } from "react";
import { Calendar, ChevronLeft, ChevronRight, Star } from "lucide-react";

interface CalendarEvent {
  date: string;
  time: string;
  country: string;
  name: string;
  importance: number;
  forecast: string;
  result: string;
  previous: string;
}

function getMonday(d: Date): Date {
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.getFullYear(), d.getMonth(), diff);
}

function formatDateParam(d: Date): string {
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
}

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [filter, setFilter] = useState<number>(0); // 0=全て, 2=★★以上, 3=★★★のみ

  const fetchEvents = useCallback(async (date: Date) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/calendar?date=${formatDateParam(date)}`);
      const data = await res.json();
      setEvents(data.events || []);
    } catch {
      setEvents([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchEvents(weekStart); }, [weekStart, fetchEvents]);

  function prevWeek() {
    setWeekStart((d) => new Date(d.getTime() - 7 * 86400000));
  }
  function nextWeek() {
    setWeekStart((d) => new Date(d.getTime() + 7 * 86400000));
  }
  function goToday() {
    setWeekStart(getMonday(new Date()));
  }

  const filtered = filter > 0 ? events.filter((e) => e.importance >= filter) : events;

  // 日付ごとにグループ化
  const grouped = filtered.reduce<Map<string, CalendarEvent[]>>((map, e) => {
    const key = e.date;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(e);
    return map;
  }, new Map());

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Calendar size={20} className="text-blue-500" />
        <h2 className="text-2xl font-bold tracking-tight">経済指標カレンダー</h2>
      </div>

      {/* 週ナビゲーション */}
      <div className="flex items-center justify-between bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <button onClick={prevWeek} className="p-2 hover:bg-gray-100 rounded-lg transition" aria-label="前の週">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <button onClick={goToday} className="text-sm text-blue-500 hover:underline mb-1">今週に戻る</button>
          <p className="font-medium">
            {weekStart.getMonth() + 1}/{weekStart.getDate()} 〜
          </p>
        </div>
        <button onClick={nextWeek} className="p-2 hover:bg-gray-100 rounded-lg transition" aria-label="次の週">
          <ChevronRight size={20} />
        </button>
      </div>

      {/* 重要度フィルター */}
      <div className="flex gap-2">
        {[
          { value: 0, label: "すべて" },
          { value: 2, label: "★★以上" },
          { value: 3, label: "★★★のみ" },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${filter === f.value ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64 text-gray-400">読み込み中…</div>
      ) : filtered.length === 0 ? (
        <p className="text-gray-400 text-center py-12">該当するイベントがありません</p>
      ) : (
        <div className="space-y-4">
          {Array.from(grouped.entries()).map(([date, items]) => (
            <div key={date} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-gray-50 px-5 py-3 border-b border-gray-100">
                <p className="font-semibold text-sm">{date}</p>
              </div>
              <ul className="divide-y divide-gray-50">
                {items.map((e, i) => (
                  <li key={i} className="px-5 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs text-gray-400 w-12 shrink-0">{e.time}</span>
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{e.country}</span>
                          <span className="flex items-center">
                            {Array.from({ length: e.importance }).map((_, j) => (
                              <Star key={j} size={10} className="text-yellow-400 fill-yellow-400" />
                            ))}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-gray-800 truncate">{e.name}</p>
                      </div>
                      <div className="text-right shrink-0">
                        {e.result && <p className="text-sm font-bold">{e.result}</p>}
                        {e.forecast && <p className="text-xs text-gray-400">予想: {e.forecast}</p>}
                        {e.previous && <p className="text-xs text-gray-400">前回: {e.previous}</p>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
