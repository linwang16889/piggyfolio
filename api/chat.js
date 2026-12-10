// Piggyfolio AI advisor proxy (Vercel Serverless Function).
// The Gemini API key lives ONLY as a Vercel environment variable
// (GEMINI_API_KEY) — it is never sent to the browser or stored in the repo.
// No user holdings, cash, or chat history leaves the request except what the
// user typed in this one question plus their portfolio summary for context.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    res.status(503).json({ error: "AI 尚未設定" });
    return;
  }
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const question = String((body && body.question) || "").slice(0, 1000);
  const context = String((body && body.context) || "").slice(0, 2000);
  if (!question.trim()) {
    res.status(400).json({ error: "問題是空的" });
    return;
  }
  const prompt =
    "你是 Piggyfolio 的 AI 投資顧問，繁體中文回答，簡短 1-3 句，不報明牌、不保證獲利、不自動下單。\n" +
    context +
    "\n使用者問題：" + question;
  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + key,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );
    const j = await r.json();
    const ans = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0] && j.candidates[0].content.parts[0].text;
    if (!ans) {
      res.status(502).json({ error: "Gemini 沒有回應" });
      return;
    }
    res.status(200).json({ answer: ans });
  } catch (e) {
    res.status(502).json({ error: "Gemini 連線失敗" });
  }
}
