import { describe, expect, it } from "vitest";
import {
  diagnoseItinerary,
  evaluateComplianceRules,
  evaluateTaxRefund,
  getTroubleshootNode,
  getTroubleshootRootNode,
} from "./engines";
import type {
  ComplianceCheckInput,
  ItineraryInput,
  TaxRefundInput,
} from "../types/china-travel";

const baseCompliance: ComplianceCheckInput = {
  passportCountry: "US",
  originRegion: "third_country",
  nextDestinationRegion: "third_country",
  stayDays: 7,
  cities: [],
  transports: [],
  gear: [],
};

const baseItinerary: ItineraryInput = {
  days: 10,
  travelMonth: 4,
  includesChineseHoliday: "none",
  groupType: "solo",
  cities: [],
};

const baseTaxRefund: TaxRefundInput = {
  purchaseCity: "shanghai",
  exitPort: "mainland_airport",
  hasPhysicalCreditCard: true,
  wantsInstantRefund: false,
};

describe("evaluateComplianceRules", () => {
  it("accepts a US passport with a third-country onward leg inside 10 days", () => {
    const result = evaluateComplianceRules(baseCompliance);
    expect(result.transitVisaEligible).toBe(true);
    expect(result.transitVisaExplanation).toContain("TWOV");
  });

  it("rejects a round trip that returns to the same country", () => {
    const result = evaluateComplianceRules({
      ...baseCompliance,
      nextDestinationRegion: "same_as_origin",
    });
    expect(result.transitVisaEligible).toBe(false);
    expect(result.transitVisaExplanation).toMatch(/round trip/i);
  });

  it("rejects stays beyond the 240-hour window", () => {
    const result = evaluateComplianceRules({ ...baseCompliance, stayDays: 14 });
    expect(result.transitVisaEligible).toBe(false);
    expect(result.transitVisaExplanation).toMatch(/exceeds/i);
  });

  it("applies visa-free entry for a curated passport on the list", () => {
    const result = evaluateComplianceRules({
      ...baseCompliance,
      passportCountry: "FR",
      stayDays: 20,
    });
    expect(result.transitVisaEligible).toBe(true);
    expect(result.transitVisaExplanation).toMatch(/visa-free/i);
  });

  it("falls back to 'verify manually' for an uncurated passport", () => {
    const result = evaluateComplianceRules({ ...baseCompliance, passportCountry: "ZZ" });
    expect(result.transitVisaEligible).toBe(false);
    expect(result.transitVisaExplanation).toContain("ZZ");
  });

  it("blocks drones carried into Beijing", () => {
    const result = evaluateComplianceRules({
      ...baseCompliance,
      cities: ["beijing"],
      gear: ["drone"],
    });
    const alert = result.alerts.find((item) => item.id === "beijing-drone-ban");
    expect(alert?.severity).toBe("blocker");
    expect(alert?.officialSourceUrl).toMatch(/^https:\/\//);
  });

  it("ranks blockers first and always includes the passport rule", () => {
    const result = evaluateComplianceRules({
      ...baseCompliance,
      cities: ["beijing"],
      gear: ["drone", "powerbank_no_3c"],
      transports: ["domestic_flight"],
    });
    expect(result.alerts[0]?.severity).toBe("blocker");
    expect(result.alerts.some((item) => item.id === "passport-original-always")).toBe(true);
    expect(result.passportChecklist.mustCarryOriginal.length).toBeGreaterThan(0);
  });

  it("does not trigger the 3C power-bank rule on a rail-only trip", () => {
    const result = evaluateComplianceRules({
      ...baseCompliance,
      gear: ["powerbank_no_3c"],
      transports: ["high_speed_rail"],
    });
    expect(result.alerts.some((item) => item.id === "powerbank-3c")).toBe(false);
  });

  it("warns when a passport's visa-free policy window is about to close", () => {
    const result = evaluateComplianceRules(
      { ...baseCompliance, passportCountry: "FR", stayDays: 10 },
      undefined,
      new Date("2028-12-10T00:00:00Z")
    );
    expect(result.transitVisaExplanation).toContain("2028-12-31");
    expect(result.transitVisaExplanation).toContain("21 days");
    expect(result.transitVisaExplanation).toMatch(/Verify an extension/);
  });

  it("warns after the policy window closed without changing curated eligibility facts", () => {
    const result = evaluateComplianceRules(
      { ...baseCompliance, passportCountry: "FR", stayDays: 10 },
      undefined,
      new Date("2029-01-05T00:00:00Z")
    );
    expect(result.transitVisaExplanation).toContain("closed on 2028-12-31");
    // The curated data still carries 30 days until a human updates it.
    expect(result.transitVisaEligible).toBe(true);
  });

  it("does not show the policy-window warning for an unaffected passport or an open window", () => {
    const unaffected = evaluateComplianceRules(
      { ...baseCompliance, passportCountry: "US" },
      undefined,
      new Date("2028-12-10T00:00:00Z")
    );
    expect(unaffected.transitVisaExplanation).not.toMatch(/Heads-up/);

    const stillOpen = evaluateComplianceRules(
      { ...baseCompliance, passportCountry: "FR", stayDays: 10 },
      undefined,
      new Date("2028-01-01T00:00:00Z")
    );
    // The curated note still mentions the 2028 window date; the runtime warning
    // must not be added while the window is open.
    expect(stillOpen.transitVisaExplanation).not.toMatch(/Heads-up/);
  });
});

describe("diagnoseItinerary", () => {
  it("flags an over-packed itinerary as a blocker", () => {
    const result = diagnoseItinerary({
      ...baseItinerary,
      days: 10,
      cities: ["beijing", "shanghai", "xian", "chengdu", "chongqing", "guilin_yangshuo", "shenzhen"],
    });
    expect(result.feasibilityScore).toBe("red");
    expect(result.diagnostics.some((item) => item.id === "pace-blocker")).toBe(true);
  });

  it("warns about a moderately aggressive pace", () => {
    const result = diagnoseItinerary({
      ...baseItinerary,
      days: 12,
      cities: ["beijing", "xian", "chengdu", "shanghai", "chongqing"],
    });
    expect(result.diagnostics.some((item) => item.id === "pace-warning")).toBe(true);
  });

  it("flags dates that overlap a Chinese holiday window", () => {
    const result = diagnoseItinerary({ ...baseItinerary, travelMonth: 2 });
    const holiday = result.diagnostics.find((item) => item.id.startsWith("holiday-"));
    expect(holiday?.severity).toBe("blocker");
    expect(holiday?.officialSourceUrl).toBeTruthy();
    expect(result.feasibilityScore).toBe("red");
  });

  it("warns when a winter trip with a baby includes northern cities", () => {
    const result = diagnoseItinerary({
      ...baseItinerary,
      groupType: "family_baby",
      travelMonth: 1,
      cities: ["beijing"],
    });
    expect(result.diagnostics.some((item) => item.id === "baby-winter-north")).toBe(true);
  });

  it("surfaces overtourism expectation notes for the selected cities", () => {
    const result = diagnoseItinerary({ ...baseItinerary, days: 14, cities: ["yunnan"] });
    const note = result.diagnostics.find((item) => item.id === "expectation-yunnan");
    expect(note?.severity).toBe("warning");
  });

  it("returns green plus templates for a calm single-city trip", () => {
    const result = diagnoseItinerary({ ...baseItinerary, days: 14, cities: ["xian"] });
    expect(result.feasibilityScore).toBe("green");
    expect(result.diagnostics).toHaveLength(1);
    expect(result.recommendedTemplates.length).toBeGreaterThan(0);
  });

  it("recommends family-friendly templates for a baby trip", () => {
    const result = diagnoseItinerary({
      ...baseItinerary,
      days: 14,
      groupType: "family_baby",
      cities: ["guangzhou"],
    });
    expect(result.recommendedTemplates.some((item) => item.id === "warm-south-family-14d")).toBe(
      true
    );
  });
});

describe("troubleshooter", () => {
  it("exposes a root node with options for every topic", () => {
    const root = getTroubleshootRootNode("alipay");
    expect(root?.id).toBe("alipay-root");
    expect(root?.options?.length).toBeGreaterThan(0);
  });

  it("resolves leaf nodes with executable steps and a fallback", () => {
    const leaf = getTroubleshootNode("alipay-captcha");
    expect(leaf?.resolutionSteps?.length).toBeGreaterThan(0);
    expect(leaf?.fallbackTip).toBeTruthy();
    expect(leaf?.options).toBeUndefined();
  });

  it("returns undefined for unknown node ids", () => {
    expect(getTroubleshootNode("does-not-exist")).toBeUndefined();
  });

  it("points every decision option at an existing node", () => {
    for (const topic of ["alipay", "wechat", "esim", "bikes_and_lockers"] as const) {
      const root = getTroubleshootRootNode(topic);
      for (const option of root?.options ?? []) {
        expect(getTroubleshootNode(option.nextNodeId)).toBeDefined();
      }
    }
  });
});

describe("evaluateTaxRefund", () => {
  it("blocks an instant refund without a physical credit card", () => {
    const result = evaluateTaxRefund({
      ...baseTaxRefund,
      hasPhysicalCreditCard: false,
      wantsInstantRefund: true,
    });
    expect(result.eligibleForInstantRefund).toBe(false);
    expect(result.blockers.join(" ")).toMatch(/physical credit card/i);
  });

  it("allows an instant refund with a physical card", () => {
    const result = evaluateTaxRefund({
      ...baseTaxRefund,
      hasPhysicalCreditCard: true,
      wantsInstantRefund: true,
    });
    expect(result.eligibleForInstantRefund).toBe(true);
    expect(result.steps.join(" ")).toContain("28 days");
  });

  it("rejects refund verification at unsupported land ports", () => {
    const result = evaluateTaxRefund({ ...baseTaxRefund, exitPort: "other_land" });
    expect(result.eligibleForDepartureRefund).toBe(false);
    expect(result.blockers.length).toBeGreaterThan(0);
  });

  it("guides the Shenzhen → Hong Kong exit path explicitly", () => {
    const result = evaluateTaxRefund({
      ...baseTaxRefund,
      exitPort: "shenzhen_to_hk_land_or_rail",
    });
    expect(result.eligibleForDepartureRefund).toBe(true);
    expect(result.steps.join(" ")).toMatch(/Shenzhen/);
  });
});
