"use client";

import { useState } from "react";
import { Key, Eye, EyeOff } from "lucide-react";

interface Props {
  apiKey: string;
  onChange: (key: string) => void;
}

export default function GeminiKeyInput({ apiKey, onChange }: Props) {
  const [show, setShow] = useState(false);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-2">
        <Key size={16} className="text-gray-400" />
        <p className="text-sm font-medium text-gray-600">Gemini APIキー</p>
      </div>
      <p className="text-xs text-gray-400 mb-3">AI要約に必要です。キーはブラウザ内のみで保持され、どこにも保存されません。</p>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={apiKey}
          onChange={(e) => onChange(e.target.value)}
          placeholder="AIza..."
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 pr-10 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
          aria-label="Gemini APIキー"
        />
        <button
          onClick={() => setShow(!show)}
          className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
          aria-label={show ? "非表示" : "表示"}
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}
