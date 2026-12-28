#!/usr/bin/env node
/**
 * BETORYN Zero-Dependency Static Site Generator (SSG)
 * --------------------------------------------------------------------------
 * Reads data/site-config.js, data/articles.js, data/affiliates.js, and
 * js/ads-config.js, and compiles clean, SEO-crawlable trilingual HTML pages
 * (/en/, /zh-tw/, /zh-cn/), NewsArticle JSON-LD, hreflang, sitemap.xml,
 * robots.txt, rss.xml, ads.txt, and search-index.json into ./dist
 *
 * Run: node build.mjs (or npm run build)
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, "dist");

function loadBrowserData() {
  const sandbox = { window: {} };
  const files = [
    "data/site-config.js",
    "data/affiliates.js",
    "data/articles.js",
    "data/legal.js",
    "js/ads-config.js"
  ];
  for (const rel of files) {
    const code = fs.readFileSync(path.join(__dirname, rel), "utf8");
    vm.runInNewContext(code, sandbox, { filename: rel });
  }
  return {
    CONFIG: sandbox.window.SITE_CONFIG,
    AFFILIATES: sandbox.window.AFFILIATES_DATA,
    ARTICLES: sandbox.window.ARTICLES_DATA,
    LEGAL: sandbox.window.LEGAL_DATA,
    ADS_CONFIG: sandbox.window.ADS_CONFIG
  };
}

const { CONFIG, AFFILIATES, ARTICLES, LEGAL, ADS_CONFIG } = loadBrowserData();
const SITE_URL = (CONFIG.siteUrl || "https://betoryn.blog").replace(/\/+$/, "");

// Brand entity: one stable organization identity across homepages, the
// about page and every article's publisher, so search engines can tie
// the brand name (and the bare domain) to this site.
const ORG_ID = `${SITE_URL}/#organization`;
function organizationSchema(lang) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    "@id": ORG_ID,
    name: CONFIG.brandName,
    alternateName: ["betoryn.blog", "Betoryn"],
    url: `${SITE_URL}/zh-tw/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/assets/images/Szrap7FOVoeIylFdkgVFHrzULg.png`
    },
    email: "hello@betoryn.blog",
    description: t(CONFIG.tagline, lang.code),
    inLanguage: ["en", "zh-Hant", "zh-Hans"],
    contactPoint: {
      "@type": "ContactPoint",
      email: "hello@betoryn.blog",
      contactType: "editorial"
    }
  };
}

// Reading time is derived from the actual body length, never hand-set:
// ~400 CJK chars/min or ~200 English words/min, whichever language is longer.
for (const art of ARTICLES) {
  const strip = (blocks) =>
    (Array.isArray(blocks) ? blocks.join(" ") : String(blocks || ""))
      .replace(/<[^>]+>/g, " ")
      .replace(/^##\s*/gm, " ");
  const zhChars = strip(art.body && (art.body["zh-TW"] || art.body.en)).replace(/\s/g, "").length;
  const enWords = strip(art.body && art.body.en).split(/\s+/).filter(Boolean).length;
  art.readTime = Math.max(1, Math.round(Math.max(zhChars / 400, enWords / 200)));
}

// Listing pages (home grid, /latest/, category pages) show the newest
// articles first. ARTICLES itself keeps manual guides first, so listings
// sort by date; Array.prototype.sort is stable, so same-date articles
// keep their existing order.
const PAGE_SIZE = 12;
const ARTICLES_BY_DATE = [...ARTICLES].sort((a, b) =>
  String(b.date || "").localeCompare(String(a.date || ""))
);

// Homepage hero rotates with the news: the lead + stack are the newest
// synced articles that have finished editorial cleanup (both Chinese
// titles written), so a just-synced English draft never becomes the
// homepage lead during the sync-to-cleanup window. The manual guides
// stay on the first screen as the editors' picks rail instead.
const hasCjk = (s) => /[㐀-鿿]/.test(String(s || ""));
const isCleaned = (a) =>
  a.title && hasCjk(a.title["zh-TW"]) && hasCjk(a.title["zh-CN"]);
const HERO_ARTICLES = ARTICLES_BY_DATE.filter(
  (a) => a.sourceUrl && isCleaned(a)
).slice(0, 5);
const EDITORS_PICKS = ARTICLES.filter((a) => a.featured).slice(0, 5);
const HOME_HERO = HERO_ARTICLES.length >= 5 ? HERO_ARTICLES : ARTICLES.slice(0, 5);
const HOME_PICKS = EDITORS_PICKS.length ? EDITORS_PICKS : ARTICLES.slice(0, 5);

function listingItems(catSlug) {
  return catSlug === "latest"
    ? ARTICLES_BY_DATE
    : ARTICLES_BY_DATE.filter((a) => a.category === catSlug);
}

function listingPageCount(catSlug) {
  return Math.max(1, Math.ceil(listingItems(catSlug).length / PAGE_SIZE));
}

function listingRoute(catSlug, page) {
  const baseRoute = catSlug === "latest" ? "latest/" : `topics/${catSlug}/`;
  return page > 1 ? `${baseRoute}page/${page}/` : baseRoute;
}

