// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import "../i18n";
import i18n from "../i18n";
import InstallPrompt from "../components/InstallPrompt";
import {
  getInstallState,
  initInstallPrompt,
  INSTALL_DISMISSED_STORAGE_KEY,
  isIosDevice,
  isStandaloneDisplay,
  resetInstallStateForTests,
  setInstallStateForTests,
} from "./installPrompt";

function fireBeforeInstallPrompt(outcome: "accepted" | "dismissed" = "accepted") {
  const prompt = vi.fn(async () => {});
  const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
    prompt,
    userChoice: Promise.resolve({ outcome }),
  });
  act(() => {
    window.dispatchEvent(event);
  });
  return prompt;
}

function fireInstalled() {
  act(() => {
    window.dispatchEvent(new Event("appinstalled"));
  });
}

beforeAll(() => {
  initInstallPrompt();
});

beforeEach(async () => {
  await i18n.changeLanguage("en");
  window.localStorage.clear();
  resetInstallStateForTests();
});

afterEach(cleanup);

describe("install prompt lifecycle", () => {
  it("captures beforeinstallprompt and installs through the replayed prompt", async () => {
    const prompt = fireBeforeInstallPrompt("accepted");
    expect(getInstallState().promptReady).toBe(true);

    render(<InstallPrompt />);
    expect(screen.getByText("Install for offline use")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Install" }));

    await waitFor(() => expect(getInstallState().installed).toBe(true));
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Install for offline use")).toBeNull();
  });

  it("hides for the session when the user dismisses the browser prompt", async () => {
    fireBeforeInstallPrompt("dismissed");
    render(<InstallPrompt />);

    fireEvent.click(screen.getByRole("button", { name: "Install" }));

    await waitFor(() => expect(getInstallState().dismissed).toBe(true));
    expect(getInstallState().installed).toBe(false);
    expect(screen.queryByText("Install for offline use")).toBeNull();
  });

  it("hides once the app is installed", () => {
    fireBeforeInstallPrompt();
    render(<InstallPrompt />);
    expect(screen.getByText("Install for offline use")).toBeTruthy();

    fireInstalled();
    expect(getInstallState().installed).toBe(true);
    expect(screen.queryByText("Install for offline use")).toBeNull();
  });

  it("persists an explicit dismiss in localStorage", () => {
    fireBeforeInstallPrompt();
    render(<InstallPrompt />);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss install prompt" }));

    expect(window.localStorage.getItem(INSTALL_DISMISSED_STORAGE_KEY)).toBe("1");
    expect(screen.queryByText("Install for offline use")).toBeNull();
  });

  it("shows the manual add-to-home-screen hint on iOS", () => {
    setInstallStateForTests({ iosHint: true });
    render(<InstallPrompt />);

    expect(screen.getByText("Install for offline use")).toBeTruthy();
    expect(screen.getByText(/Tap Share → Add to Home Screen/)).toBeTruthy();
    // No prompt API on iOS: only the dismiss control is rendered.
    expect(screen.queryByRole("button", { name: "Install" })).toBeNull();
    expect(screen.getByRole("button", { name: "Dismiss install prompt" })).toBeTruthy();
  });

  it("stays hidden while offline, installed or previously dismissed", () => {
    setInstallStateForTests({ iosHint: true, installed: true });
    const { container, unmount } = render(<InstallPrompt />);
    expect(container.firstChild).toBeNull();
    unmount();

    resetInstallStateForTests();
    setInstallStateForTests({ iosHint: true, dismissed: true });
    const { container: dismissedContainer } = render(<InstallPrompt />);
    expect(dismissedContainer.firstChild).toBeNull();
  });
});

describe("install environment detection", () => {
  it("detects iPhone / iPad user agents", () => {
    const original = window.navigator.userAgent;
    Object.defineProperty(window.navigator, "userAgent", {
      configurable: true,
      get: () => original,
    });
    expect(isIosDevice()).toBe(false);

    Object.defineProperty(window.navigator, "userAgent", {
      configurable: true,
      get: () => "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1",
    });
    expect(isIosDevice()).toBe(true);

    Object.defineProperty(window.navigator, "userAgent", {
      configurable: true,
      get: () => original,
    });
  });

  it("detects standalone display mode", () => {
    const originalMatchMedia = window.matchMedia;
    expect(isStandaloneDisplay()).toBe(false);

    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn().mockReturnValue({ matches: true }),
    });
    expect(isStandaloneDisplay()).toBe(true);

    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: originalMatchMedia,
    });
  });
});
