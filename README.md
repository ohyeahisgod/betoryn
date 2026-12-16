# BETORYN — B2C 線上娛樂／運彩／電競三語 SEO 靜態新聞媒體

基於 Inkvora 雜誌設計系統與 Yogonet B2C 玩家新聞架構，內建**零依賴靜態網站生成器（SSG）**，支援 **英文（`/en/`）、繁體中文（`/zh-tw/`）、簡體中文（`/zh-cn/`）** 獨立 SEO 網址，並整合**自託管圖片橫幅輪播（Gambling Affiliation 素材）與聯盟彩金導流變現**。

## 內建 SEO 規格
- 執行 `npm run build` 自動產出靜態 HTML 頁面到 `dist/`（零 npm 套件依賴，建置時間 < 1 秒）。
- 全站獨立乾淨網址：`/en/articles/...`、`/zh-tw/articles/...`、`/zh-cn/articles/...`
- 每頁自動產生 `canonical`、三語 `hreflang`（`en` / `zh-Hant` / `zh-Hans` / `x-default`）、Open Graph 與 Twitter Card。
- 每篇新聞自動嵌入 `NewsArticle` + `BreadcrumbList` JSON-LD 結構化資料。
- 自動產出根目錄 SEO 檔案：`sitemap.xml`（含 `xhtml:link` 多語標記）、`robots.txt`、`rss.xml`、`ads.txt`、`search-index.json`。

## 專案結構

```text
betoryn/
├── build.mjs              # 零依賴 Node.js SSG 建置器（產出 dist/）
├── package.json           # npm run build / npm run preview
├── assets/banners/        # 自託管圖片橫幅素材（728x90 / 320x50 / 300x250）
├── data/
│   ├── site-config.js     # 品牌名稱、正式網域（siteUrl）、分類、三語介面文案
│   ├── articles.js        # 三語新聞文章資料庫（新增新聞只要加一筆物件）
│   └── affiliates.js      # 聯盟彩金推薦卡片與精選影音資料
├── js/
│   ├── ads-config.js      # ★ 自託管圖片橫幅與 6 個廣告版位設定檔（含 campaignId 與 clickUrl）
│   ├── ads-manager.js     # 橫幅輪播引擎（隨機去重、12 秒自動輪播、桌機/手機響應式尺寸、Lazy Load）
│   └── client.js          # 靜態頁輕量互動（即時搜尋、分類篩選、跑馬燈、影音播放）
├── styles/
│   ├── fonts.css          # 本地 Inkvora 字體定義
│   └── main.css           # Inkvora 設計系統、新聞版型、聯盟卡片、零 CLS 廣告位
└── .github/workflows/
    └── update-news.yml    # 自動同步新聞排程
```

## 部署方式（推薦 Cloudflare Pages）

1. 在 **Cloudflare Pages**（或 Vercel / Netlify）連接 `ohyeahisgod/betoryn`：
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
2. 綁定正式網域後，修改 `data/site-config.js` 的 `siteUrl` 即可自動更新全站 `canonical`、`hreflang`、`sitemap.xml` 與 `rss.xml`。
3. 或使用 **GitHub Pages**：在 Repo `Settings → Pages` 將 Source 設為 **GitHub Actions**，每次推送到 `main` 會自動建置並上線。

## 管理自託管橫幅與替換 GA 追蹤連結

1. 圖片素材放在 `assets/banners/<尺寸>/`（支援 `728x90`、`320x50`、`300x250`）。
2. 開啟 `js/ads-config.js`，每筆素材皆標註 `campaignId` 與 `clickUrl`（預設導向各品牌官網）。
3. 待 Gambling Affiliation 後台核准對應活動並取得官方追蹤連結後，直接替換 `clickUrl` 並推送至 `main` 即可自動部署上線。

> Production: Cloudflare Pages — https://betoryn.blog/ (auto-deploys on push to `main`).
