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
      en: "18+ Only. Play responsibly. BETORYN is an independent news and review site and does not operate any gambling services. Ads and partner links on this site may earn us a commission at no extra cost to you.",
      "zh-TW": "未滿 18 歲請勿參與任何博弈活動，請理性娛樂、量力而為。BETORYN 為獨立資訊與評測媒體，不經營任何博弈平台。站內廣告與合作連結可能為我們帶來佣金，不會增加您的任何成本。",
      "zh-CN": "未满 18 岁请勿参与任何博彩活动，请理性娱乐、量力而行。BETORYN 为独立资讯与评测媒体，不经营任何博彩平台。站内广告与合作链接可能为我们带来佣金，不会增加您的任何成本。"
    },
    footerSections: {
      topics: { en: "Sections", "zh-TW": "新聞分類", "zh-CN": "新闻分类" },
      playerHub: { en: "Player Hub", "zh-TW": "玩家專區", "zh-CN": "玩家专区" },
      company: { en: "About BETORYN", "zh-TW": "關於 BETORYN", "zh-CN": "关于 BETORYN" }
    },
    about: { en: "About Us", "zh-TW": "關於我們", "zh-CN": "关于我们" },
    responsibleGaming: { en: "Responsible Play", "zh-TW": "理性博弈", "zh-CN": "理性博彩" },
    adSlotsConfig: { en: "Advertise With Us", "zh-TW": "廣告合作", "zh-CN": "广告合作" },
    advertiseContact: { en: "Email us: hello@betoryn.blog", "zh-TW": "來信洽談：hello@betoryn.blog", "zh-CN": "来信洽谈：hello@betoryn.blog" },
    paginationPrev: { en: "← Previous", "zh-TW": "← 上一頁", "zh-CN": "← 上一页" },
    paginationNext: { en: "Next →", "zh-TW": "下一頁 →", "zh-CN": "下一页 →" },
    paginationPage: { en: "Page {n}", "zh-TW": "第 {n} 頁", "zh-CN": "第 {n} 页" },
    paginationLabel: { en: "Pagination", "zh-TW": "分頁導覽", "zh-CN": "分页导航" },
    noResults: {
      en: "No matching stories found. Try another keyword.",
      "zh-TW": "找不到符合條件的文章，請嘗試其他關鍵字。",
      "zh-CN": "找不到符合条件的文章，请尝试其他关键字。"
    }
  },
  infoPages: {
    about: {
      sections: {
        en: [
          { h: "What BETORYN is", p: "BETORYN is an independent, player-first media site covering online casino, sports betting, slots, esports and prediction markets in English, Traditional Chinese and Simplified Chinese. We publish two kinds of content: original guides that explain how odds, RTP, wagering requirements, payouts and bankroll management actually work, and daily news coverage in which our editors track industry and sports developments, add context on why they matter to players, and cite reference sources at the end of each story." },
          { h: "How we work", p: "Our guides are educational. They explain the maths and the terms behind an offer so you can judge it yourself; they never promise winnings, because no strategy removes the house edge. News briefs are summaries, not copies: we rewrite the key points, add context on why a story matters, and link to the full original report for the details. If we get something wrong, we correct it — write to hello@betoryn.blog and tell us which article and what needs fixing." },
          { h: "How we make money", p: "BETORYN does not operate any gambling service and never takes bets or deposits. The site is funded by advertising and by partner links to licensed operators. When you sign up through one of those links we may earn a commission at no extra cost to you. Commercial relationships do not change the maths in our guides: a bonus with harsh wagering terms gets called out whoever offers it. See our Advertising & Partner Disclosure page for the full picture." },
          { h: "Who this site is for", p: "Everything here is for adults aged 18 and over, in places where online gambling is legal. Rules differ a lot by country and region, and it is your responsibility to check your local laws before playing anywhere. If gambling stops being entertainment, please read our Responsible Play page — and if you need a person rather than a page, organisations such as Gambling Therapy offer free, confidential support in several languages." },
          { h: "Contact", p: "Editorial corrections, partnership questions and advertising enquiries: hello@betoryn.blog. We read everything, and corrections to published articles are made as quickly as we can verify them." }
        ],
        "zh-TW": [
          { h: "BETORYN 是什麼", p: "BETORYN 是一個獨立、以玩家為先的資訊媒體，以英文、繁體中文與簡體中文報導線上娛樂城、運彩、老虎機、電競與預測市場。站上內容分兩類：一類是原創攻略，拆解賠率、RTP 回報率、彩金流水、出金流程與資金控管背後的真實運作；另一類是每日新聞，由編輯部追蹤產業與體育賽事動態、補上對玩家的影響分析，並在文末附上參考資料。" },
          { h: "我們的編輯方式", p: "攻略的定位是教育。我們把優惠背後的數學與條款講清楚，讓你自己判斷值不值得；我們永遠不承諾贏錢，因為任何策略都消不掉莊家優勢。快訊則是摘要而非複製：我們用自己的話重寫重點、補上「為什麼重要」的背景，並連結到原文看完整報導。如果內容有誤，我們會更正——寫信到 hello@betoryn.blog，告訴我們是哪一篇、哪裡需要修正即可。" },
          { h: "我們如何營運", p: "BETORYN 不經營任何博弈平台，不接受投注或入金。網站收入來自廣告，以及連往持牌營運商的合作連結；你透過這些連結註冊時，我們可能獲得佣金，不會增加你的任何成本。商業合作不影響攻略裡的計算：流水條款再苛刻的彩金，不管是誰推出的，我們都會直接點出來。完整說明請見「廣告與合作聲明」頁面。" },
          { h: "本站適合誰", p: "本站所有內容僅供年滿 18 歲、且所在地允許線上博弈的成年讀者。各國與各地區法規差異很大，參與任何平台前，請先自行確認當地法律。如果博弈不再是娛樂，請先看我們的「理性博弈」頁面；若你需要的不是文章而是真人協助，Gambling Therapy 等組織提供多語言的免費保密支援。" },
          { h: "聯絡我們", p: "內容更正、合作洽談與廣告詢問：hello@betoryn.blog。每一封信我們都會看，已發布文章的更正會在查證後盡快處理。" }
        ],
        "zh-CN": [
          { h: "BETORYN 是什么", p: "BETORYN 是一个独立、以玩家为先的资讯媒体，以英文、繁体中文与简体中文报道线上娱乐城、体彩、老虎机、电竞与预测市场。站上内容分两类：一类是原创攻略，拆解赔率、RTP 回报率、彩金流水、出金流程与资金控管背后的真实运作；另一类是每日新闻，由编辑部追踪产业与体育赛事动态、补上对玩家的影响分析，并在文末附上参考资料。" },
          { h: "我们的编辑方式", p: "攻略的定位是教育。我们把优惠背后的数学与条款讲清楚，让你自己判断值不值得；我们永远不承诺赢钱，因为任何策略都消不掉庄家优势。快讯则是摘要而非复制：我们用自己的话重写重点、补上“为什么重要”的背景，并链接到原文看完整报道。如果内容有误，我们会更正——写信到 hello@betoryn.blog，告诉我们是哪一篇、哪里需要修正即可。" },
          { h: "我们如何营运", p: "BETORYN 不经营任何博彩平台，不接受投注或入金。网站收入来自广告，以及连往持牌运营商的合作链接；你通过这些链接注册时，我们可能获得佣金，不会增加你的任何成本。商业合作不影响攻略里的计算：流水条款再苛刻的彩金，不管是谁推出的，我们都会直接点出来。完整说明请见“广告与合作声明”页面。" },
          { h: "本站适合谁", p: "本站所有内容仅供年满 18 岁、且所在地允许线上博彩的成年读者。各国与各地区法规差异很大，参与任何平台前，请先自行确认当地法律。如果博彩不再是娱乐，请先看我们的“理性博彩”页面；若你需要的不是文章而是真人协助，Gambling Therapy 等组织提供多语言的免费保密支援。" },
          { h: "联系我们", p: "内容更正、合作洽谈与广告询问：hello@betoryn.blog。每一封信我们都会看，已发布文章的更正会在查证后尽快处理。" }
        ]
      }
    },
    advertise: {
      sections: {
        en: [
          { h: "Reach players, not just traffic", p: "BETORYN is an independent media site covering online casino, sports betting, slots, esports and prediction markets in English, Traditional Chinese and Simplified Chinese. Readers come to us for news, plain-language guides and offer comparisons, and everything we publish is for adults aged 18 and over." },
          { h: "Ways to work with us", p: "We offer display advertising, clearly labeled sponsored content, and partner placements alongside our editorial coverage. Tell us what you want to promote, which markets and languages you are targeting, and your timing, and we will reply with the options that fit." },
          { h: "Our standards", p: "Advertising is always labeled, and commercial partnerships do not change our editorial content or conclusions. We do not operate gambling services, and we only work with partners who are licensed in the markets they target and who promote responsible play." },
          { h: "Contact", p: "Email hello@betoryn.blog with your company, target markets and campaign timing. We read every enquiry and reply to the ones that fit our audience and standards." }
        ],
        "zh-TW": [
          { h: "接觸的是玩家，不只是流量", p: "BETORYN 是獨立資訊媒體，以英文、繁體中文與簡體中文報導線上娛樂城、運彩、老虎機、電競與預測市場。讀者來這裡看新聞、讀攻略、比較優惠；站上所有內容僅供年滿 18 歲的成年讀者。" },
          { h: "合作方式", p: "我們提供展示廣告、清楚標示的贊助內容，以及與編輯內容並列的合作版位。告訴我們你想推廣什麼、目標市場與語言、預計時程，我們會回覆適合的方案。" },
          { h: "我們的原則", p: "廣告一律清楚標示，商業合作不影響編輯內容與結論。我們不經營博弈平台，只與在目標市場合法持牌、並重視理性博弈的夥伴合作。" },
          { h: "聯絡我們", p: "請來信 hello@betoryn.blog，附上公司名稱、目標市場與活動時程。每一封洽詢我們都會看，適合本站讀者與原則的合作會盡快回覆。" }
        ],
        "zh-CN": [
          { h: "接触的是玩家，不只是流量", p: "BETORYN 是独立资讯媒体，以英文、繁体中文与简体中文报道线上娱乐城、体彩、老虎机、电竞与预测市场。读者来这里看新闻、读攻略、比较优惠；站上所有内容仅供年满 18 岁的成年读者。" },
          { h: "合作方式", p: "我们提供展示广告、清楚标注的赞助内容，以及与编辑内容并列的合作版位。告诉我们你想推广什么、目标市场与语言、预计时程，我们会回复适合的方案。" },
          { h: "我们的原则", p: "广告一律清楚标注，商业合作不影响编辑内容与结论。我们不经营博彩平台，只与在目标市场合法持牌、并重视理性博彩的伙伴合作。" },
          { h: "联系我们", p: "请来信 hello@betoryn.blog，附上公司名称、目标市场与活动时程。每一封洽询我们都会看，适合本站读者与原则的合作会尽快回复。" }
        ]
      }
    },
    "responsible-gaming": {
      sections: {
        en: [
          { h: "Gambling is entertainment with a price", p: "Every casino game and every bookmaker's market is built with a house edge. That means the expected outcome over time is a loss, and the money you stake is best thought of as the price of the entertainment — like a concert ticket — not as an investment or a way to fix a budget. If losing the full amount would hurt, the stake is too big." },
          { h: "Set limits before you start", p: "Decide a budget and a time limit before you log in, not after a bad run. A common rule of thumb is to risk no more than 1–2% of your entertainment budget on any single bet, and to treat the session budget as spent the moment you deposit it. Most licensed operators offer deposit limits, loss limits, session reminders and cooling-off periods in the account settings — turn them on while you are calm, because they are much harder to set mid-session." },
          { h: "Warning signs", p: "Chasing losses, betting more to feel the same excitement, hiding play from family, borrowing to gamble, or feeling restless and irritable when you try to cut down are all signs that gambling is taking more than it gives. One sign does not make a diagnosis, but it is a good reason to take a break and talk to someone." },
          { h: "Taking a break or stopping", p: "Licensed operators must offer self-exclusion, which blocks your account for a period you choose, and many jurisdictions run national self-exclusion registers that cover all licensed sites at once. Blocking software can also stop gambling sites and apps from loading on your devices. If you want support from a person, Gambling Therapy and Gamblers Anonymous offer free, confidential help, and your local health service can point you to services in your language." },
          { h: "Our part", p: "BETORYN is an information site for adults only. We explain odds, RTP and bonus terms so the costs are visible before you play, we never describe any bet as a sure thing, and we do not operate gambling services. If you are under 18, or gambling is illegal where you live, please do not use the operators mentioned on this site." }
        ],
        "zh-TW": [
          { h: "博弈是有代價的娛樂", p: "每一款娛樂城遊戲、每一個莊家盤口都內建了莊家優勢，代表長期期望結果是輸錢。你投入的金額最好當成娛樂的票價——像買一張演唱會門票——而不是投資，更不是解決財務問題的方法。如果輸掉全額會讓你難受，代表注碼已經太大了。" },
          { h: "開始前先設好上限", p: "預算和時間上限要在登入前決定，不要等連輸之後才想。常見的經驗法則是：單注不超過娛樂預算的 1–2%，並把這次的預算在入金當下就當作已經花掉。持牌平台的帳戶設定裡通常有存款上限、虧損上限、遊玩時間提醒與冷靜期——趁冷靜時先打開，因為玩到一半時很難下得了手。" },
          { h: "警訊", p: "追輸、需要下更大注才有感覺、對家人隱瞞遊玩、借錢來賭、想減少卻感到焦躁易怒——這些都是博弈開始反客為主的訊號。單一訊號不代表診斷結果，但絕對是先休息、找人聊聊的好理由。" },
          { h: "休息或停止", p: "持牌營運商必須提供自我排除（self-exclusion）功能，可依你選擇的期間封鎖帳戶；許多司法管轄區也有全國性的自我排除登記，一次涵蓋所有持牌網站。封鎖軟體也能讓裝置直接打不開博弈網站與 App。若想找真人協助，Gambling Therapy 與 Gamblers Anonymous 提供免費保密的支援，你所在地的醫療或社福單位也能幫你找到母語服務。" },
          { h: "我們的責任", p: "BETORYN 是僅供成年人的資訊網站。我們拆解賠率、RTP 與彩金條款，讓成本在你開始前就看得見；我們永遠不把任何投注說成穩贏，也不經營博弈服務。如果你未滿 18 歲，或所在地禁止博弈，請勿使用本站提及的任何平台。" }
        ],
        "zh-CN": [
          { h: "博彩是有代价的娱乐", p: "每一款娱乐城游戏、每一个庄家盘口都内建了庄家优势，代表长期期望结果是输钱。你投入的金额最好当成娱乐的票价——像买一张演唱会门票——而不是投资，更不是解决财务问题的方法。如果输掉全额会让你难受，代表注码已经太大了。" },
          { h: "开始前先设好上限", p: "预算和时间上限要在登录前决定，不要等连输之后才想。常见的经验法则是：单注不超过娱乐预算的 1–2%，并把这次的预算在入金当下就当作已经花掉。持牌平台的账户设置里通常有存款上限、亏损上限、游玩时间提醒与冷静期——趁冷静时先打开，因为玩到一半时很难下得了手。" },
          { h: "警讯", p: "追输、需要下更大注才有感觉、对家人隐瞒游玩、借钱来赌、想减少却感到焦躁易怒——这些都是博彩开始反客为主的讯号。单一讯号不代表诊断结果，但绝对是先休息、找人聊聊的好理由。" },
          { h: "休息或停止", p: "持牌运营商必须提供自我排除（self-exclusion）功能，可依你选择的期间封锁账户；许多司法管辖区也有全国性的自我排除登记，一次涵盖所有持牌网站。封锁软件也能让设备直接打不开博彩网站与 App。若想找真人协助，Gambling Therapy 与 Gamblers Anonymous 提供免费保密的支援，你所在地的医疗或社福单位也能帮你找到母语服务。" },
          { h: "我们的责任", p: "BETORYN 是仅供成年人的资讯网站。我们拆解赔率、RTP 与彩金条款，让成本在你开始前就看得见；我们永远不把任何投注说成稳赢，也不经营博彩服务。如果你未满 18 岁，或所在地禁止博彩，请勿使用本站提及的任何平台。" }
        ]
      }
    }
  }
};
