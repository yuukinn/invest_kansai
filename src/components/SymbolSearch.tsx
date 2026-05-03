"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { searchSymbol } from "@/lib/api";
import { SearchResult } from "@/lib/types";

interface Props {
  onSelect: (result: SearchResult) => void;
  placeholder?: string;
}

export default function SymbolSearch({ onSelect, placeholder = "銘柄名またはコードで検索" }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await searchSymbol(q);
      setResults(res);
      setOpen(res.length > 0);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => doSearch(query), 400);
    return () => clearTimeout(timerRef.current);
  }, [query, doSearch]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
        aria-label="銘柄検索"
      />
      {loading && <span className="absolute right-3 top-3.5 text-sm text-gray-400">検索中…</span>}
      {open && results.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full rounded-xl border border-gray-100 bg-white shadow-lg max-h-64 overflow-y-auto" role="listbox">
          {results.map((r) => (
            <li
              key={r.symbol}
              role="option"
              aria-selected={false}
              className="cursor-pointer px-4 py-3 hover:bg-gray-50 transition text-sm"
              onClick={() => { onSelect(r); setQuery(""); setOpen(false); }}
            >
              <span className="font-medium">{r.name}</span>
              <span className="ml-2 text-gray-400">{r.symbol}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
