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

// Raw synced items stay as a plain summary brief until the editorial
// cleanup rewrites them into a full BETORYN article. Do not add templated
// framing paragraphs or generic section headings here: identical
// "why it matters / what to watch next" sections on every story read as
// an aggregator template, not a media outlet (user feedback 2026-12-15).

function truncateAtWord(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim() + "...";
}

function buildArticleFromRss(item, source, usedCounts) {
  const date = toIsoDate(item.pubDate);
  const slug = slugify(item.title);
  const fullSummary = item.desc || item.title;
  const bodySummary = truncateAtWord(fullSummary, 600);
  const rawSummary = truncateAtWord(fullSummary, 260);
  const safeLink = item.link.replace(/"/g, "").replace(/[?&]at_(medium|campaign)=[^&]*/gi, "").replace(/\?$/, "");
  const enWords = bodySummary.split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.round(enWords / 200));

  return {
    slug,
    category: source.category,
    featured: false,
    breaking: false,
    date,
    readTime,
    author: "BETORYN 編輯部",
    image: pickImage(slug, usedCounts),
    affiliateId: source.affiliateId || "bet365",
    sourceUrl: safeLink,
    sourceName: source.name,
    tags: [source.category],
    title: {
      en: item.title,
      "zh-TW": item.title,
      "zh-CN": item.title
    },
    kicker: {
      en: "LATEST",
      "zh-TW": "即時快訊",
      "zh-CN": "即时快讯"
    },
    excerpt: {
      en: rawSummary,
      "zh-TW": rawSummary,
      "zh-CN": rawSummary
    },
    body: {
      en: [
        bodySummary,
        `<div class="article-callout">Reference: <a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:underline;">${source.name} original report →</a></div>`
      ],
      "zh-TW": [
        bodySummary,
        `<div class="article-callout">參考資料：<a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:underline;">${source.name} 原文報導 →</a></div>`
      ],
      "zh-CN": [
        bodySummary,
        `<div class="article-callout">参考资料：<a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:underline;">${source.name} 原文报道 →</a></div>`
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
  const existingSlugs = new Set(existing.flatMap((a) => [
    a.slug,
    ...(Array.isArray(a.redirectFrom) ? a.redirectFrom : [a.redirectFrom])
  ].filter(Boolean)));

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

  // Keep curated manual articles intact; put manual featured articles first,
  // then all news newest-first. Old articles are kept as the archive (the
  // listing pages paginate), never deleted to make room for new ones.
  const manual = existing.filter((a) => !a.sourceUrl);
  const previousRss = existing.filter((a) => Boolean(a.sourceUrl));
  const allRss = [...incoming, ...previousRss].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const merged = [...manual, ...allRss];

  const header = `/* ==========================================================================
   BETORYN — Trilingual B2C News & Guides Dataset (EN / zh-TW / zh-CN)
   - Manual curated stories are preserved automatically.
   - Fresh RSS wire items are synced automatically via \`npm run fetch:news\`.
   ========================================================================== */\n\n`;

  fs.writeFileSync(ARTICLES_PATH, `${header}window.ARTICLES_DATA = ${JSON.stringify(merged, null, 2)};\n`, "utf8");
  console.log(`Saved ${merged.length} total articles (${manual.length} curated + ${merged.length - manual.length} RSS wire) to data/articles.js`);
}

main();
