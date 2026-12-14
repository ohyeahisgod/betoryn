#!/usr/bin/env node
/**
 * BETORYN Zero-Cost RSS News Aggregator (Node.js 22 Built-ins Only)
 * --------------------------------------------------------------------------
 * Reads data/rss-sources.json, fetches latest sports, casino, slots, and
 * esports RSS feeds, deduplicates against existing data/articles.js, and
 * writes updated articles cleanly while preserving all manual/curated posts.
 *
 * Run: npm run fetch:news
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ARTICLES_PATH = path.join(ROOT, "data/articles.js");
const SOURCES_PATH = path.join(ROOT, "data/rss-sources.json");

// Pexels CDN photos (free commercial licence), one per current article.
// New wire items take the least-used image in the pool so the homepage
// does not repeat the same picture across neighbouring cards.
const FALLBACK_IMAGES = [
  "https://images.pexels.com/photos/31160152/pexels-photo-31160152/free-photo-of-vibrant-football-match-at-night-stadium.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/24643920/pexels-photo-24643920.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/24709179/pexels-photo-24709179.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/5833747/pexels-photo-5833747.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/7594190/pexels-photo-7594190.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/9072321/pexels-photo-9072321.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/7821937/pexels-photo-7821937.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/7594177/pexels-photo-7594177.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/5900186/pexels-photo-5900186.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/3657154/pexels-photo-3657154.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/3645005/pexels-photo-3645005.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/6507967/pexels-photo-6507967.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/6967983/pexels-photo-6967983.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/8412720/pexels-photo-8412720.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/12705128/pexels-photo-12705128.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/7821761/pexels-photo-7821761.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/17408748/pexels-photo-17408748.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/13179775/pexels-photo-13179775.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/6248959/pexels-photo-6248959.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/11742808/pexels-photo-11742808.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/23391604/pexels-photo-23391604.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/10543158/pexels-photo-10543158.jpeg?auto=compress&cs=tinysrgb&w=1400",
  "https://images.pexels.com/photos/36663499/pexels-photo-36663499.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1400&h=800",
  "https://images.pexels.com/photos/14317218/pexels-photo-14317218.jpeg?auto=compress&cs=tinysrgb&w=1400"
];

function loadExistingArticles() {
  const sandbox = { window: {} };
  const code = fs.readFileSync(ARTICLES_PATH, "utf8");
  vm.runInNewContext(code, sandbox, { filename: "data/articles.js" });
  return Array.isArray(sandbox.window.ARTICLES_DATA) ? sandbox.window.ARTICLES_DATA : [];
}

function decodeEntities(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#039;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripHtml(str) {
  return decodeEntities(str)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(text) {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 68);
  return base || `news-${Date.now()}`;
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const m = block.match(re);
  return m ? m[1].trim() : "";
}

function parseRssItems(xml) {
  const items = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const block of itemMatches) {
    const title = stripHtml(extractTag(block, "title"));
    const link = stripHtml(extractTag(block, "link"));
    const desc = stripHtml(extractTag(block, "description") || extractTag(block, "content:encoded"));
    const pubDate = stripHtml(extractTag(block, "pubDate") || extractTag(block, "dc:date"));
    if (title && link) items.push({ title, link, desc, pubDate });
  }
  return items;
}

function toIsoDate(pubDateStr) {
  const d = new Date(pubDateStr);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function pickImage(seedStr, usedCounts = new Map()) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  const minUse = Math.min(...FALLBACK_IMAGES.map((img) => usedCounts.get(img) || 0));
  const leastUsed = FALLBACK_IMAGES.filter((img) => (usedCounts.get(img) || 0) === minUse);
  return leastUsed[hash % leastUsed.length];
}

// Editorial context added to every wire brief so a card never lands as a
// bare one-paragraph excerpt. These are category-level framing only; they
// never add facts about the specific story, which stays in the summary
// above and in the linked original report.
const CATEGORY_CONTEXT = {
  "sports-betting": {
    en: "For players, stories like this matter because team news, form and market moves feed straight into prices. Odds react quickly to confirmed line-ups and late information, so the value, if any, is usually in checking whether the market has already moved before you bet — and in remembering that a shorter price is not the same as a safer bet.",
    "zh-TW": "對玩家來說，這類消息的重要性在於：球隊動態、近況與市場變化都會直接反映在賠率上。先發名單與臨場消息一確認，盤口通常很快就調整，所以下注前先確認市場是否已經反應，往往比追逐熱門方向更重要；也要記得，賠率變低不等於比較安全。",
    "zh-CN": "对玩家来说，这类消息的重要性在于：球队动态、近况与市场变化都会直接反映在赔率上。首发名单与临场消息一确认，盘口通常很快就调整，所以下注前先确认市场是否已经反应，往往比追逐热门方向更重要；也要记得，赔率变低不等于比较安全。"
  },
  "online-casino": {
    en: "Regulation, licensing and operator strategy decide what players can actually access: which sites are legal where you live, how payouts and identity checks work, and what protection you have if something goes wrong. Changes at this level rarely show up overnight, but they shape the market you will be playing in months from now.",
    "zh-TW": "監管、牌照與營運商策略，決定了玩家實際能用到什麼：你所在地哪些網站合法、出金與身分查核如何運作、出問題時有什麼保障。這一層的變化很少一夜之間見效，但它會塑造幾個月後你所面對的市場樣貌。",
    "zh-CN": "监管、牌照与运营商策略，决定了玩家实际能用到什么：你所在地哪些网站合法、出金与身份查核如何运作、出问题时有什么保障。这一层的变化很少一夜之间见效，但它会塑造几个月后你所面对的市场样貌。"
  },
  "slots-games": {
    en: "Behind every headline like this sits the same player question: what does it change at the machine? Platform and supplier moves can affect which games are available, what RTP settings they run at, and how bonuses are structured — all worth checking in the game information panel before you spin, because the same title can be configured differently on different sites.",
    "zh-TW": "這類消息背後，玩家真正該問的是：它對實際遊玩有什麼影響？平台與供應商的變動，可能牽動哪些遊戲上架、RTP 設定多少、彩金結構如何設計。開轉前先點開遊戲說明頁確認，因為同一款遊戲在不同網站的設定可能完全不同。",
    "zh-CN": "这类消息背后，玩家真正该问的是：它对实际游玩有什么影响？平台与供应商的变动，可能牵动哪些游戏上架、RTP 设置多少、彩金结构如何设计。开转前先点开游戏说明页确认，因为同一款游戏在不同网站的设置可能完全不同。"
  },
  "bonuses-promos": {
    en: "A headline offer is only as good as its terms. Wagering requirements, game weighting, maximum bets while a bonus is active and withdrawal caps decide what a promotion is really worth, so the fine print matters more than the percentage in the banner.",
    "zh-TW": "優惠標題再大，也要看條款。流水倍數、遊戲權重、彩金期間最高注額與出金上限，才決定一個活動真正值多少；小字條款永遠比橫幅上的百分比重要。",
    "zh-CN": "优惠标题再大，也要看条款。流水倍数、游戏权重、彩金期间最高注额与出金上限，才决定一个活动真正值多少；小字条款永远比横幅上的百分比重要。"
  },
  "esports-prediction": {
    en: "Esports and prediction markets move on information: roster changes, map pools, patches and liquidity can shift prices faster than in traditional sports. That speed cuts both ways — it creates mispriced moments, but it also means a price you saw an hour ago may already reflect news you have not seen yet.",
    "zh-TW": "電競與預測市場靠資訊定價：陣容異動、地圖池、版本更新與流動性，都能讓價格比傳統運動更快變動。這種速度是雙面刃——它會製造錯價時刻，但也代表一小時前看到的價格，可能已經反映了你還沒看到的消息。",
    "zh-CN": "电竞与预测市场靠资讯定价：阵容异动、地图池、版本更新与流动性，都能让价格比传统运动更快变动。这种速度是双面刃——它会制造错价时刻，但也代表一小时前看到的价格，可能已经反映了你还没看到的消息。"
  },
  "guides-safety": {
    en: "Player protection is not fine print. Licensing, fair-play certification and responsible-play tools are what stand between a bad session and a serious problem, and they only work if players know they exist and switch them on before they need them.",
    "zh-TW": "玩家保護不是小字條款。牌照、公平認證與理性博弈工具，是擋在一次糟糕體驗與嚴重問題之間的防線；而這些工具只有在玩家知道它們存在、並在需要之前就先打開時，才真正有用。",
    "zh-CN": "玩家保护不是小字条款。牌照、公平认证与理性博彩工具，是挡在一次糟糕体验与严重问题之间的防线；而这些工具只有在玩家知道它们存在、并在需要之前就先打开时，才真正有用。"
  }
};

const WATCH_NEXT = {
  en: "This is a developing wire story. The original report linked below carries the full detail, named sources and any later updates; we will fold confirmed developments into our own coverage rather than repeating the brief. As always, check that any operator you use is licensed where you live, and never bet money you cannot afford to lose.",
  "zh-TW": "這是發展中的即時快訊。下方原文連結有完整細節、消息來源與後續更新；有經查證的新進展時，我們會整理進自己的報導，而不是重複轉載快訊。一如既往，使用任何平台前請確認它在你所在地合法持牌，也永遠不要投入輸不起的金額。",
  "zh-CN": "这是发展中的即时快讯。下方原文链接有完整细节、消息来源与后续更新；有经查证的新进展时，我们会整理进自己的报道，而不是重复转载快讯。一如既往，使用任何平台前请确认它在你所在地合法持牌，也永远不要投入输不起的金额。"
};

function truncateAtWord(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim() + "...";
}

function buildArticleFromRss(item, source, usedCounts) {
  const date = toIsoDate(item.pubDate);
  const slug = `${source.id}-${slugify(item.title)}`;
  const fullSummary = item.desc || item.title;
  const bodySummary = truncateAtWord(fullSummary, 600);
  const rawSummary = truncateAtWord(fullSummary, 260);
  const safeLink = item.link.replace(/"/g, "");
  const context = CATEGORY_CONTEXT[source.category] || CATEGORY_CONTEXT["online-casino"];
  const enWords = (bodySummary + " " + context.en + " " + WATCH_NEXT.en).split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.round(enWords / 200));

  return {
    slug,
    category: source.category,
    featured: false,
    breaking: false,
    date,
    readTime,
    author: `${source.name} Wire`,
    image: pickImage(slug, usedCounts),
    affiliateId: source.affiliateId || "bet365",
    sourceUrl: safeLink,
    sourceName: source.name,
    tags: [source.name, source.category, "News Wire"],
    title: {
      en: item.title,
      "zh-TW": `[${source.name}] ${item.title}`,
      "zh-CN": `[${source.name}] ${item.title}`
    },
    kicker: {
      en: `${source.name.toUpperCase()} WIRE`,
      "zh-TW": `${source.name} 即時快訊`,
      "zh-CN": `${source.name} 即时快讯`
    },
    excerpt: {
      en: rawSummary,
      "zh-TW": rawSummary,
      "zh-CN": rawSummary
    },
    body: {
      en: [
        bodySummary,
        "## Why it matters",
        context.en,
        "## What to watch next",
        WATCH_NEXT.en,
        `<div class="article-callout"><strong>Source Attribution:</strong> This news brief was aggregated via public RSS from <strong>${source.name}</strong>. <a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:underline;">Read the full original report →</a></div>`
      ],
      "zh-TW": [
        bodySummary,
        "## 為什麼重要",
        context["zh-TW"],
        "## 接下來看什麼",
        WATCH_NEXT["zh-TW"],
        `<div class="article-callout"><strong>原文出處：</strong>本篇快訊透過公開 RSS 自動彙整自 <strong>${source.name}</strong>。<a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:underline;">前往閱讀完整原文報導 →</a></div>`
      ],
      "zh-CN": [
        bodySummary,
        "## 为什么重要",
        context["zh-CN"],
        "## 接下来看什么",
        WATCH_NEXT["zh-CN"],
        `<div class="article-callout"><strong>原文出处：</strong>本篇快讯通过公开 RSS 自动汇总自 <strong>${source.name}</strong>。<a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:underline;">前往阅读完整原文报道 →</a></div>`
      ]
    }
  };
}

async function fetchFeed(source, limit, usedCounts) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(source.url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; BETORYN-RSS/1.0)" }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const parsed = parseRssItems(xml).slice(0, limit);
    return parsed.map((item) => {
      const art = buildArticleFromRss(item, source, usedCounts);
      usedCounts.set(art.image, (usedCounts.get(art.image) || 0) + 1);
      return art;
    });
  } catch (err) {
    console.warn(`  [WARN] ${source.name} (${source.url}): ${err.message}`);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const cfg = JSON.parse(fs.readFileSync(SOURCES_PATH, "utf8"));
  const existing = loadExistingArticles();

  const existingUrls = new Set(existing.map((a) => a.sourceUrl).filter(Boolean));
  const existingSlugs = new Set(existing.map((a) => a.slug));

  const enabledSources = (cfg.sources || []).filter((s) => s.enabled);
  const limit = cfg.maxItemsPerFeed || 3;
  console.log(`Fetching ${enabledSources.length} RSS feeds (max ${limit}/feed)...`);

  const usedCounts = new Map();
  for (const a of existing) if (a.image) usedCounts.set(a.image, (usedCounts.get(a.image) || 0) + 1);
  const results = await Promise.all(enabledSources.map((s) => fetchFeed(s, limit, usedCounts)));
  const incoming = [];
  for (const batch of results) {
    for (const art of batch) {
      if (existingUrls.has(art.sourceUrl) || existingSlugs.has(art.slug)) continue;
      existingUrls.add(art.sourceUrl);
      existingSlugs.add(art.slug);
      incoming.push(art);
    }
  }

  console.log(`Found ${incoming.length} new unique RSS articles.`);
  if (incoming.length === 0) {
    console.log("No new articles to write.");
    return;
  }

  // Keep curated manual articles intact; put manual featured articles first, then newest RSS items
  const manual = existing.filter((a) => !a.sourceUrl);
  const previousRss = existing.filter((a) => Boolean(a.sourceUrl));
  const allRss = [...incoming, ...previousRss].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const maxTotal = cfg.maxTotalArticles || 45;
  const maxRss = Math.max(0, maxTotal - manual.length);
  const merged = [...manual, ...allRss.slice(0, maxRss)];

  const header = `/* ==========================================================================
   BETORYN — Trilingual B2C News & Guides Dataset (EN / zh-TW / zh-CN)
   - Manual curated stories are preserved automatically.
   - Fresh RSS wire items are synced automatically via \`npm run fetch:news\`.
   ========================================================================== */\n\n`;

  fs.writeFileSync(ARTICLES_PATH, `${header}window.ARTICLES_DATA = ${JSON.stringify(merged, null, 2)};\n`, "utf8");
  console.log(`Saved ${merged.length} total articles (${manual.length} curated + ${merged.length - manual.length} RSS wire) to data/articles.js`);
}

main();
