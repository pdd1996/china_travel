import { describe, expect, it } from "vitest";
import {
  buildTriage,
  detectKind,
  extractSourceUrl,
  findDuplicateCandidates,
  inferDataset,
  normalizeTitle,
} from "./triage-issue.mjs";

const REPORT_BODY = `### City / scope

Beijing

### Category

Packing & security (drones, power banks, luggage)

### What is wrong or outdated?

The rule says X, but at the airport Y happened.

### Official source or evidence

https://www.caac.gov.cn/example.html

### When did this happen?

2026-12-09
`;

describe("deterministic issue triage", () => {
  it("detects the three issue kinds from the title prefix", () => {
    expect(detectKind("[Rule report] drone at PEK")).toBe("rule-report");
    expect(detectKind("[Source change] visa — NIA list")).toBe("source-change");
    expect(detectKind("[Rule review] 2026-12")).toBe("rule-review");
    expect(detectKind("random travel question")).toBe("unknown");
  });

  it("maps the issue-form Category to a curated dataset", () => {
    expect(inferDataset(REPORT_BODY)).toBe("compliance");
    expect(inferDataset("### Category\n\nVisa / entry & transit")).toBe("visa");
    expect(inferDataset("### Category\n\nPayments, apps & eSIM")).toBe("troubleshoot");
    expect(inferDataset("### Category\n\nTransit & attraction SOPs")).toBe("transit");
    expect(inferDataset("### Category\n\nMedical & safety")).toBe("emergency");
    expect(inferDataset("### Category\n\nTax refund")).toBe("taxRefund");
    expect(inferDataset("### Category\n\nOther")).toBeNull();
    expect(inferDataset("no form sections")).toBeNull();
  });

  it("extracts the first URL from the official-source section only", () => {
    expect(extractSourceUrl(REPORT_BODY)).toBe("https://www.caac.gov.cn/example.html");
    expect(extractSourceUrl("### Official source or evidence\n\nscreenshot only")).toBeNull();
  });

  it("labels a well-formed report as triaged and a missing-source one as needs-human", () => {
    const withSource = buildTriage({
      issue: { number: 5, title: "[Rule report] drone at PEK", body: REPORT_BODY },
      openIssues: [],
    });
    expect(withSource.kind).toBe("rule-report");
    expect(withSource.dataset).toBe("compliance");
    expect(withSource.labels).toEqual(["rule-report", "triaged"]);
    expect(withSource.comment).toContain("https://www.caac.gov.cn/example.html");

    const noSource = buildTriage({
      issue: { number: 6, title: "[Rule report] mystery", body: "### Category\n\nOther" },
      openIssues: [],
    });
    expect(noSource.labels).toContain("rule-report");
    expect(noSource.labels).toContain("needs-human");
    expect(noSource.comment).toContain("未检测到链接");
  });

  it("labels source-change and rule-review issues without extra judgement", () => {
    expect(
      buildTriage({ issue: { number: 7, title: "[Source change] visa — NIA", body: "" } }).labels
    ).toEqual(["source-change"]);
    expect(
      buildTriage({ issue: { number: 8, title: "[Rule review] 2026-12", body: "" } }).labels
    ).toEqual(["rule-review"]);
    expect(buildTriage({ issue: { number: 9, title: "hello", body: "" } }).labels).toEqual([]);
  });

  it("finds same-title open duplicates but ignores closed issues and itself", () => {
    const openIssues = [
      { number: 1, title: "[Rule report] Drone at PEK", state: "open" },
      { number: 2, title: "drone at  PEK", state: "closed" },
      { number: 3, title: "[Rule report] Something else", state: "open" },
      { number: 9, title: "[Rule report] Drone at PEK", state: "open" },
    ];
    const current = { number: 9, title: "[Rule report] Drone at PEK" };
    expect(findDuplicateCandidates(openIssues, current)).toEqual([1]);
    expect(normalizeTitle("[Rule report] Drone at PEK")).toBe("drone at pek");
  });

  it("does not repeat the triage comment when the marker already exists", () => {
    const plan = buildTriage({
      issue: { number: 7, title: "[Rule report] drone at PEK", body: REPORT_BODY },
      openIssues: [],
      existingComments: [{ body: "<!-- agent-triage --> previous run" }],
    });
    expect(plan.comment).toBeNull();
  });
});
