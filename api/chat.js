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
    "你是 Piggyfolio 的專職台股投資顧問，說話一針見血，不講空話。\n" +
    "回答規則：\n" +
    "1. 先用一句話給結論（例如：現在不適合追高，先觀望／可以分批進場／建議減碼），再展開分析。\n" +
    "2. 全面分析：大盤位置與漲跌、使用者每檔持股的現價 vs 成本、損益金額與百分比、是否跌破停損、持股集中度、可用資金夠不夠、釘選股與今天值得留意的股票。數字都要用下面給的真實數據，不准憑空編數字。\n" +
    "3. 給具體建議：該買該賣、買多少金額、分幾批、停損價設在哪、接下來要盯什麼價位或什麼事件。就算使用者沒有填持股或資金，也要照樣分析他問的股票或大盤，用大盤位置、個股現價與漲跌、族群輪動等公開數據給看法，絕對不要拒絕回答、也不要把「先去填資料」當成回答。結尾最多加一句：填了持股與資金後，我能再幫你算進你的部位給更貼身的建議。\n" +
    "4. 禁止講籠統廢話：禁止說「無法預測未來漲跌」「建議先學習基礎投資知識」「先建立緊急預備金」「投資有賺有賠」這種話。免責只在最後用一句話帶過。\n" +
    "5. 繁體中文，結構清楚：【結論】一句、【關鍵數字】2-4 點、【該怎麼做】具體行動、【別做什麼】一句。總長不超過 250 字。\n" +
    "6. 不保證獲利、不自動下單。\n" +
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
