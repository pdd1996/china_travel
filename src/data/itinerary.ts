import type {
  ChineseHolidayWindow,
  CityId,
  ItineraryTemplate,
  Severity,
} from "../types/china-travel";
import { DATASET_LAST_VERIFIED } from "./verified";

const VERIFIED = DATASET_LAST_VERIFIED.itinerary;

/**
 * Chinese public-holiday windows (P0-3 reality check).
 * `isApproximate` = the State Council schedule has not been finalised; treat dates as a
 * "roughly this window" warning and always link the official source.
 */
export const CHINESE_HOLIDAY_WINDOWS: ChineseHolidayWindow[] = [
  {
    id: "spring-festival-2026",
    name: "Spring Festival (Chinese New Year)",
    year: 2026,
    startMonth: 2,
    startDay: 15,
    endMonth: 2,
    endDay: 23,
    isApproximate: false,
    crowdNote:
      "Official 9-day window: 15–23 February 2026 (make-up workdays on 14 and 28 February). The single worst window for a first trip: HSR tickets for popular routes sell out in minutes, many family restaurants and small shops close for 1–2 weeks, and scenic areas hit daily capacity caps.",
    lastVerified: VERIFIED,
    officialSourceUrl: "https://www.gov.cn/zhengce/content/202511/content_7047090.htm",
  },
  {
    id: "labour-day-2026",
    name: "Labour Day holiday",
    year: 2026,
    startMonth: 5,
    startDay: 1,
    endMonth: 5,
    endDay: 5,
    isApproximate: false,
    crowdNote:
      "Official five-day window: 1–5 May 2026 (9 May is a make-up workday). Five consecutive days of domestic travel: book HSR and flights 14 days ahead (12306 release window) and expect hotel prices to jump 30–100% in tourist cities.",
    lastVerified: VERIFIED,
    officialSourceUrl: "https://www.gov.cn/zhengce/content/202511/content_7047090.htm",
  },
  {
    id: "national-day-2026",
    name: "National Day Golden Week",
    year: 2026,
    startMonth: 10,
    startDay: 1,
    endMonth: 10,
    endDay: 7,
    isApproximate: false,
    crowdNote:
      "Official seven-day Golden Week: 1–7 October 2026 (make-up workdays on 20 September and 10 October). The busiest travel week of the year: Forbidden City / Great Wall / Zhangjiajie reservations and HSR tickets are extremely tight, and airports run at peak capacity.",
    lastVerified: VERIFIED,
    officialSourceUrl: "https://www.gov.cn/zhengce/content/202511/content_7047090.htm",
  },
  {
    id: "spring-festival-2027",
    name: "Spring Festival (Chinese New Year)",
    year: 2027,
    startMonth: 2,
    startDay: 5,
    endMonth: 2,
    endDay: 13,
    isApproximate: false,
    crowdNote:
      "Official 9-day window: 5–13 February 2027 (Chinese New Year falls on 6 February; make-up workdays on 31 January and 14 February). Expect the same ticket scarcity and closures as every CNY window — shift the trip by a week or book everything early.",
    lastVerified: VERIFIED,
    officialSourceUrl: "https://www.gov.cn/zhengce/content/202611/content_7085101.htm",
  },
  {
    id: "labour-day-2027",
    name: "Labour Day holiday",
    year: 2027,
    startMonth: 5,
    startDay: 1,
    endMonth: 5,
    endDay: 5,
    isApproximate: false,
    crowdNote:
      "Official five-day window: 1–5 May 2027 (8 May is a make-up workday). Early May is peak domestic travel — lock in transport and hotels early.",
    lastVerified: VERIFIED,
    officialSourceUrl: "https://www.gov.cn/zhengce/content/202611/content_7085101.htm",
  },
  {
    id: "national-day-2027",
    name: "National Day Golden Week",
    year: 2027,
    startMonth: 10,
    startDay: 1,
    endMonth: 10,
    endDay: 7,
    isApproximate: false,
    crowdNote:
      "Official Golden Week window: 1–7 October 2027 (make-up workdays on 26 September and 9 October). Same Golden Week pressure as every year: reserve attractions and trains the moment the window opens.",
    lastVerified: VERIFIED,
    officialSourceUrl: "https://www.gov.cn/zhengce/content/202611/content_7085101.htm",
  },
];

