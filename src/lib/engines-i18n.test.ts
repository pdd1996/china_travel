import { describe, expect, it } from "vitest";
import en from "../locales/en.json";
import zhCN from "../locales/zh-CN.json";
import { CITY_LABELS } from "../data/labels";
import {
  EXIT_PORT_ZH,
  HOLIDAY_WINDOW_ZH,
  OVERTRAVEL_ZH,
  SHENZHEN_EXIT_NOTE_ZH,
  VISA_NOTES_ZH,
} from "../data/content-zh";
import type {
  ComplianceCheckInput,
  ItineraryInput,
  TaxRefundInput,
} from "../types/china-travel";
import { ENGINE_COPY_KEYS, createEngineI18n, type EngineI18n } from "./engineI18n";
import { createZhEngineI18n } from "./engineI18nZh";
import { diagnoseItinerary, evaluateComplianceRules, evaluateTaxRefund } from "./engines";

/* -------------------------------------------------------------------------
 * Test fixtures: a tiny i18next-compatible translator over the JSON packs.
 * It throws on a missing key/placeholder so a gap fails loudly instead of
 * silently leaking raw keys into the UI.
 * ----------------------------------------------------------------------- */

type FlatResources = Record<string, string>;

function flatten(value: unknown, prefix = ""): FlatResources {
  const out: FlatResources = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (child !== null && typeof child === "object") {
      Object.assign(out, flatten(child, full));
    } else {
      out[full] = String(child);
    }
  }
  return out;
}

function placeholders(template: string): string[] {
  return [...template.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((match) => match[1]).sort();
}

function makeTranslator(resources: unknown) {
  const flat = flatten(resources);
  return (key: string, params?: Record<string, string | number>): string => {
    const template = flat[key];
    if (template === undefined) {
      throw new Error(`missing translation key: ${key}`);
    }
    return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_match, name: string) => {
      const value = params?.[name];
      if (value === undefined) {
        throw new Error(`missing interpolation param "${name}" for ${key}`);
      }
      return String(value);
    });
  };
}

const enTranslator = makeTranslator(en);
const zhTranslator = makeTranslator(zhCN);

const enI18n: EngineI18n = createEngineI18n(enTranslator, (city) => CITY_LABELS[city]);
const zhI18n: EngineI18n = createZhEngineI18n(zhTranslator);

const CJK = /[\u4e00-\u9fff]/;

const complianceBase: ComplianceCheckInput = {
  passportCountry: "US",
  originRegion: "third_country",
  nextDestinationRegion: "third_country",
  stayDays: 7,
  cities: [],
  transports: [],
  gear: [],
};

const itineraryBase: ItineraryInput = {
  days: 10,
  travelMonth: 4,
  includesChineseHoliday: "none",
  groupType: "solo",
  cities: [],
};

const taxRefundBase: TaxRefundInput = {
  purchaseCity: "shanghai",
  exitPort: "mainland_airport",
  hasPhysicalCreditCard: true,
  wantsInstantRefund: false,
};

/** Inputs that exercise every template branch in the engines. */
const complianceCases: ComplianceCheckInput[] = [
  complianceBase,
  { ...complianceBase, nextDestinationRegion: "same_as_origin" },
  { ...complianceBase, stayDays: 14 },
  { ...complianceBase, passportCountry: "ZZ" },
  { ...complianceBase, passportCountry: "FR", stayDays: 20 },
  { ...complianceBase, passportCountry: "MY" },
  { ...complianceBase, passportCountry: "PH", stayDays: 5 },
  { ...complianceBase, cities: ["beijing"], gear: ["drone"], transports: ["domestic_flight"] },
];

const itineraryCases: ItineraryInput[] = [
  {
    ...itineraryBase,
    cities: [
      "beijing",
      "shanghai",
      "xian",
      "chengdu",
      "chongqing",
      "guilin_yangshuo",
      "shenzhen",
    ],
  },
  {
    ...itineraryBase,
    days: 12,
    cities: ["beijing", "xian", "chengdu", "shanghai", "chongqing"],
  },
  { ...itineraryBase, travelMonth: 2 },
  { ...itineraryBase, travelMonth: 5 },
  { ...itineraryBase, travelMonth: 10 },
  { ...itineraryBase, groupType: "family_baby", travelMonth: 1, cities: ["beijing"] },
  { ...itineraryBase, days: 14, cities: ["yunnan"] },
  { ...itineraryBase, days: 14, cities: ["xian"] },
];

const taxRefundCases: TaxRefundInput[] = [
  taxRefundBase,
  { ...taxRefundBase, exitPort: "other_land" },
  { ...taxRefundBase, exitPort: "shenzhen_to_hk_land_or_rail" },
  { ...taxRefundBase, hasPhysicalCreditCard: false, wantsInstantRefund: true },
  { ...taxRefundBase, wantsInstantRefund: true },
  { ...taxRefundBase, purchaseCity: "beijing" },
];

