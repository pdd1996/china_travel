import { describe, expect, it } from "vitest";
import { COMPLIANCE_ALERTS, PASSPORT_SCENARIOS } from "./compliance";
import {
  ESIM_ZH,
  FAQ_ZH,
  PASSPORT_SCENARIOS_ZH,
  PULSE_ZH,
  RULE_CARD_ZH,
  TROUBLESHOOT_ZH,
} from "./content-zh";
import { ESIM_OPTIONS } from "./esim";
import { FAQ_ENTRIES } from "./faq";
import { PULSE_UPDATES } from "./pulse";
import { TROUBLESHOOT_NODES } from "./troubleshoot";

describe("Chinese content overlays (phase 3a/3b)", () => {
  it("covers every compliance rule card with non-empty copy and no orphan ids", () => {
    expect(Object.keys(RULE_CARD_ZH).sort()).toEqual(
      COMPLIANCE_ALERTS.map((alert) => alert.id).sort()
    );
    for (const alert of COMPLIANCE_ALERTS) {
      const copy = RULE_CARD_ZH[alert.id];
      expect(copy.title.length).toBeGreaterThan(0);
      expect(copy.summary.length).toBeGreaterThan(0);
      expect(copy.actionRequired.length).toBeGreaterThan(0);
      // English source must stay canonical for engines and crawlers.
      expect(alert.title).not.toBe(copy.title);
    }
  });

  it("covers every pulse entry with non-empty copy", () => {
    expect(Object.keys(PULSE_ZH).sort()).toEqual(
      PULSE_UPDATES.map((update) => update.id).sort()
    );
    for (const update of PULSE_UPDATES) {
      const copy = PULSE_ZH[update.id];
      expect(copy.title.length).toBeGreaterThan(0);
      expect(copy.summary.length).toBeGreaterThan(0);
      expect(copy.action.length).toBeGreaterThan(0);
    }
  });

  it("covers every FAQ entry and keeps detail-list parity", () => {
    expect(Object.keys(FAQ_ZH).sort()).toEqual(FAQ_ENTRIES.map((entry) => entry.id).sort());
    for (const entry of FAQ_ENTRIES) {
      const copy = FAQ_ZH[entry.id];
      expect(copy.question.length).toBeGreaterThan(0);
      expect(copy.answer.length).toBeGreaterThan(0);
      expect(copy.details).toHaveLength(entry.details.length);
      if (entry.action) {
        expect(copy.action?.length ?? 0).toBeGreaterThan(0);
      }
    }
  });

  it("covers every troubleshooter node with option/step parity", () => {
    expect(Object.keys(TROUBLESHOOT_ZH).sort()).toEqual(
      TROUBLESHOOT_NODES.map((node) => node.id).sort()
    );
    for (const node of TROUBLESHOOT_NODES) {
      const copy = TROUBLESHOOT_ZH[node.id];
      expect(copy.questionOrTitle.length).toBeGreaterThan(0);
      if (node.options) {
        expect(copy.options).toHaveLength(node.options.length);
        for (const label of copy.options ?? []) expect(label.length).toBeGreaterThan(0);
      }
      if (node.resolutionSteps) {
        expect(copy.resolutionSteps).toHaveLength(node.resolutionSteps.length);
        for (const step of copy.resolutionSteps ?? []) expect(step.length).toBeGreaterThan(0);
      }
      if (node.fallbackTip) {
        expect(copy.fallbackTip?.length ?? 0).toBeGreaterThan(0);
      }
    }
  });

  it("covers every eSIM plan and keeps the passport checklist parity", () => {
    expect(Object.keys(ESIM_ZH).sort()).toEqual(ESIM_OPTIONS.map((option) => option.id).sort());
    for (const option of ESIM_OPTIONS) {
      expect(ESIM_ZH[option.id].planName.length).toBeGreaterThan(0);
      expect(ESIM_ZH[option.id].notes.length).toBeGreaterThan(0);
    }
    expect(PASSPORT_SCENARIOS_ZH.mustCarryOriginal).toHaveLength(
      PASSPORT_SCENARIOS.mustCarryOriginal.length
    );
    expect(PASSPORT_SCENARIOS_ZH.photoUsuallySuffices).toHaveLength(
      PASSPORT_SCENARIOS.photoUsuallySuffices.length
    );
  });

  it("keeps overlay copy distinct from the English source (not a copy-paste)", () => {
    expect(FAQ_ZH["tap-water"].question).toContain("自来水");
    expect(PULSE_ZH["tax-refund-threshold-200"].title).toContain("200 元");
    expect(RULE_CARD_ZH["beijing-drone-ban"].title).toContain("无人机");
    expect(TROUBLESHOOT_ZH["alipay-root"].questionOrTitle).toContain("支付宝");
    expect(ESIM_ZH["airalo-china"].notes).toContain("Google");
  });
});
