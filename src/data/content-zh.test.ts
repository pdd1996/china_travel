import { describe, expect, it } from "vitest";
import { COMPLIANCE_ALERTS, PASSPORT_SCENARIOS } from "./compliance";
import {
  ATTRACTION_SOP_ZH,
  BILINGUAL_CARD_ZH,
  ESIM_ZH,
  EXIT_PORT_ZH,
  FAQ_ZH,
  HOLIDAY_WINDOW_ZH,
  HOSPITAL_ZH,
  ITINERARY_TEMPLATE_ZH,
  NEIGHBORHOOD_ZH,
  OVERTRAVEL_ZH,
  PASSPORT_SCENARIOS_ZH,
  PULSE_ZH,
  RULE_CARD_ZH,
  SHENZHEN_EXIT_NOTE_ZH,
  TRANSFER_GUIDE_ZH,
  TROUBLESHOOT_ZH,
  VISA_NOTES_ZH,
} from "./content-zh";
import { BILINGUAL_CARDS, HOSPITALS } from "./emergency";
import { ESIM_OPTIONS } from "./esim";
import { FAQ_ENTRIES } from "./faq";
import { CHINESE_HOLIDAY_WINDOWS, ITINERARY_TEMPLATES, OVERTRAVEL_NOTES } from "./itinerary";
import { PULSE_UPDATES } from "./pulse";
import { NEIGHBORHOODS } from "./stay";
import { EXIT_PORTS, SHENZHEN_EXIT_NOTE } from "./taxRefund";
import { ATTRACTION_SOPS, TRANSFER_GUIDES } from "./transit";
import { TROUBLESHOOT_NODES } from "./troubleshoot";
import { VISA_ENTRY_RULES } from "./visa";
import type { CityId } from "../types/china-travel";

const CJK = /[\u4e00-\u9fff]/;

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

  it("covers every transfer guide with step/pitfall parity", () => {
    expect(Object.keys(TRANSFER_GUIDE_ZH).sort()).toEqual(
      TRANSFER_GUIDES.map((guide) => guide.id).sort()
    );
    for (const guide of TRANSFER_GUIDES) {
      const copy = TRANSFER_GUIDE_ZH[guide.id];
      expect(copy.fromHub.length).toBeGreaterThan(0);
      expect(copy.toHub.length).toBeGreaterThan(0);
      expect(copy.steps).toHaveLength(guide.steps.length);
      expect(copy.commonPitfalls).toHaveLength(guide.commonPitfalls.length);
    }
  });

  it("covers every attraction SOP with option/tip parity", () => {
    expect(Object.keys(ATTRACTION_SOP_ZH).sort()).toEqual(
      ATTRACTION_SOPS.map((sop) => sop.id).sort()
    );
    for (const sop of ATTRACTION_SOPS) {
      const copy = ATTRACTION_SOP_ZH[sop.id];
      expect(copy.attractionName.length).toBeGreaterThan(0);
      expect(copy.bookingRule.length).toBeGreaterThan(0);
      expect(copy.transportOptions).toHaveLength(sop.transportOptions.length);
      for (const option of copy.transportOptions) {
        expect(option.mode.length).toBeGreaterThan(0);
        expect(option.estimatedCostRmb.length).toBeGreaterThan(0);
        expect(option.pros.length).toBeGreaterThan(0);
        expect(option.cons.length).toBeGreaterThan(0);
      }
      expect(copy.proTips).toHaveLength(sop.proTips.length);
    }
  });

  it("covers every itinerary template with route-highlight parity", () => {
    expect(Object.keys(ITINERARY_TEMPLATE_ZH).sort()).toEqual(
      ITINERARY_TEMPLATES.map((template) => template.id).sort()
    );
    for (const template of ITINERARY_TEMPLATES) {
      const copy = ITINERARY_TEMPLATE_ZH[template.id];
      expect(copy.title.length).toBeGreaterThan(0);
      expect(copy.honestCaveat.length).toBeGreaterThan(0);
      expect(copy.highlights).toHaveLength(template.route.length);
    }
  });

  it("covers every neighbourhood with tag-list parity", () => {
    expect(Object.keys(NEIGHBORHOOD_ZH).sort()).toEqual(
      NEIGHBORHOODS.map((pick) => pick.id).sort()
    );
    for (const pick of NEIGHBORHOODS) {
      const copy = NEIGHBORHOOD_ZH[pick.id];
      expect(copy.areaName.length).toBeGreaterThan(0);
      expect(copy.vibe.length).toBeGreaterThan(0);
      expect(copy.terrainOrTransitNote.length).toBeGreaterThan(0);
      expect(copy.foreignerCheckInTip.length).toBeGreaterThan(0);
      expect(copy.bestFor).toHaveLength(pick.bestFor.length);
    }
  });

  it("covers every hospital and bilingual card, keeping Chinese card text canonical", () => {
    expect(Object.keys(HOSPITAL_ZH).sort()).toEqual(HOSPITALS.map((hospital) => hospital.id).sort());
    for (const hospital of HOSPITALS) {
      const copy = HOSPITAL_ZH[hospital.id];
      expect(copy.name.length).toBeGreaterThan(0);
      expect(copy.estimatedConsultFeeRmb.length).toBeGreaterThan(0);
      expect(copy.bringYourOwnNote.length).toBeGreaterThan(0);
    }

    expect(Object.keys(BILINGUAL_CARD_ZH).sort()).toEqual(
      BILINGUAL_CARDS.map((card) => card.id).sort()
    );
    for (const card of BILINGUAL_CARDS) {
      const copy = BILINGUAL_CARD_ZH[card.id];
      expect(copy.title.length).toBeGreaterThan(0);
      expect(copy.explain.length).toBeGreaterThan(0);
      // The Chinese "show this to a local" text is never translated or overridden.
      expect(Object.keys(copy)).not.toContain("chineseText");
      expect(card.chineseText.length).toBeGreaterThan(0);
    }
  });

  it("keeps overlay copy distinct from the English source (not a copy-paste)", () => {
    expect(FAQ_ZH["tap-water"].question).toContain("自来水");
    expect(PULSE_ZH["tax-refund-threshold-200"].title).toContain("200 元");
    expect(RULE_CARD_ZH["beijing-drone-ban"].title).toContain("无人机");
    expect(TROUBLESHOOT_ZH["alipay-root"].questionOrTitle).toContain("支付宝");
    expect(ESIM_ZH["airalo-china"].notes).toContain("Google");
  });
});