function renderPagination(lang, catSlug, page, totalPages) {
  if (totalPages <= 1) return "";
  const href = (n) => `/${lang.slug}/${listingRoute(catSlug, n)}`;
  const pageLabel = (n) => t(CONFIG.ui.paginationPage, lang.code).replace("{n}", n);
  // Windowed page numbers so the nav stays short as the archive grows.
  const wanted = new Set([1, totalPages, page - 2, page - 1, page, page + 1, page + 2]);
  const numbers = [...wanted].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const parts = [];
  if (page > 1) {
    parts.push(`<a class="pagination-link" href="${href(page - 1)}" rel="prev">${esc(t(CONFIG.ui.paginationPrev, lang.code))}</a>`);
  }
  let prev = 0;
  for (const n of numbers) {
    if (prev && n - prev > 1) parts.push(`<span class="pagination-ellipsis" aria-hidden="true">…</span>`);
    parts.push(
      n === page
        ? `<span class="pagination-link pagination-current" aria-current="page" aria-label="${esc(pageLabel(n))}">${n}</span>`
        : `<a class="pagination-link" href="${href(n)}" aria-label="${esc(pageLabel(n))}">${n}</a>`
    );
    prev = n;
  }
  if (page < totalPages) {
    parts.push(`<a class="pagination-link" href="${href(page + 1)}" rel="next">${esc(t(CONFIG.ui.paginationNext, lang.code))}</a>`);
  }
  return `<nav class="pagination" aria-label="${esc(t(CONFIG.ui.paginationLabel, lang.code))}">${parts.join("")}</nav>`;
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function t(obj, langCode) {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  return obj[langCode] || obj.en || Object.values(obj)[0] || "";
}


function imgSrc(image) {
  const src = String(image || "");
  return /^https?:\/\//.test(src) ? src : `/${src.replace(/^\/+/, "")}`;
}

function getCategory(slug) {
  return CONFIG.categories.find((c) => c.slug === slug) || CONFIG.categories[0];
}

function authorName(art, langCode) {
  const author = String((art && art.author) || "");
  if (author.startsWith("BETORYN")) {
    return langCode === "en" ? "BETORYN Editors" : langCode === "zh-CN" ? "BETORYN 编辑部" : "BETORYN 編輯部";
  }
  return author;
}

const TAG_LABELS = {
  "Bankroll": { "zh-TW": "資金控管", "zh-CN": "资金控管" },
  "Beginners": { "zh-TW": "新手入門", "zh-CN": "新手入门" },
  "Bet Builder": { "zh-TW": "同場串關", "zh-CN": "同场串关" },
  "Bonus Buy": { "zh-TW": "購買彩金", "zh-CN": "购买彩金" },
  "Bonuses": { "zh-TW": "彩金優惠", "zh-CN": "彩金优惠" },
  "Cashback": { "zh-TW": "返水", "zh-CN": "返水" },
  "Crypto": { "zh-TW": "加密貨幣", "zh-CN": "加密货币" },
  "Esports": { "zh-TW": "電競", "zh-CN": "电竞" },
  "Esports Betting": { "zh-TW": "電競投注", "zh-CN": "电竞投注" },
  "Football": { "zh-TW": "足球", "zh-CN": "足球" },
  "Game Shows": { "zh-TW": "遊戲秀", "zh-CN": "游戏秀" },
  "Licensing": { "zh-TW": "牌照查核", "zh-CN": "牌照查核" },
  "Live Casino": { "zh-TW": "真人荷官", "zh-CN": "真人荷官" },
  "Live Odds": { "zh-TW": "即時賠率", "zh-CN": "即时赔率" },
  "Map Veto": { "zh-TW": "地圖 BP", "zh-CN": "地图 BP" },
  "Multipliers": { "zh-TW": "倍數遊戲", "zh-CN": "倍数游戏" },
  "New Releases": { "zh-TW": "新遊戲", "zh-CN": "新游戏" },
  "Odds": { "zh-TW": "賠率", "zh-CN": "赔率" },
  "Online Casino": { "zh-TW": "線上娛樂城", "zh-CN": "线上娱乐城" },
  "Player Tips": { "zh-TW": "玩家提示", "zh-CN": "玩家提示" },
  "Prediction Markets": { "zh-TW": "預測市場", "zh-CN": "预测市场" },
  "Responsible Play": { "zh-TW": "理性博弈", "zh-CN": "理性博彩" },
  "Roulette": { "zh-TW": "輪盤", "zh-CN": "轮盘" },
  "Safety": { "zh-TW": "玩家安全", "zh-CN": "玩家安全" },
  "Slots": { "zh-TW": "老虎機", "zh-CN": "老虎机" },
  "Sports Betting": { "zh-TW": "運彩投注", "zh-CN": "体彩投注" },
  "Strategy": { "zh-TW": "策略", "zh-CN": "策略" },
  "Trading": { "zh-TW": "交易", "zh-CN": "交易" },
  "Wagering": { "zh-TW": "流水條款", "zh-CN": "流水条款" },
  "Withdrawals": { "zh-TW": "出金", "zh-CN": "出金" }
};

function tagLabel(tag, langCode) {
  const cat = CONFIG.categories.find((c) => c.slug === tag);
  if (cat) return t(cat.name, langCode);
  const label = TAG_LABELS[tag];
  return label ? label[langCode] || tag : tag;
}

function formatDate(dateStr, langCode) {
  const d = new Date(dateStr + "T00:00:00Z");
  const locale = langCode === "en" ? "en-US" : langCode;
  try {
    return d.toLocaleDateString(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC"
    });
  } catch {
    return dateStr;
  }
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeOut(relPath, content) {
  const full = path.join(DIST, relPath);
  ensureDir(path.dirname(full));
  fs.writeFileSync(full, content, "utf8");
}

function copyDir(src, dest) {
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function renderAdSlot(slotKey, disclosureLabel) {
  const slot = ADS_CONFIG.slots && ADS_CONFIG.slots[slotKey];
  if (!ADS_CONFIG.enabled || !slot || !slot.enabled) return "";
  const formatClass =
    slot.format === "leaderboard"
      ? "ad-slot-leaderboard"
      : slot.format === "rectangle"
        ? "ad-slot-rectangle"
        : "ad-slot-native";
  return `
    <aside class="ad-slot-wrapper" data-ad-slot="${esc(slotKey)}" aria-label="${esc(disclosureLabel)}">
      <span class="ad-slot-label">${esc(disclosureLabel)}</span>
      <div class="ad-slot-box ${formatClass}"></div>
    </aside>
  `;
}

function renderArticleCard(art, lang) {
  const cat = getCategory(art.category);
  const base = `/${lang.slug}`;
  return `
    <article class="article-card" data-category="${esc(art.category)}">
      <a href="${base}/articles/${esc(art.slug)}/" class="card-img-wrap">
        <img src="${esc(imgSrc(art.image))}" alt="${esc(t(art.title, lang.code))}" loading="lazy" />
      </a>
      <div class="card-body">
        <a href="${base}/topics/${esc(cat.slug)}/" class="kicker">${esc(t(cat.name, lang.code))}</a>
        <a href="${base}/articles/${esc(art.slug)}/">
          <h3 class="card-title">${esc(t(art.title, lang.code))}</h3>
        </a>
        <p class="card-excerpt">${esc(t(art.excerpt, lang.code))}</p>
        <div class="meta-row">
          <span>${esc(authorName(art, lang.code))}</span>
          <span class="meta-sep">·</span>
          <time datetime="${esc(art.date)}">${esc(formatDate(art.date, lang.code))}</time>
          <span class="meta-sep">·</span>
          <span>${art.readTime} ${esc(t(CONFIG.ui.minRead, lang.code))}</span>
        </div>
      </div>
    </article>
  `;
}

function renderAffiliateCard(aff, lang) {
  const pros = aff.pros[lang.code] || aff.pros.en;
  return `
    <div class="aff-card">
      <div class="aff-card-top">
        ${aff.logo
          ? `<img class="aff-brand-logo" src="/${esc(aff.logo)}" alt="${esc(aff.brand)}" loading="lazy" />`
          : `<span class="aff-brand-badge">${esc(aff.brand)}</span>`}
        <span class="aff-rating">★ ${esc(aff.rating)}</span>
      </div>
      <span class="kicker">${esc(t(aff.badge, lang.code))}</span>
      <div class="aff-offer">${esc(t(aff.offer, lang.code))}</div>
      <ul class="aff-pros">
        ${pros.map((p) => `<li>${esc(p)}</li>`).join("")}
      </ul>
      <div class="aff-footer">
        <a href="/go/${esc(aff.id)}/?src=${esc(lang.slug)}" data-aff-id="${esc(aff.id)}" target="_blank" rel="sponsored nofollow noopener noreferrer" class="btn-primary btn-accent aff-cta">
          ${esc(t(CONFIG.ui.claimBonus, lang.code))}
        </a>
        <span class="aff-tc">${esc(t(aff.tc, lang.code))}</span>
      </div>
    </div>
  `;
}

function renderVideoCard(v, lang) {
  const cat = getCategory(v.category);
  return `
    <div class="video-card" data-yt-id="${esc(v.youtubeId)}">
      <div class="video-thumb-wrap" style="cursor:pointer;">
        <img src="${esc(imgSrc(v.thumb))}" alt="${esc(t(v.title, lang.code))}" loading="lazy" />
        <div class="video-play-badge">▶</div>
        <span class="video-duration">${esc(v.duration)}</span>
      </div>
      <div class="video-body">
        <span class="kicker" style="color:#ff7b72;">${esc(t(cat.name, lang.code))}</span>
        <h3 class="video-title">${esc(t(v.title, lang.code))}</h3>
      </div>
    </div>
  `;
}

/**
 * Wraps page body with full SEO <head>, hreflang, Open Graph, JSON-LD,
 * trilingual masthead, footer, and sticky ad slot.
 */
function renderLayout({
  lang,
  routeSuffix, // e.g. "" for home, "latest/", "articles/slug/"
  title,
  description,
  ogType = "website",
  ogImage = "assets/images/RiUzXlxRoEcQtD7ggZncorb6c.jpg",
  jsonLd = null,
  activeNav = "",
  mainHtml = ""
}) {
  const base = `/${lang.slug}`;
  const canonicalPath = `${base}/${routeSuffix}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const fullOgImage = ogImage.startsWith("http") ? ogImage : `${SITE_URL}/${ogImage.replace(/^\/+/, "")}`;

  // hreflang links for all 3 languages + x-default (en)
  const hreflangLinks = CONFIG.languages
    .map(
      (l) =>
        `  <link rel="alternate" hreflang="${esc(l.hreflang)}" href="${SITE_URL}/${l.slug}/${routeSuffix}" />`
    )
    .concat([
      `  <link rel="alternate" hreflang="x-default" href="${SITE_URL}/en/${routeSuffix}" />`
    ])
    .join("\n");

  const tickerItems = HOME_HERO.slice(0, 3).map((a) => ({
    href: `${base}/articles/${a.slug}/`,
    title: t(a.title, lang.code)
  }));

  const navItems = [
    { href: `${base}/latest/`, label: t(CONFIG.ui.navLatest, lang.code), key: "latest" },
    ...CONFIG.categories.slice(0, 5).map((c) => ({
      href: `${base}/topics/${c.slug}/`,
      label: t(c.name, lang.code),
      key: `topic:${c.slug}`
    })),
    { href: `${base}/bonuses/`, label: t(CONFIG.ui.navBonuses, lang.code), key: "bonuses" },
    { href: `${base}/videos/`, label: t(CONFIG.ui.navVideos, lang.code), key: "videos" }
  ];

  const jsonLdScripts = Array.isArray(jsonLd)
    ? jsonLd
        .filter(Boolean)
        .map((obj) => `  <script type="application/ld+json">${JSON.stringify(obj)}</script>`)
        .join("\n")
    : jsonLd
      ? `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
      : "";

  const newsletterBand = CONFIG.showNewsletter
    ? `
  <section class="newsletter-band">
    <div class="container newsletter-inner">
      <div>
        <span class="kicker" style="color:#ff7b72;">${esc(t(CONFIG.ui.newsletterKicker, lang.code))}</span>
        <h2 class="newsletter-title">${esc(t(CONFIG.ui.newsletterTitle, lang.code))}</h2>
      </div>
      <form class="newsletter-form" id="newsletter-form" data-success="${esc(t(CONFIG.ui.newsletterSuccess, lang.code))}">
        <input type="email" class="newsletter-input" placeholder="${esc(t(CONFIG.ui.newsletterPlaceholder, lang.code))}" required />
        <button type="submit" class="btn-primary btn-accent">${esc(t(CONFIG.ui.newsletterBtn, lang.code))}</button>
      </form>
    </div>
  </section>
`
    : "";

  return `<!DOCTYPE html>
<html lang="${esc(lang.htmlLang)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <!-- Google Analytics 4: analytics cookies only after the reader accepts (consent mode) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-CL20RLMZ1G"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      wait_for_update: 500
    });
    try {
      if (localStorage.getItem('betoryn_consent_v1') === 'all') {
        gtag('consent', 'update', { analytics_storage: 'granted' });
      }
    } catch (e) {}
    gtag('js', new Date());
    gtag('config', 'G-CL20RLMZ1G');
  </script>
  <meta name="6a97888e-site-verification" content="f2a52370996fa8e016c701c907ff71ef" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
${hreflangLinks}
  <meta property="og:site_name" content="${esc(CONFIG.brandName)}" />
  <meta property="og:type" content="${esc(ogType)}" />
  <meta property="og:locale" content="${esc(lang.ogLocale)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:image" content="${esc(fullOgImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(fullOgImage)}" />
  <link rel="alternate" type="application/rss+xml" title="${esc(CONFIG.brandName)} RSS" href="/rss.xml" />
  <link rel="icon" href="/assets/images/Szrap7FOVoeIylFdkgVFHrzULg.png" />
  <link rel="stylesheet" href="/styles/fonts.css" />
  <link rel="stylesheet" href="/styles/main.css?v=20261217-pagination" />
${jsonLdScripts}
</head>
<body data-lang="${esc(lang.code)}" data-lang-slug="${esc(lang.slug)}">
  <div class="reading-progress" id="reading-progress"></div>

  <!-- Top Bar -->
  <div class="top-bar">
    <div class="container top-bar-inner">
      <div class="ticker-wrap">
        <span class="ticker-label">${esc(t(CONFIG.ui.breaking, lang.code))}</span>
        <a href="${esc(tickerItems[0].href)}" class="ticker-link" id="ticker-link">${esc(tickerItems[0].title)}</a>
      </div>
      <div class="top-controls">
        <span class="age-pill">18+</span>
        <nav class="lang-switcher" aria-label="Language switcher">
          ${CONFIG.languages
            .map(
              (l) =>
                `<a href="/${l.slug}/${routeSuffix}" class="lang-btn ${l.code === lang.code ? "active" : ""}" data-set-lang="${esc(l.code)}" hreflang="${esc(l.hreflang)}">${esc(l.label)}</a>`
            )
            .join("")}
        </nav>
      </div>
    </div>
  </div>

  <!-- Header -->
  <header class="site-header">
    <div class="container header-main">
      <a href="${base}/" class="brand">
        <span class="brand-wordmark">${esc(CONFIG.brandName)}<span class="brand-dot"></span></span>
        <span class="brand-tagline">${esc(t(CONFIG.tagline, lang.code))}</span>
      </a>

      <nav class="main-nav" aria-label="Primary Navigation">
        ${navItems
          .map(
            (item) =>
              `<a href="${esc(item.href)}" class="nav-link ${activeNav === item.key ? "active" : ""}">${esc(item.label)}</a>`
          )
          .join("")}
      </nav>

      <div class="header-actions">
        <button class="icon-btn" id="search-toggle-btn" aria-label="${esc(t(CONFIG.ui.searchBtn, lang.code))}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </button>
        <a href="${base}/bonuses/" class="btn-primary">${esc(t(CONFIG.ui.navBonuses, lang.code))}</a>
        <button class="icon-btn mobile-menu-btn" id="mobile-menu-btn" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </div>
    </div>

    <!-- Expandable Search Bar -->
    <div class="search-bar-panel" id="search-panel">
      <div class="container">
        <form class="search-form" action="${base}/search/" method="get">
          <input type="search" name="q" class="search-input" id="search-input" placeholder="${esc(t(CONFIG.ui.searchPlaceholder, lang.code))}" />
          <button type="submit" class="btn-primary">${esc(t(CONFIG.ui.searchBtn, lang.code))}</button>
        </form>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <div class="mobile-nav" id="mobile-nav">
      <div class="mobile-nav-list">
        ${navItems.map((item) => `<a href="${esc(item.href)}">${esc(item.label)}</a>`).join("")}
      </div>
    </div>
  </header>

  <main id="app-main">
${mainHtml}
  </main>

  ${newsletterBand}

  <!-- Footer -->
  <footer class="site-footer">
    <div class="container">
      <div class="rg-notice">
        <span class="rg-badge">18+</span>
        <span>${esc(t(CONFIG.ui.rgNotice, lang.code))}</span>
      </div>

      <div class="footer-grid">
        <div>
          <a href="${base}/" class="brand-wordmark" style="margin-bottom:10px;">${esc(CONFIG.brandName)}<span class="brand-dot"></span></a>
          <p style="margin:8px 0 0;max-width:300px;">${esc(t(CONFIG.tagline, lang.code))}</p>
        </div>
        <div>
          <h3 class="footer-heading">${esc(t(CONFIG.ui.footerSections.topics, lang.code))}</h3>
          <ul class="footer-links">
            ${CONFIG.categories.map((c) => `<li><a href="${base}/topics/${esc(c.slug)}/">${esc(t(c.name, lang.code))}</a></li>`).join("")}
          </ul>
        </div>
        <div>
          <h3 class="footer-heading">${esc(t(CONFIG.ui.footerSections.playerHub, lang.code))}</h3>
          <ul class="footer-links">
            <li><a href="${base}/latest/">${esc(t(CONFIG.ui.navLatest, lang.code))}</a></li>
            <li><a href="${base}/bonuses/">${esc(t(CONFIG.ui.navBonuses, lang.code))}</a></li>
            <li><a href="${base}/videos/">${esc(t(CONFIG.ui.navVideos, lang.code))}</a></li>
            <li><a href="${base}/search/">${esc(t(CONFIG.ui.searchBtn, lang.code))}</a></li>
          </ul>
        </div>
        <div>
          <h3 class="footer-heading">${esc(t(CONFIG.ui.footerSections.company, lang.code))}</h3>
          <ul class="footer-links">
            <li><a href="${base}/advertise/">${esc(t(CONFIG.ui.adSlotsConfig, lang.code))}</a></li>
            <li><a href="${base}/about/">${esc(t(CONFIG.ui.about, lang.code))}</a></li>
            <li><a href="${base}/responsible-gaming/">${esc(t(CONFIG.ui.responsibleGaming, lang.code))}</a></li>
            <li><a href="${base}/privacy/">${esc(t(LEGAL.pages.privacy.title, lang.code))}</a></li>
            <li><a href="${base}/terms/">${esc(t(LEGAL.pages.terms.title, lang.code))}</a></li>
            <li><a href="${base}/affiliate-disclosure/">${esc(t(LEGAL.pages["affiliate-disclosure"].title, lang.code))}</a></li>
            <li><button type="button" class="footer-cookie-btn" id="open-cookie-prefs">${esc(t(LEGAL.cookieBanner.managePrefs, lang.code))}</button></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 ${esc(CONFIG.brandName)} Media. All rights reserved.</span>
      </div>
    </div>
  </footer>

  <!-- Cookie Consent Banner -->
  <aside class="cookie-banner" id="cookie-banner" role="dialog" aria-label="${esc(t(LEGAL.cookieBanner.title, lang.code))}">
    <h3 class="cookie-banner-title">${esc(t(LEGAL.cookieBanner.title, lang.code))}</h3>
    <p class="cookie-banner-text">${esc(t(LEGAL.cookieBanner.text, lang.code))}</p>
    <div class="cookie-banner-actions">
      <button type="button" class="btn-primary" id="cookie-accept-all" style="padding:7px 12px;font-size:12px;">${esc(t(LEGAL.cookieBanner.acceptAll, lang.code))}</button>
      <button type="button" class="btn-outline" id="cookie-essential-only" style="padding:6px 11px;font-size:12px;">${esc(t(LEGAL.cookieBanner.essentialOnly, lang.code))}</button>
      <a href="${base}/privacy/" class="cookie-banner-link">${esc(t(LEGAL.cookieBanner.learnMore, lang.code))}</a>
    </div>
  </aside>

  <!-- Sticky Ad Bar -->
  <div class="sticky-ad-bar" id="sticky-ad-bar" data-ad-slot="sticky_footer_bar">
    <div class="sticky-ad-inner ad-slot-box" style="background:transparent;border:none;"></div>
    <button class="sticky-ad-close" id="sticky-ad-close" aria-label="Close ad">×</button>
  </div>

  <script>window.__BETORYN_TICKER__ = ${JSON.stringify(tickerItems)};</script>
  <script src="/js/ads-config.js?v=20261216-ga-banners-v2"></script>
  <script src="/js/ads-manager.js?v=20261216-ga-banners"></script>
  <script src="/js/client.js?v=20261217-ga4" defer></script>
</body>
</html>`;
}

/* ---------- Page Builders ---------- */
function buildHome(lang) {
  const base = `/${lang.slug}`;
  const lead = HOME_HERO[0];
  const leadCat = getCategory(lead.category);
  const stack = HOME_HERO.slice(1, 5);
  const trending = HOME_PICKS;
  const heroSlugs = new Set([...HOME_HERO, ...HOME_PICKS].map((a) => a.slug));
  const homeGrid = ARTICLES_BY_DATE.filter((a) => !heroSlugs.has(a.slug)).slice(0, PAGE_SIZE);

  const mainHtml = `
    <div class="container">
      ${renderAdSlot("header_leaderboard", t(CONFIG.ui.adDisclosure, lang.code))}
    </div>

    <section class="hero-section">
      <div class="container">
        <div class="hero-grid">
          <article class="hero-lead">
            <a href="${base}/articles/${esc(lead.slug)}/">
              <div class="hero-lead-img-wrap">
                <img src="${esc(imgSrc(lead.image))}" alt="${esc(t(lead.title, lang.code))}" />
              </div>
              <span class="kicker">${esc(t(leadCat.name, lang.code))} · ${esc(t(lead.kicker, lang.code))}</span>
              <h1 class="hero-lead-title">${esc(t(lead.title, lang.code))}</h1>
              <p class="hero-lead-excerpt">${esc(t(lead.excerpt, lang.code))}</p>
              <div class="meta-row">
                <strong>${esc(authorName(lead, lang.code))}</strong>
                <span class="meta-sep">·</span>
                <time datetime="${esc(lead.date)}">${esc(formatDate(lead.date, lang.code))}</time>
                <span class="meta-sep">·</span>
                <span>${lead.readTime} ${esc(t(CONFIG.ui.minRead, lang.code))}</span>
              </div>
            </a>
          </article>

          <div class="hero-stack">
            ${stack
              .map((art) => {
                const c = getCategory(art.category);
                return `
                  <a href="${base}/articles/${esc(art.slug)}/" class="stack-card">
                    <div class="stack-thumb">
                      <img src="${esc(imgSrc(art.image))}" alt="${esc(t(art.title, lang.code))}" loading="lazy" />
                    </div>
                    <div>
                      <span class="kicker">${esc(t(c.name, lang.code))}</span>
                      <h2 class="stack-title">${esc(t(art.title, lang.code))}</h2>
                      <div class="meta-row">
                        <time datetime="${esc(art.date)}">${esc(formatDate(art.date, lang.code))}</time>
                        <span class="meta-sep">·</span>
                        <span>${art.readTime} ${esc(t(CONFIG.ui.minRead, lang.code))}</span>
                      </div>
                    </div>
                  </a>
                `;
              })
              .join("")}
          </div>

          <aside class="sidebar-rail">
            ${renderAdSlot("sidebar_rect_top", t(CONFIG.ui.adDisclosure, lang.code))}
            <div class="wire-box">
              <h2 class="wire-box-title">
                <span>${esc(t(CONFIG.ui.trendingWire, lang.code))}</span>
              </h2>
              <ol class="wire-list">
                ${trending
                  .map(
                    (art, idx) => `
                      <li class="wire-item">
                        <span class="wire-num">0${idx + 1}</span>
                        <a href="${base}/articles/${esc(art.slug)}/" class="wire-link">${esc(t(art.title, lang.code))}</a>
                      </li>
                    `
                  )
                  .join("")}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">${esc(t(CONFIG.ui.latestDispatches, lang.code))}</h2>
          <a href="${base}/latest/" class="section-more">${esc(t(CONFIG.ui.viewAll, lang.code))}</a>
        </div>
        <nav class="filter-tabs" aria-label="${esc(t(CONFIG.ui.footerSections.topics, lang.code))}">
          <a class="filter-tab active" href="${base}/latest/">${esc(t(CONFIG.ui.allTopics, lang.code))}</a>
          ${CONFIG.categories
            .map((c) => `<a class="filter-tab" href="${base}/topics/${esc(c.slug)}/">${esc(t(c.name, lang.code))}</a>`)
            .join("")}
        </nav>
        <div class="cards-grid-3" id="home-articles-grid">
          ${homeGrid.map((a) => renderArticleCard(a, lang)).join("")}
        </div>
        <div style="margin-top:28px;">
          ${renderAdSlot("home_native_feed", t(CONFIG.ui.sponsoredContent, lang.code))}
        </div>
      </div>
    </section>

    <section class="section-block" style="background:var(--surface);">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="section-title">${esc(t(CONFIG.ui.topOffersTitle, lang.code))}</h2>
            <p style="margin:6px 0 0;font-size:14px;color:var(--muted);">${esc(t(CONFIG.ui.topOffersSub, lang.code))}</p>
          </div>
          <a href="${base}/bonuses/" class="section-more">${esc(t(CONFIG.ui.viewAll, lang.code))}</a>
        </div>
        <div class="affiliate-grid">
          ${AFFILIATES.slice(0, 3).map((a) => renderAffiliateCard(a, lang)).join("")}
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">${esc(t(CONFIG.ui.videosTitle, lang.code))}</h2>
          <a href="${base}/videos/" class="section-more">${esc(t(CONFIG.ui.viewAll, lang.code))}</a>
        </div>
        <div class="video-grid">
          ${VIDEOS_DATA.map((v) => renderVideoCard(v, lang)).join("")}
        </div>
      </div>
    </section>
  `;

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: CONFIG.brandName,
    alternateName: ["betoryn.blog", "Betoryn"],
    url: `${SITE_URL}/${lang.slug}/`,
    inLanguage: lang.htmlLang,
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/${lang.slug}/search/?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };

  return renderLayout({
    lang,
    routeSuffix: "",
    title: `${CONFIG.brandName} — ${t(CONFIG.tagline, lang.code)}`,
    description: t(CONFIG.tagline, lang.code),
    jsonLd: [websiteSchema, organizationSchema(lang)],
    mainHtml
  });
}

function buildCategory(lang, catSlug, page = 1) {
  const base = `/${lang.slug}`;
  const isLatest = catSlug === "latest";
  const cat = isLatest ? null : getCategory(catSlug);
  const title = isLatest ? t(CONFIG.ui.navLatest, lang.code) : t(cat.name, lang.code);
  const desc = isLatest ? t(CONFIG.tagline, lang.code) : t(cat.desc, lang.code);
  const allItems = listingItems(catSlug);
  const totalPages = listingPageCount(catSlug);
  const items = allItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const routeSuffix = listingRoute(catSlug, page);
  const pageTitle =
    page > 1
      ? `${title} — ${t(CONFIG.ui.paginationPage, lang.code).replace("{n}", page)}`
      : title;

  const mainHtml = `
    <div class="page-header-band">
      <div class="container">
        <div class="breadcrumb">
          <a href="${base}/">${esc(CONFIG.brandName)}</a>
          <span>/</span>
          <span>${esc(title)}</span>
        </div>
        <span class="kicker">${esc(isLatest ? t(CONFIG.ui.navLatest, lang.code) : t(CONFIG.ui.footerSections.topics, lang.code))}</span>
        <h1>${esc(title)}</h1>
        <p style="margin:0;color:var(--muted);max-width:680px;">${esc(desc)}</p>
      </div>
    </div>
    <div class="container" style="padding-top:16px;padding-bottom:48px;">
      ${renderAdSlot("header_leaderboard", t(CONFIG.ui.adDisclosure, lang.code))}
      <div class="cards-grid-3" style="margin-top:22px;">
        ${items.map((a) => renderArticleCard(a, lang)).join("")}
      </div>
      ${renderPagination(lang, catSlug, page, totalPages)}
      <div style="margin-top:32px;">
        ${renderAdSlot("home_native_feed", t(CONFIG.ui.sponsoredContent, lang.code))}
      </div>
    </div>
  `;

  return renderLayout({
    lang,
    routeSuffix,
    title: `${pageTitle} — ${CONFIG.brandName}`,
    description: desc,
    activeNav: isLatest ? "latest" : `topic:${catSlug}`,
    mainHtml
  });
}

function buildArticle(lang, art) {
  const base = `/${lang.slug}`;
  const cat = getCategory(art.category);
  const aff = AFFILIATES.find((x) => x.id === art.affiliateId) || AFFILIATES[0];
  const related = ARTICLES.filter((a) => a.slug !== art.slug).slice(0, 3);
  const artTitle = t(art.title, lang.code);
  const artExcerpt = t(art.excerpt, lang.code);
  const routeSuffix = `articles/${art.slug}/`;

  const blocks = art.body[lang.code] || art.body.en;
  const midIdx = Math.max(1, Math.floor(blocks.length / 2));
  const renderedBody = blocks
    .map((block, idx) => {
      const htmlBlock = block.startsWith("## ")
        ? `<h2>${esc(block.slice(3))}</h2>`
        : block.startsWith("<")
          ? block
          : `<p>${esc(block)}</p>`;
      if (idx === midIdx - 1) {
        return htmlBlock + renderAdSlot("article_mid_banner", t(CONFIG.ui.adDisclosure, lang.code));
      }
      return htmlBlock;
    })
    .join("");

  const mainHtml = `
    <div class="container">
      ${renderAdSlot("header_leaderboard", t(CONFIG.ui.adDisclosure, lang.code))}
      <div class="article-layout">
        <article>
          <div class="breadcrumb">
            <a href="${base}/">${esc(CONFIG.brandName)}</a>
            <span>/</span>
            <a href="${base}/topics/${esc(cat.slug)}/">${esc(t(cat.name, lang.code))}</a>
          </div>
          <header class="article-header">
            <span class="kicker">${esc(t(cat.name, lang.code))} · ${esc(t(art.kicker, lang.code))}</span>
            <h1 class="article-title">${esc(artTitle)}</h1>
            <p class="article-dek">${esc(artExcerpt)}</p>
            <div class="meta-row" style="justify-content:space-between;">
              <div class="meta-row">
                <strong>${esc(authorName(art, lang.code))}</strong>
                <span class="meta-sep">·</span>
                <time datetime="${esc(art.date)}">${esc(formatDate(art.date, lang.code))}</time>
                <span class="meta-sep">·</span>
                <span>${art.readTime} ${esc(t(CONFIG.ui.minRead, lang.code))}</span>
              </div>
              <button class="btn-outline" id="copy-link-btn" data-copied="${esc(t(CONFIG.ui.linkCopied, lang.code))}" data-label="${esc(t(CONFIG.ui.shareLink, lang.code))}" style="padding:5px 10px;font-size:12px;">
                ${esc(t(CONFIG.ui.shareLink, lang.code))}
              </button>
            </div>
          </header>

          <img src="${esc(imgSrc(art.image))}" alt="${esc(artTitle)}" class="article-hero-img" />

          <div class="article-prose">
            ${renderedBody}
          </div>

          <div class="article-tags">
            ${art.tags.map((tag) => `<a href="${base}/search/?q=${encodeURIComponent(tag)}" class="tag-chip">#${esc(tagLabel(tag, lang.code))}</a>`).join("")}
          </div>

          <div style="margin-top:28px;">
            ${renderAdSlot("article_bottom_native", t(CONFIG.ui.sponsoredContent, lang.code))}
          </div>
        </article>

        <aside class="sidebar-rail">
          ${renderAdSlot("sidebar_rect_top", t(CONFIG.ui.adDisclosure, lang.code))}
          ${renderAffiliateCard(aff, lang)}
          <div class="wire-box">
            <h2 class="wire-box-title">${esc(t(CONFIG.ui.relatedStories, lang.code))}</h2>
            <ol class="wire-list">
              ${related
                .map(
                  (r, i) => `
                    <li class="wire-item">
                      <span class="wire-num">0${i + 1}</span>
                      <a href="${base}/articles/${esc(r.slug)}/" class="wire-link">${esc(t(r.title, lang.code))}</a>
                    </li>
                  `
                )
                .join("")}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  `;

  const newsArticleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: artTitle,
    description: artExcerpt,
    image: [imgSrc(art.image).startsWith("http") ? imgSrc(art.image) : `${SITE_URL}${imgSrc(art.image)}`],
    datePublished: `${art.date}T08:00:00Z`,
    dateModified: `${art.date}T08:00:00Z`,
    inLanguage: lang.htmlLang,
    author: { "@type": String(art.author || "").startsWith("BETORYN") ? "Organization" : "Person", name: authorName(art, lang.code) },
    publisher: {
      "@type": "NewsMediaOrganization",
      "@id": ORG_ID,
      name: CONFIG.brandName,
      alternateName: ["betoryn.blog", "Betoryn"],
      url: `${SITE_URL}/zh-tw/`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/assets/images/Szrap7FOVoeIylFdkgVFHrzULg.png`
      }
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/${lang.slug}/${routeSuffix}`
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: CONFIG.brandName, item: `${SITE_URL}/${lang.slug}/` },
      { "@type": "ListItem", position: 2, name: t(cat.name, lang.code), item: `${SITE_URL}/${lang.slug}/topics/${cat.slug}/` },
      { "@type": "ListItem", position: 3, name: artTitle, item: `${SITE_URL}/${lang.slug}/${routeSuffix}` }
    ]
  };

  return renderLayout({
    lang,
    routeSuffix,
    title: `${artTitle} — ${CONFIG.brandName}`,
    description: artExcerpt,
    ogType: "article",
    ogImage: art.image,
    jsonLd: [newsArticleSchema, breadcrumbSchema],
    activeNav: `topic:${cat.slug}`,
    mainHtml
  });
}

function buildBonuses(lang) {
  const title = t(CONFIG.ui.topOffersTitle, lang.code);
  const sub = t(CONFIG.ui.topOffersSub, lang.code);
  const mainHtml = `
    <div class="page-header-band">
      <div class="container">
        <span class="kicker">${esc(t(CONFIG.ui.navBonuses, lang.code))}</span>
        <h1>${esc(title)}</h1>
        <p style="margin:0;color:var(--muted);max-width:680px;">${esc(sub)}</p>
      </div>
    </div>
    <div class="container" style="padding:24px 24px 56px;">
      ${renderAdSlot("header_leaderboard", t(CONFIG.ui.adDisclosure, lang.code))}
      <div class="affiliate-grid" style="margin-top:24px;">
        ${AFFILIATES.map((a) => renderAffiliateCard(a, lang)).join("")}
      </div>
      <div style="margin-top:32px;">
        ${renderAdSlot("home_native_feed", t(CONFIG.ui.sponsoredContent, lang.code))}
      </div>
    </div>
  `;
  return renderLayout({
    lang,
    routeSuffix: "bonuses/",
    title: `${title} — ${CONFIG.brandName}`,
    description: sub,
    activeNav: "bonuses",
    mainHtml
  });
}

function buildVideos(lang) {
  const title = t(CONFIG.ui.videosTitle, lang.code);
  const mainHtml = `
    <div class="page-header-band">
      <div class="container">
        <span class="kicker">${esc(t(CONFIG.ui.navVideos, lang.code))}</span>
        <h1>${esc(title)}</h1>
      </div>
    </div>
    <div class="container" style="padding:24px 24px 56px;">
      ${renderAdSlot("header_leaderboard", t(CONFIG.ui.adDisclosure, lang.code))}
      <div class="video-grid" style="margin-top:24px;">
        ${VIDEOS_DATA.map((v) => renderVideoCard(v, lang)).join("")}
      </div>
    </div>
  `;
  return renderLayout({
    lang,
    routeSuffix: "videos/",
    title: `${title} — ${CONFIG.brandName}`,
    description: title,
    activeNav: "videos",
    mainHtml
  });
}

function buildSearch(lang) {
  const title = t(CONFIG.ui.searchBtn, lang.code);
  const mainHtml = `
    <div class="page-header-band">
      <div class="container">
        <span class="kicker">${esc(title)}</span>
        <h1 id="search-page-heading">${esc(t(CONFIG.ui.searchPlaceholder, lang.code))}</h1>
        <form class="search-form" action="/${lang.slug}/search/" method="get" style="margin:16px 0 0;max-width:560px;">
          <input type="search" name="q" id="search-page-input" class="search-input" placeholder="${esc(t(CONFIG.ui.searchPlaceholder, lang.code))}" />
          <button type="submit" class="btn-primary">${esc(title)}</button>
        </form>
      </div>
    </div>
    <div class="container" style="padding:24px 24px 56px;">
      <div class="cards-grid-3" id="search-results-grid" data-empty="${esc(t(CONFIG.ui.noResults, lang.code))}" data-min-read="${esc(t(CONFIG.ui.minRead, lang.code))}"></div>
    </div>
  `;
  return renderLayout({
    lang,
    routeSuffix: "search/",
    title: `${title} — ${CONFIG.brandName}`,
    description: t(CONFIG.ui.searchPlaceholder, lang.code),
    mainHtml
  });
}

function buildAdvertise(lang) {
  const title = t(CONFIG.ui.adSlotsConfig, lang.code);
  const page = CONFIG.infoPages && CONFIG.infoPages.advertise;
  const sections = page ? page.sections[lang.code] || page.sections.en : [];
  const bodyHtml = sections
    .map((sec) => `<h2>${esc(sec.h)}</h2><p>${esc(sec.p)}</p>`)
    .join("\n");
  const mainHtml = `
    <div class="page-header-band">
      <div class="container">
        <span class="kicker">${esc(CONFIG.brandName)}</span>
        <h1>${esc(title)}</h1>
        <p style="margin:0;color:var(--muted);max-width:680px;">${esc(sections.length ? sections[0].p : t(CONFIG.tagline, lang.code))}</p>
      </div>
    </div>
    <div class="container" style="padding:28px 24px 56px;max-width:820px;">
      <div class="article-prose">
        ${bodyHtml}
      </div>
      <p style="margin-top:28px;">
        <a href="mailto:hello@betoryn.blog" class="btn-primary btn-accent" style="display:inline-block;">${esc(t(CONFIG.ui.advertiseContact, lang.code))}</a>
      </p>
    </div>
  `;
  return renderLayout({
    lang,
    routeSuffix: "advertise/",
    title: `${title} — ${CONFIG.brandName}`,
    description: sections.length ? sections[0].p : title,
    mainHtml
  });
}

function buildInfo(lang, slug, titleObj) {
  const title = t(titleObj, lang.code);
  const page = CONFIG.infoPages && CONFIG.infoPages[slug];
  const sections = page ? page.sections[lang.code] || page.sections.en : null;
  const bodyHtml = sections
    ? sections.map((s) => `<h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>`).join("\n")
    : `<p>${esc(t(CONFIG.ui.rgNotice, lang.code))}</p><p>${esc(t(CONFIG.tagline, lang.code))}</p>`;
  const mainHtml = `
    <div class="page-header-band">
      <div class="container">
        <span class="kicker">${esc(CONFIG.brandName)}</span>
        <h1>${esc(title)}</h1>
      </div>
    </div>
    <div class="container" style="padding:28px 24px 56px;max-width:820px;">
      <div class="article-prose">
        ${bodyHtml}
      </div>
    </div>
  `;
  return renderLayout({
    lang,
    routeSuffix: `${slug}/`,
    title: `${title} — ${CONFIG.brandName}`,
    description: sections && sections[0] ? sections[0].p : t(CONFIG.ui.rgNotice, lang.code),
    jsonLd:
      slug === "about"
        ? [
            organizationSchema(lang),
            {
              "@context": "https://schema.org",
              "@type": "AboutPage",
              name: `${title} — ${CONFIG.brandName}`,
              url: `${SITE_URL}/${lang.slug}/about/`,
              inLanguage: lang.htmlLang,
              mainEntity: { "@id": ORG_ID }
            }
          ]
        : undefined,
    mainHtml
  });
}

function buildLegalPage(lang, pageKey) {
  const page = LEGAL.pages[pageKey];
  const title = t(page.title, lang.code);
  const sections = page.sections[lang.code] || page.sections.en;
  const mainHtml = `
    <div class="page-header-band">
      <div class="container">
        <div class="breadcrumb">
          <a href="/${lang.slug}/">${esc(CONFIG.brandName)}</a>
          <span>/</span>
          <span>${esc(title)}</span>
        </div>
        <span class="kicker">${esc(lang.code === "en" ? "Policies & Disclosures" : lang.code === "zh-TW" ? "政策與聲明" : "政策与声明")}</span>
        <h1>${esc(title)}</h1>
        <p style="margin:0;font-size:13.5px;color:var(--subtle);">${esc(lang.code === "en" ? "Last updated" : lang.code === "zh-TW" ? "最後更新" : "最后更新")}: ${esc(page.updated)}</p>
      </div>
    </div>
    <div class="container" style="padding:32px 24px 60px;max-width:820px;">
      <div class="article-prose">
        ${sections.map((s) => `<h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>`).join("\n")}
      </div>
    </div>
  `;
  return renderLayout({
    lang,
    routeSuffix: `${page.slug}/`,
    title: `${title} — ${CONFIG.brandName}`,
    description: sections[0] ? sections[0].p : title,
    mainHtml
  });
}

function buildAffiliateRedirect(aff) {
  const targetUrl = aff.ctaUrl;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <meta http-equiv="refresh" content="1;url=${esc(targetUrl)}" />
  <title>Redirecting to ${esc(aff.brand)} — ${esc(CONFIG.brandName)}</title>
  <style>
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; background:#f5f5f2; color:#111; font-family:-apple-system,BlinkMacSystemFont,"Inter",sans-serif; padding:24px; }
    .box { max-width:440px; width:100%; background:#fff; border:1px solid #e6e6e1; border-top:3px solid #e03c31; border-radius:6px; padding:28px; text-align:center; }
    .brand { font-weight:800; letter-spacing:-0.03em; font-size:18px; margin-bottom:8px; }
    p { color:#4a4a48; font-size:14px; line-height:1.6; margin:8px 0 18px; }
    a.btn { display:inline-block; background:#111; color:#fff; text-decoration:none; font-weight:600; font-size:13.5px; padding:10px 18px; border-radius:4px; }
    a.btn:hover { background:#e03c31; }
    .tc { font-size:11.5px; color:#767672; margin-top:16px; }
  </style>
</head>
<body>
  <div class="box">
    <div class="brand">${esc(CONFIG.brandName)} → ${esc(aff.brand)}</div>
    <p>Redirecting you to our partner offer…<br />正在為您前往合作夥伴優惠頁面…</p>
    <a class="btn" id="manual-go" href="${esc(targetUrl)}" rel="sponsored nofollow noopener noreferrer">Continue to ${esc(aff.brand)} →</a>
    <div class="tc">18+ Only · Play Responsibly</div>
  </div>
  <script>
    (function () {
      var target = ${JSON.stringify(targetUrl)};
      var params = new URLSearchParams(window.location.search);
      var src = params.get("src") || "direct";
      try {
        var key = "betoryn_go_hits_${esc(aff.id)}";
        localStorage.setItem(key, String(Number(localStorage.getItem(key) || 0) + 1));
        var url = new URL(target);
        if (!url.searchParams.has("utm_source")) url.searchParams.set("utm_source", "betoryn");
        if (!url.searchParams.has("utm_medium")) url.searchParams.set("utm_medium", "affiliate");
        if (!url.searchParams.has("utm_campaign")) url.searchParams.set("utm_campaign", src);
        target = url.toString();
        document.getElementById("manual-go").href = target;
      } catch (e) {}
      setTimeout(function () { window.location.replace(target); }, 350);
    })();
  </script>
</body>
</html>`;
}

