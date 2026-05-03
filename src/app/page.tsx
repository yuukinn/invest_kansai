"use client";

import { useEffect, useState, useCallback } from "react";
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";
import { v4 as uuid } from "uuid";
import { getWatchlist, saveWatchlist } from "@/lib/storage";
import { getQuotes, getRecentPrices } from "@/lib/api";
import { WatchlistItem, StockQuote, HistoricalPrice, SearchResult } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/format";
import SymbolSearch from "@/components/SymbolSearch";
import { TrendingUp, TrendingDown, Search, Lightbulb, ArrowUpRight, ArrowDownRight, Info } from "lucide-react";

export default function DashboardPage() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [quotes, setQuotes] = useState<Map<string, StockQuote>>(new Map());
  const [charts, setCharts] = useState<Map<string, HistoricalPrice[]>>(new Map());
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (items: WatchlistItem[]) => {
    if (items.length === 0) { setLoading(false); return; }
    try {
      const symbols = items.map((i) => i.symbol);
      const [q, ...chartResults] = await Promise.all([
        getQuotes(symbols),
        ...symbols.map((s) => getRecentPrices(s, "1mo").catch(() => [] as HistoricalPrice[])),
      ]);
      setQuotes(q);
      const cm = new Map<string, HistoricalPrice[]>();
      symbols.forEach((s, i) => cm.set(s, chartResults[i]));
      setCharts(cm);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    const items = getWatchlist();
    setWatchlist(items);
    fetchData(items);
  }, [fetchData]);

  function handleAdd(result: SearchResult) {
    if (watchlist.some((i) => i.symbol === result.symbol)) {
      alert("この銘柄は既に登録されています。");
      return;
    }
    const newItem: WatchlistItem = {
      id: uuid(),
      symbol: result.symbol,
      name: result.name,
      memo: "",
      createdAt: new Date().toISOString(),
    };
    const updated = [...watchlist, newItem];
    setWatchlist(updated);
    saveWatchlist(updated);
    fetchData(updated);
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-400">読み込み中…</div>;
  }

  // サマリー計算
  const quotesArr = Array.from(quotes.values());
  const upCount = quotesArr.filter((q) => q.change >= 0).length;
  const downCount = quotesArr.filter((q) => q.change < 0).length;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">ダッシュボード</h2>

      {/* 検索エリア */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <Search size={16} className="text-gray-400" />
          <p className="text-sm text-gray-500">気になる企業名やコードで検索して追加しよう</p>
        </div>
        <SymbolSearch onSelect={handleAdd} placeholder="例: トヨタ、7203、Apple" />
      </div>

      {/* 初心者ガイド（空の場合） */}
      {watchlist.length === 0 && (
        <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
          <div className="flex items-start gap-3">
            <Lightbulb size={20} className="text-blue-500 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-blue-800 mb-2">はじめての方へ</p>
              <p className="text-sm text-blue-700 mb-3">
                まずは知っている企業を検索して追加してみましょう。株価の動きを毎日チェックすることで、相場感が身につきます。
              </p>
              <div className="flex flex-wrap gap-2">
                {["トヨタ自動車", "任天堂", "ソニー", "Apple"].map((name) => (
                  <span key={name} className="text-xs bg-white text-blue-600 px-3 py-1.5 rounded-lg border border-blue-200 flex items-center gap-1">
                    <Lightbulb size={12} />「{name}」で検索
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* サマリーカード */}
      {quotesArr.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp size={16} className="text-green-600" />
              <span className="text-xs text-green-700 font-medium">値上がり</span>
            </div>
            <p className="text-2xl font-bold text-green-700">{upCount}<span className="text-sm font-normal ml-1">銘柄</span></p>
          </div>
          <div className="bg-red-50 rounded-xl p-4 border border-red-100">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown size={16} className="text-red-500" />
              <span className="text-xs text-red-600 font-medium">値下がり</span>
            </div>
            <p className="text-2xl font-bold text-red-600">{downCount}<span className="text-sm font-normal ml-1">銘柄</span></p>
          </div>
        </div>
      )}

      {/* 銘柄カード */}
      {watchlist.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-3">ウォッチ中の銘柄</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {watchlist.map((item) => {
              const q = quotes.get(item.symbol);
              const chartData = charts.get(item.symbol) || [];
              const isUp = q ? q.change >= 0 : true;
              return (
                <div key={item.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 transition hover:shadow-md">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold text-base">{item.name}</p>
                      <p className="text-xs text-gray-400">{item.symbol}</p>
                    </div>
                    {q && (
                      <span className={`text-xs font-medium px-2 py-1 rounded-lg ${isUp ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"}`}>
                        {isUp ? "↑" : "↓"} {formatPercent(q.changePercent)}
                      </span>
                    )}
                  </div>
                  {q && (
                    <div className="mb-1">
                      <p className="text-2xl font-bold">{formatCurrency(q.price)}</p>
                      {q.priceUsd !== undefined && (
                        <p className="text-xs text-gray-400">${q.priceUsd.toFixed(2)}</p>
                      )}
                    </div>
                  )}
                  {q && (
                    <p className={`text-sm mb-1 ${isUp ? "text-green-600" : "text-red-500"}`}>
                      前日比 {q.change >= 0 ? "+" : ""}{formatCurrency(q.change)}
                      {q.changeUsd !== undefined && (
                        <span className="text-xs text-gray-400 ml-1">({q.changeUsd >= 0 ? "+" : ""}${q.changeUsd.toFixed(2)})</span>
                      )}
                    </p>
                  )}
                  {q && (
                    <p className="text-xs text-gray-400 mb-3 flex items-center gap-1">
                      {isUp ? <ArrowUpRight size={12} className="text-green-500" /> : <ArrowDownRight size={12} className="text-red-400" />}
                      {isUp ? "昨日より上がっています" : "昨日より下がっています"}
                    </p>
                  )}
                  {chartData.length > 1 && (
                    <div>
                      <p className="text-xs text-gray-400 mb-1">過去1ヶ月の動き</p>
                      <ResponsiveContainer width="100%" height={60}>
                        <LineChart data={chartData}>
                          <Tooltip
                            formatter={(value: number) => [formatCurrency(value), "株価"]}
                            labelFormatter={(label: string) => label}
                            contentStyle={{ fontSize: 11, borderRadius: 8, padding: "4px 8px" }}
                          />
                          <Line type="monotone" dataKey="close" stroke={isUp ? "#34c759" : "#ff3b30"} strokeWidth={2} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                  {!q && <p className="text-sm text-gray-400">データ取得中…</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 初心者向けヒント */}
      {watchlist.length > 0 && (
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex items-start gap-2">
          <Info size={14} className="text-gray-400 mt-0.5 shrink-0" />
          <p className="text-xs text-gray-500 leading-relaxed">
            <span className="font-medium">ヒント：</span>
            株価は毎日上下するのが普通です。短期の動きに一喜一憂せず、長期的なトレンドを見る習慣をつけましょう。
            グラフが右肩上がりなら、この1ヶ月は上昇傾向です。
          </p>
        </div>
      )}
    </div>
  );
}
