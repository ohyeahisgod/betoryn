/* ==========================================================================
   BETORYN SSG Client Enhancement Script
   Handles interactive features on pre-rendered static SEO pages:
   - Breaking news ticker rotation
   - Homepage category filter tabs (zero reload)
   - Instant trilingual search via /search-index.json
   - Inline YouTube playback, mobile menu, copy link, reading progress bar
   - Self-hosted banner AdsManager initialization
   ========================================================================== */

(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const lang = document.body.getAttribute("data-lang") || "zh-TW";
    const langSlug = document.body.getAttribute("data-lang-slug") || "zh-tw";

    // 1. Mount Self-Hosted Banner Slots
    if (window.AdsManager) {
      window.AdsManager.initAll(lang);
    }

    // 2. Remember preferred language when switching
    document.querySelectorAll("[data-set-lang]").forEach((a) => {
      a.addEventListener("click", () => {
        localStorage.setItem("betoryn_lang", a.getAttribute("data-set-lang"));
      });
    });

    // 3. Breaking ticker rotation
    const tickerItems = window.__BETORYN_TICKER__ || [];
    const tickerLink = document.getElementById("ticker-link");
    if (tickerLink && tickerItems.length > 1) {
      let idx = 0;
      setInterval(() => {
        idx = (idx + 1) % tickerItems.length;
        tickerLink.href = tickerItems[idx].href;
        tickerLink.textContent = tickerItems[idx].title;
      }, 5500);
    }

    // 4. Mobile drawer
    const mobileNav = document.getElementById("mobile-nav");
    const mobileBtn = document.getElementById("mobile-menu-btn");
    if (mobileNav && mobileBtn) {
      mobileBtn.addEventListener("click", () => mobileNav.classList.toggle("open"));
    }

    // 5. Expandable search bar
    const searchPanel = document.getElementById("search-panel");
    const searchToggle = document.getElementById("search-toggle-btn");
    const searchInput = document.getElementById("search-input");
    if (searchPanel && searchToggle) {
      searchToggle.addEventListener("click", () => {
        searchPanel.classList.toggle("open");
        if (searchPanel.classList.contains("open") && searchInput) searchInput.focus();
      });
    }

    // 6. Homepage category filter tabs
    const filterWrap = document.getElementById("home-filter-tabs");
    const grid = document.getElementById("home-articles-grid");
    if (filterWrap && grid) {
      filterWrap.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-tab");
        if (!btn) return;
        const cat = btn.getAttribute("data-cat");
        filterWrap.querySelectorAll(".filter-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        grid.querySelectorAll(".article-card").forEach((card) => {
          const match = cat === "all" || card.getAttribute("data-category") === cat;
          card.style.display = match ? "" : "none";
        });
      });
    }

    // 7. Inline YouTube playback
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

    // 8. Copy link button
    const copyBtn = document.getElementById("copy-link-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(window.location.href).catch(() => {});
        const orig = copyBtn.getAttribute("data-label") || copyBtn.textContent;
        copyBtn.textContent = copyBtn.getAttribute("data-copied") || "Copied ✓";
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 2000);
      });
    }

    // 9. Sticky ad close
    const stickyClose = document.getElementById("sticky-ad-close");
    const stickyBar = document.getElementById("sticky-ad-bar");
    if (stickyClose && stickyBar) {
      stickyClose.addEventListener("click", () => stickyBar.classList.add("hidden"));
    }

    // 10. Newsletter demo handler
    const nlForm = document.getElementById("newsletter-form");
    if (nlForm) {
      nlForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const btn = nlForm.querySelector('button[type="submit"]');
        const orig = btn.textContent;
        btn.textContent = nlForm.getAttribute("data-success") || "Subscribed ✓";
        nlForm.reset();
        setTimeout(() => {
          btn.textContent = orig;
        }, 3000);
      });
    }

    // 11. Reading progress bar
    const progressBar = document.getElementById("reading-progress");
    if (progressBar) {
      window.addEventListener("scroll", () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.width = (docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0) + "%";
      });
    }

    // 12. Instant Search Page (/en/search/, /zh-tw/search/, /zh-cn/search/)
    const searchGrid = document.getElementById("search-results-grid");
    if (searchGrid) {
      const params = new URLSearchParams(window.location.search);
      const q = (params.get("q") || "").trim();
      const pageInput = document.getElementById("search-page-input");
      const pageHeading = document.getElementById("search-page-heading");
      if (pageInput) pageInput.value = q;

      fetch("/search-index.json")
        .then((r) => r.json())
        .then((items) => {
          const lower = q.toLowerCase();
          const matched = !lower
            ? items
            : items.filter((a) => {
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

          if (pageHeading && q) pageHeading.textContent = `"${q}" (${matched.length})`;
          if (!matched.length) {
            searchGrid.innerHTML = `<p style="color:var(--muted);">${searchGrid.getAttribute("data-empty")}</p>`;
            return;
          }
          const minRead = searchGrid.getAttribute("data-min-read") || "min read";
          searchGrid.innerHTML = matched
            .map((a) => {
              const title = a.title[lang] || a.title.en;
              const excerpt = a.excerpt[lang] || a.excerpt.en;
              const catName = a.categoryName[lang] || a.categoryName.en;
              return `
                <article class="article-card">
                  <a href="/${langSlug}/articles/${a.slug}/" class="card-img-wrap">
                    <img src="${/^https?:\/\//.test(a.image) ? a.image : "/" + a.image}" alt="${title}" loading="lazy" />
                  </a>
                  <div class="card-body">
                    <a href="/${langSlug}/topics/${a.category}/" class="kicker">${catName}</a>
                    <a href="/${langSlug}/articles/${a.slug}/"><h3 class="card-title">${title}</h3></a>
                    <p class="card-excerpt">${excerpt}</p>
                    <div class="meta-row">
                      <span>${String(a.author || "").startsWith("BETORYN") ? (lang === "en" ? "BETORYN Editors" : lang === "zh-CN" ? "BETORYN 编辑部" : "BETORYN 編輯部") : a.author}</span><span class="meta-sep">·</span>
                      <span>${a.date}</span><span class="meta-sep">·</span>
                      <span>${a.readTime} ${minRead}</span>
                    </div>
                  </div>
                </article>
              `;
            })
            .join("");
        })
        .catch(() => {});
    }

    // 13. GDPR / ePrivacy Cookie Consent Banner Controller
    const CONSENT_KEY = "betoryn_consent_v1";
    const cookieBanner = document.getElementById("cookie-banner");
    const savedConsent = localStorage.getItem(CONSENT_KEY);
    window.__BETORYN_CONSENT__ = savedConsent || "pending";

    function saveConsent(level) {
      localStorage.setItem(CONSENT_KEY, level);
      window.__BETORYN_CONSENT__ = level;
      if (typeof window.gtag === "function") {
        window.gtag("consent", "update", {
          analytics_storage: level === "all" ? "granted" : "denied"
        });
      }
      if (cookieBanner) cookieBanner.classList.remove("visible");
      document.dispatchEvent(new CustomEvent("betoryn:consent", { detail: { level } }));
    }

    if (cookieBanner && !savedConsent) {
      cookieBanner.classList.add("visible");
    }

    const acceptBtn = document.getElementById("cookie-accept-all");
    const essentialBtn = document.getElementById("cookie-essential-only");
    const openPrefsBtn = document.getElementById("open-cookie-prefs");
    if (acceptBtn) acceptBtn.addEventListener("click", () => saveConsent("all"));
    if (essentialBtn) essentialBtn.addEventListener("click", () => saveConsent("essential"));
    if (openPrefsBtn && cookieBanner) {
      openPrefsBtn.addEventListener("click", () => cookieBanner.classList.add("visible"));
    }

    // 14. Affiliate Outbound Click Tracking Hook (/go/<id>/)
    document.querySelectorAll("a[data-aff-id]").forEach((link) => {
      link.addEventListener("click", () => {
        const affId = link.getAttribute("data-aff-id");
        const countKey = `betoryn_aff_clicks_${affId}`;
        const nextCount = Number(localStorage.getItem(countKey) || 0) + 1;
        localStorage.setItem(countKey, String(nextCount));
        if (typeof window.gtag === "function") {
          window.gtag("event", "affiliate_click", {
            affiliate_id: affId,
            language: lang,
            source_path: window.location.pathname
          });
        }
        if (typeof window.plausible === "function") {
          window.plausible("Affiliate Click", { props: { affiliate: affId, lang } });
        }
      });
    });
  });
})();
