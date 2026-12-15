/**
 * Per-route document metadata (title / description) and SSG contract.
 *
 * The SSG pre-render script (`scripts/prerender.mjs`) relies on Layout
 * applying these values in the browser before it captures the HTML, so this
 * test pins the app-side behaviour that the prerendered pages depend on.
 */
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import i18n, { setAppLocale } from "../i18n";
import Layout from "../components/Layout";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="*" element={<div>stub page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.lang = "en";
  setAppLocale("en");
  const description = document.createElement("meta");
  description.setAttribute("name", "description");
  description.setAttribute("content", "initial");
  document.head.appendChild(description);
});

afterEach(() => {
  cleanup();
  document.querySelector('meta[name="description"]')?.remove();
  setAppLocale("en");
});

describe("per-route document metadata (SSG contract)", () => {
  it("sets the home title and description", async () => {
    renderAt("/");
    await waitFor(() => expect(document.title).toBe("China Travel Copilot — Pre-Flight & On-Ground Survival Guide"));
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toContain(
      "deterministic pre-flight"
    );
  });

  it("sets a route-specific title and description for deep routes", async () => {
    renderAt("/rules");
    await waitFor(() => expect(document.title).toContain("visa, drone & packing rules check"));
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toContain(
      "240-hour transit"
    );
  });

  it("matches trailing-slash deep links (GitHub Pages directory index)", async () => {
    renderAt("/rules/");
    await waitFor(() => expect(document.title).toContain("visa, drone & packing rules check"));
  });

  it("switches route metadata when navigating client-side", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="*" element={<Link to="/faq">go faq</Link>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    await waitFor(() => expect(document.title).toContain("Pre-Flight"));
    fireEvent.click(screen.getByRole("link", { name: "go faq" }));
    await waitFor(() => expect(document.title).toContain("China travel FAQ"));
  });

  it("localizes route metadata in zh-CN", async () => {
    await i18n.changeLanguage("zh-CN");
    try {
      renderAt("/emergency");
      await waitFor(() => expect(document.title).toContain("国际医院、离境退税与双语急救卡"));
      expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toContain(
        "离境退税"
      );
    } finally {
      await i18n.changeLanguage("en");
    }
  });
});
