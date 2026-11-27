import type {
  AttractionSop,
  BilingualCard,
  ComplianceAlert,
  EsimOption,
  InternationalHospital,
  ItineraryTemplate,
  NeighborhoodPick,
  TroubleshootNode,
} from "../types/china-travel";

/**
 * Seed dataset illustrating canonical schemas grounded in r/chinatravel posts.
 * TODO(deepseek): Expand into dedicated files under src/data/ covering all PRD items.
 */

export const COMPLIANCE_ALERTS_SEED: ComplianceAlert[] = [
  {
    id: "beijing-drone-ban",
    category: "packing",
    severity: "blocker",
    title: "Do NOT bring a drone into Beijing (even if unused)",
    summary:
      "Beijing enforces strict no-drone rules that prohibit possessing/carrying drones into the city via plane, train, or car—not just flying them.",
    actionRequired:
      "Leave your drone in storage/hotel in another city (e.g., Shanghai) or ship it ahead before traveling to Beijing.",
    lastVerified: "2026-10-28",
    redditRef: "1xf3qf7 / 1xc0xzk",
    officialSourceUrl: "https://www.beijing.gov.cn/",
  },
  {
    id: "powerbank-3c",
    category: "packing",
    severity: "warning",
    title: "Domestic flights require clear 3C certification on power banks",
    summary:
      "Chinese airport security may confiscate power banks missing legible capacity markings or China Compulsory Certification (3C) marks on domestic legs.",
    actionRequired:
      "Check your power bank label before flying or purchase a 3C-certified unit after landing.",
    lastVerified: "2026-10-28",
    redditRef: "1xcamb4",
    officialSourceUrl: "https://www.caac.gov.cn/",
  },
  {
    id: "pek-airchina-5kg",
    category: "baggage",
    severity: "warning",
    title: "Air China 5kg carry-on limit at Beijing Capital (PEK)",
    summary:
      "Air China lists a strict 5kg carry-on weight limit on certain economy tickets out of PEK; enforcement varies by gate/check-in agent.",
    actionRequired:
      "Weigh cabin bags ahead of time or allow buffer time to gate-check if needed.",
    lastVerified: "2026-10-28",
    redditRef: "1xca78i",
    officialSourceUrl: "https://www.airchina.com.cn/",
  },
  {
    id: "hsr-luggage-130cm",
    category: "baggage",
    severity: "tip",
    title: "High-speed rail 130cm luggage guideline vs. 158cm suitcases",
    summary:
      "Official railway rules list 130cm (L+W+H) and 20kg, though standard 28-inch (158cm) suitcases are rarely stopped at station gates.",
    actionRequired:
      "Place large suitcases in the dedicated luggage rack at the end of the train car rather than overhead shelves.",
    lastVerified: "2026-10-28",
    redditRef: "1xdlcxd / 1xe2xyk",
    officialSourceUrl: "https://www.12306.cn/",
  },
];

export const PASSPORT_SCENARIOS_SEED = {
  mustCarryOriginal: [
    "High-speed rail boarding & station security (your passport IS your ticket)",
    "Hotel check-in registration",
    "Major attractions & museums (Forbidden City, Great Wall, Furong Town, etc.)",
    "Tiananmen Square checkpoints & occasional Beijing subway ID checks",
    "Tax-free shopping & airport departure tax refund",
  ],
  photoUsuallySuffices: [
    "Casual dining, bars, and street food",
    "Shopping malls (unless claiming tax refund)",
    "City metro rides (outside special security zones)",
  ],
};

