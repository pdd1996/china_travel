// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import "../i18n";
import RuleFreshnessNotice from "../components/RuleFreshnessNotice";
import { PULSE_CATEGORY_LABELS, PULSE_REPORT_URL, PULSE_UPDATES } from "../data/pulse";
import { RULE_LIBRARY_LAST_VERIFIED } from "../data/verified";
import { FRESHNESS_STALE_DAYS } from "../lib/freshness";
import PulsePage from "./PulsePage";

afterEach(cleanup);

const NOW = new Date("2026-11-27T12:00:00Z");
const STALE_NOW = new Date("2027-05-15T12:00:00Z");

function renderPulse(now: Date = NOW) {
  return render(
    <MemoryRouter>
      <PulsePage now={now} />
    </MemoryRouter>
  );
}

describe("pulse data contract", () => {
  it("has unique IDs, valid dates and a source for every entry", () => {
    expect(new Set(PULSE_UPDATES.map((update) => update.id)).size).toBe(PULSE_UPDATES.length);

    for (const update of PULSE_UPDATES) {
      expect(Number.isNaN(Date.parse(update.date))).toBe(false);
      expect(Number.isNaN(Date.parse(update.lastVerified))).toBe(false);
      // ISO dates sort lexicographically: the verification cannot predate the report.
      expect(update.lastVerified >= update.date).toBe(true);
      expect(PULSE_CATEGORY_LABELS[update.category]).toBeTruthy();
      expect(update.title.trim().length).toBeGreaterThan(0);
      expect(update.summary.trim().length).toBeGreaterThan(0);
      expect(update.action.trim().length).toBeGreaterThan(0);
      expect(Boolean(update.officialSourceUrl ?? update.redditRef)).toBe(true);
    }
    expect(Number.isNaN(Date.parse(RULE_LIBRARY_LAST_VERIFIED))).toBe(false);
  });
});

describe("PulsePage", () => {
  it("renders reviewed updates newest first", () => {
    renderPulse();

    const titles = screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
    const expected = [...PULSE_UPDATES]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((update) => update.title);

    expect(titles).toEqual(expected);
    const newest = expected.length > 0 ? [...PULSE_UPDATES].sort((a, b) => b.date.localeCompare(a.date))[0].date : "";
    expect(
      screen.getByText(new RegExp(`${PULSE_UPDATES.length} entries · newest ${newest}`))
    ).toBeTruthy();
  });

  it("filters the feed by category", () => {
    renderPulse();

    fireEvent.click(screen.getByRole("button", { name: "Medical" }));
    expect(screen.getByText(/Sanya public hospital international department/)).toBeTruthy();
    expect(screen.queryByText(/Drone confiscated at Beijing rail security/)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getByText(/Drone confiscated at Beijing rail security/)).toBeTruthy();
  });

  it("marks community-reported items as pending official confirmation", () => {
    renderPulse();
    const flagged = PULSE_UPDATES.filter((update) => update.communityReported).length;
    expect(screen.getAllByText(/Community reported/).length).toBe(flagged);
  });

  it("links to the GitHub rule-report issue form", () => {
    renderPulse();
    const link = screen.getByRole("link", { name: /Report an outdated rule/ });
    expect(link.getAttribute("href")).toBe(PULSE_REPORT_URL);
  });
});

describe("rule freshness", () => {
  it("shows a fresh library as reviewed inside the 90-day window", () => {
    render(
      <MemoryRouter>
        <RuleFreshnessNotice now={NOW} />
      </MemoryRouter>
    );

    expect(
      screen.getByText(new RegExp(`Rule library last verified ${RULE_LIBRARY_LAST_VERIFIED}`))
    ).toBeTruthy();
    expect(screen.getByText(/30 days ago/)).toBeTruthy();
    expect(screen.getByText(/· Fresh/)).toBeTruthy();
  });

  it("escalates to a stale warning after 180 days", () => {
    renderPulse(STALE_NOW);

    expect(screen.getByText(/Possibly out of date/)).toBeTruthy();
    expect(screen.getByText(/over 180 days old/)).toBeTruthy();
  });

  it("uses 180 days as the stale boundary", () => {
    const boundary = new Date(
      Date.parse(`${RULE_LIBRARY_LAST_VERIFIED}T00:00:00Z`) + FRESHNESS_STALE_DAYS * 86_400_000
    );
    render(
      <MemoryRouter>
        <RuleFreshnessNotice now={boundary} />
      </MemoryRouter>
    );

    expect(screen.getByText(/Possibly out of date/)).toBeTruthy();
  });
});