describe("engine copy i18n contract", () => {
  it("ships every engine template in both language packs with matching placeholders", () => {
    expect(ENGINE_COPY_KEYS).toHaveLength(28);
    const flatEn = flatten(en);
    const flatZh = flatten(zhCN);
    for (const key of ENGINE_COPY_KEYS) {
      expect(flatEn[key], `en.json is missing ${key}`).toBeTruthy();
      expect(flatZh[key], `zh-CN.json is missing ${key}`).toBeTruthy();
      expect(placeholders(flatZh[key]), `placeholder mismatch for ${key}`).toEqual(
        placeholders(flatEn[key])
      );
    }
  });

  it("keeps the English i18n path byte-identical to the canonical English output", () => {
    for (const input of complianceCases) {
      expect(evaluateComplianceRules(input, enI18n)).toEqual(evaluateComplianceRules(input));
    }
    for (const input of itineraryCases) {
      expect(diagnoseItinerary(input, enI18n)).toEqual(diagnoseItinerary(input));
    }
    for (const input of taxRefundCases) {
      expect(evaluateTaxRefund(input, enI18n)).toEqual(evaluateTaxRefund(input));
    }
  });
});

describe("evaluateComplianceRules (zh-CN)", () => {
  it("localises the visa explanation and keeps the curated note Chinese", () => {
    const result = evaluateComplianceRules(complianceBase, zhI18n);
    expect(result.transitVisaEligible).toBe(true);
    expect(result.transitVisaExplanation).toMatch(CJK);
    expect(result.transitVisaExplanation).toContain("TWOV");
    expect(result.transitVisaExplanation).toContain(VISA_NOTES_ZH.US);
    expect(result.transitVisaExplanation).not.toMatch(/visa-free entry for up to/i);
    // Chinese typography: sentences run together without the English space joiner.
    expect(result.transitVisaExplanation).not.toContain("。 ");
  });

  it("localises the runtime policy-window warning near and after expiry", () => {
    const expiring = evaluateComplianceRules(
      { ...complianceBase, passportCountry: "FR", stayDays: 10 },
      zhI18n,
      new Date("2028-12-10T00:00:00Z")
    );
    expect(expiring.transitVisaExplanation).toMatch(CJK);
    expect(expiring.transitVisaExplanation).toContain("2028-12-31");
    expect(expiring.transitVisaExplanation).not.toContain("Heads-up");

    const expired = evaluateComplianceRules(
      { ...complianceBase, passportCountry: "FR", stayDays: 10 },
      zhI18n,
      new Date("2029-01-05T00:00:00Z")
    );
    expect(expired.transitVisaExplanation).toContain("已于北京时间");
    expect(expired.transitVisaExplanation).not.toContain("Heads-up");
  });

  it("localises the round-trip and window-exceeded branches", () => {
    const roundTrip = evaluateComplianceRules(
      { ...complianceBase, nextDestinationRegion: "same_as_origin" },
      zhI18n
    );
    expect(roundTrip.transitVisaExplanation).toMatch(CJK);
    expect(roundTrip.transitVisaExplanation).not.toMatch(/round trips do NOT qualify/i);
    expect(roundTrip.transitVisaExplanation).toContain(VISA_NOTES_ZH.US);

    const tooLong = evaluateComplianceRules({ ...complianceBase, stayDays: 14 }, zhI18n);
    expect(tooLong.transitVisaExplanation).toMatch(CJK);
    expect(tooLong.transitVisaExplanation).not.toMatch(/exceeds the 240-hour/i);
  });

  it("localises the uncurated-passport and non-TWOV branches", () => {
    const unknown = evaluateComplianceRules(
      { ...complianceBase, passportCountry: "ZZ" },
      zhI18n
    );
    expect(unknown.transitVisaExplanation).toContain("ZZ");
    expect(unknown.transitVisaExplanation).toMatch(CJK);
    expect(unknown.transitVisaExplanation).not.toMatch(/No curated entry rule exists/i);

    const philippines = evaluateComplianceRules(
      { ...complianceBase, passportCountry: "PH", stayDays: 5 },
      zhI18n
    );
    expect(philippines.transitVisaExplanation).toMatch(CJK);
    expect(philippines.transitVisaExplanation).toContain(VISA_NOTES_ZH.PH);
  });
});

