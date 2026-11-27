// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ReactNode } from "react";
import { TripContextProvider, useTrip } from "../context/TripContext";
import ItineraryPage from "./ItineraryPage";
import RulesPage from "./RulesPage";
import SurvivalPage from "./SurvivalPage";
import TransitPage from "./TransitPage";

const STORAGE_KEY = "china-travel-copilot:trip:v1";

afterEach(cleanup);
beforeEach(() => window.localStorage.clear());

function renderWithContext(ui: ReactNode) {
  return render(<TripContextProvider>{ui}</TripContextProvider>);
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
    expect(screen.getAllByText("Nomad").length).toBeGreaterThan(0);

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

    fireEvent.click(screen.getByRole("tab", { name: "Attraction SOPs" }));
    expect(screen.getByText(/Reserve entry plus cable-car/)).toBeTruthy();
  });
});
