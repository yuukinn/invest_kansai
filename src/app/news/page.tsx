"use client";

import { useState, useEffect } from "react";
import { getWatchlist } from "@/lib/storage";
import { summarizeAllWithGemini, GeminiModel } from "@/lib/gemini";
import { WatchlistItem } from "@/lib/types";
import GeminiKeyInput from "@/components/GeminiKeyInput";
import { Newspaper, Sparkles, Loader2 } from "lucide-react";

interface NewsItem {
  title: string;
}

interface SymbolNews {
  symbol: string;
  name: string;
  items: NewsItem[];
}

export default function NewsPage() {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState<GeminiModel>("gemini-2.5-flash");
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [newsMap, setNewsMap] = useState<Map<string, SymbolNews>>(new Map());
  const [summaries, setSummaries] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [summarizing, setSummarizing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const items = getWatchlist();
    setWatchlist(items);
    if (items.length === 0) { setLoading(false); return; }

    Promise.allSettled(
      items.map(async (item) => {
        const res = await fetch(`/api/yahoo/news?symbol=${encodeURIComponent(item.symbol)}`);
        const data = await res.json();
        return { symbol: item.symbol, name: item.name, items: data.items || [] };
      })
    ).then((results) => {
      const map = new Map<string, SymbolNews>();
      results.forEach((r) => {
        if (r.status === "fulfilled") map.set(r.value.symbol, r.value);
      });
      setNewsMap(map);
      setLoading(false);
    });
  }, []);

  async function handleSummarize() {
    if (!apiKey) return;
    setSummarizing(true);
    setError("");

    const newsPerSymbol = Array.from(newsMap.values())
      .filter((e) => e.items.length > 0)
      .map((e) => ({ symbol: e.symbol, name: e.name, titles: e.items.map((n) => n.title) }));

    if (newsPerSymbol.length === 0) {
      setError("要約するニュースがありません");
      setSummarizing(false);
      return;
    }

    try {
      const result = await summarizeAllWithGemini(apiKey, newsPerSymbol, model);
      setSummaries(result);
    } catch (e) {
      setError(e instanceof Error ? `エラー: ${e.message}` : "要約に失敗しました");
    }
    setSummarizing(false);
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-400">読み込み中…</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Newspaper size={20} className="text-blue-500" />
        <h2 className="text-2xl font-bold tracking-tight">ニュース＆AI要約</h2>
      </div>

      <GeminiKeyInput apiKey={apiKey} onChange={setApiKey} />

      {apiKey && (
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setModel("gemini-2.5-flash")}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition ${model === "gemini-2.5-flash" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500"}`}
          >
            Gemini 2.5 Flash
          </button>
          <button
            onClick={() => setModel("gemini-2.0-flash")}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition ${model === "gemini-2.0-flash" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500"}`}
          >
            Gemini 2.0 Flash
          </button>
        </div>
      )}

      {watchlist.length === 0 && (
        <p className="text-gray-400 text-center py-12">ウォッチリストに銘柄を追加するとニュースが表示されます</p>
      )}

      {apiKey && newsMap.size > 0 && (
        <button
          onClick={handleSummarize}
          disabled={summarizing}
          className="w-full bg-purple-500 text-white rounded-xl py-3 font-medium hover:bg-purple-600 transition flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {summarizing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {summarizing ? "要約中…" : "すべての銘柄をAI要約（1リクエスト）"}
        </button>
      )}

      {error && <p className="text-red-500 text-sm text-center">{error}</p>}

      {watchlist.map((item) => {
        const entry = newsMap.get(item.symbol);
        const summary = summaries.get(item.symbol);
        if (!entry) return null;
        return (
          <div key={item.symbol} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="mb-3">
              <p className="font-semibold">{entry.name}</p>
              <p className="text-xs text-gray-400">{entry.symbol}</p>
            </div>

            {summary ? (
              <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                <p className="text-xs font-medium text-purple-600 mb-1 flex items-center gap-1">
                  <Sparkles size={12} /> AI要約
                </p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{summary}</p>
              </div>
            ) : entry.items.length === 0 ? (
              <p className="text-sm text-gray-400">ニュースが見つかりませんでした</p>
            ) : (
              <p className="text-sm text-gray-400">上のボタンでAI要約を実行してください</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