/** Pace thresholds used by `diagnoseItinerary()`. */
export const ITINERARY_PACE_RULE = {
  /** Below this many days per stop, the itinerary is flagged. */
  minDaysPerStop: 2.5,
  /** Below this hard floor the diagnosis becomes a blocker. */
  hardFloorDaysPerStop: 1.5,
};

/** Provenance for diagnostics derived from thresholds rather than a single policy card. */
export const ITINERARY_RULES_META = {
  lastVerified: VERIFIED,
  redditRef: "1xbr6vy / 1xdutyn / 1xej8et",
};

/** Northern cities where a winter trip with an infant/toddler needs a rethink. */
export const NORTHERN_CITIES: CityId[] = ["beijing", "harbin", "xian", "zhangjiajie"];

/** Months that count as winter for the family-with-baby temperature check. */
export const WINTER_MONTHS = [11, 12, 1, 2, 3];

/** Overtourism / expectation-management notes surfaced by the itinerary checker. */
export interface OvertravelNote {
  severity: Severity;
  note: string;
  recommendation: string;
}

export const OVERTRAVEL_NOTES: Partial<Record<CityId, OvertravelNote>> = {
  yunnan: {
    severity: "warning",
    note:
      "Dali and Lijiang old towns are heavily commercialised; the postcard version exists, but the Instagram filter hides crowds and souvenir-shop density.",
    recommendation:
      "Spend one night in Lijiang for the architecture, then move to Shaxi, Weishan or the Tiger Leaping Gorge area for the version people actually rave about.",
  },
  chongqing: {
    severity: "tip",
    note:
      "Hongyadong and the Yangtze cable car are night-time photo spots, not all-day attractions. Expect dense crowds and 45–90 minute queues.",
    recommendation:
      "See Hongyadong from the Qiansimen Bridge side, ride the cable car early morning, and give the city two extra nights for food and the 3D-street experience.",
  },
  zhangjiajie: {
    severity: "warning",
    note:
      "The Bailong elevator and the Avatar viewpoints can queue 1–2 hours; day-trippers from Zhangjiajie city lose a lot of time to park transport.",
    recommendation:
      "Stay inside Wulingyuan for 2 nights, spread the park over two full days, and start at the first shuttle bus.",
  },
  harbin: {
    severity: "tip",
    note:
      "The Ice and Snow World season starts around late December; temperatures hit −20°C and below. Gear is the difference between magical and miserable.",
    recommendation:
      "Book thermal layers, insulated boots and hand warmers before you arrive; combine with a warmer city so the trip is not all deep freeze.",
  },
  sanya: {
    severity: "tip",
    note:
      "Sanya is a resort city: beaches are mostly attached to hotels, and public beach sections vary a lot in quality.",
    recommendation:
      "Pick Yalong Bay for swimming and Dadonghai for convenience. Do not expect a walkable old town.",
  },
  beijing: {
    severity: "warning",
    note:
      "Forbidden City and major museums require passport-number reservations days ahead and close on Mondays; queues start before opening.",
    recommendation:
      "Reserve attractions the moment your dates are fixed, keep the physical passport with you, and put the Great Wall on a separate day.",
  },
  xian: {
    severity: "tip",
    note:
      "The Terracotta Warriors site is ~1h outside the city; the City Wall and Muslim Quarter are the easy in-city wins.",
    recommendation:
      "Book the Warriors for the first morning slot and treat the rest of Xi'an as a food and wall-biking day.",
  },
};

/**
 * Curated itinerary templates (P0-3). `bestFor` is matched against `TravelGroupType`,
 * and the engine also ranks by day-count proximity.
 */
