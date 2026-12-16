/* ==========================================================================
   BETORYN Self-Hosted Banner Configuration (Gambling Affiliation Assets)
   --------------------------------------------------------------------------
   使用方式：
   1. 素材檔案存放於 assets/banners/<尺寸>/，build.mjs 會自動複製到 dist/assets/banners/。
   2. 每筆素材皆保留 campaignId 與 clickUrl（目前預設導向各品牌官網）；
      日後於 Gambling Affiliation 後台核准活動並取得官方追蹤連結後，
      直接替換對應的 clickUrl 即可開始計佣。
   ========================================================================== */

window.ADS_CONFIG = {
  // 全域開關與輪播設定
  enabled: true,
  lazyLoadOffsetPx: 200,
  rotateIntervalMs: 12000, // 每 12 秒自動輪播切換下一張 Banner
  mobileBreakpointPx: 768,

  // 依尺寸分類的自託管圖片橫幅庫（英文系優先，搭配知名國際 iGaming 品牌）
  banners: {
    "728x90": [
      {
        id: "2530_61687",
        campaignId: "2530",
        brand: "Bluefox Casino",
        market: "UK",
        src: "/assets/banners/728x90/2530_61687_728x90.gif",
        width: 728,
        height: 90,
        alt: "Bluefox Casino",
        clickUrl: "https://www.bluefoxcasino.com/"
      },
      {
        id: "999_29000",
        campaignId: "999",
        brand: "Neteller",
        market: "UK",
        src: "/assets/banners/728x90/999_29000_728x90.gif",
        width: 728,
        height: 90,
        alt: "Neteller Payment Solution",
        clickUrl: "https://www.neteller.com/"
      },
      {
        id: "1045_25318",
        campaignId: "1045",
        brand: "Skrill",
        market: "UK",
        src: "/assets/banners/728x90/1045_25318_728x90.gif",
        width: 728,
        height: 90,
        alt: "Skrill Digital Wallet",
        clickUrl: "https://www.skrill.com/"
      },
      {
        id: "3334_66615",
        campaignId: "3334",
        brand: "Betfair",
        market: "ES",
        src: "/assets/banners/728x90/3334_66615_728x90.jpg",
        width: 728,
        height: 90,
        alt: "Betfair Sportsbook",
        clickUrl: "https://www.betfair.com/"
      },
      {
        id: "1911_52119",
        campaignId: "1911",
        brand: "Betano",
        market: "DE",
        src: "/assets/banners/728x90/1911_52119_728x90.gif",
        width: 728,
        height: 90,
        alt: "Betano Sportsbook",
        clickUrl: "https://www.betano.com/"
      },
      {
        id: "2698_66512",
        campaignId: "2698",
        brand: "Betsson",
        market: "FR",
        src: "/assets/banners/728x90/2698_66512_728x90.jpg",
        width: 728,
        height: 90,
        alt: "Betsson Sports",
        clickUrl: "https://www.betsson.com/"
      },
      {
        id: "3525_67332",
        campaignId: "3525",
        brand: "Bwin",
        market: "ES",
        src: "/assets/banners/728x90/3525_67332_728x90.gif",
        width: 728,
        height: 90,
        alt: "Bwin Sportsbook",
        clickUrl: "https://www.bwin.com/"
      },
      {
        id: "1277_51871",
        campaignId: "1277",
        brand: "LeoVegas",
        market: "IT",
        src: "/assets/banners/728x90/1277_51871_728x90.png",
        width: 728,
        height: 90,
        alt: "LeoVegas Casino & Sports",
        clickUrl: "https://www.leovegas.com/"
      },
      {
        id: "2861_65852",
        campaignId: "2861",
        brand: "PokerStars",
        market: "FR",
        src: "/assets/banners/728x90/2861_65852_728x90.gif",
        width: 728,
        height: 90,
        alt: "PokerStars",
        clickUrl: "https://www.pokerstars.com/"
      },
      {
        id: "2563_62835",
        campaignId: "2563",
        brand: "Betwinner",
        market: "INTL",
        src: "/assets/banners/728x90/2563_62835_728x90.png",
        width: 728,
        height: 90,
        alt: "Betwinner Sports",
        clickUrl: "https://betwinner.com/"
      }
    ],

    "320x50": [
      {
        id: "2279_59531",
        campaignId: "2279",
        brand: "GGPoker",
        market: "UK",
        src: "/assets/banners/320x50/2279_59531_320x50.jpg",
        width: 320,
        height: 50,
        alt: "GGPoker",
        clickUrl: "https://ggpoker.com/"
      },
      {
        id: "3334_66617",
        campaignId: "3334",
        brand: "Betfair",
        market: "ES",
        src: "/assets/banners/320x50/3334_66617_320x50.jpg",
        width: 320,
        height: 50,
        alt: "Betfair Sportsbook",
        clickUrl: "https://www.betfair.com/"
      },
      {
        id: "2698_66517",
        campaignId: "2698",
        brand: "Betsson",
        market: "FR",
        src: "/assets/banners/320x50/2698_66517_320x50.jpg",
        width: 320,
        height: 50,
        alt: "Betsson Sports",
        clickUrl: "https://www.betsson.com/"
      },
      {
        id: "1127_42680",
        campaignId: "1127",
        brand: "Ladbrokes",
        market: "BE",
        src: "/assets/banners/320x50/1127_42680_320x50.gif",
        width: 320,
        height: 50,
        alt: "Ladbrokes",
        clickUrl: "https://www.ladbrokes.com/"
      },
      {
        id: "2800_65506",
        campaignId: "2800",
        brand: "NetBet",
        market: "FR",
        src: "/assets/banners/320x50/2800_65506_320x50.jpg",
        width: 320,
        height: 50,
        alt: "NetBet",
        clickUrl: "https://www.netbet.com/"
      },
      {
        id: "3387_67034",
        campaignId: "3387",
        brand: "Matchbook",
        market: "MX",
        src: "/assets/banners/320x50/3387_67034_320x50.gif",
        width: 320,
        height: 50,
        alt: "Matchbook Betting Exchange",
        clickUrl: "https://www.matchbook.com/"
      }
    ],

    "300x250": [
      {
        id: "3518_67612",
        campaignId: "3518",
        brand: "1xBet",
        market: "CA",
        src: "/assets/banners/300x250/3518_67612_300x250.gif",
        width: 300,
        height: 250,
        alt: "1xBet Sportsbook",
        clickUrl: "https://1xbet.com/"
      },
      {
        id: "2279_59528",
        campaignId: "2279",
        brand: "GGPoker",
        market: "UK",
        src: "/assets/banners/300x250/2279_59528_300x250.jpg",
        width: 300,
        height: 250,
        alt: "GGPoker",
        clickUrl: "https://ggpoker.com/"
      },
      {
        id: "999_28996",
        campaignId: "999",
        brand: "Neteller",
        market: "UK",
        src: "/assets/banners/300x250/999_28996_300x250.gif",
        width: 300,
        height: 250,
        alt: "Neteller Payment Solution",
        clickUrl: "https://www.neteller.com/"
      },
      {
        id: "3334_66619",
        campaignId: "3334",
        brand: "Betfair",
        market: "ES",
        src: "/assets/banners/300x250/3334_66619_300x250.jpg",
        width: 300,
        height: 250,
        alt: "Betfair Sportsbook",
        clickUrl: "https://www.betfair.com/"
      },
      {
        id: "1911_52117",
        campaignId: "1911",
        brand: "Betano",
        market: "DE",
        src: "/assets/banners/300x250/1911_52117_300x250.gif",
        width: 300,
        height: 250,
        alt: "Betano Sportsbook",
        clickUrl: "https://www.betano.com/"
      },
      {
        id: "2697_66526",
        campaignId: "2697",
        brand: "Betsson",
        market: "FR",
        src: "/assets/banners/300x250/2697_66526_300x250.jpg",
        width: 300,
        height: 250,
        alt: "Betsson Sports",
        clickUrl: "https://www.betsson.com/"
      },
      {
        id: "3525_67331",
        campaignId: "3525",
        brand: "Bwin",
        market: "ES",
        src: "/assets/banners/300x250/3525_67331_300x250.gif",
        width: 300,
        height: 250,
        alt: "Bwin Sportsbook",
        clickUrl: "https://www.bwin.com/"
      },
      {
        id: "1277_51868",
        campaignId: "1277",
        brand: "LeoVegas",
        market: "IT",
        src: "/assets/banners/300x250/1277_51868_300x250.png",
        width: 300,
        height: 250,
        alt: "LeoVegas Casino & Sports",
        clickUrl: "https://www.leovegas.com/"
      },
      {
        id: "2861_65845",
        campaignId: "2861",
        brand: "PokerStars",
        market: "FR",
        src: "/assets/banners/300x250/2861_65845_300x250.gif",
        width: 300,
        height: 250,
        alt: "PokerStars",
        clickUrl: "https://www.pokerstars.com/"
      },
      {
        id: "1248_48202",
        campaignId: "1248",
        brand: "Ladbrokes",
        market: "BE",
        src: "/assets/banners/300x250/1248_48202_300x250.gif",
        width: 300,
        height: 250,
        alt: "Ladbrokes",
        clickUrl: "https://www.ladbrokes.com/"
      },
      {
        id: "2563_62833",
        campaignId: "2563",
        brand: "Betwinner",
        market: "INTL",
        src: "/assets/banners/300x250/2563_62833_300x250.png",
        width: 300,
        height: 250,
        alt: "Betwinner Sports",
        clickUrl: "https://betwinner.com/"
      }
    ]
  },

  // 站內 6 個廣告版位設定
  slots: {
    // 1. 頁首頂部橫幅（桌機 728x90 / 手機 320x50）
    header_leaderboard: {
      enabled: true,
      format: "leaderboard",
      desktopSize: "728x90",
      mobileSize: "320x50",
      count: 1
    },

    // 2. 右側欄矩形廣告（300x250）
    sidebar_rect_top: {
      enabled: true,
      format: "rectangle",
      desktopSize: "300x250",
      mobileSize: "300x250",
      count: 1
    },

    // 3. 首頁推薦橫幅格柵（桌機 3 欄 300x250 / 手機 1 欄 300x250）
    home_native_feed: {
      enabled: true,
      format: "grid",
      desktopSize: "300x250",
      mobileSize: "300x250",
      count: 3,
      mobileCount: 1
    },

    // 4. 文章內文中段橫幅（桌機 728x90 / 手機 300x250）
    article_mid_banner: {
      enabled: true,
      format: "leaderboard",
      desktopSize: "728x90",
      mobileSize: "300x250",
      count: 1
    },

    // 5. 文章結尾推薦橫幅格柵（桌機 2 欄 300x250 / 手機 1 欄 300x250）
    article_bottom_native: {
      enabled: true,
      format: "grid",
      desktopSize: "300x250",
      mobileSize: "300x250",
      count: 2,
      mobileCount: 1
    },

    // 6. 底部固定置頂條（桌機 728x90 / 手機 320x50，可關閉）
    sticky_footer_bar: {
      enabled: true,
      format: "sticky",
      desktopSize: "728x90",
      mobileSize: "320x50",
      count: 1
    }
  }
};