describe("Chinese engine data overlays (phase 3f)", () => {
  it("covers every curated visa rule note", () => {
    expect(Object.keys(VISA_NOTES_ZH).sort()).toEqual(
      VISA_ENTRY_RULES.map((rule) => rule.passportCountry).sort()
    );
    for (const rule of VISA_ENTRY_RULES) {
      const copy = VISA_NOTES_ZH[rule.passportCountry];
      expect(copy.length).toBeGreaterThan(0);
      expect(CJK.test(copy)).toBe(true);
      expect(copy).not.toBe(rule.notes);
    }
  });

  it("covers every holiday window with a Chinese name and crowd note", () => {
    expect(Object.keys(HOLIDAY_WINDOW_ZH).sort()).toEqual(
      CHINESE_HOLIDAY_WINDOWS.map((window) => window.id).sort()
    );
    for (const window of CHINESE_HOLIDAY_WINDOWS) {
      const copy = HOLIDAY_WINDOW_ZH[window.id];
      expect(copy.name.length).toBeGreaterThan(0);
      expect(copy.crowdNote.length).toBeGreaterThan(0);
      expect(CJK.test(copy.name)).toBe(true);
      expect(copy.name).not.toBe(window.name);
    }
  });

  it("covers every overtourism note with note/recommendation parity", () => {
    const cities = Object.keys(OVERTRAVEL_NOTES) as CityId[];
    expect(Object.keys(OVERTRAVEL_ZH).sort()).toEqual([...cities].sort());
    for (const city of cities) {
      const copy = OVERTRAVEL_ZH[city];
      expect(copy?.note.length ?? 0).toBeGreaterThan(0);
      expect(copy?.recommendation.length ?? 0).toBeGreaterThan(0);
      expect(CJK.test(copy?.note ?? "")).toBe(true);
    }
  });

  it("covers every tax-refund exit port and the Shenzhen exit note", () => {
    expect(Object.keys(EXIT_PORT_ZH).sort()).toEqual(EXIT_PORTS.map((port) => port.id).sort());
    for (const port of EXIT_PORTS) {
      const copy = EXIT_PORT_ZH[port.id];
      expect(copy.label.length).toBeGreaterThan(0);
      expect(copy.note.length).toBeGreaterThan(0);
      expect(copy.label).not.toBe(port.label);
    }
    expect(SHENZHEN_EXIT_NOTE_ZH.length).toBeGreaterThan(0);
    expect(SHENZHEN_EXIT_NOTE_ZH).not.toBe(SHENZHEN_EXIT_NOTE);
    // Port names stay recognisable for travellers.
    expect(SHENZHEN_EXIT_NOTE_ZH).toContain("罗湖");
    expect(SHENZHEN_EXIT_NOTE_ZH).toContain("西九龙");
    expect(CJK.test(EXIT_PORT_ZH.other_land.note)).toBe(true);
  });
});
