import { describe, expect, it } from "vitest";
import { COMPLIANCE_ALERTS } from "./compliance";
import { FAQ_ZH, PULSE_ZH, RULE_CARD_ZH } from "./content-zh";
import { FAQ_ENTRIES } from "./faq";
import { PULSE_UPDATES } from "./pulse";

describe("Chinese content overlays (phase 3a)", () => {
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

  it("keeps overlay copy distinct from the English source (not a copy-paste)", () => {
    expect(FAQ_ZH["tap-water"].question).toContain("自来水");
    expect(PULSE_ZH["tax-refund-threshold-200"].title).toContain("200 元");
    expect(RULE_CARD_ZH["beijing-drone-ban"].title).toContain("无人机");
  });
});
