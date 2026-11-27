// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n, { SUPPORTED_LOCALES } from "../i18n";
import OfflineBanner from "../components/OfflineBanner";
import {
  buildNavigationFallbackAllowlist,
  OFFLINE_LOCALE_CODES,
  OFFLINE_ROUTE_PATHS,
  OFFLINE_ROUTES,
} from "./offline";
import { resetPwaUiState, setPwaUiState, setPwaUpdateHandler } from "./pwaStore";

/** Stand-in for the Service Worker update handler wired up by registerPwa.ts. */
const applyPwaUpdate = vi.fn(async () => {});

/** Simulate the browser connection state and fire the matching event. */
function setOnline(online: boolean) {
  Object.defineProperty(window.navigator, "onLine", {
    configurable: true,
    get: () => online,
  });
  act(() => {
    window.dispatchEvent(new Event(online ? "online" : "offline"));
  });
}

/** Build the pathname Workbox would match for a route under the given base. */
function offlineUrl(base: string, path: string, suffix = ""): string {
  const root = base === "/" ? "" : base.replace(/\/$/, "");
  const route = path === "/" ? "/" : path;
  return `${root}${route}${suffix}`;
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  resetPwaUiState();
  applyPwaUpdate.mockClear();
  setPwaUpdateHandler(applyPwaUpdate);
  setOnline(true);
});

afterEach(() => {
  cleanup();
  resetPwaUiState();
  setPwaUpdateHandler(undefined);
});

describe("offline precache contract", () => {
  it("covers exactly the eight App routes, matching src/App.tsx", () => {
    const appSource = readFileSync(resolve(process.cwd(), "src/App.tsx"), "utf-8");
    const routePaths = [...appSource.matchAll(/<Route\s+path="([^"]+)"/g)].map((match) => match[1]);

    expect(OFFLINE_ROUTES).toHaveLength(8);
    expect(OFFLINE_ROUTES.map((route) => route.path)).toEqual(routePaths);
    // No duplicate paths or nav labels: the banner renders one chip per route.
    expect(new Set(OFFLINE_ROUTES.map((route) => route.path)).size).toBe(8);
    expect(new Set(OFFLINE_ROUTES.map((route) => route.navKey)).size).toBe(8);
  });

  it("precaches both locale packs that i18n actually ships", () => {
    expect(OFFLINE_LOCALE_CODES).toEqual(SUPPORTED_LOCALES.map(({ code }) => code));
  });

  it("pins the Service Worker navigation fallback to those routes only", () => {
    for (const base of ["/", "/china_travel/"]) {
      const [pattern] = buildNavigationFallbackAllowlist(base);

      for (const path of OFFLINE_ROUTE_PATHS) {
        expect(pattern.test(offlineUrl(base, path))).toBe(true);
        // Trailing slash and query strings (shared/tracking links) still resolve.
        expect(pattern.test(offlineUrl(base, path, "/"))).toBe(true);
        expect(pattern.test(offlineUrl(base, path, "?utm_source=chat"))).toBe(true);
      }

      // Non-app paths must hit the network instead of a cached shell.
      expect(pattern.test(offlineUrl(base, "/unknown"))).toBe(false);
      expect(pattern.test(offlineUrl(base, "/assets/index-abc123.js"))).toBe(false);
    }
  });
});

describe("OfflineBanner", () => {
  it("lists cached pages while offline and disappears when the connection returns", () => {
    setOnline(false);
    render(<OfflineBanner />);

    expect(screen.getByText("You're offline")).toBeTruthy();
    // All eight route names + the two language packs are surfaced as chips.
    for (const label of ["Cockpit", "Pulse", "Rules", "Apps", "Plans", "Transit", "Medical", "FAQ", "EN / 中文"]) {
      expect(screen.getByText(label)).toBeTruthy();
    }

    setOnline(true);
    expect(screen.queryByText("You're offline")).toBeNull();
  });

  it("localises the offline notice into zh-CN", async () => {
    setOnline(false);
    await i18n.changeLanguage("zh-CN");
    render(<OfflineBanner />);

    expect(screen.getByText("当前处于离线状态")).toBeTruthy();
    expect(screen.getByText("规则")).toBeTruthy();
    expect(screen.getByText("EN / 中文")).toBeTruthy();
  });

  it("lets the user reload into a waiting Service Worker update", () => {
    render(<OfflineBanner />);
    expect(screen.queryByText("New version available.")).toBeNull();

    act(() => setPwaUiState({ needRefresh: true }));
    expect(screen.getByText("New version available.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(applyPwaUpdate).toHaveBeenCalledTimes(1);
  });

  it("confirms the first offline install and can be dismissed", () => {
    render(<OfflineBanner />);
    expect(screen.queryByText("Ready for offline use.")).toBeNull();

    act(() => setPwaUiState({ offlineReady: true }));
    expect(screen.getByText("Ready for offline use.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss offline notice" }));
    expect(screen.queryByText("Ready for offline use.")).toBeNull();
  });
});