describe("diagnoseItinerary (zh-CN)", () => {
  it("localises the pace blocker and warning diagnostics", () => {
    const blocker = diagnoseItinerary(itineraryCases[0], zhI18n).diagnostics.find(
      (item) => item.id === "pace-blocker"
    );
    expect(blocker?.title).toMatch(CJK);
    expect(blocker?.reason).toMatch(CJK);
    expect(blocker?.recommendation).toMatch(CJK);
    expect(blocker?.reason).not.toMatch(/packing, not travelling/i);

    const warning = diagnoseItinerary(itineraryCases[1], zhI18n).diagnostics.find(
      (item) => item.id === "pace-warning"
    );
    expect(warning?.title).toMatch(CJK);
    expect(warning?.reason).toMatch(CJK);
  });

  it("localises holiday diagnostics with the Chinese window name and crowd note", () => {
    const holiday = diagnoseItinerary({ ...itineraryBase, travelMonth: 2 }, zhI18n).diagnostics.find(
      (item) => item.id.startsWith("holiday-")
    );
    const windowId = holiday?.id.replace("holiday-", "") ?? "";
    expect(HOLIDAY_WINDOW_ZH[windowId]).toBeDefined();
    expect(holiday?.title).toContain(HOLIDAY_WINDOW_ZH[windowId].name);
    expect(holiday?.reason).toBe(HOLIDAY_WINDOW_ZH[windowId].crowdNote);
    expect(holiday?.recommendation).toMatch(CJK);
    expect(holiday?.title).not.toMatch(/Dates overlap/i);
  });

  it("localises the winter-with-baby diagnostic with Chinese city names", () => {
    const baby = diagnoseItinerary(
      {
        ...itineraryBase,
        groupType: "family_baby",
        travelMonth: 1,
        cities: ["beijing", "harbin"],
      },
      zhI18n
    ).diagnostics.find((item) => item.id === "baby-winter-north");
    expect(baby?.title).toContain("北京、哈尔滨");
    expect(baby?.reason).toMatch(CJK);
    expect(baby?.recommendation).toMatch(CJK);
  });

  it("localises overtourism expectation notes from the data overlays", () => {
    const expectation = diagnoseItinerary(
      { ...itineraryBase, days: 14, cities: ["yunnan"] },
      zhI18n
    ).diagnostics.find((item) => item.id === "expectation-yunnan");
    expect(expectation?.title).toContain("云南");
    expect(expectation?.reason).toBe(OVERTRAVEL_ZH.yunnan?.note);
    expect(expectation?.recommendation).toBe(OVERTRAVEL_ZH.yunnan?.recommendation);
  });

  it("keeps a clean itinerary free of diagnostics in Chinese too", () => {
    const clean = diagnoseItinerary({ ...itineraryBase, days: 14, cities: ["xian"] }, zhI18n);
    expect(clean.feasibilityScore).toBe("green");
    expect(clean.recommendedTemplates.length).toBeGreaterThan(0);
  });
});

describe("evaluateTaxRefund (zh-CN)", () => {
  it("localises steps, the purchase-city label and the exit-port note", () => {
    const result = evaluateTaxRefund(taxRefundBase, zhI18n);
    expect(result.steps.join(" ")).toMatch(CJK);
    expect(result.steps.join(" ")).toContain("上海");
    expect(result.steps).toContain(EXIT_PORT_ZH.mainland_airport.note);
    expect(result.steps.join(" ")).not.toMatch(/Spend at least 200 RMB/i);
  });

  it("localises the unsupported-port blocker and the Shenzhen exit guidance", () => {
    const otherLand = evaluateTaxRefund({ ...taxRefundBase, exitPort: "other_land" }, zhI18n);
    expect(otherLand.eligibleForDepartureRefund).toBe(false);
    expect(otherLand.blockers.join(" ")).toMatch(CJK);
    expect(otherLand.blockers.join(" ")).toContain(EXIT_PORT_ZH.other_land.label);
    expect(otherLand.steps).toContain(EXIT_PORT_ZH.other_land.note);

    const shenzhen = evaluateTaxRefund(
      { ...taxRefundBase, exitPort: "shenzhen_to_hk_land_or_rail" },
      zhI18n
    );
    expect(shenzhen.steps).toContain(SHENZHEN_EXIT_NOTE_ZH);
    expect(shenzhen.steps).toContain(EXIT_PORT_ZH.shenzhen_to_hk_land_or_rail.note);
  });

  it("localises the instant-refund blocker and success step", () => {
    const noCard = evaluateTaxRefund(
      { ...taxRefundBase, hasPhysicalCreditCard: false, wantsInstantRefund: true },
      zhI18n
    );
    expect(noCard.eligibleForInstantRefund).toBe(false);
    expect(noCard.blockers.join(" ")).toMatch(CJK);
    expect(noCard.blockers.join(" ")).not.toMatch(/physical credit card/i);

    const instant = evaluateTaxRefund(
      { ...taxRefundBase, wantsInstantRefund: true },
      zhI18n
    );
    expect(instant.eligibleForInstantRefund).toBe(true);
    expect(instant.steps.join(" ")).toMatch(CJK);
    expect(instant.steps.join(" ")).not.toMatch(/Instant refund pays you at the store/i);
  });
});
