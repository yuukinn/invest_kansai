"use client";

import { useState, useMemo } from "react";
import { glossaryTerms } from "@/lib/data";
import Link from "next/link";

const CATEGORIES = ["すべて", ...Array.from(new Set(glossaryTerms.map((t) => t.category)))];

export default function GlossaryPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("すべて");

  const filtered = useMemo(() => {
    return glossaryTerms.filter((t) => {
      const matchCat = category === "すべて" || t.category === category;
      const matchSearch = !search || t.term.includes(search) || t.reading.includes(search) || t.description.includes(search);
      return matchCat && matchSearch;
    });
  }, [search, category]);

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-2xl font-bold tracking-tight">用語辞書</h2>
        <Link href="/learn/quiz" className="text-blue-500 text-sm hover:underline">クイズに挑戦 →</Link>
      </div>
      <p className="text-gray-400 text-sm mb-6">株式投資の基本用語を学ぼう</p>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="用語を検索"
        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition mb-4"
        aria-label="用語検索"
      />

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm transition ${
              category === cat ? "bg-blue-500 text-white font-medium" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-gray-400 text-center py-12">該当する用語が見つかりませんでした</p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((term) => (
            <li key={term.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-baseline gap-2 mb-1">
                <h3 className="font-semibold text-base">{term.term}</h3>
                <span className="text-xs text-gray-400">{term.reading}</span>
              </div>
              <span className="inline-block text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full mb-2">{term.category}</span>
              <p className="text-sm text-gray-600 mb-2">{term.description}</p>
              <p className="text-xs text-gray-400">例：{term.example}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
