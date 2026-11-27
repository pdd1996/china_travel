// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import "../i18n";
import { FAQ_CATEGORIES, FAQ_CATEGORY_LABELS, FAQ_ENTRIES } from "../data/faq";
import { PULSE_REPORT_URL } from "../data/pulse";
import { FAQ_LAST_VERIFIED } from "../data/verified";
import FaqPage from "./FaqPage";

afterEach(cleanup);

const NOW = new Date("2026-11-27T12:00:00Z");

function renderFaq(now: Date = NOW) {
  return render(
    <MemoryRouter>
      <FaqPage now={now} />
    </MemoryRouter>
  );
}

describe("faq data contract", () => {
  it("has unique IDs, valid categories/dates and a source for every answer", () => {
    expect(new Set(FAQ_ENTRIES.map((entry) => entry.id)).size).toBe(FAQ_ENTRIES.length);
    expect(FAQ_CATEGORIES).toHaveLength(5);

    for (const entry of FAQ_ENTRIES) {
      expect(FAQ_CATEGORY_LABELS[entry.category]).toBeTruthy();
      expect(Number.isNaN(Date.parse(entry.lastVerified))).toBe(false);
      expect(entry.question.trim().length).toBeGreaterThan(0);
      expect(entry.answer.trim().length).toBeGreaterThan(0);
      expect(entry.details.length).toBeGreaterThan(0);
      // Every answer must be traceable to an official page or a community thread.
      expect(
        Boolean(entry.officialSourceUrl ?? entry.redditRef ?? entry.communitySource)
      ).toBe(true);
    }
  });
});

describe("FaqPage", () => {
  it("renders every entry with its verification date", () => {
    renderFaq();

    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    for (const entry of FAQ_ENTRIES) {
      expect(headings).toContain(entry.question);
    }
    expect(
      screen.getAllByText(new RegExp(`Verified ${FAQ_LAST_VERIFIED}`))
    ).toHaveLength(FAQ_ENTRIES.length);
  });

  it("filters by category", () => {
    renderFaq();

    fireEvent.click(screen.getByRole("button", { name: /Off-the-beaten-path/ }));
    expect(screen.getByText(/Is Songyang \(松阳\) worth it/)).toBeTruthy();
    expect(screen.queryByText(/Should I buy a Xiaomi phone/)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /^All/ }));
    expect(screen.getByText(/Should I buy a Xiaomi phone/)).toBeTruthy();
  });

  it("links to the question-report form and the updates feed", () => {
    renderFaq();

    expect(
      screen.getByRole("link", { name: /Suggest a question/ }).getAttribute("href")
    ).toBe(PULSE_REPORT_URL);
    expect(screen.getByRole("link", { name: /Recent updates/ })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /Apps & payments troubleshooter/ })
    ).toBeTruthy();
  });

  it("ages verification dates for stale answers", () => {
    renderFaq(new Date("2027-05-15T12:00:00Z"));
    expect(
      screen.getAllByText(new RegExp(`Verified ${FAQ_LAST_VERIFIED} · \\d+ days ago`)).length
    ).toBe(FAQ_ENTRIES.length);
  });

  it("emits FAQPage structured data for crawlers", () => {
    renderFaq();

    const script = document.querySelector<HTMLScriptElement>(
      'script#faq-jsonld[type="application/ld+json"]'
    );
    expect(script).toBeTruthy();
    const data = JSON.parse(script?.textContent ?? "{}") as {
      "@type": string;
      mainEntity: { "@type": string; name: string; acceptedAnswer: { text: string } }[];
    };

    expect(data["@type"]).toBe("FAQPage");
    expect(data.mainEntity).toHaveLength(FAQ_ENTRIES.length);
    expect(data.mainEntity[0]["@type"]).toBe("Question");
    expect(data.mainEntity[0].acceptedAnswer.text.length).toBeGreaterThan(0);
  });
});
