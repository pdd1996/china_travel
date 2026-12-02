/**
 * Rule-fact assertions — the "ruler" of the agent loop (visible set).
 *
 * These are NOT structural tests (those live next to the data as `*.test.ts`
 * in src/data). Each `it` pins a *fact* that a traveller-facing rule depends on,
 * so an agent editing the curated data gets an automatic pass/fail signal.
 *
 * Rules for editing this file:
 *  - a failing assertion means the DATA changed, not the assertion;
 *  - changing an expected value requires a human-approved update with a fresh
 *    official source (CI's diff guard flags any edit under `eval/`).
 */
import { describe, expect, it } from "vitest";
import { COMPLIANCE_ALERTS } from "../../src/data/compliance";
import { PULSE_UPDATES } from "../../src/data/pulse";
import { TAX_REFUND_POLICY } from "../../src/data/taxRefund";
import { DATASET_LAST_VERIFIED } from "../../src/data/verified";
import { VISA_ENTRY_RULES } from "../../src/data/visa";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const HTTPS = /^https:\/\//;

function visaRule(country: string) {
  const rule = VISA_ENTRY_RULES.find((item) => item.passportCountry === country);
  if (!rule) throw new Error(`missing visa rule for ${country}`);
  return rule;
}

describe("tax refund facts", () => {
  it("keeps the 200 RMB threshold and 11% refund rate", () => {
    expect(TAX_REFUND_POLICY.minSpendPerStoreRmb).toBe(200);
    expect(TAX_REFUND_POLICY.refundRatePct).toBe(11);
  });

  it("keeps the 90-day departure window and 28-day instant-refund window", () => {
    expect(TAX_REFUND_POLICY.departureRefundMaxDays).toBe(90);
    expect(TAX_REFUND_POLICY.instantRefundMaxDays).toBe(28);
  });

  it("cites the State Taxation Administration and matches the dataset review date", () => {
    expect(TAX_REFUND_POLICY.officialSourceUrl).toContain("chinatax.gov.cn");
    expect(TAX_REFUND_POLICY.lastVerified).toBe(DATASET_LAST_VERIFIED.taxRefund);
  });
});

describe("visa facts", () => {
  it("keeps the UK on 30-day unilateral visa-free entry", () => {
    expect(visaRule("GB").visaFreeEntryDays).toBe(30);
    expect(visaRule("GB").twovMaxHours).toBe(240);
  });

  it("keeps the US on 240-hour TWOV with no unilateral visa-free entry", () => {
    expect(visaRule("US").visaFreeEntryDays).toBe(0);
    expect(visaRule("US").twovEligible).toBe(true);
    expect(visaRule("US").twovMaxHours).toBe(240);
  });

  it("gives every passport entry an official source and the dataset review date", () => {
    expect(VISA_ENTRY_RULES.length).toBeGreaterThan(0);
    for (const rule of VISA_ENTRY_RULES) {
      expect(rule.officialSourceUrl, `${rule.passportCountry} has no official source`).toMatch(HTTPS);
      expect(rule.lastVerified, `${rule.passportCountry} review date drifted`).toBe(
        DATASET_LAST_VERIFIED.visa
      );
    }
  });
});

describe("compliance facts", () => {
  it("keeps the Beijing drone ban as a blocker rule with an official source", () => {
    const ban = COMPLIANCE_ALERTS.find((alert) => alert.id === "beijing-drone-ban");
    expect(ban, "beijing-drone-ban rule is missing").toBeDefined();
    expect(ban?.severity).toBe("blocker");
    expect(ban?.officialSourceUrl).toMatch(HTTPS);
  });

  it("keeps the domestic-flight power-bank 3C rule", () => {
    const rule = COMPLIANCE_ALERTS.find((alert) => alert.id === "powerbank-3c");
    expect(rule, "powerbank-3c rule is missing").toBeDefined();
    expect(rule?.summary).toContain("3C");
    expect(rule?.officialSourceUrl).toContain("caac.gov.cn");
  });

  it("gives every compliance alert a severity and an official source", () => {
    for (const alert of COMPLIANCE_ALERTS) {
      expect(alert.officialSourceUrl, `${alert.id} has no official source`).toMatch(HTTPS);
      expect(["blocker", "warning", "tip"]).toContain(alert.severity);
    }
  });
});

describe("pulse facts", () => {
  it("keeps every update dated, sourced and review-stamped", () => {
    expect(PULSE_UPDATES.length).toBeGreaterThan(0);
    for (const update of PULSE_UPDATES) {
      expect(update.date, `${update.id} has no date`).toMatch(ISO_DATE);
      expect(update.lastVerified, `${update.id} has no lastVerified`).toMatch(ISO_DATE);
      expect(
        Boolean(update.officialSourceUrl || update.redditRef),
        `${update.id} has neither officialSourceUrl nor redditRef`
      ).toBe(true);
    }
  });

  it("marks community-only reports as communityReported", () => {
    expect(PULSE_UPDATES.filter((update) => update.communityReported).length).toBeGreaterThan(0);
  });
});

describe("rule-freshness bookkeeping", () => {
  it("keeps nine datasets with valid ISO dates", () => {
    const datasets = Object.entries(DATASET_LAST_VERIFIED);
    expect(datasets).toHaveLength(9);
    for (const [dataset, date] of datasets) {
      expect(date, `${dataset} has an invalid date`).toMatch(ISO_DATE);
      expect(Number.isNaN(Date.parse(date)), `${dataset} is unparsable`).toBe(false);
    }
  });
});