export const TROUBLESHOOT_NODES_SEED: TroubleshootNode[] = [
  {
    id: "alipay-root",
    topic: "alipay",
    questionOrTitle: "What issue are you hitting in Alipay?",
    options: [
      { label: 'Captcha says "Validation failed"', nextNodeId: "alipay-captcha" },
      { label: "Foreign card (e.g. Revolut) fails to bind or pay", nextNodeId: "alipay-card" },
    ],
    lastVerified: "2026-10-28",
    redditRef: "1xdxw4l / 1xdb5q2",
  },
  {
    id: "alipay-captcha",
    topic: "alipay",
    questionOrTitle: 'Fix Alipay "Validation failed" Captcha Loop',
    resolutionSteps: [
      "Disable VPN temporarily while completing Alipay registration/captcha (foreign IP switches often trigger anti-bot failure).",
      "Switch from Wi-Fi to mobile cellular data and ensure system clock is set to automatic.",
      "Complete passport identity verification BEFORE leaving home and test a small purchase (e.g., 1–5 RMB).",
    ],
    fallbackTip:
      "If blocked before departure, install WeChat Pay as backup and carry 500–1,000 RMB cash for day-one transit.",
    lastVerified: "2026-10-28",
    redditRef: "1xdxw4l",
  },
  {
    id: "alipay-card",
    topic: "alipay",
    questionOrTitle: "Backup options if Revolut / foreign card fails",
    resolutionSteps: [
      "Check whether your card issuer had a temporary outage or blocked overseas China MCCs.",
      "Bind a second Visa/Mastercard from a different bank inside both Alipay and WeChat Pay.",
      "Transactions under 200 RMB waive the 3% international card surcharge on Alipay/WeChat.",
    ],
    lastVerified: "2026-10-28",
    redditRef: "1xdb5q2",
  },
  {
    id: "hsr-food-leaf",
    topic: "hsr_food",
    questionOrTitle: "Ordering food to your High-Speed Rail seat (Armrest QR)",
    resolutionSteps: [
      "Scan the QR code on your train seat armrest at least 1.5–2 hours BEFORE reaching the delivery hub station.",
      "CRITICAL: Enter your passport name WITHOUT spaces (e.g., JohnDoe instead of John Doe), otherwise the form rejects foreign names.",
      "Note: Free snacks in First Class generally only appear on cross-bureau long-haul trains, not short intraregional lines.",
    ],
    lastVerified: "2026-10-28",
    redditRef: "1xexgpd",
  },
];

export const ESIM_OPTIONS_SEED: EsimOption[] = [
  {
    id: "trip-mainland",
    provider: "Trip.com",
    planName: "China Mainland / HK Roaming eSIM",
    bypassesFirewall: true,
    tiktokWorks: "inconsistent",
    topUpInsideChina: true,
    notes: "Convenient day-pass structure; verify roaming exit node if TikTok access is critical.",
    lastVerified: "2026-10-28",
    redditRef: "1xdruef",
  },
  {
    id: "nomad-cn",
    provider: "Nomad",
    planName: "China / APAC eSIM",
    bypassesFirewall: true,
    tiktokWorks: "no",
    topUpInsideChina: true,
    notes: "Instagram/YouTube/Gmail work via roaming, but TikTok frequently shows 'No internet connection' even with VPN.",
    lastVerified: "2026-10-28",
    redditRef: "1xg3heo",
  },
];

export const ITINERARY_TEMPLATES_SEED: ItineraryTemplate[] = [
  {
    id: "classic-first-timer-14d",
    title: "Classic Golden Triangle + Panda/Mountain (14 Days)",
    days: 14,
    bestFor: ["solo", "couple", "budget"],
    route: [
      { city: "beijing", nights: 4, highlight: "Mutianyu Great Wall + Forbidden City (passport booking)" },
      { city: "xian", nights: 3, highlight: "Terracotta Warriors + City Wall" },
      { city: "chengdu", nights: 3, highlight: "Pandas + Sichuan food" },
      { city: "shanghai", nights: 4, highlight: "Bund + French Concession + departure hub" },
    ],
    honestCaveat:
      "Avoid overlapping with Chinese New Year (Feb) or May 1–5 Labour Day when HSR tickets sell out in minutes.",
    lastVerified: "2026-10-28",
    redditRef: "1xc3zxo / 1xe355n",
  },
  {
    id: "warm-south-family-14d",
    title: "Warm South Pearl River & Karst (Baby / Winter Friendly)",
    days: 14,
    bestFor: ["family_baby", "couple"],
    route: [
      { city: "hongkong", nights: 4, highlight: "Easy landing & English-friendly buffer" },
      { city: "guangzhou", nights: 4, highlight: "20–25°C mild winter + Cantonese dining" },
      { city: "guilin_yangshuo", nights: 4, highlight: "Li River & slow countryside pace" },
      { city: "shenzhen", nights: 2, highlight: "Modern transit back to HKG" },
    ],
    honestCaveat:
      "Much gentler transfer rhythm than cramming Beijing + Zhangjiajie + Harbin with a toddler or infant.",
    lastVerified: "2026-10-28",
    redditRef: "1xcvtt8 / 1xdblm8",
  },
];

