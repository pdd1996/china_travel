import type { PulseCategory, PulseUpdate } from "../types/china-travel";

/**
 * "Recent pitfalls" feed (PRD Phase 3 §6): short, dated, source-backed updates
 * reported by travellers and re-checked by curators.
 *
 * Curation rules (see docs/规则复核与踩坑收录流程.md):
 *  - every entry must link to an official page or the triggering r/chinatravel post;
 *  - `date` is the publication date, `lastVerified` the date the claim was checked;
 *  - set `communityReported: true` until an official notice confirms the behaviour;
 *  - when the dataset itself is re-verified, bump `RULE_LIBRARY_LAST_VERIFIED` and
 *    publish a matching entry here so the change is visible on `/pulse`.
 */
export const PULSE_UPDATES: PulseUpdate[] = [
  {
    id: "drone-rail-security",
    date: "2026-11-25",
    city: "beijing",
    category: "packing",
    severity: "blocker",
    title: "Drone confiscated at Beijing rail security, even in checked bags",
    summary:
      "A traveller carrying a folded drone in a suitcase was pulled aside at a Beijing railway station; officers said possession inside Beijing is restricted, not only flying. The pattern matches the existing city-wide rule.",
    action:
      "Do not bring a drone into Beijing by any mode. Store it at a hotel in another city or ship it ahead before entering Beijing.",
    communityReported: true,
    redditRef: "1xf3qf7 / 1xc0xzk",
    lastVerified: "2026-11-25",
    officialSourceUrl: "https://www.beijing.gov.cn/",
  },
  {
    id: "pek-powerbank-3c",
    date: "2026-11-23",
    category: "packing",
    severity: "warning",
    title: "Power bank turned away at Beijing Capital for missing 3C mark",
    summary:
      "Security at PEK refused a power bank whose 3C mark had worn off. The rule is on the label being legible, not just the model being certified.",
    action:
      "Inspect the printed 3C mark and capacity label before packing; if worn off, buy a certified unit after landing and keep it in your cabin bag.",
    redditRef: "1xcamb4",
    lastVerified: "2026-11-23",
    officialSourceUrl: "https://www.caac.gov.cn/",
  },
  {
    id: "alipay-captcha-wifi",
    date: "2026-11-21",
    city: "shanghai",
    category: "payment",
    severity: "tip",
    title: "Alipay 'Validation failed' captcha loop cleared by switching off hotel Wi-Fi",
    summary:
      "Travellers repeatedly hitting the Alipay verification captcha found that hotel Wi-Fi or the eSIM's China-routed IP kept failing; switching to roaming data or asking hotel staff to help verify worked.",
    action:
      "Retry the verification on mobile roaming data (no VPN), then fall back to a hotel front-desk assisted verification or the Alipay mini-program inside the app.",
    redditRef: "1xd00xf",
    lastVerified: "2026-11-21",
    officialSourceUrl: "https://www.alipay.com/",
  },
  {
    id: "hkia-shekou-ferry-booking",
    date: "2026-11-19",
    city: "hongkong",
    category: "transit",
    severity: "warning",
    title: "HKIA → Shekou ferry missing as a bookable origin on some sites",
    summary:
      "Several third-party sites cannot search 'HKIA SkyPier' as an origin for Shekou. The route exists, but it is easiest to book at the SkyPier counter after landing (passport + onward booking).",
    action:
      "Budget for buying the ferry ticket at the SkyPier counter instead of pre-booking online, and check the last departure before booking flights.",
    redditRef: "1xo0bqu",
    lastVerified: "2026-11-19",
    officialSourceUrl: "https://www.hongkongairport.com/",
  },
  {
    id: "tax-refund-no-physical-card",
    date: "2026-11-16",
    category: "tax_refund",
    severity: "warning",
    title: "Instant tax refund refused without a physical credit card",
    summary:
      "A shopper who only had a foreign card bound to Alipay/WeChat could not complete the instant-refund pre-authorisation. The physical card is what customs/stores pre-authorise against.",
    action:
      "Carry the physical Visa/Mastercard used for the purchase, or use the standard departure refund route at the airport instead of instant refund.",
    redditRef: "1xd00xf",
    lastVerified: "2026-11-16",
    officialSourceUrl: "https://www.chinatax.gov.cn/",
  },
  {
    id: "sanya-hospital-restrooms",
    date: "2026-11-12",
    city: "sanya",
    category: "medical",
    severity: "tip",
    title: "Sanya public hospital international department: bring tissues and hand sanitizer",
    summary:
      "The international department had English-speaking staff, but restrooms had no paper or soap and payment windows wanted a card or cash at hand. A traveller arriving unprepared wasted an hour.",
    action:
      "Pack tissues, hand sanitizer, a payment card and your passport; ask reception for the international department instead of joining the standard ER queue.",
    lastVerified: "2026-11-12",
    officialSourceUrl: "https://www.nhc.gov.cn/",
  },
  {
    id: "twov-return-to-origin",
    date: "2026-11-09",
    category: "visa",
    severity: "warning",
    title: "240-hour transit waiver denied because the onward leg went back to the origin country",
    summary:
      "A traveller routing A → mainland China → A assumed a transit waiver applied. The route must continue to a third country/region (Hong Kong and Macau count); returning to where you came from is not transit.",
    action:
      "Check the onward leg direction in the rules radar before booking: home country → China → home country does not qualify.",
    communityReported: true,
    lastVerified: "2026-11-09",
    officialSourceUrl: "https://www.nia.gov.cn/",
  },
  {
    id: "shanghai-line2-peak-luggage",
    date: "2026-11-05",
    city: "shanghai",
    category: "transit",
    severity: "tip",
    title: "Shanghai Metro Line 2 at 08:00 with a 28-inch suitcase is a bad plan",
    summary:
      "Travellers reported being unable to board Line 2 from Pudong Airport during the morning rush with large luggage; the suburban segment empties only after the city-centre stops.",
    action:
      "At peak hours take the Maglev plus a taxi, or wait until ~09:30 before dragging large cases onto Line 2.",
    redditRef: "1xu7k3v",
    lastVerified: "2026-11-05",
    officialSourceUrl: "https://www.shanghai.gov.cn/",
  },
  {
    id: "nomad-esim-tiktok",
    date: "2026-11-02",
    category: "apps",
    severity: "tip",
    title: "Nomad eSIM: TikTok works at first, then stops after a day",
    summary:
      "The eSIM matrix already flags TikTok access as inconsistent for this plan; a new report matches the same pattern — it works while roaming, then a China-routed profile kicks in.",
    action:
      "If short-video access matters, treat it as a bonus and not a guarantee; keep the app data plan as a backup.",
    redditRef: "1xdki5q",
    lastVerified: "2026-11-02",
    officialSourceUrl: "https://www.nomadesim.com/",
  },
];

/** Feed display order: newest first. */
export const PULSE_CATEGORY_LABELS: Record<PulseCategory, string> = {
  visa: "Visa",
  packing: "Packing",
  payment: "Payments",
  transit: "Transit",
  medical: "Medical",
  tax_refund: "Tax refund",
  apps: "Apps & eSIM",
};

export const PULSE_CATEGORIES = Object.keys(PULSE_CATEGORY_LABELS) as PulseCategory[];

/** GitHub issue form used by the "report an outdated rule" call to action. */
export const PULSE_REPORT_URL =
  "https://github.com/pdd1996/china_travel/issues/new?template=rule-report.yml";

/** Re-exported so UI components can show the library date without importing datasets. */
export { RULE_LIBRARY_LAST_VERIFIED } from "./verified";
