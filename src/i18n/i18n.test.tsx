// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import i18n, { getInitialLocale, LOCALE_STORAGE_KEY, setAppLocale } from "./index";
import Layout from "../components/Layout";
import en from "../locales/en.json";
import zhCN from "../locales/zh-CN.json";

afterEach(() => {
  cleanup();
  setAppLocale("en");
});

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.lang = "en";
  setAppLocale("en");
});

function renderLayout() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<div>Home stub</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe("i18n Layout switcher", () => {
  it("switches UI chrome between en and zh-CN while keeping EmergencyDrawer Chinese cards intact", async () => {
    renderLayout();

    expect(i18n.language).toBe("en");
    expect(screen.getAllByText("Cockpit").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /简体中文/ }));
    // Use waitFor for stability — changeLanguage is async internally
    await waitFor(() => expect(i18n.language).toBe("zh-CN"));
    expect(screen.getAllByText("驾驶舱").length).toBeGreaterThan(0);
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("zh-CN");

    fireEvent.click(screen.getByRole("button", { name: /急救双语卡/ }));
    expect(screen.getByText("双语急救沟通卡")).toBeTruthy();
    expect(screen.getByText(/国际医疗部/)).toBeTruthy();
  });

  it("syncs document.documentElement.lang when locale changes", async () => {
    renderLayout();

    expect(document.documentElement.lang).toBe("en");

    fireEvent.click(screen.getByRole("button", { name: /简体中文/ }));
    await waitFor(() => expect(document.documentElement.lang).toBe("zh-CN"));

    // Switch back to English
    fireEvent.click(screen.getByRole("button", { name: /English/ }));
    await waitFor(() => expect(document.documentElement.lang).toBe("en"));
  });

  it("updates document.title when the locale changes", async () => {
    renderLayout();

    // Layout's effect sets the title from meta.title
    await waitFor(() => expect(document.title).toContain("Pre-Flight"));

    fireEvent.click(screen.getByRole("button", { name: /简体中文/ }));
    await waitFor(() => expect(document.title).toContain("来华行前"));

    fireEvent.click(screen.getByRole("button", { name: /English/ }));
    await waitFor(() => expect(document.title).toContain("Pre-Flight"));
  });

  it("getInitialLocale reads back the persisted locale (simulates page refresh)", () => {
    // Write to localStorage as setAppLocale would
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
    // getInitialLocale should read it back
    const locale = getInitialLocale();
    expect(locale).toBe("zh-CN");

    // Verify it also handles unknown values gracefully
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "fr");
    expect(getInitialLocale()).toBe("en");

    // And missing key returns "en"
    window.localStorage.removeItem(LOCALE_STORAGE_KEY);
    expect(getInitialLocale()).toBe("en");
  });

  it("en and zh-CN locale files have exactly the same keys (key parity)", () => {
    // Flatten nested JSON keys into dot-separated paths
    function flatKeys(obj: Record<string, unknown>, prefix = ""): string[] {
      return Object.entries(obj).flatMap(([k, v]) => {
        const full = prefix ? `${prefix}.${k}` : k;
        return v !== null && typeof v === "object"
          ? flatKeys(v as Record<string, unknown>, full)
          : [full];
      });
    }

    const enKeys = flatKeys(en as unknown as Record<string, unknown>).sort();
    const zhKeys = flatKeys(zhCN as unknown as Record<string, unknown>).sort();

    expect(enKeys).toEqual(zhKeys);
  });
});
