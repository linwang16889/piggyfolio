// Piggyfolio fundamentals proxy (Vercel Serverless Function).
// Fetches REAL P/E, dividend yield and P/B from TWSE BWIBBU_d
// (public, no key) and returns only the requested codes.
// Tries today, then walks back up to 7 days to find a trading day.
export default async function handler(req, res) {
  const codes = String((req.query && req.query.codes) || "")
    .split(",").map((c) => c.replace(/[^0-9]/g, "").slice(0, 6)).filter(Boolean);
  if (!codes.length) {
    res.status(400).json({ error: "codes required" });
    return;
  }
  const want = new Set(codes);
  for (let back = 0; back < 7; back++) {
    const d = new Date();
    d.setDate(d.getDate() - back);
    const yyyymmdd = String(d.getFullYear()) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    try {
      const r = await fetch(
        "https://www.twse.com.tw/exchangeReport/BWIBBU_d?response=json&date=" + yyyymmdd + "&selectType=ALL",
        { headers: { "User-Agent": "Piggyfolio/1.0" } }
      );
      const j = await r.json();
      if (!j || j.stat !== "OK" || !Array.isArray(j.data)) continue;
      const out = {};
      for (const row of j.data) {
        const code = String(row[0]);
        if (!want.has(code)) continue;
        const num = (v) => {
          const n = parseFloat(String(v).replace(/,/g, ""));
          return Number.isFinite(n) ? n : null;
        };
        out[code] = { pe: num(row[5]), yieldPct: num(row[3]), pb: num(row[6]), date: j.date };
      }
      if (Object.keys(out).length) {
        res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=3600");
        res.status(200).json({ date: j.date, fundamentals: out });
        return;
      }
    } catch (e) { /* try an earlier day */ }
  }
  res.status(200).json({ date: null, fundamentals: {} });
}
