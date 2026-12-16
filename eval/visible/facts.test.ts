/**
 * Rule-fact assertions — the "ruler" of the agent loop (visible set).
 *
 * These are NOT structural tests (those live next to the data as `*.test.ts`
 * in src/data). Each `it` pins a *fact* that a traveller-facing rule depends on,
 * so an agent editing the curated data gets an automatic pass/fail signal.
 *
 * Every assertion that backs a registry entry in `eval/facts.json` is tagged
 * `[fact:<id>]` in its test name; the final `describe` block checks that the
 * registry and the tags stay in sync and that no entry jumps ahead of its
 * dataset's review date. `node scripts/eval-score.mjs` enforces the same
 * coverage from the outside (plus the committed best-so-far baseline).
 *
 * Rules for editing this file:
 *  - a failing assertion means the DATA changed, not the assertion;
 *  - changing an expected value requires a human-approved update with a fresh
 *    official source (CI's diff guard flags any edit under `eval/`, and the
 *    `allow-eval-change` label is the only escape hatch);
 *  - adding a new assertion is allowed, but it must be registered in
 *    `eval/facts.json` and tagged, otherwise `eval:score` fails.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COMPLIANCE_ALERTS } from "../../src/data/compliance";
import { BILINGUAL_CARDS, HOSPITALS } from "../../src/data/emergency";
import { ESIM_OPTIONS } from "../../src/data/esim";
import { CHINESE_HOLIDAY_WINDOWS, ITINERARY_PACE_RULE } from "../../src/data/itinerary";
import { PULSE_UPDATES } from "../../src/data/pulse";
import { NEIGHBORHOODS } from "../../src/data/stay";
import { TAX_REFUND_POLICY } from "../../src/data/taxRefund";
import { ATTRACTION_SOPS, TRANSFER_GUIDES } from "../../src/data/transit";
import { TROUBLESHOOT_NODES, TROUBLESHOOT_ROOTS } from "../../src/data/troubleshoot";
import { DATASET_LAST_VERIFIED } from "../../src/data/verified";
import { VISA_ENTRY_RULES } from "../../src/data/visa";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const HTTPS = /^https:\/\//;
const CJK = /[\u4e00-\u9fff]/;
const FACT_TAG = /\[fact:([a-z0-9._-]+)\]/g;

interface FactMeta {
  id: string;
  dataset: string;
  statement: string;
  expected: unknown;
  officialSourceUrl: string;
  verifiedAt: string;
  severity: string;
  holdout: boolean;
}

const FACT_REGISTRY = JSON.parse(
  readFileSync(new URL("../facts.json", import.meta.url), "utf8")
) as FactMeta[];

function visaRule(country: string) {
  const rule = VISA_ENTRY_RULES.find((item) => item.passportCountry === country);
  if (!rule) throw new Error(`missing visa rule for ${country}`);
  return rule;
}

describe("tax refund facts", () => {
  it("keeps the 200 RMB threshold and 11% refund rate [fact:taxrefund.threshold-200] [fact:taxrefund.rate-11]", () => {
    expect(TAX_REFUND_POLICY.minSpendPerStoreRmb).toBe(200);
    expect(TAX_REFUND_POLICY.refundRatePct).toBe(11);
  });

  it("keeps the 90-day departure window and 28-day instant-refund window [fact:taxrefund.departure-90d] [fact:taxrefund.instant-28d]", () => {
    expect(TAX_REFUND_POLICY.departureRefundMaxDays).toBe(90);
    expect(TAX_REFUND_POLICY.instantRefundMaxDays).toBe(28);
  });

  it("cites the State Taxation Administration and matches the dataset review date [fact:taxrefund.official-source-and-date]", () => {
    expect(TAX_REFUND_POLICY.officialSourceUrl).toContain("chinatax.gov.cn");
    expect(TAX_REFUND_POLICY.lastVerified).toBe(DATASET_LAST_VERIFIED.taxRefund);
  });
});

describe("visa facts", () => {
  it("keeps the UK on 30-day unilateral visa-free entry [fact:visa.gb.visa-free-30d]", () => {
    expect(visaRule("GB").visaFreeEntryDays).toBe(30);
    expect(visaRule("GB").twovMaxHours).toBe(240);
  });

  it("keeps the US on 240-hour TWOV with no unilateral visa-free entry [fact:visa.us.twov-240h]", () => {
    expect(visaRule("US").visaFreeEntryDays).toBe(0);
    expect(visaRule("US").twovEligible).toBe(true);
    expect(visaRule("US").twovMaxHours).toBe(240);
  });

  it("gives every passport entry an official source and the dataset review date [fact:visa.entry-source-and-date]", () => {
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
  it("keeps the Beijing drone ban as a blocker rule with an official source [fact:compliance.beijing-drone-ban]", () => {
    const ban = COMPLIANCE_ALERTS.find((alert) => alert.id === "beijing-drone-ban");
    expect(ban, "beijing-drone-ban rule is missing").toBeDefined();
    expect(ban?.severity).toBe("blocker");
    expect(ban?.officialSourceUrl).toMatch(HTTPS);
  });

  it("keeps the domestic-flight power-bank 3C rule [fact:compliance.powerbank-3c]", () => {
    const rule = COMPLIANCE_ALERTS.find((alert) => alert.id === "powerbank-3c");
    expect(rule, "powerbank-3c rule is missing").toBeDefined();
    expect(rule?.summary).toContain("3C");
    expect(rule?.officialSourceUrl).toContain("caac.gov.cn");
  });

  it("gives every compliance alert a severity and an official source [fact:compliance.rule-metadata]", () => {
    for (const alert of COMPLIANCE_ALERTS) {
      expect(alert.officialSourceUrl, `${alert.id} has no official source`).toMatch(HTTPS);
      expect(["blocker", "warning", "tip"]).toContain(alert.severity);
    }
  });

  it("keeps every compliance alert at least as fresh as the dataset date [fact:compliance.dataset-date-consistency]", () => {
    // Dataset date = last FULL review. Individually re-verified entries may be
    // newer (e.g. the two 2026-11-27 compliance rules) but never older: that is
    // the rule that lets partial refreshes stay honest without bumping the
    // dataset date and creating false freshness.
    for (const alert of COMPLIANCE_ALERTS) {
      expect(alert.lastVerified, `${alert.id} has an invalid date`).toMatch(ISO_DATE);
      expect(
        alert.lastVerified >= DATASET_LAST_VERIFIED.compliance,
        `${alert.id} (${alert.lastVerified}) predates the dataset review (${DATASET_LAST_VERIFIED.compliance})`
      ).toBe(true);
    }
  });
});

describe("pulse facts", () => {
  it("keeps every update dated, sourced and review-stamped [fact:pulse.source-required]", () => {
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

  it("marks community-only reports as communityReported [fact:pulse.community-reported]", () => {
    expect(PULSE_UPDATES.filter((update) => update.communityReported).length).toBeGreaterThan(0);
  });
});

describe("rule-freshness bookkeeping", () => {
  it("keeps nine datasets with valid ISO dates [fact:rules.dataset-dates-9]", () => {
    const datasets = Object.entries(DATASET_LAST_VERIFIED);
    expect(datasets).toHaveLength(9);
    for (const [dataset, date] of datasets) {
      expect(date, `${dataset} has an invalid date`).toMatch(ISO_DATE);
      expect(Number.isNaN(Date.parse(date)), `${dataset} is unparsable`).toBe(false);
    }
  });
});

describe("itinerary facts", () => {
  it("keeps the pace thresholds [fact:itinerary.pace-thresholds]", () => {
    expect(ITINERARY_PACE_RULE.minDaysPerStop).toBe(2.5);
    expect(ITINERARY_PACE_RULE.hardFloorDaysPerStop).toBe(1.5);
    expect(ITINERARY_PACE_RULE.hardFloorDaysPerStop).toBeLessThan(
      ITINERARY_PACE_RULE.minDaysPerStop
    );
  });

  it("keeps six holiday windows pinned to the official State Council schedules [fact:itinerary.holiday-windows]", () => {
    expect(CHINESE_HOLIDAY_WINDOWS).toHaveLength(6);
    for (const window of CHINESE_HOLIDAY_WINDOWS) {
      expect(window.name.length, `${window.id} has no name`).toBeGreaterThan(0);
      expect(window.crowdNote.length, `${window.id} has no crowd note`).toBeGreaterThan(0);
      // Source must be the specific State Council notice, not the gov.cn homepage.
      expect(window.officialSourceUrl, `${window.id} source`).toMatch(
        /^https:\/\/www\.gov\.cn\/zhengce\/content\/\d{6}\/content_\d+\.htm$/
      );
      expect(window.lastVerified, `${window.id} has no review date`).toMatch(ISO_DATE);
      // Both the 2026 and 2027 schedules are published, so no window may stay approximate.
      expect(window.isApproximate, `${window.id} must be official`).toBe(false);
    }
    const byId = new Map(CHINESE_HOLIDAY_WINDOWS.map((window) => [window.id, window]));
    // State Council 2027 notice (2026-11-05): CNY 5–13 Feb (9 days), Labour 1–5 May, National 1–7 Oct.
    expect(byId.get("spring-festival-2027")).toMatchObject({
      startMonth: 2,
      startDay: 5,
      endMonth: 2,
      endDay: 13,
    });
    expect(byId.get("labour-day-2027")).toMatchObject({
      startMonth: 5,
      startDay: 1,
      endMonth: 5,
      endDay: 5,
    });
    expect(byId.get("national-day-2027")).toMatchObject({
      startMonth: 10,
      startDay: 1,
      endMonth: 10,
      endDay: 7,
    });
    // State Council 2026 notice (2025-11-04): CNY ran 15–23 Feb (9 days), not the earlier 15–21 estimate.
    expect(byId.get("spring-festival-2026")).toMatchObject({
      startMonth: 2,
      startDay: 15,
      endMonth: 2,
      endDay: 23,
    });
  });
});

describe("emergency facts", () => {
  it("keeps the nine-hospital international directory [fact:emergency.hospital-directory]", () => {
    expect(HOSPITALS).toHaveLength(9);
    for (const hospital of HOSPITALS) {
      expect(hospital.nameEn.length, `${hospital.id} has no English name`).toBeGreaterThan(0);
      expect(hospital.nameZh.length, `${hospital.id} has no Chinese name`).toBeGreaterThan(0);
      expect(hospital.city.length, `${hospital.id} has no city`).toBeGreaterThan(0);
      expect(
        hospital.estimatedConsultFeeRmb.length,
        `${hospital.id} has no fee estimate`
      ).toBeGreaterThan(0);
    }
  });

  it("keeps eleven bilingual cards with canonical Chinese text [fact:emergency.bilingual-cards]", () => {
    expect(BILINGUAL_CARDS).toHaveLength(11);
    for (const card of BILINGUAL_CARDS) {
      expect(card.englishTitle.length, `${card.id} has no English title`).toBeGreaterThan(0);
      expect(card.chineseText.length, `${card.id} has no Chinese text`).toBeGreaterThan(0);
      expect(card.chineseText, `${card.id} Chinese text is not Chinese`).toMatch(CJK);
    }
  });
});

describe("stay facts", () => {
  it("keeps eleven check-in-aware neighbourhood picks [fact:stay.neighborhoods]", () => {
    expect(NEIGHBORHOODS).toHaveLength(11);
    for (const pick of NEIGHBORHOODS) {
      expect(pick.areaName.length, `${pick.id} has no area name`).toBeGreaterThan(0);
      expect(pick.bestFor.length, `${pick.id} has no audience`).toBeGreaterThan(0);
      expect(pick.foreignerCheckInTip.length, `${pick.id} has no check-in tip`).toBeGreaterThan(0);
    }
  });
});

describe("esim facts", () => {
  it("keeps the five-plan matrix with valid TikTok statuses [fact:esim.plan-matrix]", () => {
    expect(ESIM_OPTIONS).toHaveLength(5);
    for (const option of ESIM_OPTIONS) {
      expect(option.provider.length, `${option.id} has no provider`).toBeGreaterThan(0);
      expect(option.planName.length, `${option.id} has no plan name`).toBeGreaterThan(0);
      expect(option.notes.length, `${option.id} has no notes`).toBeGreaterThan(0);
      expect(["yes", "no", "inconsistent"], `${option.id} TikTok status`).toContain(
        option.tiktokWorks
      );
    }
  });
});

describe("transit facts", () => {
  it("keeps four transfer guides and four attraction SOPs [fact:transit.playbooks]", () => {
    expect(TRANSFER_GUIDES).toHaveLength(4);
    expect(ATTRACTION_SOPS).toHaveLength(4);
    for (const guide of TRANSFER_GUIDES) {
      expect(guide.recommendedBufferMinutes, `${guide.id} has no buffer`).toBeGreaterThan(0);
      expect(guide.steps.length, `${guide.id} has no steps`).toBeGreaterThan(0);
      expect(guide.commonPitfalls.length, `${guide.id} has no pitfalls`).toBeGreaterThan(0);
      expect(guide.lastVerified, `${guide.id} has no review date`).toMatch(ISO_DATE);
    }
    for (const sop of ATTRACTION_SOPS) {
      expect(sop.bookingRule.length, `${sop.id} has no booking rule`).toBeGreaterThan(0);
      expect(sop.proTips.length, `${sop.id} has no pro tips`).toBeGreaterThan(0);
      expect(sop.lastVerified, `${sop.id} has no review date`).toMatch(ISO_DATE);
    }
  });
});

describe("troubleshooter facts", () => {
  it("keeps the 16-node / 5-topic decision tree well-formed [fact:troubleshoot.tree-integrity]", () => {
    expect(TROUBLESHOOT_NODES).toHaveLength(16);
    const topics = Object.keys(TROUBLESHOOT_ROOTS) as Array<keyof typeof TROUBLESHOOT_ROOTS>;
    expect(topics).toHaveLength(5);
    for (const topic of topics) {
      expect(
        TROUBLESHOOT_NODES.some((node) => node.id === TROUBLESHOOT_ROOTS[topic]),
        `root for ${topic} is missing`
      ).toBe(true);
    }
    for (const node of TROUBLESHOOT_NODES) {
      for (const option of node.options ?? []) {
        expect(
          TROUBLESHOOT_NODES.some((candidate) => candidate.id === option.nextNodeId),
          `${node.id} points at missing ${option.nextNodeId}`
        ).toBe(true);
      }
      if (!node.options || node.options.length === 0) {
        expect(node.resolutionSteps?.length ?? 0, `${node.id} leaf has no steps`).toBeGreaterThan(0);
        expect((node.fallbackTip ?? "").length, `${node.id} leaf has no fallback`).toBeGreaterThan(0);
      }
    }
  });
});

describe("fact registry integrity", () => {
  const TAGGED_IDS = (() => {
    const source = readFileSync(new URL("./facts.test.ts", import.meta.url), "utf8");
    return new Set([...source.matchAll(FACT_TAG)].map((match) => match[1]));
  })();

  it("keeps every registered fact covered by a tagged assertion and vice versa", () => {
    const registered = new Set(FACT_REGISTRY.map((fact) => fact.id));
    expect(registered.size).toBe(FACT_REGISTRY.length);

    const missingTags = [...registered].filter((id) => !TAGGED_IDS.has(id));
    expect(missingTags, `facts without a [fact:<id>] test tag: ${missingTags.join(", ")}`).toEqual([]);

    const unknownTags = [...TAGGED_IDS].filter((id) => !registered.has(id));
    expect(unknownTags, `test tags without a facts.json entry: ${unknownTags.join(", ")}`).toEqual([]);
  });

  it("keeps registry metadata valid and never ahead of the matching dataset review", () => {
    const datasets = new Set([...Object.keys(DATASET_LAST_VERIFIED), "pulse", "meta"]);
    for (const fact of FACT_REGISTRY) {
      expect(fact.id, "fact id must be lower-case/dot/dash").toMatch(/^[a-z0-9._-]+$/);
      expect(fact.statement.length, `${fact.id} has no statement`).toBeGreaterThan(0);
      expect(fact.expected, `${fact.id} has no expected value`).toBeDefined();
      expect(datasets.has(fact.dataset), `${fact.id} has an unknown dataset "${fact.dataset}"`).toBe(
        true
      );
      expect(fact.officialSourceUrl, `${fact.id} has no https source`).toMatch(HTTPS);
      expect(fact.verifiedAt, `${fact.id} has an invalid verifiedAt`).toMatch(ISO_DATE);
      expect(["blocker", "high", "medium", "low"], `${fact.id} has an unknown severity`).toContain(
        fact.severity
      );
      expect(typeof fact.holdout, `${fact.id} holdout must be boolean`).toBe("boolean");

      // A fact may be re-verified after the dataset's last full review (per-entry
      // re-check), but never before it — same invariant as the compliance test.
      const datasetDate = DATASET_LAST_VERIFIED[fact.dataset as keyof typeof DATASET_LAST_VERIFIED];
      if (datasetDate) {
        expect(
          fact.verifiedAt >= datasetDate,
          `${fact.id} verifiedAt (${fact.verifiedAt}) predates ${fact.dataset} (${datasetDate})`
        ).toBe(true);
      }
    }
  });
});