export const ITINERARY_TEMPLATES: ItineraryTemplate[] = [
  {
    id: "city-break-3d",
    title: "Single-City Starter: Shanghai (3 Days)",
    days: 3,
    bestFor: ["solo", "couple", "budget"],
    route: [
      { city: "shanghai", nights: 3, highlight: "The Bund, French Concession, easy metro + airport links" },
    ],
    honestCaveat:
      "Three days is enough for Shanghai only. Do not bolt on Beijing — the domestic flight and transfers will eat a full day.",
    lastVerified: VERIFIED,
  },
  {
    id: "classic-triangle-7d",
    title: "Classic Triangle Express: Beijing + Xi'an + Shanghai (7 Days)",
    days: 7,
    bestFor: ["solo", "couple", "budget"],
    route: [
      { city: "beijing", nights: 3, highlight: "Forbidden City + Mutianyu Great Wall (passport booking)" },
      { city: "xian", nights: 2, highlight: "Terracotta Warriors + City Wall" },
      { city: "shanghai", nights: 2, highlight: "The Bund + departure hub" },
    ],
    honestCaveat:
      "Two long HSR/flight legs in a week. Workable for confident travellers, punishing if you also want nightlife.",
    lastVerified: VERIFIED,
  },
  {
    id: "golden-triangle-panda-10d",
    title: "Golden Triangle + Pandas (10 Days)",
    days: 10,
    bestFor: ["solo", "couple", "budget", "family_baby"],
    route: [
      { city: "beijing", nights: 3, highlight: "Mutianyu Great Wall + Forbidden City + hutongs" },
      { city: "xian", nights: 2, highlight: "Terracotta Warriors + Muslim Quarter food" },
      { city: "chengdu", nights: 3, highlight: "Panda base + Sichuan food" },
      { city: "shanghai", nights: 2, highlight: "The Bund + easy departure" },
    ],
    honestCaveat:
      "The best-value first-trip shape: four stops, no Legoland pacing, and every transfer is a direct HSR or flight.",
    lastVerified: VERIFIED,
  },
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
      "Avoid overlapping with Chinese New Year (February) or the 1–5 May Labour Day window, when HSR tickets sell out in minutes.",
    lastVerified: VERIFIED,
    redditRef: "1xc3zxo / 1xe355n",
  },
  {
    id: "warm-south-family-14d",
    title: "Warm South Pearl River & Karst (Baby / Winter Friendly, 14 Days)",
    days: 14,
    bestFor: ["family_baby", "couple"],
    route: [
      { city: "hongkong", nights: 3, highlight: "Easy landing, English-friendly buffer" },
      { city: "guangzhou", nights: 3, highlight: "Cantonese dining + mild winter weather" },
      { city: "guilin_yangshuo", nights: 5, highlight: "Li River, Yulong River and a slow countryside pace" },
      { city: "shenzhen", nights: 3, highlight: "Modern transit back to Hong Kong" },
    ],
    honestCaveat:
      "Much gentler transfer rhythm than cramming Beijing + Zhangjiajie + Harbin with a toddler. Winter temperatures stay in the 15–25°C range.",
    lastVerified: VERIFIED,
    redditRef: "1xcvtt8 / 1xdblm8",
  },
  {
    id: "deep-china-28d",
    title: "Deep China Loop (28 Days): Southwest + Yangtze + North",
    days: 28,
    bestFor: ["solo", "couple", "budget"],
    route: [
      { city: "yunnan", nights: 6, highlight: "Kunming, Dali, Shaxi, Tiger Leaping Gorge" },
      { city: "chengdu", nights: 4, highlight: "Pandas + Sichuan food + day trips" },
      { city: "chongqing", nights: 3, highlight: "3D city, hotpot, night views" },
      { city: "zhangjiajie", nights: 4, highlight: "Wulingyuan park, two full days" },
      { city: "guilin_yangshuo", nights: 4, highlight: "Li River cruise + Yangshuo countryside" },
      { city: "xian", nights: 3, highlight: "Terracotta Warriors + City Wall" },
      { city: "beijing", nights: 4, highlight: "Great Wall + Forbidden City + departure" },
    ],
    honestCaveat:
      "A month is the minimum for this many regions. If you only have three weeks, cut Yunnan or Zhangjiajie — not Beijing.",
    lastVerified: VERIFIED,
  },
];
