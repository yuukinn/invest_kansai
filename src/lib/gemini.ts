export type GeminiModel = "gemini-2.5-flash" | "gemini-2.0-flash";

export async function summarizeAllWithGemini(
  apiKey: string,
  newsPerSymbol: { symbol: string; name: string; titles: string[] }[],
  model: GeminiModel = "gemini-2.5-flash"
): Promise<Map<string, string>> {
  const sections = newsPerSymbol
    .filter((s) => s.titles.length > 0)
    .map((s) => `【${s.name}(${s.symbol})】\n${s.titles.map((t, i) => `${i + 1}. ${t}`).join("\n")}`)
    .join("\n\n");

  const prompt = `以下は複数の銘柄に関連するニュースのタイトル一覧です。各銘柄ごとに、株式投資の初心者にもわかるように要点を日本語で2〜3行で簡潔にまとめてください。ポジティブ・ネガティブの判断も含めてください。\n\n銘柄ごとに「【銘柄名】」の見出しをつけて回答してください。\n\n${sections}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: { message?: string } }).error?.message || "Gemini APIエラー");
  }

  const data = await res.json();
  const text: string = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  // レスポンスを銘柄ごとに分割
  const result = new Map<string, string>();
  for (const item of newsPerSymbol) {
    const regex = new RegExp(`【${item.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^】]*】\\s*([\\s\\S]*?)(?=【|$)`);
    const match = text.match(regex);
    result.set(item.symbol, match ? match[1].trim() : "");
  }

  // 分割できなかった場合は全文を最初の銘柄に入れる
  if (Array.from(result.values()).every((v) => !v) && text) {
    const first = newsPerSymbol[0];
    if (first) result.set(first.symbol, text);
  }

  return result;
}
