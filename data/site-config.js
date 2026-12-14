/* ==========================================================================
   Site Configuration & Trilingual UI Dictionary (en / zh-TW / zh-CN)
   修改網站名稱、標語、分類或介面文字只需要編輯這個檔案。
   ========================================================================== */

window.SITE_CONFIG = {
  brandName: "BETORYN",
  siteUrl: "https://betoryn.blog", // 正式網域
  defaultLang: "zh-TW", // 'en' | 'zh-TW' | 'zh-CN'
  showNewsletter: false, // 電子報尚未接真實服務，先隱藏；接好後改 true 即可恢復
  languages: [
    { code: "en", slug: "en", label: "EN", htmlLang: "en", hreflang: "en", ogLocale: "en_US" },
    { code: "zh-TW", slug: "zh-tw", label: "繁中", htmlLang: "zh-Hant", hreflang: "zh-Hant", ogLocale: "zh_TW" },
    { code: "zh-CN", slug: "zh-cn", label: "简中", htmlLang: "zh-Hans", hreflang: "zh-Hans", ogLocale: "zh_CN" }
  ],
  tagline: {
    en: "Player-First iGaming, Sports Betting & Casino News",
    "zh-TW": "全球線上娛樂、運彩與電競玩家頭條",
    "zh-CN": "全球线上娱乐、体彩与电竞玩家头条"
  },
  categories: [
    {
      slug: "sports-betting",
      name: { en: "Sports Betting", "zh-TW": "運彩投注", "zh-CN": "体彩投注" },
      desc: {
        en: "Match previews, live odds movements, parlays, and major league betting news for everyday players.",
        "zh-TW": "重大賽事盤口變動、串關策略、即時賠率分析與全球運彩焦點新聞。",
        "zh-CN": "重大赛事盘口变动、串关策略、即时赔率分析与全球体彩焦点新闻。"
      }
    },
    {
      slug: "online-casino",
      name: { en: "Online Casino", "zh-TW": "線上娛樂城", "zh-CN": "线上娱乐城" },
      desc: {
        en: "Live dealer launches, payout speed benchmarks, crypto casino updates, and platform reviews.",
        "zh-TW": "真人荷官新桌、出金速度實測、加密娛樂城趨勢與熱門平台深度評測。",
        "zh-CN": "真人荷官新桌、出金速度实测、加密娱乐城趋势与热门平台深度评测。"
      }
    },
    {
      slug: "slots-games",
      name: { en: "Slots & Games", "zh-TW": "老虎機與新遊戲", "zh-CN": "老虎机与新游戏" },
      desc: {
        en: "New slot releases, RTP breakdowns, crash games, and progressive jackpot winners.",
        "zh-TW": "最新老虎機上線、RTP 回報率解析、爆點 Crash 遊戲與累積頭獎快訊。",
        "zh-CN": "最新老虎机上线、RTP 回报率解析、爆点 Crash 游戏与累积头奖快讯。"
      }
    },
    {
      slug: "bonuses-promos",
      name: { en: "Bonuses & Promos", "zh-TW": "優惠與彩金", "zh-CN": "优惠与彩金" },
      desc: {
        en: "Verified welcome bonuses, free spins, cashback deals, and transparent wagering breakdowns.",
        "zh-TW": "精選首存彩金、免費旋轉、返水活動與流水條款透明拆解。",
        "zh-CN": "精选首存彩金、免费旋转、返水活动与流水条款透明拆解。"
      }
    },
    {
      slug: "esports-prediction",
      name: { en: "Esports & Markets", "zh-TW": "電競與預測市場", "zh-CN": "电竞与预测市场" },
      desc: {
        en: "Counter-Strike, League of Legends, Valorant odds, plus real-time prediction market trends.",
        "zh-TW": "CS2、LOL、Valorant 電競賽事賠率與全球事件預測市場最新動態。",
        "zh-CN": "CS2、LOL、Valorant 电竞赛事赔率与全球事件预测市场最新动态。"
      }
    },
    {
      slug: "guides-safety",
      name: { en: "Guides & Safety", "zh-TW": "玩家攻略與安全", "zh-CN": "玩家攻略与安全" },
      desc: {
        en: "Bankroll discipline, license checks, fair RNG explainers, and responsible play tools.",
        "zh-TW": "資金控管心法、牌照查驗教學、RNG 公平性原理與理性博弈工具。",
        "zh-CN": "资金控管心法、牌照查验教学、RNG 公平性原理与理性博弈工具。"
      }
    }
  ],
  ui: {
    breaking: { en: "BREAKING", "zh-TW": "即時快訊", "zh-CN": "即时快讯" },
    navLatest: { en: "Latest", "zh-TW": "最新新聞", "zh-CN": "最新新闻" },
    navBonuses: { en: "Top Bonuses", "zh-TW": "精選優惠", "zh-CN": "精选优惠" },
    navVideos: { en: "Video", "zh-TW": "影音專區", "zh-CN": "影音专区" },
    navAdvertise: { en: "Advertise", "zh-TW": "廣告合作", "zh-CN": "广告合作" },
    searchPlaceholder: {
      en: "Search news, slots, odds, bonuses...",
      "zh-TW": "搜尋新聞、老虎機、賠率、優惠活動...",
      "zh-CN": "搜索新闻、老虎机、赔率、优惠活动..."
    },
    searchBtn: { en: "Search", "zh-TW": "搜尋", "zh-CN": "搜索" },
    trendingWire: { en: "Most Read Today", "zh-TW": "今日熱門排行", "zh-CN": "今日热门排行" },
    latestDispatches: { en: "Latest Player Dispatches", "zh-TW": "最新玩家頭條", "zh-CN": "最新玩家头条" },
    viewAll: { en: "View all →", "zh-TW": "查看全部 →", "zh-CN": "查看全部 →" },
    allTopics: { en: "All", "zh-TW": "全部", "zh-CN": "全部" },
    topOffersTitle: { en: "Editor-Verified Player Bonuses", "zh-TW": "編輯嚴選玩家優惠與平台", "zh-CN": "编辑严选玩家优惠与平台" },
    topOffersSub: { en: "Compare welcome offers, payout speed & wagering terms", "zh-TW": "透明比較首存彩金、出金速度與流水門檻", "zh-CN": "透明比较首存彩金、出金速度与流水门槛" },
    claimBonus: { en: "Claim Offer →", "zh-TW": "領取優惠 →", "zh-CN": "领取优惠 →" },
    videosTitle: { en: "Match Previews & Slot Spotlights", "zh-TW": "賽事解析與新機實測影音", "zh-CN": "赛事解析与新机实测影音" },
    readMore: { en: "Read story", "zh-TW": "閱讀全文", "zh-CN": "阅读全文" },
    minRead: { en: "min read", "zh-TW": "分鐘閱讀", "zh-CN": "分钟阅读" },
    relatedStories: { en: "Related Stories", "zh-TW": "延伸閱讀", "zh-CN": "延伸阅读" },
    shareLink: { en: "Copy Link", "zh-TW": "複製連結", "zh-CN": "复制链接" },
    linkCopied: { en: "Copied ✓", "zh-TW": "已複製 ✓", "zh-CN": "已复制 ✓" },
    adDisclosure: { en: "Advertisement", "zh-TW": "廣告贊助", "zh-CN": "广告赞助" },
    sponsoredContent: { en: "Recommended by Partners", "zh-TW": "合作夥伴推薦", "zh-CN": "合作伙伴推荐" },
    newsletterKicker: { en: "DAILY BRIEFING", "zh-TW": "每日精選電子報", "zh-CN": "每日精选电子报" },
    newsletterTitle: {
      en: "Odds shifts, new slot drops & verified promos — straight to your inbox.",
      "zh-TW": "盤口焦點、高 RTP 新機上線與嚴選彩金，每日準時送達。",
      "zh-CN": "盘口焦点、高 RTP 新机上线与严选彩金，每日准时送达。"
    },
    newsletterPlaceholder: { en: "Enter your email address", "zh-TW": "輸入您的電子信箱", "zh-CN": "输入您的电子邮箱" },
    newsletterBtn: { en: "Subscribe Free", "zh-TW": "免費訂閱", "zh-CN": "免费订阅" },
    newsletterSuccess: { en: "Subscribed! Welcome to BETORYN.", "zh-TW": "訂閱成功！歡迎加入 BETORYN。", "zh-CN": "订阅成功！欢迎加入 BETORYN。" },
    rgNotice: {
      en: "18+ Only. Play responsibly. BETORYN is an independent B2C news & review publisher and does not operate any gambling services. Affiliate links and ad placements may generate commissions at no extra cost to you.",
      "zh-TW": "未滿 18 歲請勿參與任何博弈活動，請理性娛樂、量力而為。BETORYN 為獨立 B2C 資訊與評測媒體，不經營任何博弈平台。站內廣告版位與合作連結可能產生聯盟分潤，不影響您的任何權益。",
      "zh-CN": "未满 18 岁请勿参与任何博彩活动，请理性娱乐、量力而行。BETORYN 为独立 B2C 资讯与评测媒体，不经营任何博彩平台。站内广告版位与合作链接可能产生联盟分润，不影响您的任何权益。"
    },
    footerSections: {
      topics: { en: "Sections", "zh-TW": "新聞分類", "zh-CN": "新闻分类" },
      playerHub: { en: "Player Hub", "zh-TW": "玩家專區", "zh-CN": "玩家专区" },
      company: { en: "Editorial & Ads", "zh-TW": "關於與商務", "zh-CN": "关于与商务" }
    },
    about: { en: "About Us", "zh-TW": "關於我們", "zh-CN": "关于我们" },
    responsibleGaming: { en: "Responsible Play", "zh-TW": "理性博弈", "zh-CN": "理性博彩" },
    adSlotsConfig: { en: "Ad Monetization Setup", "zh-TW": "廣告位與變現設定", "zh-CN": "广告位与变现设置" },
    noResults: {
      en: "No matching stories found. Try another keyword.",
      "zh-TW": "找不到符合條件的文章，請嘗試其他關鍵字。",
      "zh-CN": "找不到符合条件的文章，请尝试其他关键字。"
    }
  }
};
