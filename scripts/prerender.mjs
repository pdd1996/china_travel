#!/usr/bin/env node
/**
 * Build-time static pre-render (SSG) for the seven deep routes.
 *
 * GitHub Pages serves project sites statically: without generated files,
 * `/china_travel/rules` returns 404 + the SPA shell (the app still renders, but
 * crawlers treat the URL as "Not found" and GSC refuses to index it). This script
 * runs after `npm run build`, boots the built SPA in headless Chrome, and writes
 * a real HTML document per route to `dist/<route>/index.html`:
 *
 *   - route-specific <title>, <meta name="description">, canonical, og:url and
 *     twitter/og title+description (the title/description come from the app's own
 *     per-route i18n metadata, so browser, prerender and social previews agree);
 *   - the fully rendered `#root` markup (including the FAQPage JSON-LD on /faq);
 *   - the same asset <script>/<link> tags as the SPA shell, so React boots and
 *     takes over normally on load.
 *
 * The home page keeps the hand-authored `dist/index.html` (it is already 200 and
 * carries the static WebSite/WebApplication JSON-LD), and `dist/404.html` (copied
 * from index.html in deploy) still serves unknown paths.
 *
 * Usage: npm run build && npm run prerender
 * Exit codes: 0 = all routes written & verified, 1 = build/pre-render failure.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const PORT = Number(process.env.PRERENDER_PORT ?? 4175);
const SERVER = `http://127.0.0.1:${PORT}`;

/** Production origin/repo used for canonical + og:url (independent of local base). */
const [SITE_OWNER, SITE_REPO] = (process.env.GITHUB_REPOSITORY ?? "pdd1996/china_travel").split("/");
const SITE_BASE = `https://${SITE_OWNER}.github.io/${SITE_REPO}`;

/** Mirror `vite.config.ts#resolveBase`: Actions project pages use `/<repo>/`, local uses `/`. */
function resolveBasePath() {
  const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
  const runningInActions = process.env.GITHUB_ACTIONS === "true";
  if (!runningInActions || !repoName || repoName.endsWith(".github.io")) return "/";
  return `/${repoName}/`;
}

const BASE_PATH = process.env.PRERENDER_BASE_PATH ?? resolveBasePath();
const BASE = `${SERVER}${BASE_PATH === "/" ? "" : BASE_PATH.replace(/\/$/, "")}`;

const ROUTES = [
  { path: "/pulse", h1: "Recent pitfalls & rule updates" },
  { path: "/rules", h1: "Compliance, transit visa & packing radar" },
  { path: "/survival", h1: "Digital survival kit" },
  { path: "/itinerary", h1: "Reality-checked itinerary builder" },
  { path: "/transit", h1: "Hub transfers & attraction transit SOPs" },
  { path: "/emergency", h1: "International hospitals, tax refund & neighbourhoods" },
  { path: "/faq", h1: "Long-tail FAQ & cultural mini-tools" },
];

const passed = [];
const failures = [];

function check(name, condition, detail = "") {
  if (condition) passed.push(name);
  else failures.push(detail ? `${name} — ${detail}` : name);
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

function canonicalFor(routePath) {
  return `${SITE_BASE}${routePath}/`;
}

/** Rewrite shared social/SEO tags so each prerendered page is self-canonical. */
async function applyRouteMeta(page, canonical) {
  await page.evaluate((target) => {
    const ensureMeta = (attr, key) => {
      let element = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attr, key);
        document.head.appendChild(element);
      }
      return element;
    };
    const title = document.title;
    const description =
      document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";

    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", target);

    ensureMeta("property", "og:url").setAttribute("content", target);
    ensureMeta("property", "og:title").setAttribute("content", title);
    ensureMeta("property", "og:description").setAttribute("content", description);
    ensureMeta("name", "twitter:title").setAttribute("content", title);
    ensureMeta("name", "twitter:description").setAttribute("content", description);
  }, canonical);
}

