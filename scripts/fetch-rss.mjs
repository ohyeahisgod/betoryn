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

// Curated local editorial images (fast, zero hotlink/403 risk)
const FALLBACK_IMAGES = [
  "assets/images/RiUzXlxRoEcQtD7ggZncorb6c.jpg",
  "assets/images/23SLJSHLP8fghm0ZemFwbvJAxkQ.jpg",
  "assets/images/l2ytpi6kgJqvVIDlnLPpCNJdM.jpg",
  "assets/images/yRnwDFGJUBGZZDCzwNxv3C8pX3s.jpg",
  "assets/images/UswQG1PoFUAGMzStSAQ2fcteHo.jpg",
  "assets/images/xjxvPXAdq901BsY3EzIHo3dmcQ.jpg",
  "assets/images/daMWmyqV6wDe7vV9N5C20XG8mA.jpg",
  "assets/images/LwLuE51Qsjk41uNrFHhKczNjzA.jpg",
  "assets/images/cADFdmW8lVdJIIGro3UZmtx1Zlw.jpg",
  "assets/images/wuaXDen3jcQqaMsea6RzCARj7UI.jpg",
  "assets/images/9DELZ9KqtDxGUunTANoMCrxlufE.jpg",
  "assets/images/1i88oZRtN2aenLyo1oMNEveiyvc.jpg"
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

function pickImage(seedStr) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
}

function buildArticleFromRss(item, source) {
  const date = toIsoDate(item.pubDate);
  const slug = `${source.id}-${slugify(item.title)}`;
  const rawSummary = item.desc.length > 260 ? item.desc.slice(0, 257).trim() + "..." : item.desc || item.title;
  const safeLink = item.link.replace(/"/g, "");

  return {
    slug,
    category: source.category,
    featured: false,
    breaking: false,
    date,
    readTime: 2,
    author: `${source.name} Wire`,
    image: pickImage(slug),
    affiliateId: source.affiliateId || "betpulse-sports",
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
        rawSummary,
        `<div class="article-callout"><strong>Source Attribution:</strong> This news brief was aggregated via public RSS from <strong>${source.name}</strong>. <a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:underline;">Read the full original report →</a></div>`
      ],
      "zh-TW": [
        rawSummary,
        `<div class="article-callout"><strong>原文出處：</strong>本篇快訊透過公開 RSS 自動彙整自 <strong>${source.name}</strong>。<a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:underline;">前往閱讀完整原文報導 →</a></div>`
      ],
      "zh-CN": [
        rawSummary,
        `<div class="article-callout"><strong>原文出处：</strong>本篇快讯通过公开 RSS 自动汇总自 <strong>${source.name}</strong>。<a href="${safeLink}" target="_blank" rel="noopener noreferrer nofollow" style="color:var(--accent);text-decoration:underline;">前往阅读完整原文报道 →</a></div>`
      ]
    }
  };
}

async function fetchFeed(source, limit) {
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
    return parsed.map((item) => buildArticleFromRss(item, source));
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

  const results = await Promise.all(enabledSources.map((s) => fetchFeed(s, limit)));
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
