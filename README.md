# BriefRounds｜英文醫學文獻摘要與研究圖卡

[開啟線上試用版](https://briefrounds-peds.miniparsnip2.chatgpt.site)

供醫學寫作者準備讀書會簡報時，快速整理英文研究摘要、核對不同族群的比較數值，並匯出附來源的圖卡。

## 試用步驟

1. 在 **Create brief** 輸入 DOI `10.1056/NEJMoa1414850`，按 **Generate brief**。
2. 查看 LEAP 試驗的兩張圖，逐一比對原句、組別和百分比。若顯示 Offline example，代表使用備用範例。
3. 按 **PNG** 預覽或下載圖卡。可透過 **Give feedback** 提供意見，請勿輸入病人或個人資料。

## 原型範圍

支援 Europe PMC 收錄的英文摘要、文字型 PDF 前三頁和直接貼上的文字。工具以規則擷取原句，並為部分可辨識的組間百分比或含 95% 信賴區間的效應值繪圖。摘要及圖表可能遺漏或誤判結果，請核對原文。本工具僅供教育與原型測試。

## 程式碼

- [文獻輸入及查詢](app/Builder.tsx)
- [摘要擷取](app/extract.ts)
- [圖表資料辨識](app/figures.ts)
- [圖卡繪製及匯出](app/Visual.tsx)
- [回饋寫入端點](app/api/feedback/route.ts)

## 本機開發

使用 Node.js 22.13 以上與 npm。此版本移除了線上部署識別碼、未使用的介面範本及資料庫內容。為方便透過瀏覽器上傳，設定檔移到根目錄 hosting.json。網站使用 Vinext、Cloudflare Workers 與 D1。GitHub Pages 單獨無法執行回饋端點。

在專案根目錄執行以下命令，僅需在首次建立本機資料庫時執行 SQL。

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_peaceful_machine_man.sql
npm run dev
```

PDF.js 授權見 [LICENSE](public/pdf/LICENSE)。
