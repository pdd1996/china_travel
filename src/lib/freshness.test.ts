import { describe, expect, it } from "vitest";
import { getFreshness, daysSince, formatDaysAgo } from "./freshness";

const NOW = new Date("2026-11-27T12:00:00Z");

describe("daysSince", () => {
  it("counts whole UTC days between the verification date and now", () => {
    expect(daysSince("2026-10-28", NOW)).toBe(30);
    expect(daysSince("2026-11-27", NOW)).toBe(0);
    expect(daysSince("2026-11-26", NOW)).toBe(1);
  });

  it("clamps future or invalid dates instead of going negative", () => {
    expect(daysSince("2026-12-31", NOW)).toBe(0);
    expect(daysSince("not-a-date", NOW)).toBe(Number.MAX_SAFE_INTEGER);
  });
});

describe("getFreshness", () => {
  it("classifies within the 90 / 180 day review windows", () => {
    expect(getFreshness("2026-10-28", NOW).level).toBe("fresh");
    expect(getFreshness("2026-08-29", NOW).days).toBe(90);
    expect(getFreshness("2026-08-29", NOW).level).toBe("aging");
    expect(getFreshness("2026-06-30", NOW).days).toBe(150);
    expect(getFreshness("2026-06-30", NOW).level).toBe("aging");
    expect(getFreshness("2026-05-31", NOW).level).toBe("stale");
  });

  it("returns the original date and day count", () => {
    const freshness = getFreshness("2026-10-28", NOW);
    expect(freshness.date).toBe("2026-10-28");
    expect(freshness.days).toBe(30);
  });
});

describe("formatDaysAgo", () => {
  it("renders today / singular / plural", () => {
    expect(formatDaysAgo(0)).toBe("today");
    expect(formatDaysAgo(1)).toBe("1 day ago");
    expect(formatDaysAgo(30)).toBe("30 days ago");
  });
});
