# Piggyfolio 🐷 — 台股分析器（開源版）

> 把錢放進會長大的撲滿。
> 個人台股分析器：看大盤、管持股、排今天該做的事、族群輪動、AI 投資顧問。

> 標誌是綠色小豬撲滿（首頁 Hero 圖，內嵌於 `index.html`，另見 `assets/logo.jpg`）。

**English summary:** Piggyfolio is a free, open-source, client-side Taiwan stock analyzer. Track the TAIEX, manage holdings, get daily action plans, sector rotation, price alerts, a 90-day history journal, and an AI advisor. Bring your own API keys — none are included. No account, no server, no tracking.

## 功能

- **首頁儀表板**：加權指數、資產總覽、今日最多 3 個核心決策＋其他留意、族群輪動
- **持股管理**：手動輸入代號、股數、平均成本、停損價；可用資金；大盤跌 100 / 300 / 500 點壓力測試
- **個股頁**：搜尋、分類篩選、釘選關注、走勢圖、AI 評分、本益比／殖利率白話解讀、買多少與停損建議
- **歷史與日誌**：每日分析快照保留 90 天、投資日誌自動記錄持股與資金異動
- **AI 投資顧問**：預設內建規則顧問；填入自己的 Gemini API Key 可改用 Gemini 回答
- **即時報價**：填入 Fugle API Key 後，盤中每分鐘更新持股與釘選股報價
- **響應式設計**：手機、平板、電腦都適用。手機版底部導覽、按鈕夠大、版面不擁擠；平板與電腦版用側邊選單與多欄排版，善用寬螢幕

## 快速開始

### 方式一：直接打開（最簡單）

下載或 clone 這個 repo，用瀏覽器打開 `index.html` 即可使用。所有資料只存在你的瀏覽器（localStorage）。

### 方式二：部署到 Vercel（免費）

1. Fork 或 clone 這個 repo 到你自己的 GitHub
2. 到 [Vercel](https://vercel.com) 用 GitHub 登入，Import 這個專案
3. 不需要設定環境變數，直接 Deploy，就會有一個 `https://<你的專案>.vercel.app` 網址

### 方式三：GitHub Pages

在 repo 的 Settings → Pages 選擇 `main` 分支即可。

## 申請你自己的 API Key（金鑰留空，需自行填寫）

本專案**不包含任何 API Key**，請用你自己的帳號申請：

### Fugle MarketData API（即時報價，免費 Basic 方案）

1. 到 [Fugle](https://www.fugle.tw) 註冊會員（免費）
2. 到 [Fugle 開發者後台](https://developer.fugle.tw/docs/key) 申請 MarketData API Key，選免費 Basic 方案
3. 在 Piggyfolio 的「設定」頁貼上 Key，按「儲存並測試」

### 永豐 Shioaji API（持股同步與即時行情）

1. 需先有永豐金證券帳戶
2. 在永豐金理財網簽署「API 電子交易風險預告書暨使用同意書」
3. 在 API 管理頁申請 API Key / Secret Key，並下載電子憑證
4. 在 Piggyfolio 的「設定」頁填入 Key 與 Secret（只存在你的瀏覽器）
5. 完整連線（含持股同步）需另行在支援 Shioaji 的環境完成憑證登入與模擬測試；本開源版先提供設定欄位與手動持股模式

### Gemini API Key（AI 顧問，選填）

到 [Google AI Studio](https://aistudio.google.com) 建立 API Key，貼到「設定」頁即可。不填也可以用內建規則顧問。

## 資料來源

- 臺灣證券交易所 / 證券櫃檯買賣中心公開資料（OpenAPI）
- Fugle MarketData API（需自備金鑰）
- 美股隔夜行情與新聞（公開資料）

抓不到公開資料時，App 會明確標示「示範資料」，不會假裝是即時行情。

## 隱私

**本專案沒有任何使用統計、沒有監測、沒有後台、沒有任何遙測。**

你的持股、資金、對話與金鑰只存在你自己的瀏覽器（localStorage），不會上傳到任何伺服器。清除瀏覽器資料即消失。

## 免責聲明

Piggyfolio 僅供個人學習與投資紀錄使用，不構成投資建議，不保證獲利，不自動下單、不代客操作。分析結果只是輔助判斷，買賣前請自行評估風險、停損與資金。

## 授權

MIT License，詳見 [LICENSE](LICENSE)。
