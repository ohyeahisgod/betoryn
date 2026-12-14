# BETORYN — B2C 線上娛樂／運彩／電競三語新聞媒體（Inkvora 風格改造版）

基於 Inkvora 的雜誌級視覺設計系統（`#f5f5f2` 暖紙底色、`#111111` 墨黑排版、`#e03c31` 編輯紅、`Newsreader` 襯線標題 + `General Sans` + `Inter`），重構為 **Yogonet 風格的 B2C 玩家新聞門戶**，支援 **英文 / 繁體中文 / 簡體中文** 即時切換，並完整整合 **ExoClick、Adsterra 與聯盟彩金導流變現**。

## 專案結構

```text
yogonet-b2c/
├── index.html             # 主頁面框架（零打包工具，可直接部署至 Cloudflare Pages / Vercel / Netlify）
├── styles/
│   ├── fonts.css          # 本地 Inkvora 字體定義
│   └── main.css           # Inkvora 設計系統、新聞版型、聯盟卡片、零 CLS 廣告位樣式
├── data/
│   ├── site-config.js     # 品牌名稱、分類、三語介面文案
│   ├── articles.js        # 三語新聞文章資料庫（新增新聞只要加一筆物件）
│   └── affiliates.js      # 聯盟彩金推薦卡片與精選影音資料
├── js/
│   ├── ads-config.js      # ★ ExoClick + Adsterra 集中式廣告位設定檔
│   ├── ads-manager.js     # 廣告載入引擎（支援 Preview / Live 模式、Lazy Load、iframe 隔離）
│   └── app.js             # 路由、三語切換、即時搜尋、新聞與文章閱讀頁
└── assets/
    ├── fonts/             # 本地字體檔
    └── images/            # 本地新聞配圖
```

## 如何接上 ExoClick 與 Adsterra 開始變現

1. 開啟 `js/ads-config.js`。
2. 填入你在 ExoClick 後台取得的 `zoneId`，以及在 Adsterra 後台取得的 `key`、`invokeUrl` 或 `containerId` / `scriptUrl`。
3. 如要啟用 Adsterra Social Bar，將 `networks.adsterra.socialBarEnabled` 設為 `true` 並填入官方腳本網址。
4. 將最上方的 `mode: "preview"` 改為 `mode: "live"` 並存檔，全站 6 大版位即刻開始投放真實廣告：
   - `header_leaderboard`：頁首橫幅（728x90 / 320x50）
   - `sidebar_rect_top`：右側欄高轉換矩形（300x250）
   - `home_native_feed`：首頁新聞流原生推薦（Native Widget）
   - `article_mid_banner`：文章內文中段橫幅（讀者滑到中段自動插入）
   - `article_bottom_native`：文章結尾原生推薦（Adsterra Native）
   - `sticky_footer_bar`：底部固定置頂條（可關閉）

## 如何新增新聞與聯盟優惠

- **新增新聞**：編輯 `data/articles.js`，在 `ARTICLES_DATA` 陣列最上方新增一筆文章物件即可（自動出現在首頁、分類頁、搜尋與即時快訊）。
- **修改合作連結**：編輯 `data/affiliates.js`，替換 `ctaUrl` 成你的聯盟推廣追蹤連結。
