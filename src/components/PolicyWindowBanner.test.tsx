// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
// Side-effect import: initialise react-i18next so the banner renders real strings.
import i18n, { setAppLocale } from "../i18n";
import PolicyWindowBanner from "./PolicyWindowBanner";

afterEach(() => {
  cleanup();
  setAppLocale("en");
});

describe("PolicyWindowBanner", () => {
  it("renders nothing while the window is open", () => {
    const { container } = render(
      <PolicyWindowBanner now={new Date("2028-01-01T00:00:00Z")} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("warns while the window is within its 30-day reminder range", () => {
    render(<PolicyWindowBanner now={new Date("2028-12-10T00:00:00Z")} />);
    expect(screen.getByText(/Policy window closes 2028-12-31/)).toBeTruthy();
    expect(screen.getByText(/21 days left/)).toBeTruthy();
    expect(screen.getByText(/49 of 50 listed countries/)).toBeTruthy();
    expect(screen.getByRole("link", { name: /Official MFA notice/ })).toBeTruthy();
  });

  it("warns after the window has closed", () => {
    render(<PolicyWindowBanner now={new Date("2029-01-05T00:00:00Z")} />);
    expect(screen.getByText(/Policy window closed 2028-12-31/)).toBeTruthy();
    expect(screen.getByText(/verify before travel/i)).toBeTruthy();
  });

  it("renders in Chinese when the app locale is zh-CN", async () => {
    await i18n.changeLanguage("zh-CN");
    try {
      render(<PolicyWindowBanner now={new Date("2028-12-10T00:00:00Z")} />);
      expect(screen.getByText(/政策窗口将于 2028-12-31 结束/)).toBeTruthy();
      expect(screen.getByText(/外交部官方通知/)).toBeTruthy();
    } finally {
      await i18n.changeLanguage("en");
    }
  });
});
