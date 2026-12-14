/* ==========================================================================
   BETORYN Ad Monetization Engine — ExoClick & Adsterra Loader
   支援：
   - ExoClick Async Tag (Banner / Rectangle / Native / Sticky)
   - Adsterra (Banner atOptions + invoke.js / Native Banner / Social Bar)
   - Lazy Loading (IntersectionObserver) 降低 CLS 與提升 SEO 分數
   - Preview Mode 視覺化版位預覽，一鍵切 Live Mode 正式變現
   ========================================================================== */

(function () {
  let exoScriptLoaded = false;
  let socialBarLoaded = false;
  let observer = null;

  function getConfig() {
    return window.ADS_CONFIG || { enabled: false, mode: "preview", slots: {} };
  }

  function ensureExoClickProvider() {
    const cfg = getConfig();
    if (exoScriptLoaded || cfg.mode !== "live") return;
    const s = document.createElement("script");
    s.async = true;
    s.type = "application/javascript";
    s.src = cfg.networks.exoclick.providerScript;
    document.head.appendChild(s);
    exoScriptLoaded = true;
  }

  function ensureAdsterraSocialBar() {
    const cfg = getConfig();
    if (socialBarLoaded || cfg.mode !== "live") return;
    if (!cfg.networks.adsterra.socialBarEnabled) return;
    const s = document.createElement("script");
    s.async = true;
    s.src = cfg.networks.adsterra.socialBarScript;
    document.body.appendChild(s);
    socialBarLoaded = true;
  }

  function renderPreview(container, slotKey, slot, lang) {
    const isNative = slot.format === "native";
    const isSticky = slot.format === "sticky";
    const netLabel = slot.network === "exoclick" ? "ExoClick" : "Adsterra";
    const idLabel =
      slot.network === "exoclick"
        ? `zoneId: ${slot.exoclick.zoneId}`
        : slot.adsterra.key
          ? `key: ${slot.adsterra.key}`
          : `container: ${slot.adsterra.containerId}`;

    if (isNative) {
      const demoItems = [
        {
          en: { tag: "Sponsored · Sports", title: "Compare Top 2026 Instant-Payout Sportsbooks" },
          "zh-TW": { tag: "精選贊助 · 運彩", title: "2026 秒速出金運彩平台實測排行榜" },
          "zh-CN": { tag: "精选赞助 · 体彩", title: "2026 秒速出金体彩平台实测排行榜" }
        },
        {
          en: { tag: "Sponsored · Slots", title: "New 97.2% RTP Crash & Megaways Titles Live" },
          "zh-TW": { tag: "精選贊助 · 老虎機", title: "最新 97.2% 高 RTP 老虎機與爆點遊戲開玩" },
          "zh-CN": { tag: "精选赞助 · 老虎机", title: "最新 97.2% 高 RTP 老虎机与爆点游戏开玩" }
        },
        {
          en: { tag: "Sponsored · Crypto", title: "Zero-Fee USDT Deposits & Weekly 15% Cashback" },
          "zh-TW": { tag: "精選贊助 · 加密支付", title: "USDT 零手續費充提＋每週 15% 無門檻返水" },
          "zh-CN": { tag: "精选赞助 · 加密支付", title: "USDT 零手续费充提＋每周 15% 无门槛返水" }
        },
        {
          en: { tag: "Sponsored · Esports", title: "CS2 Major Live Odds & Map Prop Boosts" },
          "zh-TW": { tag: "精選贊助 · 電競", title: "CS2 大賽滾球加碼賠率與單圖串關優惠" },
          "zh-CN": { tag: "精选赞助 · 电竞", title: "CS2 大赛滚球加码赔率与单图串关优惠" }
        }
      ];

      container.innerHTML = `
        <div style="width:100%">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
            <span class="ad-preview-network">${netLabel} Native Widget</span>
            <span class="ad-preview-meta">slot: ${slotKey} · ${idLabel}</span>
          </div>
          <div class="ad-native-demo-grid">
            ${demoItems
              .map((item) => {
                const copy = item[lang] || item.en;
                const slug = lang === "en" ? "en" : lang === "zh-CN" ? "zh-cn" : "zh-tw";
                return `
                  <a href="/${slug}/bonuses/" class="ad-native-demo-item">
                    <span class="native-sponsor">${copy.tag}</span>
                    <span class="native-title">${copy.title}</span>
                  </a>
                `;
              })
              .join("")}
          </div>
        </div>
      `;
      return;
    }

    if (isSticky) {
      const msg =
        lang === "zh-TW"
          ? `${netLabel} 底部置頂廣告位 (${slot.desktopSize} / ${slot.mobileSize}) · 在 js/ads-config.js 填入 Zone ID 並切換 live 即生效`
          : lang === "zh-CN"
            ? `${netLabel} 底部置顶广告位 (${slot.desktopSize} / ${slot.mobileSize}) · 在 js/ads-config.js 填入 Zone ID 并切换 live 即生效`
            : `${netLabel} Sticky Footer Slot (${slot.desktopSize} / ${slot.mobileSize}) · Set Zone ID & mode: "live" in js/ads-config.js`;
      container.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;font-size:12.5px;color:#e6e6e1;padding-right:30px;">
          <span class="ad-preview-network" style="background:#e03c31;color:#fff;border-color:#e03c31;">${netLabel}</span>
          <span>${msg}</span>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="ad-preview-card">
        <span class="ad-preview-network">${netLabel} · ${slot.desktopSize}</span>
        <span class="ad-preview-meta">slot: ${slotKey} | ${idLabel}</span>
        <span style="font-size:12px;color:#767672;">Preview Mode — switch <code>mode: "live"</code> in <code>js/ads-config.js</code></span>
      </div>
    `;
  }

  function renderLive(container, slotKey, slot) {
    container.innerHTML = "";
    container.style.border = "none";
    container.style.background = "transparent";

    if (slot.network === "exoclick") {
      ensureExoClickProvider();
      const ins = document.createElement("ins");
      ins.className = slot.exoclick.className || "eas6a97888e2";
      ins.setAttribute("data-zoneid", slot.exoclick.zoneId);
      container.appendChild(ins);
      (window.AdProvider = window.AdProvider || []).push({ serve: {} });
      return;
    }

    if (slot.network === "adsterra") {
      if (slot.format === "native" && slot.adsterra.containerId) {
        const div = document.createElement("div");
        div.id = slot.adsterra.containerId;
        container.appendChild(div);
        const s = document.createElement("script");
        s.async = true;
        s.setAttribute("data-cfasync", "false");
        s.src = slot.adsterra.scriptUrl;
        container.appendChild(s);
        return;
      }

      // Adsterra Standard Banner (iframe-isolated so multiple banners never collide on window.atOptions)
      const iframe = document.createElement("iframe");
      iframe.width = slot.adsterra.width || 300;
      iframe.height = slot.adsterra.height || 250;
      iframe.frameBorder = "0";
      iframe.scrolling = "no";
      iframe.style.border = "none";
      iframe.style.overflow = "hidden";
      iframe.title = `Adsterra ${slotKey}`;
      iframe.srcdoc = `<!DOCTYPE html><html><body style="margin:0;padding:0;overflow:hidden;display:flex;justify-content:center;">
        <script type="text/javascript">
          atOptions = {
            'key': '${slot.adsterra.key}',
            'format': 'iframe',
            'height': ${slot.adsterra.height || 250},
            'width': ${slot.adsterra.width || 300},
            'params': {}
          };
        <\/script>
        <script type="text/javascript" src="${slot.adsterra.invokeUrl}"><\/script>
      </body></html>`;
      container.appendChild(iframe);
    }
  }

  function mountSlot(el, lang) {
    const cfg = getConfig();
    if (!cfg.enabled) return;
    const slotKey = el.getAttribute("data-ad-slot");
    const slot = cfg.slots[slotKey];
    if (!slot || !slot.enabled) {
      el.style.display = "none";
      return;
    }
    if (el.getAttribute("data-ad-mounted") === `${cfg.mode}:${lang}`) return;
    el.setAttribute("data-ad-mounted", `${cfg.mode}:${lang}`);

    const box = el.querySelector(".ad-slot-box") || el;
    if (cfg.mode === "live") {
      renderLive(box, slotKey, slot);
    } else {
      renderPreview(box, slotKey, slot, lang);
    }
  }

  function initAll(lang) {
    const cfg = getConfig();
    if (!cfg.enabled) return;

    ensureAdsterraSocialBar();

    if (observer) observer.disconnect();
    const elements = document.querySelectorAll("[data-ad-slot]");

    if ("IntersectionObserver" in window && cfg.mode === "live") {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              mountSlot(entry.target, lang);
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: `${cfg.lazyLoadOffsetPx || 200}px` }
      );
      elements.forEach((el) => observer.observe(el));
    } else {
      elements.forEach((el) => mountSlot(el, lang));
    }
  }

  // Helper to generate standard ad slot HTML markup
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