/* ---------- Load VIDEOS_DATA from sandbox ---------- */
const sandbox2 = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "data/affiliates.js"), "utf8"), sandbox2);
const VIDEOS_DATA = sandbox2.window.VIDEOS_DATA || [];

/* ---------- Build Execution ---------- */
function main() {
  if (fs.existsSync(DIST)) fs.rmSync(DIST, { recursive: true, force: true });
  ensureDir(DIST);

  // 1. Copy static assets
  copyDir(path.join(__dirname, "assets"), path.join(DIST, "assets"));
  copyDir(path.join(__dirname, "styles"), path.join(DIST, "styles"));
  ensureDir(path.join(DIST, "js"));
  for (const jsFile of ["ads-config.js", "ads-manager.js", "client.js"]) {
    const src = path.join(__dirname, "js", jsFile);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(DIST, "js", jsFile));
  }
  if (fs.existsSync(path.join(__dirname, "ads.txt"))) {
    fs.copyFileSync(path.join(__dirname, "ads.txt"), path.join(DIST, "ads.txt"));
  }

  // 2. Collect route suffixes for sitemap.xml
  const legalKeys = Object.keys(LEGAL.pages);
  const routeSuffixes = [
    "",
    ...Array.from({ length: listingPageCount("latest") }, (_, i) => listingRoute("latest", i + 1)),
    ...CONFIG.categories.flatMap((c) =>
      Array.from({ length: listingPageCount(c.slug) }, (_, i) => listingRoute(c.slug, i + 1))
    ),
    ...ARTICLES.map((a) => `articles/${a.slug}/`),
    "bonuses/",
    "videos/",
    "about/",
    "responsible-gaming/",
    "advertise/",
    ...legalKeys.map((k) => `${LEGAL.pages[k].slug}/`)
  ];

  // 3. Render all pages across all 3 languages
  let pageCount = 0;
  for (const lang of CONFIG.languages) {
    const p = lang.slug;
    writeOut(`${p}/index.html`, buildHome(lang));
    pageCount += 1;
    for (let page = 1; page <= listingPageCount("latest"); page++) {
      writeOut(`${p}/${listingRoute("latest", page)}index.html`, buildCategory(lang, "latest", page));
      pageCount += 1;
    }

    for (const c of CONFIG.categories) {
      for (let page = 1; page <= listingPageCount(c.slug); page++) {
        writeOut(`${p}/${listingRoute(c.slug, page)}index.html`, buildCategory(lang, c.slug, page));
        pageCount += 1;
      }
    }
    for (const art of ARTICLES) {
      writeOut(`${p}/articles/${art.slug}/index.html`, buildArticle(lang, art));
      pageCount += 1;
    }

    writeOut(`${p}/bonuses/index.html`, buildBonuses(lang));
    writeOut(`${p}/videos/index.html`, buildVideos(lang));
    writeOut(`${p}/search/index.html`, buildSearch(lang));
    writeOut(`${p}/advertise/index.html`, buildAdvertise(lang));
    writeOut(`${p}/about/index.html`, buildInfo(lang, "about", CONFIG.ui.about));
    writeOut(`${p}/responsible-gaming/index.html`, buildInfo(lang, "responsible-gaming", CONFIG.ui.responsibleGaming));
    pageCount += 6;

    for (const key of legalKeys) {
      writeOut(`${p}/${LEGAL.pages[key].slug}/index.html`, buildLegalPage(lang, key));
      pageCount += 1;
    }
  }

  // Branded affiliate redirect & tracking routes: /go/<id>/
  for (const aff of AFFILIATES) {
    writeOut(`go/${aff.id}/index.html`, buildAffiliateRedirect(aff));
    pageCount += 1;
  }

  // Root /index.html serves default language homepage directly (zero redirect flicker, canonical -> /zh-tw/)
  const defaultLang = CONFIG.languages.find((l) => l.code === CONFIG.defaultLang) || CONFIG.languages[0];
  writeOut("index.html", buildHome(defaultLang));
  writeOut("404.html", buildInfo(defaultLang, "", { en: "404 — Page Not Found", "zh-TW": "404 — 找不到頁面", "zh-CN": "404 — 找不到页面" }));
  pageCount += 2;

  // 3b. Redirect pages for renamed or merged-away article slugs (old URLs
  // keep working). redirectFrom may be one slug or an array of slugs, e.g.
  // when duplicate coverage of the same event is merged into one article.
  for (const lang of CONFIG.languages) {
    for (const art of ARTICLES) {
      const fromSlugs = (Array.isArray(art.redirectFrom) ? art.redirectFrom : [art.redirectFrom])
        .filter((slug) => slug && slug !== art.slug);
      for (const fromSlug of fromSlugs) {
        const target = `/${lang.slug}/articles/${art.slug}/`;
        const html = `<!DOCTYPE html><html lang="${lang.code}"><head><meta charset="utf-8"><title>${esc(art.title[lang.code])} | ${esc(CONFIG.brandName)}</title><link rel="canonical" href="${SITE_URL}${target}"><meta http-equiv="refresh" content="0; url=${target}"></head><body><a href="${target}">${esc(art.title[lang.code])}</a></body></html>`;
        writeOut(`${lang.slug}/articles/${fromSlug}/index.html`, html);
      }
    }
  }

  // 4. Generate sitemap.xml with xhtml:link hreflang alternates
  const today = new Date().toISOString().slice(0, 10);
  const urlEntries = [];
  for (const suffix of routeSuffixes) {
    const altLinks = CONFIG.languages
      .map(
        (l) =>
          `    <xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${SITE_URL}/${l.slug}/${suffix}" />`
      )
      .concat([
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/en/${suffix}" />`
      ])
      .join("\n");

    const priority = suffix === "" ? "1.0" : suffix.startsWith("articles/") ? "0.9" : "0.7";
    for (const lang of CONFIG.languages) {
      urlEntries.push(`  <url>
    <loc>${SITE_URL}/${lang.slug}/${suffix}</loc>
    <lastmod>${today}</lastmod>
    <priority>${priority}</priority>
${altLinks}
  </url>`);
    }
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join("\n")}
</urlset>
`;
  writeOut("sitemap.xml", sitemapXml);

  // 5. Generate robots.txt (Disallow /go/ affiliate redirects from search indexing)
  const robotsTxt = `User-agent: *
