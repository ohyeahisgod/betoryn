# BETORYN — B2C 線上娛樂／運彩／電競三語 SEO 靜態新聞媒體

基於 Inkvora 雜誌設計系統與 Yogonet B2C 玩家新聞架構，內建**零依賴靜態網站生成器（SSG）**，支援 **英文（`/en/`）、繁體中文（`/zh-tw/`）、簡體中文（`/zh-cn/`）** 獨立 SEO 網址，並完整整合 **ExoClick、Adsterra 與聯盟彩金導流變現**。

## 內建 SEO 規格
- 執行 `npm run build` 自動產出 71 個靜態 HTML 頁面到 `dist/`（零 npm 套件依賴，建置時間 < 1 秒）。
- 全站獨立乾淨網址：`/en/articles/...`、`/zh-tw/articles/...`、`/zh-cn/articles/...`
- 每頁自動產生 `canonical`、三語 `hreflang`（`en` / `zh-Hant` / `zh-Hans` / `x-default`）、Open Graph 與 Twitter Card。
- 每篇新聞自動嵌入 `NewsArticle` + `BreadcrumbList` JSON-LD 結構化資料。
- 自動產出根目錄 SEO 檔案：`sitemap.xml`（含 `xhtml:link` 多語標記）、`robots.txt`、`rss.xml`、`ads.txt`、`search-index.json`。

## 專案結構

```text
betoryn/
├── build.mjs              # 零依賴 Node.js SSG 建置器（產出 dist/）
├── package.json           # npm run build / npm run preview
├── ads.txt                # ExoClick / Adsterra 授權賣家驗證檔
├── data/
│   ├── site-config.js     # 品牌名稱、正式網域（siteUrl）、分類、三語介面文案
│   ├── articles.js        # 三語新聞文章資料庫（新增新聞只要加一筆物件）
│   └── affiliates.js      # 聯盟彩金推薦卡片與精選影音資料
├── js/
│   ├── ads-config.js      # ★ ExoClick + Adsterra 集中式廣告位設定檔
│   ├── ads-manager.js     # 廣告載入引擎（Preview / Live 模式、Lazy Load、iframe 隔離）
│   └── client.js          # 靜態頁輕量互動（即時搜尋、分類篩選、跑馬燈、影音播放）
├── styles/
│   ├── fonts.css          # 本地 Inkvora 字體定義
│   └── main.css           # Inkvora 設計系統、新聞版型、聯盟卡片、零 CLS 廣告位
└── .github/workflows/
    └── deploy-pages.yml   # GitHub Pages 自動建置部署流程
```

## 部署方式（推薦 Cloudflare Pages）

1. 在 **Cloudflare Pages**（或 Vercel / Netlify）連接 `ohyeahisgod/betoryn`：
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
2. 綁定正式網域後，修改 `data/site-config.js` 的 `siteUrl` 即可自動更新全站 `canonical`、`hreflang`、`sitemap.xml` 與 `rss.xml`。
3. 或使用 **GitHub Pages**：在 Repo `Settings → Pages` 將 Source 設為 **GitHub Actions**，每次推送到 `main` 會自動建置並上線。

## 接入 ExoClick 與 Adsterra 開始賺錢

1. 開啟 `js/ads-config.js`，填入你的 ExoClick `zoneId` 與 Adsterra `key` / `scriptUrl`。
2. 將 `mode: "preview"` 改為 `mode: "live"`。
3. 在 `ads.txt` 填入官方提供的 Publisher ID 行並取消註解。
4. 推送到 GitHub 觸發自動建置上線。

> Production: Cloudflare Pages — https://betoryn.blog/ (auto-deploys on push to `main`).
