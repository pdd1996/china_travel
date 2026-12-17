// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ReactNode } from "react";
// Side-effect import: initialise react-i18next so components using useTranslation
// (e.g. BilingualCard inside EmergencyPage) render real strings, not raw keys.
import i18n from "../i18n";
import { MemoryRouter } from "react-router-dom";
import { TripContextProvider, useTrip } from "../context/TripContext";
import EmergencyPage from "./EmergencyPage";
import HomePage from "./HomePage";
import ItineraryPage from "./ItineraryPage";
import RulesPage from "./RulesPage";
import SurvivalPage from "./SurvivalPage";
import TransitPage from "./TransitPage";

const STORAGE_KEY = "china-travel-copilot:trip:v1";

afterEach(cleanup);
beforeEach(() => window.localStorage.clear());

function renderWithContext(ui: ReactNode) {
  return render(
    <MemoryRouter>
      <TripContextProvider>{ui}</TripContextProvider>
    </MemoryRouter>
  );
}

describe("RulesPage", () => {
  it("rejects a 14-day US stay but accepts a 7-day one", () => {
    renderWithContext(<RulesPage />);
    expect(screen.getByText(/exceeds the 240-hour TWOV window/i)).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Length of stay (days)"), {
      target: { value: "7" },
    });
    expect(screen.getByText(/Likely fine/i)).toBeTruthy();
  });

  it("surfaces the Beijing drone blocker once city and gear are selected", () => {
    renderWithContext(<RulesPage />);
    fireEvent.click(screen.getByRole("button", { name: "Beijing" }));
    fireEvent.click(screen.getByRole("button", { name: "Drone (any use)" }));

    expect(screen.getByText(/Do NOT bring a drone into Beijing/)).toBeTruthy();
    expect(screen.getByText(/1 blocker/)).toBeTruthy();
  });

  it("persists the 'handled' checkbox into the trip context", () => {
    renderWithContext(<RulesPage />);
    const checkbox = screen.getByLabelText(
      /Mark "Your passport IS your ticket/i
    ) as HTMLInputElement;

    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as {
      checklist?: Record<string, boolean>;
    };
    expect(Object.values(stored.checklist ?? {})).toContain(true);
  });
});

describe("ItineraryPage", () => {
  it("flags a February holiday collision as a blocker", () => {
    renderWithContext(<ItineraryPage />);
    expect(screen.getByText("Feasible")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Travel month"), { target: { value: "2" } });
    expect(screen.getByText(/Dates overlap Spring Festival/i)).toBeTruthy();
    expect(screen.getByText("Needs rework")).toBeTruthy();
  });

  it("applies a template to the shared trip context", () => {
    function Probe() {
      const { trip } = useTrip();
      return (
        <div data-testid="probe">
          {trip.days}d|{trip.cities.join(",")}
        </div>
      );
    }

    renderWithContext(
      <>
        <ItineraryPage />
        <Probe />
      </>
    );

    expect(screen.getByTestId("probe").textContent).toContain("14d|");

    fireEvent.click(screen.getAllByRole("button", { name: "Use this route" })[0]);
    expect(screen.getByTestId("probe").textContent).toContain("chengdu");
  });
});

describe("SurvivalPage", () => {
  it("walks the troubleshooter tree and restarts", () => {
    renderWithContext(<SurvivalPage />);
    expect(screen.getByText(/What issue are you hitting in Alipay/)).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "WeChat" }));
    expect(screen.getByText(/What is blocking your WeChat setup/)).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: /Registration needs an existing user/ })
    );
    expect(screen.getByText(/WeChat registration blocked by the QR/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Restart" }));
    expect(screen.getByText(/What is blocking your WeChat setup/)).toBeTruthy();
  });

  it("filters the eSIM matrix and shows an honest empty state", () => {
    renderWithContext(<SurvivalPage />);

    fireEvent.click(screen.getByRole("button", { name: "Top-up inside China" }));
    expect(screen.getAllByText("Trip.com").length).toBeGreaterThan(0);
    expect(screen.queryByText("Nomad")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "TikTok works" }));
    expect(screen.getByText(/No curated plan reliably delivers TikTok/)).toBeTruthy();
  });
});

describe("TransitPage", () => {
  it("switches tabs and recomputes the connection safety status", () => {
    renderWithContext(<TransitPage />);

    const windows = screen.getAllByLabelText(/Your actual connection window/);
    fireEvent.change(windows[0], { target: { value: "60" } });
    expect(screen.getAllByText("Risky").length).toBeGreaterThan(0);

    // Guangzhou Baiyun → Guangzhou North uses Line 3 to Gaozeng, then Line 9.
    expect(screen.getByText(/transfer to Line 9/)).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "Attraction SOPs" }));
    expect(screen.getByText(/Tickets are real-name and can be booked up to 30 days ahead/)).toBeTruthy();
  });
});

describe("HomePage", () => {
  it("derives the decision snapshot from the shared context", () => {
    renderWithContext(<HomePage />);
    expect(screen.getByText(/Your decision snapshot/i)).toBeTruthy();
    expect(screen.getByText("Needs attention")).toBeTruthy();
    expect(screen.getByText(/0\/2 handled/)).toBeTruthy();
    // Phase 3 pulse module + rule-freshness summary are part of the cockpit.
    expect(screen.getByText(/Latest pitfalls & rule updates/i)).toBeTruthy();
    expect(screen.getByText(/Rule library last verified/)).toBeTruthy();
    expect(screen.getByText(/All updates/i)).toBeTruthy();
    // P2 long-tail FAQ entry card.
    expect(screen.getByText(/Decision tools & long-tail FAQ/i)).toBeTruthy();
    expect(screen.getByText(/Xiaomi bands, electronics tax refunds/i)).toBeTruthy();
  });

  it("recomputes the visa snapshot when the stay length changes", () => {
    renderWithContext(<HomePage />);
    fireEvent.change(screen.getByLabelText("Length of stay (days)"), {
      target: { value: "7" },
    });
    expect(screen.getByText("Likely OK")).toBeTruthy();
  });

  it("renders the cockpit chrome in Chinese after switching locale", async () => {
    await i18n.changeLanguage("zh-CN");
    try {
      renderWithContext(<HomePage />);
      expect(screen.getByText("飞行前与落地驾驶舱")).toBeTruthy();
      expect(screen.getByText("你的决策快照")).toBeTruthy();
      expect(screen.getByText("最近踩坑与规则更新")).toBeTruthy();
      expect(screen.getByText("紧急电话：110（报警）/ 120（急救）")).toBeTruthy();
      // Rule cards / freshness notice share the same dictionary.
      expect(screen.getByText(/规则库最近复核/)).toBeTruthy();
    } finally {
      await i18n.changeLanguage("en");
    }
  });
});

describe("EmergencyPage", () => {
  it("filters hospitals by city", () => {
    renderWithContext(<EmergencyPage />);
    expect(screen.getByText(/Peking Union Medical College Hospital/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Sanya" }));
    expect(screen.queryByText(/Peking Union Medical College Hospital/)).toBeNull();
    expect(screen.getByText(/PLA General Hospital Hainan Branch/)).toBeTruthy();
  });

  it("blocks the instant refund without a physical credit card", () => {
    renderWithContext(<EmergencyPage />);
    fireEvent.click(screen.getByRole("tab", { name: /Tax refund/ }));
    fireEvent.click(screen.getByLabelText(/I carry a/));
    fireEvent.click(screen.getByLabelText(/I want the/));

    expect(
      screen.getByText(/requires a physical credit card that can hold a pre-authorisation/i)
    ).toBeTruthy();
  });
});
