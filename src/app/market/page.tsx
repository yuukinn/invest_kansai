"use client";

import { useEffect, useState, useCallback } from "react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { getRecentPrices } from "@/lib/api";
import { HistoricalPrice } from "@/lib/types";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";

interface MarketIndex {
  key: string;
  symbol: string;
  name: string;
  description: string;
}

const TABS = [
  { id: "indices", label: "主要指数" },
  { id: "fx", label: "為替" },
  { id: "fear", label: "恐怖指数" },
] as const;

const INDICES: MarketIndex[] = [
  { key: "nikkei", symbol: "^N225", name: "日経平均株価", description: "日本を代表する225社の平均株価" },
  { key: "topix", symbol: "^TPX", name: "TOPIX", description: "東証プライム全銘柄の時価総額指数" },
  { key: "sp500", symbol: "^GSPC", name: "S&P 500", description: "米国の代表的な500社の指数" },
  { key: "dow", symbol: "^DJI", name: "NYダウ", description: "米国の優良30社の平均株価" },
];

const FX_PAIRS: MarketIndex[] = [
  { key: "usdjpy", symbol: "USDJPY=X", name: "ドル/円", description: "1ドル＝何円かを示す" },
  { key: "eurjpy", symbol: "EURJPY=X", name: "ユーロ/円", description: "1ユーロ＝何円かを示す" },
];

const FEAR: MarketIndex[] = [
  { key: "vix", symbol: "^VIX", name: "VIX（恐怖指数）", description: "市場の不安度を示す。20超で警戒、30超で恐怖" },
];

type TabId = typeof TABS[number]["id"];

interface IndexData {
  price: number;
  change: number;
  changePercent: number;
  chart: HistoricalPrice[];
}

export default function MarketPage() {
  const [tab, setTab] = useState<TabId>("indices");
  const [data, setData] = useState<Map<string, IndexData>>(new Map());
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    const all = [...INDICES, ...FX_PAIRS, ...FEAR];
    const results = await Promise.allSettled(
      all.map(async (item) => {
        const chart = await getRecentPrices(item.symbol, "1mo");
        if (chart.length < 2) return { key: item.key, data: null };
        const latest = chart[chart.length - 1].close;
        const prev = chart[chart.length - 2].close;
        return {
          key: item.key,
          data: {
            price: latest,
            change: latest - prev,
            changePercent: prev ? ((latest - prev) / prev) * 100 : 0,
            chart,
          },
        };
      })
    );
    const map = new Map<string, IndexData>();
    results.forEach((r) => {
      if (r.status === "fulfilled" && r.value.data) {
        map.set(r.value.key, r.value.data);
      }
    });
    setData(map);
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  function getItems(): MarketIndex[] {
    if (tab === "indices") return INDICES;
    if (tab === "fx") return FX_PAIRS;
    return FEAR;
  }

  function formatPrice(value: number, symbol: string): string {
    if (symbol.includes("=X")) return `${value.toFixed(2)}円`;
    if (symbol === "^VIX") return value.toFixed(2);
    return value.toLocaleString("ja-JP", { maximumFractionDigits: 0 });
  }

  function getVixLevel(price: number): { label: string; color: string } {
    if (price < 15) return { label: "安心", color: "text-green-600" };
    if (price < 20) return { label: "平常", color: "text-blue-600" };
    if (price < 30) return { label: "警戒", color: "text-yellow-600" };
    return { label: "恐怖", color: "text-red-600" };
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Activity size={20} className="text-blue-500" />
        <h2 className="text-2xl font-bold tracking-tight">マーケット概況</h2>
      </div>

      {/* タブ */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition ${
              tab === t.id ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64 text-gray-400">読み込み中…</div>
      ) : (
        <div className="space-y-4">
          {getItems().map((item) => {
            const d = data.get(item.key);
            if (!d) return (
              <div key={item.key} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-gray-400 mt-1">データを取得できませんでした</p>
              </div>
            );
            const isUp = d.change >= 0;
            const vix = item.symbol === "^VIX" ? getVixLevel(d.price) : null;
            return (
              <div key={item.key} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-base">{item.name}</p>
                    <p className="text-xs text-gray-400">{item.description}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-lg flex items-center gap-1 ${isUp ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"}`}>
                    {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {d.changePercent >= 0 ? "+" : ""}{d.changePercent.toFixed(2)}%
                  </span>
                </div>
                <div className="flex items-baseline gap-3 mb-1">
                  <p className="text-2xl font-bold">{formatPrice(d.price, item.symbol)}</p>
                  {vix && (
                    <span className={`text-sm font-medium ${vix.color}`}>{vix.label}</span>
                  )}
                </div>
                <p className={`text-sm mb-3 ${isUp ? "text-green-600" : "text-red-500"}`}>
                  前日比 {d.change >= 0 ? "+" : ""}{item.symbol.includes("=X") || item.symbol === "^VIX" ? d.change.toFixed(2) : d.change.toLocaleString("ja-JP", { maximumFractionDigits: 0 })}
                </p>
                {d.chart.length > 1 && (
                  <div>
                    <p className="text-xs text-gray-400 mb-1">過去1ヶ月の推移</p>
                    <ResponsiveContainer width="100%" height={100}>
                      <LineChart data={d.chart}>
                        <XAxis dataKey="date" hide />
                        <YAxis domain={["auto", "auto"]} hide />
                        <Tooltip
                          formatter={(value: number) => [formatPrice(value, item.symbol), ""]}
                          labelFormatter={(label: string) => label}
                          contentStyle={{ fontSize: 12, borderRadius: 8 }}
                        />
                        <Line type="monotone" dataKey="close" stroke={isUp ? "#34c759" : "#ff3b30"} strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
                {/* VIX用の解説 */}
                {vix && (
                  <div className="mt-3 bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 leading-relaxed">
                      VIXが20以下なら市場は落ち着いています。30を超えると投資家が強い不安を感じている状態です。
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
