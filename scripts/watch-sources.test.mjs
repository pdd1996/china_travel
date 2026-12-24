import { describe, expect, it } from "vitest";
import { buildFailureIssue, diffAssets } from "./watch-sources.mjs";

describe("watch-sources failure issue", () => {
  it("opens one source-change issue listing every failed source and the Actions run", () => {
    const draft = buildFailureIssue(
      [{ id: "caac.powerbank-3c", message: "fetch failed after 3 attempts: HTTP 404" }],
      [{ id: "nia.twov" }, { id: "mfa.notice-list" }],
      {
        generatedAt: "2026-12-21T08:40:51.000Z",
        runUrl: "https://github.com/pdd1996/china_travel/actions/runs/50762152845",
      }
    );
    expect(draft.title.startsWith("[Source change]")).toBe(true);
    expect(draft.title).toContain("抓取失败");
    expect(draft.labels).toEqual(["source-change"]);
    expect(draft.body).toContain("`caac.powerbank-3c`");
    expect(draft.body).toContain("HTTP 404");
    expect(draft.body).toContain("actions/runs/50762152845");
    expect(draft.body).toContain("成功比对：2 / 3");
  });

  it("escapes table pipes/newlines and omits the run link when unavailable", () => {
    const draft = buildFailureIssue([{ id: "x", message: "a | b\nc" }], [], {
      generatedAt: "2026-12-21T00:00:00.000Z",
    });
    expect(draft.body).toContain("a \\| b c");
    expect(draft.body).not.toContain("Actions run：");
    expect(draft.body).toContain("成功比对：0 / 1");
  });

  it("keeps the failure-alert checklist actionable", () => {
    const draft = buildFailureIssue([{ id: "x", message: "HTTP 404" }], []);
    expect(draft.body).toContain("--init");
    expect(draft.body).toContain("eval/sources.json");
    expect(draft.body).toContain("eval/facts.json");
    expect(draft.body).toContain("未生效的草案不得写成现行规则");
    expect(draft.body).toContain("关闭本 Issue");
  });
});

describe("watch-sources attachment hashing", () => {
  it("ignores byte-hash jitter only for sources with attachmentHash: false, while still flagging added/removed URLs", () => {
    const before = [
      { url: "https://example.test/a.doc", hash: "aaa" },
      { url: "https://example.test/b.doc", hash: "bbb" },
    ];
    const after = [
      { url: "https://example.test/a.doc", hash: "DIFFERENT-RUNNER-BYTES" },
      { url: "https://example.test/c.doc", hash: "ccc" },
    ];
    const ignored = diffAssets(before, after, { ignoreHashChanges: true });
    expect(ignored).toEqual({ added: ["https://example.test/c.doc"], removed: ["https://example.test/b.doc"], changed: [] });
    const strict = diffAssets(before, after);
    expect(strict.changed).toEqual(["https://example.test/a.doc"]);
  });
});
