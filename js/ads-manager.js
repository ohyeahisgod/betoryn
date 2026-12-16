/* ==========================================================================
   BETORYN Self-Hosted Banner Manager
   功能：
   - 依裝置寬度自動選用對應尺寸素材（728x90 / 320x50 / 300x250）
   - 每次頁面載入隨機抽選並盡量避開同頁與格柵內重複品牌
   - 定時自動輪播（預設每 12 秒切換，滑鼠懸停或分頁隱藏時暫停）
   - Lazy Loading（IntersectionObserver）降低初始流量與 CLS
   ========================================================================== */

(function () {
  let observer = null;
  let activeTimers = [];
  let resizeTimer = null;
  let lastViewportMode = null;
  let pageUsedBrands = new Set();

  function getConfig() {
    return window.ADS_CONFIG || { enabled: false, banners: {}, slots: {} };
  }

  function isMobileViewport(cfg) {
    return window.innerWidth < (cfg.mobileBreakpointPx || 768);
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function pickDistinctBanners(pool, count, avoidBrands) {
    if (!pool || !pool.length) return [];
    const shuffled = shuffle(pool);
    const chosen = [];
    const localBrands = new Set();

    // First pass: prefer brands not yet used on this page or in this slot
    for (const item of shuffled) {
      if (chosen.length >= count) break;
      if (!avoidBrands.has(item.brand) && !localBrands.has(item.brand)) {
        chosen.push(item);
        localBrands.add(item.brand);
      }
    }

    // Second pass: allow page-used brands, still avoid duplicates within the same slot
    for (const item of shuffled) {
      if (chosen.length >= count) break;
      if (!localBrands.has(item.brand)) {
        chosen.push(item);
        localBrands.add(item.brand);
      }
    }

    // Fallback if pool is smaller than requested count
    for (const item of shuffled) {
      if (chosen.length >= count) break;
      if (!chosen.includes(item)) chosen.push(item);
    }

    chosen.forEach((b) => avoidBrands.add(b.brand));
    return chosen;
  }

  function pickNextBanner(pool, excludeIds, excludeBrands) {
    if (!pool || pool.length <= 1) return null;
    const candidates = pool.filter(
      (b) => !excludeIds.has(b.id) && !excludeBrands.has(b.brand)
    );
    const fallback = pool.filter((b) => !excludeIds.has(b.id));
    const list = candidates.length ? candidates : fallback;
    if (!list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  }

  function createBannerAnchor(banner) {
    const a = document.createElement("a");
    a.className = "ad-banner-link";
    a.href = banner.clickUrl;
    a.target = "_blank";
    a.rel = "sponsored noopener noreferrer";
    a.setAttribute("data-banner-id", banner.id);
    a.setAttribute("data-campaign-id", banner.campaignId || "");
    a.setAttribute("data-brand", banner.brand || "");
    a.setAttribute("aria-label", banner.alt || banner.brand || "Sponsored banner");

    const img = document.createElement("img");
    img.className = "ad-banner-img";
    img.src = banner.src;
    img.width = banner.width;
    img.height = banner.height;
    img.alt = banner.alt || banner.brand || "Sponsored";
    img.loading = "lazy";
    img.decoding = "async";

    a.appendChild(img);
    return a;
  }

  function swapAnchorBanner(anchor, nextBanner) {
    const img = anchor.querySelector(".ad-banner-img");
    if (!img || !nextBanner) return;

    const preload = new Image();
    preload.onload = () => {
      anchor.classList.add("is-swapping");
      setTimeout(() => {
        anchor.href = nextBanner.clickUrl;
        anchor.setAttribute("data-banner-id", nextBanner.id);
        anchor.setAttribute("data-campaign-id", nextBanner.campaignId || "");
        anchor.setAttribute("data-brand", nextBanner.brand || "");
        anchor.setAttribute("aria-label", nextBanner.alt || nextBanner.brand || "Sponsored banner");
        img.src = nextBanner.src;
        img.width = nextBanner.width;
        img.height = nextBanner.height;
        img.alt = nextBanner.alt || nextBanner.brand || "Sponsored";
        anchor.classList.remove("is-swapping");
      }, 160);
    };
    preload.src = nextBanner.src;
  }

  function clearTimers() {
    activeTimers.forEach((id) => clearInterval(id));
    activeTimers = [];
  }

  function startSlotRotation(wrapperEl, box, pool, intervalMs) {
    if (!intervalMs || intervalMs < 2000 || !pool || pool.length <= 1) return;

    let paused = false;
    box.addEventListener("mouseenter", () => {
      paused = true;
    });
    box.addEventListener("mouseleave", () => {
      paused = false;
    });

    const anchors = Array.from(box.querySelectorAll(".ad-banner-link"));
    if (!anchors.length) return;

    let cursor = 0;
    const timerId = setInterval(() => {
      if (paused || document.hidden) return;
      if (wrapperEl.classList.contains("hidden") || wrapperEl.style.display === "none") return;

      const currentAnchors = Array.from(box.querySelectorAll(".ad-banner-link"));
      if (!currentAnchors.length) return;

      const targetAnchor = currentAnchors[cursor % currentAnchors.length];
      cursor += 1;

      const excludeIds = new Set(
        currentAnchors.map((a) => a.getAttribute("data-banner-id"))
      );
      const excludeBrands = new Set(
        currentAnchors.map((a) => a.getAttribute("data-brand"))
      );

      const nextBanner = pickNextBanner(pool, excludeIds, excludeBrands);
      if (nextBanner) {
        swapAnchorBanner(targetAnchor, nextBanner);
      }
    }, intervalMs);

    activeTimers.push(timerId);
  }

  function mountSlot(el) {
    const cfg = getConfig();
    if (!cfg.enabled) return;

    const slotKey = el.getAttribute("data-ad-slot");
    const slot = cfg.slots && cfg.slots[slotKey];
    if (!slot || !slot.enabled) {
      el.style.display = "none";
      return;
    }

    const mobile = isMobileViewport(cfg);
    const modeTag = mobile ? "mobile" : "desktop";
    if (el.getAttribute("data-ad-mounted") === modeTag) return;
    el.setAttribute("data-ad-mounted", modeTag);

    const sizeKey = mobile ? slot.mobileSize || slot.desktopSize : slot.desktopSize;
    const pool = (cfg.banners && cfg.banners[sizeKey]) || [];
    if (!pool.length) {
      el.style.display = "none";
      return;
    }

    const count = mobile && slot.mobileCount ? slot.mobileCount : slot.count || 1;
    const chosen = pickDistinctBanners(pool, count, pageUsedBrands);
    const box = el.querySelector(".ad-slot-box") || el;

    box.innerHTML = "";
    box.classList.add("ad-slot-loaded");
    box.setAttribute("data-ad-size", sizeKey);

    if (slot.format === "grid" || count > 1) {
      const grid = document.createElement("div");
      grid.className = "ad-banner-grid";
      chosen.forEach((banner) => {
        const cell = document.createElement("div");
        cell.className = "ad-banner-grid-item";
        cell.appendChild(createBannerAnchor(banner));
        grid.appendChild(cell);
      });
      box.appendChild(grid);
    } else if (chosen[0]) {
      box.appendChild(createBannerAnchor(chosen[0]));
    }

    startSlotRotation(el, box, pool, cfg.rotateIntervalMs || 12000);
  }

  function initAll() {
    const cfg = getConfig();
    if (!cfg.enabled) return;

    clearTimers();
    if (observer) observer.disconnect();
    pageUsedBrands = new Set();

    const mobile = isMobileViewport(cfg);
    lastViewportMode = mobile ? "mobile" : "desktop";

    const elements = document.querySelectorAll("[data-ad-slot]");
    elements.forEach((el) => el.removeAttribute("data-ad-mounted"));

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              mountSlot(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: `${cfg.lazyLoadOffsetPx || 200}px` }
      );
      elements.forEach((el) => {
        if (el.id === "sticky-ad-bar") {
          mountSlot(el);
        } else {
          observer.observe(el);
        }
      });
    } else {
      elements.forEach((el) => mountSlot(el));
    }
  }

  window.addEventListener("resize", () => {
    const cfg = getConfig();
    const nextMode = isMobileViewport(cfg) ? "mobile" : "desktop";
    if (nextMode === lastViewportMode) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      initAll();
    }, 250);
  });

  function renderSlotMarkup(slotKey, disclosureLabel) {
    const cfg = getConfig();
    const slot = cfg.slots && cfg.slots[slotKey];
    if (!cfg.enabled || !slot || !slot.enabled) return "";
    const formatClass =
      slot.format === "leaderboard"
        ? "ad-slot-leaderboard"
        : slot.format === "rectangle"
          ? "ad-slot-rectangle"
          : "ad-slot-native";

    return `
      <aside class="ad-slot-wrapper" data-ad-slot="${slotKey}" aria-label="${disclosureLabel}">
        <span class="ad-slot-label">${disclosureLabel}</span>
        <div class="ad-slot-box ${formatClass}"></div>
      </aside>
    `;
  }

  window.AdsManager = {
    initAll,
    renderSlotMarkup
  };
})();
