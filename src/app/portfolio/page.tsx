"use client";

import { useState, useEffect, useCallback } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { v4 as uuid } from "uuid";
import { getPortfolio, savePortfolio } from "@/lib/storage";
import { getQuotes } from "@/lib/api";
import { PortfolioItem, SearchResult, StockQuote } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/format";
import { X } from "lucide-react";
import SymbolSearch from "@/components/SymbolSearch";

const COLORS = ["#0071e3", "#34c759", "#ff9500", "#af52de", "#ff3b30", "#5ac8fa", "#ffcc00", "#ff2d55"];

export default function PortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [quotes, setQuotes] = useState<Map<string, StockQuote>>(new Map());
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [date, setDate] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("");
  const [memo, setMemo] = useState("");
  const [error, setError] = useState("");

  const fetchQuotes = useCallback(async (list: PortfolioItem[]) => {
    if (list.length === 0) return;
    try {
      const q = await getQuotes(list.map((i) => i.symbol));
      setQuotes(q);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const list = getPortfolio();
    setItems(list);
    fetchQuotes(list);
  }, [fetchQuotes]);

  function handleAdd() {
    if (!selected) { setError("銘柄を選択してください。"); return; }
    if (!date || new Date(date) >= new Date()) { setError("過去の日付を選択してください。"); return; }
    const p = parseFloat(price);
    const q = parseInt(qty, 10);
    if (isNaN(p) || p < 1) { setError("取得単価は1円以上で入力してください。"); return; }
    if (isNaN(q) || q < 1) { setError("保有株数は1株以上の整数で入力してください。"); return; }
    setError("");
    const newItem: PortfolioItem = {
      id: uuid(), symbol: selected.symbol, name: selected.name,
      acquiredDate: date, acquiredPrice: p, quantity: q, memo, createdAt: new Date().toISOString(),
    };
    const updated = [...items, newItem];
    setItems(updated);
    savePortfolio(updated);
    fetchQuotes(updated);
    setShowForm(false);
    setSelected(null); setDate(""); setPrice(""); setQty(""); setMemo("");
  }

  function handleDelete(id: string) {
    const updated = items.filter((i) => i.id !== id);
    setItems(updated);
    savePortfolio(updated);
  }

  // サマリー計算
  let totalInvested = 0, totalValue = 0;
  const pieData: { name: string; value: number }[] = [];
  items.forEach((item) => {
    const invested = item.acquiredPrice * item.quantity;
    const q = quotes.get(item.symbol);
    const value = q ? q.price * item.quantity : invested;
    totalInvested += invested;
    totalValue += value;
    pieData.push({ name: item.name, value });
  });
  const totalPL = totalValue - totalInvested;
  const totalPLPercent = totalInvested > 0 ? (totalPL / totalInvested) * 100 : 0;
  const isGain = totalPL >= 0;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold tracking-tight">ポートフォリオ</h2>
        <button onClick={() => setShowForm(!showForm)} className="bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-600 transition">
          {showForm ? "閉じる" : "+ 追加"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">銘柄</label>
            <SymbolSearch onSelect={(r) => setSelected(r)} />
            {selected && <p className="text-sm text-blue-500 mt-1">{selected.name}（{selected.symbol}）</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">取得日</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} max={new Date().toISOString().split("T")[0]} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">取得単価（円）</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} min="1" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">保有株数</label>
              <input type="number" value={qty} onChange={(e) => setQty(e.target.value)} min="1" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">メモ（任意）</label>
              <input type="text" value={memo} onChange={(e) => setMemo(e.target.value)} maxLength={200} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
            </div>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button onClick={handleAdd} className="w-full bg-blue-500 text-white rounded-xl py-3 font-medium hover:bg-blue-600 transition">登録</button>
        </div>
      )}

      {items.length > 0 && (
        <>
          {/* サマリー */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center mb-4">
              <div>
                <p className="text-xs text-gray-400">総投資金額</p>
                <p className="text-lg font-bold">{formatCurrency(totalInvested)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">総評価額</p>
                <p className="text-lg font-bold">{formatCurrency(totalValue)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">総損益額</p>
                <p className={`text-lg font-bold ${isGain ? "text-green-600" : "text-red-500"}`}>
                  {totalPL >= 0 ? "+" : ""}{formatCurrency(totalPL)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">総損益率</p>
                <p className={`text-lg font-bold ${isGain ? "text-green-600" : "text-red-500"}`}>{formatPercent(totalPLPercent)}</p>
              </div>
            </div>
            {pieData.length > 1 && (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* 銘柄一覧 */}
          <ul className="space-y-3">
            {items.map((item) => {
              const q = quotes.get(item.symbol);
              const invested = item.acquiredPrice * item.quantity;
              const value = q ? q.price * item.quantity : invested;
              const pl = value - invested;
              const plPercent = invested > 0 ? (pl / invested) * 100 : 0;
              const up = pl >= 0;
              return (
                <li key={item.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-xs text-gray-400">{item.symbol} ・ {item.quantity}株 ・ 取得単価 {formatCurrency(item.acquiredPrice)}</p>
                    </div>
                    <button onClick={() => handleDelete(item.id)} className="text-gray-300 hover:text-red-400 transition" aria-label={`${item.name}を削除`}><X size={18} /></button>
                  </div>
                  <div className="flex justify-between items-end mt-3">
                    <div>
                      <p className="text-xs text-gray-400">評価額</p>
                      <p className="text-lg font-bold">{formatCurrency(value)}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${up ? "text-green-600" : "text-red-500"}`}>
                        {pl >= 0 ? "+" : ""}{formatCurrency(pl)}
                      </p>
                      <p className={`text-xs ${up ? "text-green-600" : "text-red-500"}`}>{formatPercent(plPercent)}</p>
                    </div>
                  </div>
                  {item.memo && <p className="text-xs text-gray-400 mt-2">{item.memo}</p>}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {items.length === 0 && !showForm && (
        <p className="text-gray-400 text-center py-12">「+ 追加」ボタンから保有株を登録してください</p>
      )}
    </div>
  );
}
