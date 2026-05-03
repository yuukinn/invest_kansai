"use client";

import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { formatCurrency } from "@/lib/format";
import Link from "next/link";

interface YearData {
  year: number;
  principal: number;
  total: number;
  profit: number;
}

function simulate(monthly: number, rate: number, years: number): YearData[] {
  const r = Math.pow(1 + rate / 100, 1 / 12) - 1;
  const data: YearData[] = [];
  for (let y = 1; y <= years; y++) {
    const months = y * 12;
    const principal = monthly * months;
    const total = r > 0 ? monthly * ((Math.pow(1 + r, months) - 1) / r) : principal;
    data.push({ year: y, principal: Math.round(principal), total: Math.round(total), profit: Math.round(total - principal) });
  }
  return data;
}

function calcMonthly(target: number, rate: number, years: number): number {
  const r = Math.pow(1 + rate / 100, 1 / 12) - 1;
  const months = years * 12;
  if (r <= 0) return Math.ceil(target / months);
  return Math.ceil(target / ((Math.pow(1 + r, months) - 1) / r));
}

type Mode = "forward" | "reverse";

export default function TsumitatePage() {
  const [mode, setMode] = useState<Mode>("forward");

  // 順方向
  const [monthly, setMonthly] = useState("30000");
  const [rate, setRate] = useState("5");
  const [years, setYears] = useState("20");
  const [result, setResult] = useState<YearData[] | null>(null);
  const [error, setError] = useState("");

  // 逆算
  const [target, setTarget] = useState("1000");
  const [rRate, setRRate] = useState("5");
  const [rYears, setRYears] = useState("20");
  const [reverseResult, setReverseResult] = useState<{ monthly: number; data: YearData[] } | null>(null);
  const [rError, setRError] = useState("");

  function handleCalc() {
    const m = parseInt(monthly, 10);
    const r = parseFloat(rate);
    const y = parseInt(years, 10);
    if (isNaN(m) || m < 1) { setError("積立金額は1円以上で入力してください。"); return; }
    if (isNaN(r) || r < 0 || r > 50) { setError("想定年利は0〜50%で入力してください。"); return; }
    if (isNaN(y) || y < 1 || y > 50) { setError("積立期間は1〜50年で入力してください。"); return; }
    setError("");
    setResult(simulate(m, r, y));
  }

  function handleReverse() {
    const t = parseFloat(target);
    const r = parseFloat(rRate);
    const y = parseInt(rYears, 10);
    if (isNaN(t) || t < 1) { setRError("目標金額は1万円以上で入力してください。"); return; }
    if (isNaN(r) || r < 0 || r > 50) { setRError("想定年利は0〜50%で入力してください。"); return; }
    if (isNaN(y) || y < 1 || y > 50) { setRError("積立期間は1〜50年で入力してください。"); return; }
    setRError("");
    const m = calcMonthly(t * 10000, r, y);
    setReverseResult({ monthly: m, data: simulate(m, r, y) });
  }

  const final = result ? result[result.length - 1] : null;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2 tracking-tight">つみたて投資シミュレーション</h2>
      <p className="text-gray-400 text-sm mb-6">毎月コツコツ積み立てた場合の資産推移を計算</p>

      <div className="flex gap-2 text-sm mb-6">
        <Link href="/simulation/stock" className="px-4 py-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition">株式</Link>
        <Link href="/simulation/tsumitate" className="px-4 py-2 rounded-full bg-blue-500 text-white font-medium">つみたて</Link>
      </div>

      {/* モード切り替え */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6">
        <button
          onClick={() => setMode("forward")}
          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition ${mode === "forward" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500"}`}
        >
          積立額 → 最終金額
        </button>
        <button
          onClick={() => setMode("reverse")}
          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition ${mode === "reverse" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500"}`}
        >
          目標金額 → 必要積立額
        </button>
      </div>

      {mode === "forward" ? (
        <>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">毎月の積立金額（円）</label>
              <input type="number" value={monthly} onChange={(e) => setMonthly(e.target.value)} min="1" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">想定年利（%）</label>
              <input type="number" value={rate} onChange={(e) => setRate(e.target.value)} min="0" max="50" step="0.1" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">積立期間（年）</label>
              <input type="number" value={years} onChange={(e) => setYears(e.target.value)} min="1" max="50" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button onClick={handleCalc} className="w-full bg-blue-500 text-white rounded-xl py-3 font-medium hover:bg-blue-600 transition">
              シミュレーション実行
            </button>
          </div>

          {final && result && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="grid grid-cols-3 gap-4 mb-6 text-center">
                <div>
                  <p className="text-xs text-gray-400">元本合計</p>
                  <p className="text-lg font-bold">{formatCurrency(final.principal)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">運用収益</p>
                  <p className="text-lg font-bold text-green-600">+{formatCurrency(final.profit)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">最終金額</p>
                  <p className="text-lg font-bold text-blue-600">{formatCurrency(final.total)}</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={result}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 10 }} tickFormatter={(v) => `${v}年`} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`} width={50} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} labelFormatter={(l) => `${l}年目`} />
                  <Legend />
                  <Bar dataKey="principal" name="元本" fill="#94a3b8" stackId="a" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="profit" name="運用収益" fill="#34c759" stackId="a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">目標金額（万円）</label>
              <input type="number" value={target} onChange={(e) => setTarget(e.target.value)} min="1" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">想定年利（%）</label>
              <input type="number" value={rRate} onChange={(e) => setRRate(e.target.value)} min="0" max="50" step="0.1" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">積立期間（年）</label>
              <input type="number" value={rYears} onChange={(e) => setRYears(e.target.value)} min="1" max="50" className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition" />
            </div>
            {rError && <p className="text-red-500 text-sm">{rError}</p>}
            <button onClick={handleReverse} className="w-full bg-blue-500 text-white rounded-xl py-3 font-medium hover:bg-blue-600 transition">
              必要積立額を計算
            </button>
          </div>

          {reverseResult && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="text-center mb-6">
                <p className="text-sm text-gray-500 mb-1">目標達成に必要な毎月の積立額</p>
                <p className="text-3xl font-bold text-blue-600">{formatCurrency(reverseResult.monthly)}<span className="text-base font-normal text-gray-500">/月</span></p>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-6 text-center">
                <div>
                  <p className="text-xs text-gray-400">元本合計</p>
                  <p className="text-lg font-bold">{formatCurrency(reverseResult.data[reverseResult.data.length - 1].principal)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">運用収益</p>
                  <p className="text-lg font-bold text-green-600">+{formatCurrency(reverseResult.data[reverseResult.data.length - 1].profit)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">最終金額</p>
                  <p className="text-lg font-bold text-blue-600">{formatCurrency(reverseResult.data[reverseResult.data.length - 1].total)}</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reverseResult.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 10 }} tickFormatter={(v) => `${v}年`} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`} width={50} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} labelFormatter={(l) => `${l}年目`} />
                  <Legend />
                  <Bar dataKey="principal" name="元本" fill="#94a3b8" stackId="a" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="profit" name="運用収益" fill="#34c759" stackId="a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
