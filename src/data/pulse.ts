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
    id: "itinerary-2027-holidays-official",
    date: "2026-12-16",
    category: "itinerary",
    severity: "tip",
    title: "2027 holiday schedule is official: CNY 5–13 Feb, Labour Day 1–5 May, National Day 1–7 Oct",
    summary:
      "The State Council published the 2027 holiday schedule on 2026-11-05: Spring Festival runs 5–13 February (9 days; make-up workdays 31 January and 14 February; CNY day is 6 February), Labour Day 1–5 May (8 May make-up workday) and National Day 1–7 October (make-up workdays 26 September and 9 October). All six holiday windows in the itinerary checker — including the 2026 ones — now use official dates and are no longer marked approximate; the 2026 Spring Festival window was corrected to 15–23 February.",
    action:
      "Before booking early-February, early-May or early-October 2027 trips, plan around the official windows — CNY 5–13 Feb, Labour Day 1–5 May, National Day 1–7 Oct — or secure trains and hotels early.",
    lastVerified: "2026-12-16",
    officialSourceUrl: "https://www.gov.cn/zhengce/content/202611/content_7085101.htm",
  },
  {
    id: "compliance-full-review-2026-12",
    date: "2026-12-15",
    category: "packing",
    severity: "tip",
    title: "All nine compliance & packing rules re-checked; Beijing drone fines split clarified",
    summary:
      "Full re-check of every compliance rule against official sources. Beijing's drone regulation (revised 2026-09-11, effective 2026-11-15) again confirms the city-wide ban on flying, holding/storing and transporting drones; penalties are confiscation plus 500–5,000 RMB for holding/storing/transporting, and 1,000–10,000 RMB for flying. CAAC's 2025-06-26 notice (3C-marked power banks on domestic flights from 2025-06-28) is unchanged; the HSR 130cm/20kg limit, Air China 5kg report, nicotine-pouch caution and passport-original advice remain as previously verified.",
    action:
      "No packing changes: leave drones out of Beijing, bring only clearly 3C-marked power banks on domestic flights (carry-on, ≤100Wh), and carry your physical passport.",
    lastVerified: "2026-12-15",
    officialSourceUrl:
      "https://www.bjrd.gov.cn/rdzl/dfxfgk/dfxfg/202609/t20260913_4861613.html",
  },
  {
    id: "visa-free-window-extension-2028",
    date: "2026-12-10",
    category: "visa",
    severity: "tip",
    title: "30-day unilateral visa-free entry extended to 2028-12-31 for 49 of 50 countries",
    summary:
      "MFA's 2026-12-01 notice extends the unilateral visa-free policy for 49 of the 50 listed countries to 2028-12-31 24:00: ordinary-passport holders can enter for business, tourism, family visits, exchanges or transit for up to 30 days without a visa. Brunei remains open-ended, and the notice attaches the authoritative 49-country list — check it for countries such as Russia that previously had a separate window.",
    action:
      "For trips before 2028-12-31 no visa is needed for listed countries if you stay 30 days or less; still check the official 49-country list before booking. The 240-hour TWOV route is unchanged.",
    lastVerified: "2026-12-10",
    officialSourceUrl:
      "https://www.mfa.gov.cn/wjbzwfwpt/kzx/tzgg/202612/t20261201_12070696.html",
  },
  {
    id: "powerbank-rule-draft-2026",
    date: "2026-12-11",
    category: "packing",
    severity: "tip",
    title: "CAAC proposes tighter powerbank rules: 3C + new GB standard, 2-unit cap, no in-flight use",
    summary:
      "CAAC opened a consultation on a draft rule (2026-12-11, comments close 2026-12-24) that would replace the 2025 notice: no power banks without CCC marking, with unclear marking, recalled batches, or brands whose CCC certificates were all revoked — on domestic flights AND international/regional flights departing mainland China; max 2 per passenger; no in-flight use (units with a switch must stay switched off); no leaking, swollen or damaged units; and, from a date in 2027, all mainland-purchased power banks must meet the new standard GB 47372-2026. The effective date is not yet fixed and CAAC says a reasonable transition period will be allowed. The current 3C rule (domestic flights, since 2025-06-28) still applies until the final rule is published.",
    action:
      "For trips now, carry only a clearly 3C-marked power bank ≤100Wh in your cabin bag and never use it in flight. For 2027 trips, check the final CAAC rule before flying and prefer a power bank certified to GB 47372-2026 once available.",
    lastVerified: "2026-12-24",
    officialSourceUrl:
      "https://www.caac.gov.cn/hdjl/yjzj/art/2026/art_04d42ebbfd6f4764bc4488deee9f4921.html",
  },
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
    title: "Instant tax refund failed without a card that can hold the pre-authorisation",
    summary:
      "A shopper who only had a foreign card bound to Alipay/WeChat could not complete the instant-refund pre-authorisation. Official rules require a credit-card pre-authorisation hold; cards that exist only inside a wallet often cannot act as the guarantee — confirm with the store before relying on instant refund.",
    action:
      "Carry a physical Visa/Mastercard that can be pre-authorised, or use the standard departure refund route at the airport instead of instant refund.",
    redditRef: "1xd00xf",
    lastVerified: "2026-11-16",
    officialSourceUrl: "https://fgk.chinatax.gov.cn/zcfgk/c100012/c5240071/content.html",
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
  {
    id: "beijing-drone-regulation-2026",
    date: "2026-11-27",
    city: "beijing",
    category: "packing",
    severity: "blocker",
    title: "Beijing drone rules tightened: possession, storage and transit are now banned",
    summary:
      "The revised Beijing drone regulation took effect on 2026-11-15: the whole municipality is a controlled area, and holding/storing drones or their core parts — as well as transporting or carrying them into Beijing — is prohibited, not just flying. Police confirmed it also applies to transit passengers passing through Beijing and to all transport modes. Penalty: confiscation plus 500–5,000 RMB for holding/storing/transporting, and 1,000–10,000 RMB for flying.",
    action:
      "Do not bring a drone into or through Beijing. Store it in another city, ship it around Beijing, or leave it at home if Beijing is anywhere on the route.",
    redditRef: "1xf3qf7 / 1xc0xzk",
    lastVerified: "2026-11-27",
    officialSourceUrl:
      "https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202611/t20261127_4959180.html",
  },
  {
    id: "twov-57-countries",
    date: "2026-11-27",
    category: "visa",
    severity: "tip",
    title: "240-hour transit list is now 57 countries / 65 ports — Malaysia and Thailand are not on it",
    summary:
      "NIA's updated policy page (2026-08-20) confirms the 240-hour transit visa-free programme now covers 57 countries via 65 open ports in 24 provinces. Notable gaps: Malaysia and Thailand have mutual visa-exemption for 30 days but are NOT on the TWOV list, so a long China transit cannot rely on TWOV.",
    action:
      "Check your passport on the official 57-country list before planning a TWOV itinerary, and confirm the arrival port is one of the 65 designated ports.",
    lastVerified: "2026-11-27",
    officialSourceUrl: "https://www.nia.gov.cn/n741440/n741577/c1731205/content.html",
  },
  {
    id: "tax-refund-threshold-200",
    date: "2026-11-27",
    category: "tax_refund",
    severity: "tip",
    title: "Tax-refund threshold cut to 200 RMB; instant refunds now allow 28 days",
    summary:
      "The 2025 refund rules lowered the minimum spend to 200 RMB per store per day (from 500 RMB) while keeping the 11% refund rate, a 90-day departure window and credit-card pre-authorisation for instant refunds. The 2026 instant-refund 2.0 rules unify the on-the-spot refund window at 28 days and widen port/online recognition.",
    action:
      "Ask the shop for the tax-free form before paying, keep the physical passport and fapiao, and if you use instant refund, leave mainland China within 28 days through a designated refund port.",
    lastVerified: "2026-11-27",
    officialSourceUrl: "https://fgk.chinatax.gov.cn/zcfgk/c100012/c5240071/content.html",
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
  itinerary: "Itinerary & holidays",
  apps: "Apps & eSIM",
};

export const PULSE_CATEGORIES = Object.keys(PULSE_CATEGORY_LABELS) as PulseCategory[];

/** GitHub issue form used by the "report an outdated rule" call to action. */
export const PULSE_REPORT_URL =
  "https://github.com/pdd1996/china_travel/issues/new?template=rule-report.yml";

/** Re-exported so UI components can show the library date without importing datasets. */
export { RULE_LIBRARY_LAST_VERIFIED } from "./verified";
