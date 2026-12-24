import type { ComplianceAlert } from "../types/china-travel";
import { DATASET_LAST_VERIFIED } from "./verified";

const VERIFIED = DATASET_LAST_VERIFIED.compliance;

/**
 * P0-1 compliance / packing rules.
 * Each rule carries an optional declarative `trigger`; the engine only intersects
 * string arrays, so adding a rule never requires touching engine code.
 */
export const COMPLIANCE_ALERTS: ComplianceAlert[] = [
  {
    id: "beijing-drone-ban",
    category: "packing",
    severity: "blocker",
    title: "Do NOT bring a drone into Beijing (possession, storage and transit are banned too)",
    summary:
      "Beijing's revised drone regulation, effective 2026-11-15, makes the whole city a controlled area: flying, holding/storing drones and their core parts, and transporting or carrying them into Beijing are all prohibited. Police confirm it applies to transit passengers passing through Beijing and to every mode (self-driving, rail, coach, courier). Individuals face confiscation plus 500–5,000 RMB for holding, storing or transporting a drone, and 1,000–10,000 RMB for flying one.",
    actionRequired:
      "Leave the drone in storage at a hotel in another city (e.g. Shanghai), or ship it ahead avoiding Beijing entirely. A Beijing transit or layover is not a loophole — do not test your luck at security.",
    lastVerified: "2026-12-15",
    redditRef: "1xf3qf7 / 1xc0xzk",
    officialSourceUrl:
      "https://www.bjrd.gov.cn/rdzl/dfxfgk/dfxfg/202609/t20260913_4861613.html",
    trigger: { citiesAny: ["beijing"], gearAny: ["drone"] },
  },
  {
    id: "powerbank-3c",
    category: "packing",
    severity: "warning",
    title: "Domestic flights require a clear 3C mark on power banks (since 2025-06-28)",
    summary:
      "Since 2025-06-28, passengers on domestic (境内) flights may not carry power banks without a 3C mark, with an unclear mark, or from a recalled batch. Capacity limits: ≤100Wh no approval, 100–160Wh with airline approval and max 2 units, >160Wh prohibited; carry-on only. Pending update: CAAC's 2026-12-11 draft (not yet in force; comments close 2026-12-24) would also cover international/regional flights departing the mainland, ban in-flight use, and require mainland-purchased power banks to meet the new standard GB 47372-2026 from a date in 2027.",
    actionRequired:
      "Check the printed 3C mark and capacity label before flying, or buy a 3C-certified unit after landing. Keep power banks in your cabin bag, never in checked luggage. Under today's rule the 3C requirement is scoped to domestic flights — check your airline for international legs. For 2027 travel, watch for the final CAAC rule and prefer a power bank certified to GB 47372-2026 once available.",
    lastVerified: "2026-12-24",
    redditRef: "1xcamb4",
    // CAAC redesigned caac.gov.cn in Dec 2026 and retired the 2025-06-26 article URL
    // (verified 404 on 2026-12-24); the regulator homepage is the durable entry point,
    // while the 2026-12-11 draft page and a CAAC-newspaper reprint are tracked in eval/sources.json.
    officialSourceUrl: "https://www.caac.gov.cn/",
    trigger: {
      transportsAny: ["domestic_flight"],
      gearAny: ["powerbank_no_3c"],
    },
  },
  {
    id: "drone-battery-flight",
    category: "packing",
    severity: "warning",
    title: "Drone batteries must travel in the cabin, not in checked bags",
    summary:
      "Spare lithium batteries for drones are treated like power banks: capacity limits apply and they must be carried in the cabin. Some airlines also ask for the drone's model and serial number.",
    actionRequired:
      "Keep all spare drone batteries in your carry-on, discharge to ~30% for storage, and check your airline's lithium battery policy before departure.",
    lastVerified: VERIFIED,
    redditRef: "1xf3qf7",
    officialSourceUrl: "https://www.caac.gov.cn/",
    trigger: { gearAny: ["drone"], transportsAny: ["domestic_flight"] },
  },
  {
    id: "pek-airchina-5kg",
    category: "baggage",
    severity: "warning",
    title: "Air China 5kg carry-on limit at Beijing Capital (PEK)",
    summary:
      "Air China lists a strict 5kg carry-on weight limit on certain economy fares out of PEK, and gate agents do weigh bags. People report being forced to check or pay at the gate.",
    actionRequired:
      "Weigh your cabin bag before check-in and keep a single under-5kg bag within arm's reach. If you are over, move heavy items into checked luggage before the gate.",
    lastVerified: VERIFIED,
    redditRef: "1xca78i",
    officialSourceUrl: "https://www.airchina.com.cn/",
    trigger: { citiesAny: ["beijing"], transportsAny: ["domestic_flight"] },
  },
  {
    id: "hsr-luggage-130cm",
    category: "baggage",
    severity: "tip",
    title: "High-speed rail 130cm luggage guideline vs. 158cm suitcases",
    summary:
      "Official railway rules list 130cm (L+W+H) and 20kg per adult, but standard 28-inch (158cm) suitcases are rarely stopped at station gates. The practical issue is the luggage rack, not the gate.",
    actionRequired:
      "Board early and use the dedicated luggage rack at the end of the carriage; overhead shelves will not fit a 158cm case. Keep valuables in your seat-side bag.",
    lastVerified: VERIFIED,
    redditRef: "1xdlcxd / 1xe2xyk",
    officialSourceUrl: "https://www.12306.cn/",
    trigger: {
      transportsAny: ["high_speed_rail"],
      gearAny: ["oversized_luggage_158cm"],
    },
  },
  {
    id: "hk-west-kowloon-oversize",
    category: "baggage",
    severity: "tip",
    title: "Oversized suitcases on the Hong Kong → West Kowloon high-speed train",
    summary:
      "The cross-border HSR segment applies the same 130cm guideline, and West Kowloon immigration queues make an oversized bag more painful than on domestic lines.",
    actionRequired:
      "Allow extra time at West Kowloon for immigration and put the case in the carriage-end rack immediately after boarding.",
    lastVerified: VERIFIED,
    redditRef: "1xe2xyk",
    officialSourceUrl: "https://www.12306.cn/",
    trigger: {
      transportsAny: ["cross_border_hk"],
      gearAny: ["oversized_luggage_158cm"],
    },
  },
  {
    id: "nicotine-pouches-beijing",
    category: "packing",
    severity: "warning",
    title: "Nicotine pouches / e-cigarettes into Beijing: check before you carry",
    summary:
      "Travellers report customs questions about nicotine pouches and e-cigarette liquid. Personal-use quantities are generally tolerated, but postal and in-city rules differ from the airport arrival rules.",
    actionRequired:
      "Carry only small personal-use quantities in the original packaging, keep them in your carry-on, and avoid bringing larger reserves into Beijing.",
    lastVerified: VERIFIED,
    redditRef: "1xdg994",
    officialSourceUrl: "https://www.customs.gov.cn/",
    trigger: { gearAny: ["nicotine_pouches"], citiesAny: ["beijing"] },
  },
  {
    id: "passport-original-always",
    category: "passport",
    severity: "tip",
    title: "Your passport IS your ticket: carry the original, not a photo",
    summary:
      "High-speed rail boarding, hotel registration, museum and Great Wall ticket checks, tax-refund counters and some Tiananmen/Beijing checkpoint inspections all scan the physical passport. A phone photo only works for casual dining and shopping.",
    actionRequired:
      "Carry the physical passport in a zipped pocket whenever you leave your hotel. A photo copy is useful as a backup, never as the primary document.",
    lastVerified: VERIFIED,
    redditRef: "1xd00xf (117 comments)",
    officialSourceUrl: "https://www.nia.gov.cn/",
  },
  {
    id: "arrival-card-lost-passport",
    category: "visa",
    severity: "tip",
    title: "Arrival card: answering 'lost/stolen passport before' is usually fine",
    summary:
      "The arrival card asks whether you previously lost or had a passport stolen. Reporting a genuinely lost passport (e.g. in a flood) does not, by itself, block entry — officers may simply ask a follow-up question.",
    actionRequired:
      "Answer truthfully and keep old passport numbers / police reports on your phone in case the officer asks. Do not hide the previous loss.",
    lastVerified: VERIFIED,
    redditRef: "1xelfwl",
    officialSourceUrl: "https://www.nia.gov.cn/",
  },
];

/** Passport usage cheat-sheet returned by `evaluateComplianceRules()`. */
export const PASSPORT_SCENARIOS = {
  mustCarryOriginal: [
    "High-speed rail boarding and station security (the passport is your ticket)",
    "Hotel check-in registration (all hotels must register foreign guests)",
    "Major attractions and museums (Forbidden City, Great Wall, Furong Town, etc.)",
    "Tiananmen Square checkpoints and occasional Beijing subway ID checks",
    "Tax-free shopping counters and airport departure tax-refund verification",
    "Domestic flight check-in (passport is the accepted ID for foreign travellers)",
  ],
  photoUsuallySuffices: [
    "Casual dining, bars and street food stalls",
    "Shopping malls (unless you are claiming a tax refund)",
    "City metro rides outside special security zones",
    "Buying a SIM/eSIM or topping up a transit card",
  ],
};