function verifyWritten(route) {
  const file = join(DIST, route.path.slice(1), "index.html");
  const exists = existsSync(file);
  check(`${route.path} → dist/${route.path.slice(1)}/index.html`, exists);
  if (!exists) return;
  const html = readFileSync(file, "utf8");
  // outerHTML escapes "&" in headings (e.g. "pitfalls & rule updates" → "&amp;").
  const text = html
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
  const expectedCanonical = canonicalFor(route.path);

  check(
    `${route.path} renders its route heading (static HTML)`,
    text.includes(route.h1) && /<h1[\s>]/.test(html),
    `missing <h1>/${route.h1}/`
  );
  check(
    `${route.path} has route-specific <title>`,
    /<title>[^<]*China Travel Copilot[^<]*<\/title>/.test(html) && !html.includes("<title>China Travel Copilot — Pre-Flight")
  );
  check(
    `${route.path} is self-canonical`,
    html.includes(`<link rel="canonical" href="${expectedCanonical}"`),
    expectedCanonical
  );
  check(
    `${route.path} og:url matches canonical`,
    html.includes(`<meta property="og:url" content="${expectedCanonical}"`)
  );
  check(
    `${route.path} embeds rendered #root markup`,
    /<div id="root"><div/.test(html),
    "#root is empty"
  );
  if (route.path === "/faq") {
    check("/faq ships FAQPage JSON-LD in the static HTML", html.includes("FAQPage"));
  }
  check(
    `${route.path} keeps the module entry script`,
    /<script type="module"[^>]+src="[^"]*assets\/index-[^"]+\.js"/.test(html)
  );
}

async function main() {
  if (!existsSync(join(DIST, "index.html"))) {
    console.error("dist/ is missing — run `npm run build` before `npm run prerender`.");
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
      "No Chrome/Edge binary found. Set CHROME_PATH to a Chrome executable to run the prerender."
    );
    process.exit(1);
  }

  // Idempotent: drop previously generated route directories before visiting.
  for (const route of ROUTES) {
    rmSync(join(DIST, route.path.slice(1)), { recursive: true, force: true });
  }

  const server = spawn(
    process.execPath,
    [viteBin, "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"],
    { cwd: ROOT, stdio: "ignore" }
  );
  let browser;
  try {
    await waitForServer(`${BASE}/`);

    browser = await puppeteer.launch({
      executablePath,
      headless: true,
      args: ["--no-first-run", "--no-default-browser-check", "--disable-extensions"],
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    if (typeof page.setBypassServiceWorker === "function") {
      await page.setBypassServiceWorker(true);
    }

    for (const route of ROUTES) {
      await page.goto(`${BASE}${route.path}`, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForFunction(
        (snippet) => document.querySelector("h1")?.textContent?.includes(snippet),
        { timeout: 20000 },
        route.h1
      );
      await page.waitForFunction(() => document.title.includes("China Travel Copilot"), {
        timeout: 10000,
      });

      const canonical = canonicalFor(route.path);
      await applyRouteMeta(page, canonical);
      const html = `<!doctype html>\n${await page.evaluate(() => document.documentElement.outerHTML)}`;

      const dir = join(DIST, route.path.slice(1));
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "index.html"), html);
      console.log(`prerendered ${route.path} → dist/${route.path.slice(1)}/index.html`);
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.kill();
  }

  for (const route of ROUTES) verifyWritten(route);

  for (const name of passed) console.log(`  ✓ ${name}`);
  if (failures.length > 0) {
    console.error(`\nPrerender verification failed (${failures.length} problem${failures.length === 1 ? "" : "s"}):`);
    for (const failure of failures) console.error(`  ✗ ${failure}`);
    process.exit(1);
  }
  console.log(
    `\nPrerender passed: ${passed.length} checks over ${ROUTES.length} routes (base ${BASE_PATH}, canonical ${SITE_BASE}/<route>/).`
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
