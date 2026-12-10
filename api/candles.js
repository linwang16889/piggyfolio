// Piggyfolio K-line proxy (Vercel Serverless Function).
// Fetches REAL daily OHLC from TWSE STOCK_DAY (public, no key) for the
// requested stock and returns candles as JSON. No user data, no keys.
export default async function handler(req, res) {
  const code = String((req.query && req.query.code) || "").replace(/[^0-9]/g, "").slice(0, 6);
  if (!code) {
    res.status(400).json({ error: "code required" });
    return;
  }
  const months = Math.min(Math.max(parseInt(String(req.query.months || "3"), 10) || 3, 1), 6);
  const now = new Date();
  const candles = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const yyyymm = String(d.getFullYear()) + String(d.getMonth() + 1).padStart(2, "0") + "01";
    try {
      const r = await fetch(
        "https://www.twse.com.tw/exchangeReport/STOCK_DAY?response=json&date=" + yyyymm + "&stockNo=" + code,
        { headers: { "User-Agent": "Piggyfolio/1.0" } }
      );
      const j = await r.json();
      const rows = (j && j.data) || [];
      for (const row of rows) {
        // row: [ROC date "115/12/09", shares, amount, open, high, low, close, change, turnover]
        const parts = String(row[0]).split("/");
        if (parts.length !== 3) continue;
        const date = String(parseInt(parts[0], 10) + 1911) + "-" + parts[1].padStart(2, "0") + "-" + parts[2].padStart(2, "0");
        const num = (v) => parseFloat(String(v).replace(/,/g, ""));
        candles.push({
          date,
          open: num(row[3]),
          high: num(row[4]),
          low: num(row[5]),
          close: num(row[6]),
          volume: num(row[1]),
        });
      }
    } catch (e) {
      // one month failing should not kill the whole series
    }
  }
  candles.sort((a, b) => a.date.localeCompare(b.date));
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
  res.status(200).json({ code, candles: candles.slice(-90) });
}
