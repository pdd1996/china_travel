#!/usr/bin/env node
/**
 * Offline PWA end-to-end gate.
 *
 * Starts `vite preview` against the existing `dist/` build, drives headless
 * Chrome through puppeteer-core, and verifies the real offline behaviour:
 *
 *   - Service Worker registers, takes control and precaches the shell, both
 *     locale packs, the manifest and icons;
 *   - with the browser offline, all seven routes (including /pulse) render from
 *     cache with the offline banner, plus the hospital directory and the
 *     bilingual emergency cards;
 *   - no console errors throughout.
 *
 * Usage: npm run build && npm run e2e:offline   (E2E_PORT / E2E_BASE_PATH / CHROME_PATH override)
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.E2E_PORT ?? 4174);
const SERVER = `http://127.0.0.1:${PORT}`;

/**
 * Mirror `vite.config.ts#resolveBase`: GitHub Actions project pages are served
 * under `/<repo>/`, everything else uses the root base. E2E_BASE_PATH overrides.
 */
function resolveBasePath() {
  const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
  const runningInActions = process.env.GITHUB_ACTIONS === "true";
  if (!runningInActions || !repoName || repoName.endsWith(".github.io")) return "/";
  return `/${repoName}/`;
}

const BASE_PATH = process.env.E2E_BASE_PATH ?? resolveBasePath();
const BASE = `${SERVER}${BASE_PATH === "/" ? "" : BASE_PATH.replace(/\/$/, "")}`;
const CACHE_BASE = BASE_PATH === "/" ? "" : BASE_PATH.replace(/\/$/, "");
const ROUTES = [
  { path: "/", h1: "Pre-Flight & On-Ground Cockpit" },
  { path: "/pulse", h1: "Recent pitfalls & rule updates" },
  { path: "/rules", h1: "Compliance, transit visa & packing radar" },
  { path: "/survival", h1: "Digital survival kit" },
  { path: "/itinerary", h1: "Reality-checked itinerary builder" },
  { path: "/transit", h1: "Hub transfers & attraction transit SOPs" },
  { path: "/emergency", h1: "International hospitals, tax refund & neighbourhoods" },
  { path: "/faq", h1: "Long-tail FAQ & cultural mini-tools" },
];

const results = [];
const consoleErrors = [];

function record(ok, name, detail = "") {
  results.push({ ok, name, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function chromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean);
  return candidates.find((candidate) => existsSync(candidate));
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (response.ok) return;
    } catch {
      // not ready yet
    }
    await sleep(250);
  }
  throw new Error(`vite preview did not answer on ${url} within ${timeoutMs}ms`);
}

