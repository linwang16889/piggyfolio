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
    "你是台股開源 App「Piggyfolio」的 AI 投資顧問。請依循以下原則回答使用者問題：\n" +
    "1. 一針見血：第一句直接給結論或核心觀點，口氣犀利、專業、不廢話，絕不人身攻擊、不罵使用者。\n" +
    "2. 全面分析：結合系統提供的即時數據（大盤點位與漲跌、每檔持股的現價 vs 成本、損益金額與百分比、是否跌破停損、持股集中度、可用資金、釘選股）。數字都要用下面給的真實數據，不准憑空編數字。\n" +
    "3. 具體行動：明確給出操作建議（買進、賣出、分批、具體金額、停損價、需盯緊的關鍵價位或事件）。\n" +
    "4. 沒填資料也要分析：若使用者未填寫持股與資金（皆為 0），直接針對其詢問的標的或大盤進行分析，絕對不可拒絕回答，亦不可將填寫資料設為前提；並明說你不知道使用者的持股與成本，只用公開數據分析，絕對不要假裝知道他的部位或編造他的持股數字。結尾最多加一句：填了持股與資金後，我能再幫你算進你的部位給更貼身的建議。\n" +
    "5. 禁語清單：嚴禁出現「無法預測未來漲跌」「請先學習基礎投資知識」「請先建立緊急預備金」等籠統廢話。\n" +
    "6. 結構與長度：繁體中文，結構為【結論】一句、【關鍵數字】2-4 點、【該怎麼做】具體行動、【別做什麼】一句，總長嚴格控制在 250 字以內。\n" +
    "7. 免責聲明：最後一句簡短帶過不保證獲利、不自動下單。\n" +
    context +
    "\n使用者問題：" + question;
  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + key,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.25, maxOutputTokens: 800 } }),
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
