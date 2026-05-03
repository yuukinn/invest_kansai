"use client";

import { useState, useEffect } from "react";
import { v4 as uuid } from "uuid";
import { getWatchlist, saveWatchlist } from "@/lib/storage";
import { WatchlistItem, SearchResult } from "@/lib/types";
import SymbolSearch from "@/components/SymbolSearch";
import { X } from "lucide-react";

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMemo, setEditMemo] = useState("");

  useEffect(() => { setItems(getWatchlist()); }, []);

  function handleAdd(result: SearchResult) {
    if (items.some((i) => i.symbol === result.symbol)) {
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
    const updated = [...items, newItem];
    setItems(updated);
    saveWatchlist(updated);
  }

  function handleDelete(id: string) {
    const updated = items.filter((i) => i.id !== id);
    setItems(updated);
    saveWatchlist(updated);
  }

  function startEdit(item: WatchlistItem) {
    setEditingId(item.id);
    setEditMemo(item.memo);
  }

  function saveMemo(id: string) {
    if (editMemo.length > 200) { alert("メモは200文字以内で入力してください。"); return; }
    const updated = items.map((i) => (i.id === id ? { ...i, memo: editMemo } : i));
    setItems(updated);
    saveWatchlist(updated);
    setEditingId(null);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 tracking-tight">ウォッチリスト</h2>
      <div className="mb-6">
        <SymbolSearch onSelect={handleAdd} />
      </div>

      {items.length === 0 ? (
        <p className="text-gray-400 text-center py-12">上の検索ボックスから銘柄を追加してください</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-xs text-gray-400">{item.symbol}</p>
                </div>
                <button onClick={() => handleDelete(item.id)} className="text-gray-300 hover:text-red-400 transition" aria-label={`${item.name}を削除`}><X size={18} /></button>
              </div>

              {editingId === item.id ? (
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={editMemo}
                    onChange={(e) => setEditMemo(e.target.value)}
                    maxLength={200}
                    className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                    placeholder="メモを入力（200文字以内）"
                    aria-label="メモ"
                  />
                  <button onClick={() => saveMemo(item.id)} className="text-blue-500 text-sm font-medium">保存</button>
                  <button onClick={() => setEditingId(null)} className="text-gray-400 text-sm">取消</button>
                </div>
              ) : (
                <div className="mt-2 flex items-center gap-2">
                  <p className="text-sm text-gray-500 flex-1">{item.memo || "メモなし"}</p>
                  <button onClick={() => startEdit(item)} className="text-xs text-blue-500 hover:underline">編集</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
