import type { FaqCategory, FaqEntry } from "../types/china-travel";
import { FAQ_LAST_VERIFIED } from "./verified";

/**
 * P2 long-tail FAQ (PRD §5.3 P2): edge cases that are too niche for a decision
 * tool but keep coming up in r/chinatravel — electronics bands / tax refunds,
 * Sichuan phrases, offbeat destinations, nightlife and practical questions.
 *
 * Answers are deliberately conservative: official pages where policy is
 * involved, community threads where the value is lived experience.
 */
export const FAQ_CATEGORY_LABELS: Record<FaqCategory, string> = {
  shopping: "Shopping & electronics",
  language: "Language & local phrases",
  offbeat: "Off-the-beaten-path",
  nightlife: "Nightlife & friends",
  practical: "Practical Q&A",
};

export const FAQ_CATEGORIES = Object.keys(FAQ_CATEGORY_LABELS) as FaqCategory[];

export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: "xiaomi-bands",
    category: "shopping",
    question: "Should I buy a Xiaomi phone in China to use back home?",
    answer:
      "Only if you check the exact model's band support and whether you need Google services. China-market models can differ from the global edition sold in your country.",
    details: [
      "Band support varies by model/region: compare the China model's spec sheet against the bands your carrier uses at home before buying.",
      "China-market Android phones usually ship without Google Play — that matters if you rely on Gmail/Maps/Play Store back home.",
      "China prices can be cheaper, but the tax refund only applies to departure purchases from participating stores with a physical passport.",
    ],
    action:
      "Find the model number on mi.com, check its supported bands against your carrier's list, and confirm whether the global edition is sold where you live.",
    communitySource: "r/chinatravel field reports (Xiaomi purchase thread)",
    redditRef: "1xf7agq",
    lastVerified: FAQ_LAST_VERIFIED,
    officialSourceUrl: "https://www.mi.com/",
  },
  {
    id: "electronics-tax-refund",
    category: "shopping",
    question: "Can I claim the departure tax refund on electronics?",
    answer:
      "Yes, if you buy from a tax-refund participating store, meet the minimum spend, keep the fapiao and leave with the goods within the refund window.",
    details: [
      "The threshold is 200 RMB per store per day (lowered from 500 RMB by the 2025 rules); the refund is 11% minus a handling fee.",
      "You need the physical passport and the official invoice (发票); goods may be inspected at customs before departure.",
      "Instant refund (即买即退) requires a credit-card pre-authorisation hold — confirm at the store whether your card qualifies; you must leave within 28 days under the 2026 rules.",
    ],
    action:
      "Ask the shop for the tax-free form before paying, keep the items in carry-on, and budget customs time at the airport.",
    lastVerified: FAQ_LAST_VERIFIED,
    officialSourceUrl: "https://www.chinatax.gov.cn/",
  },
  {
    id: "english-prevalence",
    category: "language",
    question: "Do people speak English in China?",
    answer:
      "At international hotels, airports and hospital international departments, usually yes. Outside tourist areas, expect very limited English — translation apps and pre-written Chinese cards carry you further.",
    details: [
      "Hotel front desks in major cities can usually help with taxis, hospital directions and reservations.",
      "Restaurant staff and taxi drivers rarely speak English; showing Chinese text is faster than speaking.",
      "Offline bilingual cards in this app work without a signal — open the red “Emergency cards” button.",
    ],
    action:
      "Save the two or three Chinese lines you will need most (hotel address, hospital, food restrictions) and keep a translation app with an offline Chinese pack.",
    communitySource: "r/chinatravel field reports",
    lastVerified: FAQ_LAST_VERIFIED,
  },
  {
    id: "sichuan-phrases",
    category: "language",
    question: "What Sichuan/Chongqing phrases make locals smile?",
    answer:
      "A few simple ones go a long way: 要得 (yào dé, “sure/okay”), 巴适 (bā shì, “great/comfortable”) and 莫得 (mò dé, “none/don't have”). Use them sparingly and with a smile.",
    details: [
      "谢谢 (xiè xie) — thank you; locals in Chengdu/Chongqing appreciate the attempt even with the wrong tone.",
      "要得 (yào dé) — “okay / sounds good”, the local yes; 巴适 (bā shì) — “great / really comfortable”.",
      "莫得 (mò dé) — “there is none / don't have”; 老板儿 (lǎo bǎn r) — friendly way to address a shop owner.",
      "Tones are approximate in write-ups like this; say it lightly, and switch back to standard Mandarin if the person looks confused.",
    ],
    action:
      "Use “要得” when confirming an order in a teahouse or noodle shop, and “巴适” after a good meal — it is the local equivalent of “spot on”.",
    communitySource: "r/chinatravel Sichuan phrases thread",
    redditRef: "1xcffr2",
    lastVerified: FAQ_LAST_VERIFIED,
  },
  {
    id: "songyang-architecture",
    category: "offbeat",
    question: "Is Songyang (松阳) worth it for rural architecture?",
    answer:
      "Yes if you want Xu Tiantian's rural projects, tea terraces and quiet villages — but the villages are scattered, so plan a driver or base yourself in one village for two nights.",
    details: [
      "Songyang is in Lishui, Zhejiang; reachable by high-speed rail to Lishui then a car/van into the county.",
      "The architecture projects are spread across villages (e.g. Dayuan, Wang Jing) — without a car, transfers eat your day.",
      "It is a slow-travel destination: teahouses, rice terraces and village walks rather than big sights.",
    ],
    action:
      "Pick one village as a base, book a local driver for the project-hopping day, and keep a day for tea terraces and wandering.",
    communitySource: "r/chinatravel architecture thread",
    redditRef: "1xfzo0k",
    lastVerified: FAQ_LAST_VERIFIED,
  },
  {
    id: "qinghai-yushu",
    category: "offbeat",
    question: "Can foreign travellers visit the Yushu area of Qinghai?",
    answer:
      "Yushu is open to foreign travellers in normal times, but the area is high-altitude and some monasteries/regions have extra rules — confirm current access locally and do not plan it as a first stop.",
    details: [
      "Altitude: Yushu sits around 3,700m; acclimate in Xining or another lower city first.",
      "Some Tibetan areas require a local guide or have temporary closures; check with your hotel/agency close to the date.",
      "Best window is roughly June–September; winters are harsh and transport thins out.",
    ],
    action:
      "Ask your Xining hotel or a licensed local operator about current access and altitude plans before booking onward transport.",
    communitySource: "r/chinatravel Qinghai/Yushu thread",
    redditRef: "1xg0o9t",
    lastVerified: FAQ_LAST_VERIFIED,
  },
  {
    id: "beijing-clubbing",
    category: "nightlife",
    question: "Where do foreigners go clubbing in Beijing?",
    answer:
      "Sanlitun / Gongti is the main strip for mixed local-and-foreign crowds; carry your passport, expect cover charges and check the venue's WeChat account for the night's event.",
    details: [
      "Gongti (Worker's Stadium) area has the densest cluster of clubs and late-night bars.",
      "Bring your physical passport — ID checks are common and photos may not be accepted.",
      "Events move fast: follow venues on WeChat/Dianping for the actual line-up rather than relying on old blog posts.",
    ],
    action:
      "Pick one venue near Gongti, arrive before midnight, and keep your passport + hotel address card with you for the taxi home.",
    communitySource: "r/chinatravel Beijing clubbing thread",
    redditRef: "1xbo7vj",
    lastVerified: FAQ_LAST_VERIFIED,
  },
  {
    id: "meet-travel-friends",
    category: "nightlife",
    question: "How do I meet other travellers or locals in China?",
    answer:
      "Hostel common rooms, language-exchange nights and the r/chinatravel WeChat group are the easiest routes; apps are hit-or-miss and you should still use normal stranger-safety rules.",
    details: [
      "r/chinatravel runs a WeChat group for meet-ups and real-time questions.",
      "Hostels in Beijing/Shanghai/Chengdu run weekly language-exchange and city-walk events.",
      "Dating/social apps can work in big cities, but verify venues and never send money you cannot afford to lose.",
    ],
    action:
      "Join the r/chinatravel WeChat group before you land, and book a hostel common-room night in your first city.",
    communitySource: "r/chinatravel WeChat group + meet-up thread",
    redditRef: "1o93jrk / 1xbt5ov",
    lastVerified: FAQ_LAST_VERIFIED,
  },
  {
    id: "tap-water",
    category: "practical",
    question: "Is tap water safe to drink in China?",
    answer:
      "Do not drink it straight from the tap. Boiled water is safe and common (hotels provide kettles), and bottled water is cheap everywhere.",
    details: [
      "Restaurants typically serve hot/boiled water or tea; ice in drinks is generally fine in cities.",
      "Hotels provide bottled water or a kettle — use it for teeth-brushing if you have a sensitive stomach.",
      "Refill at the hotel rather than carrying heavy bottles; convenience stores sell 1–2 RMB bottles.",
    ],
    action:
      "Buy a couple of bottles on day one, refill from the hotel kettle, and keep a small bottle in your day bag.",
    lastVerified: FAQ_LAST_VERIFIED,
    officialSourceUrl: "https://www.nhc.gov.cn/",
  },
  {
    id: "train-ticket-without-chinese-id",
    category: "practical",
    question: "How do I buy a train ticket with a foreign passport?",
    answer:
      "Use the 12306 app/site with passport verification, or buy at the station counter with your passport — collect/enter with the same passport you booked under.",
    details: [
      "12306 supports foreign passports; complete identity verification before buying so you are not stuck at the window.",
      "At the station, use the counter with your passport; some ticket machines also accept passports.",
      "High-speed rail stations double as security checkpoints — arrive 40–60 minutes early with your physical passport.",
    ],
    action:
      "Create and verify a 12306 account before departure, and keep your passport physically on you at the station.",
    lastVerified: FAQ_LAST_VERIFIED,
    officialSourceUrl: "https://www.12306.cn/",
  },
];