Allow: /
Disallow: /go/

Sitemap: ${SITE_URL}/sitemap.xml
`;
  writeOut("robots.txt", robotsTxt);

  // 6. Generate RSS 2.0 feed (/rss.xml) — newest 30 only; the full
  // archive stays on the site and in the sitemap.
  const rssItems = ARTICLES_BY_DATE.slice(0, 30).map(
    (a) => `    <item>
      <title><![CDATA[${t(a.title, defaultLang.code)}]]></title>
      <link>${SITE_URL}/${defaultLang.slug}/articles/${a.slug}/</link>
      <guid>${SITE_URL}/${defaultLang.slug}/articles/${a.slug}/</guid>
      <pubDate>${new Date(a.date + "T08:00:00Z").toUTCString()}</pubDate>
      <description><![CDATA[${t(a.excerpt, defaultLang.code)}]]></description>
    </item>`
  ).join("\n");

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(CONFIG.brandName)}</title>
    <link>${SITE_URL}/</link>
    <description>${esc(t(CONFIG.tagline, defaultLang.code))}</description>
    <language>${esc(defaultLang.htmlLang)}</language>
${rssItems}
  </channel>
</rss>
`;
  writeOut("rss.xml", rssXml);

  // 7. Generate search-index.json for instant trilingual search
  const searchIndex = ARTICLES_BY_DATE.map((a) => ({
    slug: a.slug,
    category: a.category,
    categoryName: getCategory(a.category).name,
    date: a.date,
    readTime: a.readTime,
    author: a.author,
    image: a.image,
    tags: a.tags,
    title: a.title,
    excerpt: a.excerpt
  }));
  writeOut("search-index.json", JSON.stringify(searchIndex));

  console.log(`Built ${pageCount} static SEO HTML pages + sitemap.xml (${urlEntries.length} URLs) + robots.txt + rss.xml + ads.txt + search-index.json into dist/`);
}

main();