export const ATTRACTION_SOPS_SEED: AttractionSop[] = [
  {
    id: "mutianyu-sop",
    attractionName: "Mutianyu Great Wall",
    city: "beijing",
    bookingRule:
      "Reserve entry + cable car/toboggan tickets online using your passport number ahead of time; bring physical passport to scan at gates.",
    transportOptions: [
      {
        mode: "Early-morning DiDi (5:30–6:30 AM from Beijing)",
        estimatedCostRmb: "220–320 RMB each way",
        pros: "Arrive before tour buses; easy to book on the spot in central Beijing; return DiDi also works.",
        cons: "Long ~80 min ride; drivers may offer to wait 4h for a negotiated round-trip rate.",
      },
      {
        mode: "Direct Tourist Bus (e.g. BusDa)",
        estimatedCostRmb: "80–120 RMB round trip",
        pros: "Budget-friendly with fixed departure schedule.",
        cons: "Less flexible for sunrise/early-bird arrival.",
      },
    ],
    proTips: [
      "If a DiDi driver offers to wait and drive you back (or chain Jinshanling/Gubei), agree on a fixed total price upfront (~800–1,050 RMB full multi-stop day) or simply re-book a fresh DiDi for the return leg.",
    ],
    lastVerified: "2026-10-28",
    redditRef: "1xfpokq / 1xbadp8 / 1xfjhfp",
  },
];

export const HOSPITALS_SEED: InternationalHospital[] = [
  {
    id: "sanya-pla-intl",
    city: "sanya",
    nameEn: "PLA General Hospital Hainan Branch — International Medical Center",
    nameZh: "解放军总医院海南医院（国际医疗部）",
    departmentType: "public_international_dept",
    englishSupport: true,
    estimatedConsultFeeRmb: "200–500 RMB (out-of-pocket)",
    bringYourOwnNote:
      "Always carry pocket tissues and hand sanitizer; standard public ER restrooms in China rarely stock soap.",
    lastVerified: "2026-10-28",
    redditRef: "1xdki5q",
  },
];

export const NEIGHBORHOODS_SEED: NeighborhoodPick[] = [
  {
    id: "cq-jiefangbei",
    city: "chongqing",
    areaName: "Jiefangbei (解放碑)",
    vibe: "First-timer hub, walkable to Hongyadong & Yangtze Cable Car",
    bestFor: ["first-timers", "short 2–3 night stays"],
    terrainOrTransitNote:
      "Steep 3D staircases/elevators—choose hotels close to Metro Line 1/2/6 exits if rolling heavy luggage.",
    foreignerCheckInTip:
      "Filter for foreigner-friendly ratings on Trip.com; confirm passport registration before arrival.",
    lastVerified: "2026-10-28",
    redditRef: "1xeuwkw / 1xg367f",
  },
  {
    id: "cq-guanyinqiao",
    city: "chongqing",
    areaName: "Guanyinqiao (观音桥)",
    vibe: "Trendy nightlife, local food streets, younger crowd",
    bestFor: ["nightlife", "young travelers", "better value"],
    terrainOrTransitNote:
      "Flat pedestrian plaza core with quick Line 3/9 subway access to both Chongqing North Station and downtown.",
    foreignerCheckInTip:
      "Chain hotels here generally handle foreign passports smoothly.",
    lastVerified: "2026-10-28",
    redditRef: "1xg367f",
  },
];

export const BILINGUAL_CARDS_SEED: BilingualCard[] = [
  {
    id: "card-intl-hospital",
    scenario: "hospital",
    englishTitle: "Take me to the International Medical Department",
    englishExplain:
      "Show this to a taxi/DiDi driver or hospital reception to avoid getting stuck in crowded standard ER queues.",
    chineseText: "您好，我是外籍游客，请问医院的「国际医疗部 / 特需门诊」怎么走？需要英文服务，谢谢。",
  },
  {
    id: "card-tax-refund",
    scenario: "tax_refund",
    englishTitle: "Request Departure Tax Refund Form",
    englishExplain: "Show at participating Tax-Free counters with your physical passport.",
    chineseText: "您好，我想办理离境退税，请帮我开具《离境退税申请单》和发票，这是我的护照。",
  },
];
