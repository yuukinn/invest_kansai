"use client";

import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { getHistoricalPrices } from "@/lib/api";
import { SearchResult, HistoricalPrice } from "@/lib/types";
import { formatCurrency, formatPercent, formatNumber } from "@/lib/format";
import SymbolSearch from "@/components/SymbolSearch";
import Link from "next/link";

interface SimResult {
  buyPrice: number;
  currentPrice: number;
  shares: number;
  investedAmount: number;
  currentValue: number;
  profitLoss: number;
  profitLossPercent: number;
  chartData: HistoricalPrice[];
}

export default function StockSimulationPage() {
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [result, setResult] = useState<SimResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSimulate() {
    if (!selected || !date || !amount) { setError("すべての項目を入力してください。"); return; }
    const amountNum = parseInt(amount, 10);
    if (isNaN(amountNum) || amountNum < 1) { setError("投資金額は1円以上の整数で入力してください。"); return; }
    if (new Date(date) >= new Date()) { setError("過去の日付を選択してください。"); return; }

    setError("");
    setLoading(true);
    try {
      const prices = await getHistoricalPrices(selected.symbol, new Date(date));
      if (prices.length === 0) throw new Error("指定した日付の株価データがありません。別の日付をお試しください。");
      const buyPrice = prices[0].close;
      const currentPrice = prices[prices.length - 1].close;
      const shares = Math.floor(amountNum / buyPrice);
      if (shares === 0) { setError(`株価が${formatCurrency(buyPrice)}のため、${formatCurrency(amountNum)}では購入できません。`); setLoading(false); return; }
      const investedAmount = shares * buyPrice;
      const currentValue = shares * currentPrice;
      const profitLoss = currentValue - investedAmount;
      const profitLossPercent = (profitLoss / investedAmount) * 100;
      setResult({ buyPrice, currentPrice, shares, investedAmount, currentValue, profitLoss, profitLossPercent, chartData: prices });
    } catch (e) {
      setError(e instanceof Error ? e.message : "株価データを取得できませんでした。時間をおいて再試行してください。");
    }
    setLoading(false);
  }

  const isGain = result ? result.profitLoss >= 0 : true;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2 tracking-tight">あの時買っていたら</h2>
      <p className="text-gray-400 text-sm mb-6">過去に株を買っていた場合の損益をシミュレーション</p>

      <div className="flex gap-2 text-sm mb-6">
        <Link href="/simulation/stock" className="px-4 py-2 rounded-full bg-blue-500 text-white font-medium">株式</Link>
        <Link href="/simulation/tsumitate" className="px-4 py-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition">つみたて</Link>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">銘柄</label>
          <SymbolSearch onSelect={(r) => setSelected(r)} />
          {selected && <p className="text-sm text-blue-500 mt-1">{selected.name}（{selected.symbol}）</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">購入日</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} max={new Date().toISOString().split("T")[0]} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">投資金額（円）</label>
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} min="1" placeholder="1,000,000" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button onClick={handleSimulate} disabled={loading} className="w-full bg-blue-500 text-white rounded-xl py-3 font-medium hover:bg-blue-600 transition disabled:opacity-50">
          {loading ? "計算中…" : "シミュレーション実行"}
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-xs text-gray-400">購入時株価</p>
              <p className="text-lg font-bold">{formatCurrency(result.buyPrice)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">現在株価</p>
              <p className="text-lg font-bold">{formatCurrency(result.currentPrice)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">購入株数</p>
              <p className="text-lg font-bold">{formatNumber(result.shares)}株</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">評価額</p>
              <p className="text-lg font-bold">{formatCurrency(result.currentValue)}</p>
            </div>
          </div>
          <div className={`rounded-xl p-4 text-center mb-6 ${isGain ? "bg-green-50" : "bg-red-50"}`}>
            <p className="text-sm text-gray-500 mb-1">損益</p>
            <p className={`text-3xl font-bold ${isGain ? "text-green-600" : "text-red-500"}`}>
              {result.profitLoss >= 0 ? "+" : ""}{formatCurrency(result.profitLoss)}
            </p>
            <p className={`text-sm ${isGain ? "text-green-600" : "text-red-500"}`}>{formatPercent(result.profitLossPercent)}</p>
          </div>
          {result.chartData.length > 1 && (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={result.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `¥${v.toLocaleString()}`} width={70} />
                <Tooltip formatter={(v: number) => [formatCurrency(v), "株価"]} labelFormatter={(l) => `日付: ${l}`} />
                <Line type="monotone" dataKey="close" stroke={isGain ? "#34c759" : "#ff3b30"} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
    </div>
  );
}