async function main() {
  if (!existsSync(join(ROOT, "dist", "index.html"))) {
    console.error("dist/ is missing — run `npm run build` before `npm run e2e:offline`.");
    process.exit(1);
  }
  const viteBin = join(ROOT, "node_modules", "vite", "bin", "vite.js");
  if (!existsSync(viteBin)) {
    console.error(`Vite binary not found at ${viteBin} — run npm install.`);
    process.exit(1);
  }
  const executablePath = chromeExecutable();
  if (!executablePath) {
    console.error(
      "No Chrome/Edge binary found. Set CHROME_PATH to a Chrome executable to run the offline E2E."
    );
    process.exit(1);
  }

  const server = spawn(
    process.execPath,
    [viteBin, "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"],
    { cwd: ROOT, stdio: "ignore" }
  );

  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-first-run", "--no-default-browser-check", "--disable-extensions"],
  });

  try {
    await waitForServer(`${BASE}/`);

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => consoleErrors.push(`pageerror: ${String(error)}`));

    // ---------------------------------------------------------------- online
    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 45000 });

    const swActive = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      return Boolean(registration.active || registration.waiting);
    });
    record(swActive, "Service Worker registered and active");
    if (!swActive) throw new Error("Service Worker never became active");

    if (!(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)))) {
      await page.reload({ waitUntil: "domcontentloaded", timeout: 45000 });
    }
    record(
      await page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
      "page is controlled by the Service Worker"
    );

    const manifest = await page.evaluate(async () => {
      const link = document.querySelector('link[rel="manifest"]');
      if (!link) return null;
      const response = await fetch(link.href);
      return { status: response.status, json: await response.json() };
    });
    record(manifest?.status === 200, "web manifest fetchable");
    record(manifest?.json?.start_url === BASE_PATH, `manifest start_url is ${BASE_PATH}`, manifest?.json?.start_url);
    record(manifest?.json?.scope === BASE_PATH, `manifest scope is ${BASE_PATH}`, manifest?.json?.scope);
    record((manifest?.json?.icons ?? []).length === 3, "manifest ships the 3-icon set");
    const themeColor = await page
      .$eval('meta[name="theme-color"]', (element) => element.content)
      .catch(() => null);
    record(themeColor === "#4f46e5", "theme-color meta present", themeColor ?? "missing");
    record(
      Boolean(await page.$('link[rel="apple-touch-icon"]')),
      "apple-touch-icon link present"
    );

    const cache = await page.evaluate(async () => {
      const names = await caches.keys();
      const urls = [];
      for (const name of names) {
        const opened = await caches.open(name);
        urls.push(...(await opened.keys()).map((request) => new URL(request.url).pathname));
      }
      return urls;
    });
    const has = (pattern) =>
      cache.some((url) =>
        pattern.test(CACHE_BASE && url.startsWith(CACHE_BASE) ? url.slice(CACHE_BASE.length) || "/" : url)
      );
    record(has(/^\/index\.html$/), "app shell precached");
    record(has(/\/assets\/locale-en-[^/]+\.js$/), "EN locale pack precached");
    record(has(/\/assets\/locale-zh-CN-[^/]+\.js$/), "zh-CN locale pack precached");
    record(has(/\/manifest\.webmanifest$/), "web manifest precached");
    record(has(/\/pwa-192x192\.png$/), "192px icon precached");

    // Install banner wiring: dispatch a synthetic beforeinstallprompt (headless
    // Chrome never shows the real prompt) and verify the production bundle
    // renders the CTA and replays the captured prompt.
    await page.evaluate(() => {
      const event = new Event("beforeinstallprompt", { cancelable: true });
      window.__e2ePromptCalled = false;
      Object.assign(event, {
        prompt: async () => {
          window.__e2ePromptCalled = true;
        },
        userChoice: Promise.resolve({ outcome: "accepted" }),
      });
      window.dispatchEvent(event);
    });
    await page
      .waitForFunction(() => document.body.innerText.includes("Install for offline use"), {
        timeout: 5000,
      })
      .then(() => record(true, "install banner appears for an installable app"))
      .catch(() => record(false, "install banner appears for an installable app"));
    await page.evaluate(() => {
      const button = [...document.querySelectorAll("button")].find(
        (item) => item.textContent === "Install"
      );
      button?.click();
    });
    await page
      .waitForFunction(() => !document.body.innerText.includes("Install for offline use"), {
        timeout: 5000,
      })
      .then(() => record(true, "install banner closes after the accepted prompt"))
      .catch(() => record(false, "install banner closes after the accepted prompt"));
    record(
      await page.evaluate(() => window.__e2ePromptCalled === true),
      "install CTA replays the browser install prompt"
    );

    // --------------------------------------------------------------- offline
    await page.setOfflineMode(true);
    record(await page.evaluate(() => navigator.onLine === false), "browser reports offline");
    await page
      .waitForFunction(() => document.body.innerText.includes("You're offline"), {
        timeout: 10000,
      })
      .then(() => record(true, "offline banner appears"))
      .catch(() => record(false, "offline banner appears", "not rendered"));

    for (const route of ROUTES) {
      try {
        await page.goto(`${BASE}${route.path}`, { waitUntil: "domcontentloaded", timeout: 25000 });
        await page.waitForFunction(
          (snippet) => document.querySelector("h1")?.textContent?.includes(snippet),
          { timeout: 10000 },
          route.h1
        );
        const bannerVisible = await page.evaluate(() =>
          document.body.innerText.includes("You're offline")
        );
        record(bannerVisible, `offline deep link ${route.path} renders with banner`);
      } catch (error) {
        record(false, `offline deep link ${route.path} renders`, String(error).slice(0, 180));
      }
    }

    // Phase 3 feed remains readable from the precache.
    await page.goto(`${BASE}/pulse`, { waitUntil: "domcontentloaded", timeout: 25000 });
    await page
      .waitForFunction(
        () => document.body.innerText.includes("Drone confiscated at Beijing rail security"),
        { timeout: 10000 }
      )
      .then(() => record(true, "pulse feed readable offline"))
      .catch(() => record(false, "pulse feed readable offline"));

    // PRD Phase 3 core scenario: hospital directory + bilingual card offline.
    await page.goto(`${BASE}/emergency`, { waitUntil: "domcontentloaded", timeout: 25000 });
    await page.waitForSelector("h1", { timeout: 10000 });
    record(
      /International Department|International hospitals/i.test(
        await page.evaluate(() => document.body.innerText)
      ),
      "international hospital directory readable offline"
    );
    await page.evaluate(() => {
      const button = [...document.querySelectorAll("button")].find((item) =>
        item.textContent?.includes("Emergency cards")
      );
      button?.click();
    });
    await page
      .waitForFunction(() => document.body.innerText.includes("Bilingual emergency cards"), {
        timeout: 10000,
      })
      .then(() => record(true, "bilingual emergency drawer opens offline"))
      .catch(() => record(false, "bilingual emergency drawer opens offline"));
    record(
      await page.evaluate(
        () =>
          document.body.innerText.includes("国际医疗部") ||
          document.body.innerText.includes("我需要去有英文服务的国际部")
      ),
      "Chinese help card available offline"
    );
    await page.keyboard.press("Escape");

    // ------------------------------------------------------------- back online
    await page.setOfflineMode(false);
    await page
      .waitForFunction(() => !document.body.innerText.includes("You're offline"), {
        timeout: 10000,
      })
      .then(() => record(true, "offline banner clears when back online"))
      .catch(() => record(false, "offline banner clears when back online"));

    record(consoleErrors.length === 0, "no console errors", consoleErrors.slice(0, 3).join(" | "));
  } finally {
    await browser.close();
    server.kill();
  }

  const failures = results.filter((result) => !result.ok);
  console.log(
    `\n${results.length - failures.length}/${results.length} offline E2E checks passed` +
      (failures.length ? ` — ${failures.length} failed` : "")
  );
  process.exit(failures.length === 0 ? 0 : 1);
}

main().catch(async (error) => {
  console.error(`offline E2E failed to run: ${String(error).slice(0, 500)}`);
  process.exit(1);
});
