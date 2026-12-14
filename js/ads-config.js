/* ==========================================================================
   BETORYN Monetization & Ad Network Configuration (Adsterra only)
   --------------------------------------------------------------------------
   使用方式：
   1. 預設 mode: "preview" 會在畫面上顯示漂亮的廣告版位預覽框（方便排版檢查）。
   2. 當你在 ExoClick / Adsterra 後台建立好 Zone 後，把對應的 zoneId / key
      填入下方設定，並將 mode 改成 "live" 即可正式開始投放賺取收益！
   ========================================================================== */

window.ADS_CONFIG = {
  // 'preview' = 顯示版位預覽框（開發/展示用）
  // 'live'    = 正式載入 ExoClick / Adsterra 官方腳本投放真實廣告
  mode: "live",

  // 全域開關
  enabled: true,
  lazyLoadOffsetPx: 200, // 距離視窗 200px 時才載入下方廣告，提升 SEO 與速度

  // 各廣告聯播網共用設定
  networks: {
    exoclick: {
      providerScript: "https://a.magsrv.com/ad-provider.js",
      className: "eas6a97888e" // ExoClick Async Tag 標準 class 前綴
    },
    adsterra: {
      // Adsterra Social Bar 腳本（全站只需載入一次，填入後台提供的 script src）
      socialBarEnabled: false,
      socialBarScript: "https://pl00000000.effectivegatecpm.com/xx/xx/xx/replace-with-your-social-bar.js"
    }
  },

  // 站內各變現版位對應表
  slots: {
    // 1. 頁首頂部橫幅（桌機 728x90 / 手機 320x50）
    header_leaderboard: {
      enabled: true,
      network: "adsterra",
      format: "leaderboard",
      desktopSize: "728x90",
      mobileSize: "320x50",
      exoclick: {
        zoneId: "6134734", // ExoClick betoryn_header_leaderboard 728x90
        className: "eas6a97888e2"
      },
      adsterra: {
        key: "eb18761cc4e7d26135a70eaf058b09ac", // Adsterra betoryn_header_728x90
        invokeUrl: "https://bauval.org/22/eb18761cc4e7d26135a70eaf058b09ac",
        width: 728,
        height: 90
      }
    },

    // 2. 右側欄矩形廣告（300x250 — 首頁與文章頁側欄高轉換版位）
    sidebar_rect_top: {
      enabled: true,
      network: "adsterra",
      format: "rectangle",
      desktopSize: "300x250",
      mobileSize: "300x250",
      exoclick: {
        zoneId: "5000002",
        className: "eas6a97888e10"
      },
      adsterra: {
        key: "815ed9b6580f8a8a5f86c2217593744c", // Adsterra betoryn_sidebar_300x250
        invokeUrl: "https://bauval.org/22/815ed9b6580f8a8a5f86c2217593744c",
        width: 300,
        height: 250
      }
    },

    // 3. 首頁原生推薦廣告（Native Widget — 與新聞卡片融合，點擊率高）
    home_native_feed: {
      enabled: true,
      network: "adsterra",
      format: "native",
      desktopSize: "Native 4-Column",
      mobileSize: "Native 2-Column",
      exoclick: {
        zoneId: "6134740", // ExoClick betoryn_home_native Recommendation Widget
        className: "eas6a97888e14"
      },
      adsterra: {
        containerId: "container-0d9e84c52bf8f0c799002dddcf404e78", // Adsterra Native Banner (shared unit)
        scriptUrl: "https://bauval.org/21/0d9e84c52bf8f0c799002dddcf404e78"
      }
    },

    // 4. 文章內文中段橫幅（讀者閱讀至 40% 處曝光，RPM 最高）
    article_mid_banner: {
      enabled: true,
      network: "adsterra",
      format: "leaderboard",
      desktopSize: "728x90",
      mobileSize: "300x250",
      exoclick: {
        zoneId: "6134738", // ExoClick betoryn_article_mid 728x90
        className: "eas6a97888e2"
      },
      adsterra: {
        key: "eb18761cc4e7d26135a70eaf058b09ac", // Adsterra Banner 728x90 (shared unit)
        invokeUrl: "https://bauval.org/22/eb18761cc4e7d26135a70eaf058b09ac",
        width: 728,
        height: 90
      }
    },

    // 5. 文章結尾原生推薦（Adsterra Native Banner）
    article_bottom_native: {
      enabled: true,
      network: "adsterra",
      format: "native",
      desktopSize: "Native 4-Column",
      mobileSize: "Native 2-Column",
      exoclick: {
        zoneId: "5000005",
        className: "eas6a97888e20"
      },
      adsterra: {
        containerId: "container-0d9e84c52bf8f0c799002dddcf404e78", // Adsterra betoryn_article_bottom_native
        scriptUrl: "https://bauval.org/21/0d9e84c52bf8f0c799002dddcf404e78"
      }
    },

    // 6. 底部固定置頂條（Sticky Banner / 可關閉）
    sticky_footer_bar: {
      enabled: true,
      network: "adsterra",
      format: "sticky",
      desktopSize: "728x90 Sticky",
      mobileSize: "728x90 Sticky",
      exoclick: {
        zoneId: "6134742", // ExoClick betoryn_sticky_footer Sticky Banner
        className: "eas6a97888e17"
      },
      adsterra: {
        key: "eb18761cc4e7d26135a70eaf058b09ac", // Adsterra Banner 728x90 (shared unit)
        invokeUrl: "https://bauval.org/22/eb18761cc4e7d26135a70eaf058b09ac",
        width: 728,
        height: 90
      }
    }
  }
};
