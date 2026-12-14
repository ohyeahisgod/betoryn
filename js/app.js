/* ==========================================================================
   BETORYN — B2C Trilingual Editorial Newsroom Application
   Zero-dependency vanilla JS SPA with hash routing, instant search,
   EN / zh-TW / zh-CN switcher, and ExoClick / Adsterra ad injection.
   ========================================================================== */

(function () {
  const CONFIG = window.SITE_CONFIG;
  const ARTICLES = window.ARTICLES_DATA;
  const AFFILIATES = window.AFFILIATES_DATA;
  const VIDEOS = window.VIDEOS_DATA;

  let currentLang = localStorage.getItem("betoryn_lang") || CONFIG.defaultLang || "zh-TW";
  let activeCategoryFilter = "all";
  let tickerIndex = 0;
  let tickerTimer = null;

  function t(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[currentLang] || obj.en || Object.values(obj)[0] || "";
  }

  function getCategory(slug) {
    return CONFIG.categories.find((c) => c.slug === slug) || CONFIG.categories[0];
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr + "T00:00:00");
    const locale = currentLang === "en" ? "en-US" : currentLang;
    try {
      return d.toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
    } catch {
      return dateStr;
    }
  }

  function parseRoute() {
    const hash = window.location.hash || "#/";
    const [rawPath, rawQuery] = hash.replace(/^#/, "").split("?");
    const path = rawPath.replace(/\/+$/, "") || "/";
    const params = new URLSearchParams(rawQuery || "");
    return { path, params };
  }

  /* ---------- Header, Ticker, Sticky Ad, Footer ---------- */
  function renderChrome() {
    const langMeta = CONFIG.languages.find((l) => l.code === currentLang) || CONFIG.languages[0];
    document.documentElement.lang = langMeta.htmlLang;

    // Language buttons
    document.getElementById("lang-switcher").innerHTML = CONFIG.languages
      .map(
        (l) =>
          `<button class="lang-btn ${l.code === currentLang ? "active" : ""}" data-lang="${l.code}">${l.label}</button>`
      )
      .join("");

    // Breaking ticker label
    document.getElementById("ticker-label").textContent = t(CONFIG.ui.breaking);
    updateTicker();

    // Brand tagline
    document.getElementById("brand-tagline").textContent = t(CONFIG.tagline);

    // Navigation
    const { path } = parseRoute();
    const navItems = [
      { href: "#/latest", label: t(CONFIG.ui.navLatest), match: "/latest" },
      ...CONFIG.categories.slice(0, 5).map((c) => ({
        href: `#/topic/${c.slug}`,
        label: t(c.name),
        match: `/topic/${c.slug}`
      })),
      { href: "#/bonuses", label: t(CONFIG.ui.navBonuses), match: "/bonuses" },
      { href: "#/videos", label: t(CONFIG.ui.navVideos), match: "/videos" }
    ];

    document.getElementById("main-nav").innerHTML = navItems
      .map(
        (item) =>
          `<a href="${item.href}" class="nav-link ${path === item.match ? "active" : ""}">${item.label}</a>`
      )
      .join("");

    document.getElementById("mobile-nav-list").innerHTML = navItems
      .map((item) => `<a href="${item.href}" class="mobile-nav-item">${item.label}</a>`)
      .join("");

    // Header CTA & Search
    document.getElementById("header-cta").textContent = t(CONFIG.ui.navBonuses);
    document.getElementById("search-input").placeholder = t(CONFIG.ui.searchPlaceholder);
    document.getElementById("search-submit-btn").textContent = t(CONFIG.ui.searchBtn);

    // Newsletter Band (hidden until CONFIG.showNewsletter is enabled)
    const nlBand = document.getElementById("newsletter-band");
    if (nlBand && CONFIG.showNewsletter) {
      nlBand.style.display = "";
      document.getElementById("nl-kicker").textContent = t(CONFIG.ui.newsletterKicker);
      document.getElementById("nl-title").textContent = t(CONFIG.ui.newsletterTitle);
      document.getElementById("nl-input").placeholder = t(CONFIG.ui.newsletterPlaceholder);
      document.getElementById("nl-btn").textContent = t(CONFIG.ui.newsletterBtn);
    }

    // Footer
    document.getElementById("rg-notice-text").textContent = t(CONFIG.ui.rgNotice);
    document.getElementById("footer-tagline").textContent = t(CONFIG.tagline);
    document.getElementById("footer-h-topics").textContent = t(CONFIG.ui.footerSections.topics);
    document.getElementById("footer-h-hub").textContent = t(CONFIG.ui.footerSections.playerHub);
    document.getElementById("footer-h-company").textContent = t(CONFIG.ui.footerSections.company);

    document.getElementById("footer-topics").innerHTML = CONFIG.categories
      .map((c) => `<li><a href="#/topic/${c.slug}">${t(c.name)}</a></li>`)
      .join("");

    document.getElementById("footer-hub").innerHTML = `
      <li><a href="#/latest">${t(CONFIG.ui.navLatest)}</a></li>
      <li><a href="#/bonuses">${t(CONFIG.ui.navBonuses)}</a></li>
      <li><a href="#/videos">${t(CONFIG.ui.navVideos)}</a></li>
      <li><a href="#/search">${t(CONFIG.ui.searchBtn)}</a></li>
    `;

    document.getElementById("footer-company").innerHTML = `
      <li><a href="#/advertise">${t(CONFIG.ui.adSlotsConfig)}</a></li>
      <li><a href="#/about">${t(CONFIG.ui.about)}</a></li>
      <li><a href="#/responsible-gaming">${t(CONFIG.ui.responsibleGaming)}</a></li>
    `;
  }

  function updateTicker() {
    const breakingList = ARTICLES.filter((a) => a.breaking);
    const list = breakingList.length ? breakingList : ARTICLES.slice(0, 3);
    const item = list[tickerIndex % list.length];
    const linkEl = document.getElementById("ticker-link");
    if (linkEl && item) {
      linkEl.href = `#/article/${item.slug}`;
      linkEl.textContent = t(item.title);
    }
  }

  function startTicker() {
    if (tickerTimer) clearInterval(tickerTimer);
    tickerTimer = setInterval(() => {
      tickerIndex += 1;
      updateTicker();
    }, 5500);
  }

  /* ---------- Reusable Cards ---------- */
  function renderArticleCard(article) {
    const cat = getCategory(article.category);
    return `
      <article class="article-card">
        <a href="#/article/${article.slug}" class="card-img-wrap">
          <img src="${article.image}" alt="${t(article.title)}" loading="lazy" />
        </a>
        <div class="card-body">
          <a href="#/topic/${cat.slug}" class="kicker">${t(cat.name)}</a>
          <a href="#/article/${article.slug}">
            <h3 class="card-title">${t(article.title)}</h3>
          </a>
          <p class="card-excerpt">${t(article.excerpt)}</p>
          <div class="meta-row">
            <span>${article.author}</span>
            <span class="meta-sep">·</span>
            <span>${formatDate(article.date)}</span>
            <span class="meta-sep">·</span>
            <span>${article.readTime} ${t(CONFIG.ui.minRead)}</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderAffiliateCard(aff) {
    return `
      <div class="aff-card">
        <div class="aff-card-top">
          ${aff.logo
            ? `<img class="aff-brand-logo" src="${aff.logo}" alt="${aff.brand}" loading="lazy" />`
            : `<span class="aff-brand-badge">${aff.brand}</span>`}
          <span class="aff-rating">★ ${aff.rating}</span>
        </div>
        <span class="kicker">${t(aff.badge)}</span>
        <div class="aff-offer">${t(aff.offer)}</div>
        <ul class="aff-pros">
          ${(aff.pros[currentLang] || aff.pros.en).map((p) => `<li>${p}</li>`).join("")}
        </ul>
        <div class="aff-footer">
          <a href="${aff.ctaUrl}" target="_blank" rel="sponsored noopener noreferrer" class="btn-primary btn-accent aff-cta">
            ${t(CONFIG.ui.claimBonus)}
          </a>
          <span class="aff-tc">${t(aff.tc)}</span>
        </div>
      </div>
    `;
  }

  function renderVideoCard(v) {
    const cat = getCategory(v.category);
    return `
      <div class="video-card" data-yt-id="${v.youtubeId}">
        <div class="video-thumb-wrap" style="cursor:pointer;">
          <img src="${v.thumb}" alt="${t(v.title)}" loading="lazy" />
          <div class="video-play-badge">▶</div>
          <span class="video-duration">${v.duration}</span>
        </div>
        <div class="video-body">
          <span class="kicker" style="color:#ff7b72;">${t(cat.name)}</span>
          <h3 class="video-title">${t(v.title)}</h3>
        </div>
      </div>
    `;
  }

  /* ---------- Views ---------- */
  function renderHome() {
    document.title = `${CONFIG.brandName} — ${t(CONFIG.tagline)}`;
    const lead = ARTICLES[0];
    const leadCat = getCategory(lead.category);
    const stack = ARTICLES.slice(1, 5);
    const trending = ARTICLES.slice(0, 5);

    const filteredArticles =
      activeCategoryFilter === "all"
        ? ARTICLES
        : ARTICLES.filter((a) => a.category === activeCategoryFilter);

    return `
      <div class="container">
        ${window.AdsManager.renderSlotMarkup("header_leaderboard", t(CONFIG.ui.adDisclosure))}
      </div>

      <section class="hero-section">
        <div class="container">
          <div class="hero-grid">
            <!-- Lead Story -->
            <article class="hero-lead" onclick="window.location.hash='#/article/${lead.slug}'">
              <div class="hero-lead-img-wrap">
                <img src="${lead.image}" alt="${t(lead.title)}" />
              </div>
              <span class="kicker">${t(leadCat.name)} · ${t(lead.kicker)}</span>
              <h1 class="hero-lead-title">${t(lead.title)}</h1>
              <p class="hero-lead-excerpt">${t(lead.excerpt)}</p>
              <div class="meta-row">
                <strong>${lead.author}</strong>
                <span class="meta-sep">·</span>
                <span>${formatDate(lead.date)}</span>
                <span class="meta-sep">·</span>
                <span>${lead.readTime} ${t(CONFIG.ui.minRead)}</span>
              </div>
            </article>

            <!-- Center Editorial Stack -->
            <div class="hero-stack">
              ${stack
                .map((art) => {
                  const c = getCategory(art.category);
                  return `
                    <a href="#/article/${art.slug}" class="stack-card">
                      <div class="stack-thumb">
                        <img src="${art.image}" alt="${t(art.title)}" loading="lazy" />
                      </div>
                      <div>
                        <span class="kicker">${t(c.name)}</span>
                        <h2 class="stack-title">${t(art.title)}</h2>
                        <div class="meta-row">
                          <span>${formatDate(art.date)}</span>
                          <span class="meta-sep">·</span>
                          <span>${art.readTime} ${t(CONFIG.ui.minRead)}</span>
                        </div>
                      </div>
                    </a>
                  `;
                })
                .join("")}
            </div>

            <!-- Right Rail: 300x250 Ad + Most Read Wire -->
            <aside class="sidebar-rail">
              ${window.AdsManager.renderSlotMarkup("sidebar_rect_top", t(CONFIG.ui.adDisclosure))}
              <div class="wire-box">
                <h2 class="wire-box-title">
                  <span>${t(CONFIG.ui.trendingWire)}</span>
                  <span style="color:var(--accent);">LIVE</span>
                </h2>
                <ol class="wire-list">
                  ${trending
                    .map(
                      (art, idx) => `
                        <li class="wire-item">
                          <span class="wire-num">0${idx + 1}</span>
                          <a href="#/article/${art.slug}" class="wire-link">${t(art.title)}</a>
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

      <!-- Latest Newsroom Feed with Category Filter -->
      <section class="section-block">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">${t(CONFIG.ui.latestDispatches)}</h2>
            <a href="#/latest" class="section-more">${t(CONFIG.ui.viewAll)}</a>
          </div>
          <div class="filter-tabs" id="home-filter-tabs">
            <button class="filter-tab ${activeCategoryFilter === "all" ? "active" : ""}" data-cat="all">${t(CONFIG.ui.allTopics)}</button>
            ${CONFIG.categories
              .map(
                (c) =>
                  `<button class="filter-tab ${activeCategoryFilter === c.slug ? "active" : ""}" data-cat="${c.slug}">${t(c.name)}</button>`
              )
              .join("")}
          </div>
          <div class="cards-grid-3">
            ${filteredArticles.slice(0, 6).map(renderArticleCard).join("")}
          </div>

          <!-- Native Ad Widget (ExoClick / Adsterra) -->
          <div style="margin-top:28px;">
            ${window.AdsManager.renderSlotMarkup("home_native_feed", t(CONFIG.ui.sponsoredContent))}
          </div>
        </div>
      </section>

      <!-- B2C Affiliate / Bonus Cards Strip -->
      <section class="section-block" style="background:var(--surface);">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title">${t(CONFIG.ui.topOffersTitle)}</h2>
              <p style="margin:6px 0 0;font-size:14px;color:var(--muted);">${t(CONFIG.ui.topOffersSub)}</p>
            </div>
            <a href="#/bonuses" class="section-more">${t(CONFIG.ui.viewAll)}</a>
          </div>
          <div class="affiliate-grid">
            ${AFFILIATES.map(renderAffiliateCard).join("")}
          </div>
        </div>
      </section>

      <!-- Video Spotlights -->
      <section class="section-block">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">${t(CONFIG.ui.videosTitle)}</h2>
            <a href="#/videos" class="section-more">${t(CONFIG.ui.viewAll)}</a>
          </div>
          <div class="video-grid">
            ${VIDEOS.map(renderVideoCard).join("")}
          </div>
        </div>
      </section>
    `;
  }

  function renderCategory(slug) {
    const isLatest = slug === "latest";
    const cat = isLatest ? null : getCategory(slug);
    const title = isLatest ? t(CONFIG.ui.navLatest) : t(cat.name);
    const desc = isLatest ? t(CONFIG.tagline) : t(cat.desc);
    const items = isLatest ? ARTICLES : ARTICLES.filter((a) => a.category === slug);
    document.title = `${title} — ${CONFIG.brandName}`;

    return `
      <div class="page-header-band">
        <div class="container">
          <div class="breadcrumb">
            <a href="#/">${CONFIG.brandName}</a>
            <span>/</span>
            <span>${title}</span>
          </div>
          <span class="kicker">${isLatest ? "NEWSROOM" : "TOPIC"}</span>
          <h1>${title}</h1>
          <p style="margin:0;color:var(--muted);max-width:680px;">${desc}</p>
        </div>
      </div>
      <div class="container" style="padding-top:16px;padding-bottom:48px;">
        ${window.AdsManager.renderSlotMarkup("header_leaderboard", t(CONFIG.ui.adDisclosure))}
        <div class="cards-grid-3" style="margin-top:22px;">
          ${items.map(renderArticleCard).join("")}
        </div>
        <div style="margin-top:32px;">
          ${window.AdsManager.renderSlotMarkup("home_native_feed", t(CONFIG.ui.sponsoredContent))}
        </div>
      </div>
    `;
  }

  function renderArticle(slug) {
    const art = ARTICLES.find((a) => a.slug === slug) || ARTICLES[0];
    const cat = getCategory(art.category);
    const aff = AFFILIATES.find((x) => x.id === art.affiliateId) || AFFILIATES[0];
    const related = ARTICLES.filter((a) => a.slug !== art.slug).slice(0, 3);
    document.title = `${t(art.title)} — ${CONFIG.brandName}`;

    const blocks = art.body[currentLang] || art.body.en;
    const midIdx = Math.max(1, Math.floor(blocks.length / 2));
    const renderedBody = blocks
      .map((block, idx) => {
        const htmlBlock = block.startsWith("## ")
          ? `<h2>${block.slice(3)}</h2>`
          : block.startsWith("<")
            ? block
            : `<p>${block}</p>`;
        if (idx === midIdx - 1) {
          return htmlBlock + window.AdsManager.renderSlotMarkup("article_mid_banner", t(CONFIG.ui.adDisclosure));
        }
        return htmlBlock;
      })
      .join("");

    return `
      <div class="container">
        ${window.AdsManager.renderSlotMarkup("header_leaderboard", t(CONFIG.ui.adDisclosure))}
        <div class="article-layout">
          <article>
            <div class="breadcrumb">
              <a href="#/">${CONFIG.brandName}</a>
              <span>/</span>
              <a href="#/topic/${cat.slug}">${t(cat.name)}</a>
            </div>
            <header class="article-header">
              <span class="kicker">${t(cat.name)} · ${t(art.kicker)}</span>
              <h1 class="article-title">${t(art.title)}</h1>
              <p class="article-dek">${t(art.excerpt)}</p>
              <div class="meta-row" style="justify-content:space-between;">
                <div class="meta-row">
                  <strong>${art.author}</strong>
                  <span class="meta-sep">·</span>
                  <span>${formatDate(art.date)}</span>
                  <span class="meta-sep">·</span>
                  <span>${art.readTime} ${t(CONFIG.ui.minRead)}</span>
                </div>
                <button class="btn-outline" id="copy-link-btn" style="padding:5px 10px;font-size:12px;">
                  ${t(CONFIG.ui.shareLink)}
                </button>
              </div>
            </header>

            <img src="${art.image}" alt="${t(art.title)}" class="article-hero-img" />

            <div class="article-prose">
              ${renderedBody}
            </div>

            <div class="article-tags">
              ${art.tags.map((tag) => `<a href="#/search?q=${encodeURIComponent(tag)}" class="tag-chip">#${tag}</a>`).join("")}
            </div>

            <div style="margin-top:28px;">
              ${window.AdsManager.renderSlotMarkup("article_bottom_native", t(CONFIG.ui.sponsoredContent))}
            </div>
          </article>

          <aside class="sidebar-rail">
            ${window.AdsManager.renderSlotMarkup("sidebar_rect_top", t(CONFIG.ui.adDisclosure))}
            ${renderAffiliateCard(aff)}
            <div class="wire-box">
              <h2 class="wire-box-title">${t(CONFIG.ui.relatedStories)}</h2>
              <ol class="wire-list">
                ${related
                  .map(
                    (r, i) => `
                      <li class="wire-item">
                        <span class="wire-num">0${i + 1}</span>
                        <a href="#/article/${r.slug}" class="wire-link">${t(r.title)}</a>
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
  }

  function renderBonuses() {
    document.title = `${t(CONFIG.ui.topOffersTitle)} — ${CONFIG.brandName}`;
    return `
      <div class="page-header-band">
        <div class="container">
          <span class="kicker">B2C PLAYER HUB</span>
          <h1>${t(CONFIG.ui.topOffersTitle)}</h1>
          <p style="margin:0;color:var(--muted);max-width:680px;">${t(CONFIG.ui.topOffersSub)}</p>
        </div>
      </div>
      <div class="container" style="padding:24px 24px 56px;">
        ${window.AdsManager.renderSlotMarkup("header_leaderboard", t(CONFIG.ui.adDisclosure))}
        <div class="affiliate-grid" style="margin-top:24px;">
          ${AFFILIATES.map(renderAffiliateCard).join("")}
        </div>
        <div style="margin-top:32px;">
          ${window.AdsManager.renderSlotMarkup("home_native_feed", t(CONFIG.ui.sponsoredContent))}
        </div>
      </div>
    `;
  }

  function renderVideos() {
    document.title = `${t(CONFIG.ui.videosTitle)} — ${CONFIG.brandName}`;
    return `
      <div class="page-header-band">
        <div class="container">
          <span class="kicker">VIDEO DESK</span>
          <h1>${t(CONFIG.ui.videosTitle)}</h1>
        </div>
      </div>
      <div class="container" style="padding:24px 24px 56px;">
        ${window.AdsManager.renderSlotMarkup("header_leaderboard", t(CONFIG.ui.adDisclosure))}
        <div class="video-grid" style="margin-top:24px;">
          ${VIDEOS.map(renderVideoCard).join("")}
        </div>
      </div>
    `;
  }

  function renderSearch(query) {
    const q = (query || "").trim();
    document.title = `${t(CONFIG.ui.searchBtn)}: ${q} — ${CONFIG.brandName}`;
    const lower = q.toLowerCase();
    const results = !lower
      ? ARTICLES
      : ARTICLES.filter((a) => {
          const blob = [
            a.title.en,
            a.title["zh-TW"],
            a.title["zh-CN"],
            a.excerpt.en,
            a.excerpt["zh-TW"],
            a.excerpt["zh-CN"],
            a.tags.join(" "),
            a.category
          ]
            .join(" ")
            .toLowerCase();
          return blob.includes(lower);
        });

    return `
      <div class="page-header-band">
        <div class="container">
          <span class="kicker">${t(CONFIG.ui.searchBtn)}</span>
          <h1>${q ? `"${q}" (${results.length})` : t(CONFIG.ui.searchPlaceholder)}</h1>
        </div>
      </div>
      <div class="container" style="padding:24px 24px 56px;">
        ${
          results.length
            ? `<div class="cards-grid-3">${results.map(renderArticleCard).join("")}</div>`
            : `<p style="padding:40px 0;color:var(--muted);">${t(CONFIG.ui.noResults)}</p>`
        }
      </div>
    `;
  }

  function renderAdvertiseSetup() {
    const cfg = window.ADS_CONFIG;
    document.title = `${t(CONFIG.ui.adSlotsConfig)} — ${CONFIG.brandName}`;
    const rows = Object.entries(cfg.slots)
      .map(([key, s]) => {
        const idInfo =
          s.network === "exoclick"
            ? `Zone ID: <code>${s.exoclick.zoneId}</code>`
            : s.adsterra.key
              ? `Key: <code>${s.adsterra.key}</code>`
              : `Container: <code>${s.adsterra.containerId}</code>`;
        return `
          <tr style="border-bottom:1px solid var(--border);">
            <td style="padding:12px;"><code>${key}</code></td>
            <td style="padding:12px;text-transform:uppercase;font-weight:700;">${s.network}</td>
            <td style="padding:12px;">${s.desktopSize} / ${s.mobileSize}</td>
            <td style="padding:12px;">${idInfo}</td>
            <td style="padding:12px;">${s.enabled ? "ON" : "OFF"}</td>
          </tr>
        `;
      })
      .join("");

    return `
      <div class="page-header-band">
        <div class="container">
          <span class="kicker">MONETIZATION</span>
          <h1>${t(CONFIG.ui.adSlotsConfig)}</h1>
          <p style="margin:0;color:var(--muted);">ExoClick + Adsterra + Affiliate CTA — Current Mode: <strong>${cfg.mode.toUpperCase()}</strong></p>
        </div>
      </div>
      <div class="container" style="padding:28px 24px 56px;">
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:6px;overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;text-align:left;">
            <thead style="background:var(--surface-alt);font-family:var(--font-ui);font-size:12px;text-transform:uppercase;">
              <tr>
                <th style="padding:12px;">Slot Key</th>
                <th style="padding:12px;">Network</th>
                <th style="padding:12px;">Sizes</th>
                <th style="padding:12px;">Zone / Key</th>
                <th style="padding:12px;">Status</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <div class="article-callout" style="margin-top:24px;">
          <strong>How to go live / 如何上線正式賺錢：</strong><br />
          Open <code>js/ads-config.js</code>, replace the placeholder ExoClick <code>zoneId</code> and Adsterra <code>key</code> / <code>scriptUrl</code> values with your real publisher IDs, and set <code>mode: "live"</code>. All 6 slots across desktop &amp; mobile will automatically switch to live ad serving.
        </div>
      </div>
    `;
  }

  function renderInfoPage(type) {
    const isAbout = type === "about";
    const title = isAbout ? t(CONFIG.ui.about) : t(CONFIG.ui.responsibleGaming);
    document.title = `${title} — ${CONFIG.brandName}`;
    return `
      <div class="page-header-band">
        <div class="container">
          <span class="kicker">${CONFIG.brandName}</span>
          <h1>${title}</h1>
        </div>
      </div>
      <div class="container" style="padding:28px 24px 56px;max-width:820px;">
        <div class="article-prose">
          <p>${t(CONFIG.ui.rgNotice)}</p>
          <p>${t(CONFIG.tagline)}</p>
        </div>
      </div>
    `;
  }

  /* ---------- Router & Event Wiring ---------- */
  function renderRoute() {
    renderChrome();
    const { path, params } = parseRoute();
    const main = document.getElementById("app-main");

    if (path === "/" || path === "") {
      main.innerHTML = renderHome();
    } else if (path === "/latest") {
      main.innerHTML = renderCategory("latest");
    } else if (path.startsWith("/topic/")) {
      main.innerHTML = renderCategory(path.replace("/topic/", ""));
    } else if (path.startsWith("/article/")) {
      main.innerHTML = renderArticle(path.replace("/article/", ""));
    } else if (path === "/bonuses") {
      main.innerHTML = renderBonuses();
    } else if (path === "/videos") {
      main.innerHTML = renderVideos();
    } else if (path === "/search") {
      main.innerHTML = renderSearch(params.get("q") || "");
    } else if (path === "/advertise") {
      main.innerHTML = renderAdvertiseSetup();
    } else if (path === "/about") {
      main.innerHTML = renderInfoPage("about");
    } else if (path === "/responsible-gaming") {
      main.innerHTML = renderInfoPage("rg");
    } else {
      main.innerHTML = renderHome();
    }

    // Mount all ad slots including sticky footer
    window.AdsManager.initAll(currentLang);
    bindPageInteractions();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function bindPageInteractions() {
    // Category filter tabs on home
    document.querySelectorAll("#home-filter-tabs .filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategoryFilter = btn.getAttribute("data-cat");
        renderRoute();
      });
    });

    // Video inline playback
    document.querySelectorAll(".video-card").forEach((card) => {
      const thumb = card.querySelector(".video-thumb-wrap");
      const ytId = card.getAttribute("data-yt-id");
      if (!thumb || !ytId) return;
      thumb.addEventListener(
        "click",
        () => {
          thumb.innerHTML = `<iframe style="width:100%;height:100%;border:0;" src="https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
        },
        { once: true }
      );
    });

    // Copy link button on article page
    const copyBtn = document.getElementById("copy-link-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(window.location.href).catch(() => {});
        copyBtn.textContent = t(CONFIG.ui.linkCopied);
        setTimeout(() => {
          copyBtn.textContent = t(CONFIG.ui.shareLink);
        }, 2000);
      });
    }
  }

  function initGlobalEvents() {
    // Language switch
    document.getElementById("lang-switcher").addEventListener("click", (e) => {
      const btn = e.target.closest(".lang-btn");
      if (!btn) return;
      currentLang = btn.getAttribute("data-lang");
      localStorage.setItem("betoryn_lang", currentLang);
      renderRoute();
    });

    // Mobile drawer
    const mobileNav = document.getElementById("mobile-nav");
    document.getElementById("mobile-menu-btn").addEventListener("click", () => {
      mobileNav.classList.toggle("open");
    });
    mobileNav.addEventListener("click", (e) => {
      if (e.target.tagName === "A") mobileNav.classList.remove("open");
    });

    // Search toggle & submit
    const searchPanel = document.getElementById("search-panel");
    const searchInput = document.getElementById("search-input");
    document.getElementById("search-toggle-btn").addEventListener("click", () => {
      searchPanel.classList.toggle("open");
      if (searchPanel.classList.contains("open")) searchInput.focus();
    });
    document.getElementById("search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      searchPanel.classList.remove("open");
      window.location.hash = `#/search?q=${encodeURIComponent(searchInput.value.trim())}`;
    });

    // Sticky ad close
    document.getElementById("sticky-ad-close").addEventListener("click", () => {
      document.getElementById("sticky-ad-bar").classList.add("hidden");
    });

    // Newsletter submit
    const nlForm = document.getElementById("newsletter-form");
    if (nlForm && CONFIG.showNewsletter) nlForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = document.getElementById("nl-btn");
      btn.textContent = t(CONFIG.ui.newsletterSuccess);
      e.target.reset();
      setTimeout(() => {
        btn.textContent = t(CONFIG.ui.newsletterBtn);
      }, 3000);
    });

    // Reading progress bar
    window.addEventListener("scroll", () => {
      const bar = document.getElementById("reading-progress");
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
      bar.style.width = pct + "%";
    });

    window.addEventListener("hashchange", renderRoute);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initGlobalEvents();
    startTicker();
    renderRoute();
  });
})();
