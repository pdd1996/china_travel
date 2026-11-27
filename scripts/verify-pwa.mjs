#!/usr/bin/env node
/**
 * Post-build verification for the offline PWA (PRD Phase 3).
 *
 * Runs after `npm run build` in CI (and locally via `npm run verify:pwa`) and
 * asserts the generated artifacts really cover what the offline feature claims:
 *   - installable manifest (name / icons / start_url / scope, base-aware)
 *   - precached app shell, icons, manifest and both locale packs
 *   - Workbox navigation fallback pinned to the eight app routes
 *   - Service Worker registration pointing at the base-aware `/sw.js`
 *
 * Exits non-zero with a list of every failed check.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DIST = "dist";
const NESTED_ROUTES = ["pulse", "rules", "survival", "itinerary", "transit", "emergency", "faq"];
const passed = [];
const failures = [];

function check(name, condition, detail = "") {
  if (condition) {
    passed.push(name);
  } else {
    failures.push(detail ? `${name} — ${detail}` : name);
  }
}

function readDist(relativePath) {
  return readFileSync(join(DIST, relativePath), "utf-8");
}

function warnMissing(file, label) {
  if (!existsSync(join(DIST, file))) failures.push(`${label} missing from dist: ${file}`);
}

// ---------------------------------------------------------------- index.html
const indexPath = join(DIST, "index.html");
check("dist/index.html exists", existsSync(indexPath));
const indexHtml = existsSync(indexPath) ? readDist("index.html") : "";

const manifestHref = indexHtml.match(/<link[^>]+rel="manifest"[^>]+href="([^"]+)"/)?.[1] ?? "";
check("index.html links the web manifest", manifestHref.length > 0, "no <link rel=manifest>");
check(
  "manifest link is origin-absolute (works under a GitHub Pages sub-path)",
  manifestHref.startsWith("/"),
  manifestHref
);
check(
  "index.html declares theme-color and apple-touch-icon",
  /<meta name="theme-color" content="#[0-9a-fA-F]{6}"\s*\/?>/.test(indexHtml) &&
    /<link rel="apple-touch-icon"/.test(indexHtml)
);

const basePath = manifestHref.startsWith("/")
  ? manifestHref.slice(0, manifestHref.lastIndexOf("/") + 1)
  : "/";
const appleTouchHref = indexHtml.match(/<link[^>]+rel="apple-touch-icon"[^>]+href="([^"]+)"/)?.[1] ?? "";
const appleTouchFile = appleTouchHref.replace(new RegExp(`^${basePath}`), "");
if (appleTouchFile) warnMissing(appleTouchFile, "apple-touch-icon");

// ------------------------------------------------------------ web manifest
const manifestFile = manifestHref.slice(manifestHref.lastIndexOf("/") + 1) || "manifest.webmanifest";
warnMissing(manifestFile, "web manifest");
let manifest = null;
if (existsSync(join(DIST, manifestFile))) {
  try {
    manifest = JSON.parse(readDist(manifestFile));
  } catch (error) {
    failures.push(`web manifest is not valid JSON: ${String(error)}`);
  }
}

if (manifest) {
  check("manifest name is set", typeof manifest.name === "string" && manifest.name.length > 0);
  check(
    "manifest short_name fits an app label",
    typeof manifest.short_name === "string" && manifest.short_name.length > 0 && manifest.short_name.length <= 20
  );
  check("manifest display is standalone", manifest.display === "standalone");
  check("manifest theme_color is set", typeof manifest.theme_color === "string");
  check("manifest background_color is set", typeof manifest.background_color === "string");
  check("manifest start_url is base-aware", manifest.start_url === basePath, `${manifest.start_url} ≠ ${basePath}`);
  check("manifest scope matches the deploy base", manifest.scope === basePath, `${manifest.scope} ≠ ${basePath}`);

  const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
  const sizes = new Set(icons.map((icon) => icon.sizes));
  check("manifest ships 192px and 512px icons", sizes.has("192x192") && sizes.has("512x512"));
  check(
    "manifest ships a maskable icon",
    icons.some((icon) => String(icon.purpose ?? "").split(/\s+/).includes("maskable"))
  );
  for (const icon of icons) {
    if (typeof icon.src !== "string") {
      failures.push("manifest icon without src");
      continue;
    }
    warnMissing(icon.src.replace(new RegExp(`^${basePath}`), ""), `manifest icon "${icon.src}"`);
  }
}

// -------------------------------------------------------------- sw.js / SW
const swPath = join(DIST, "sw.js");
check("dist/sw.js exists", existsSync(swPath));
const sw = existsSync(swPath) ? readDist("sw.js") : "";

check("Service Worker precaches assets", sw.includes("precacheAndRoute"));
check(
  "Service Worker updates use the SKIP_WAITING handshake",
  sw.includes("SKIP_WAITING"),
  "waiting Service Worker could never be activated"
);

const precachedUrls = [...sw.matchAll(/url:"([^"]+)"/g)].map((match) => match[1]);
check("app shell index.html is precached", precachedUrls.includes("index.html"));
check(`${manifestFile} is precached`, precachedUrls.includes(manifestFile));
check(
  "English locale pack is precached",
  precachedUrls.some((url) => /(?:^|\/)locale-en-[^/]+\.js$/.test(url)),
  precachedUrls.filter((url) => url.includes("locale")).join(", ") || "no locale chunks"
);
check(
  "zh-CN locale pack is precached",
  precachedUrls.some((url) => /(?:^|\/)locale-zh-CN-[^/]+\.js$/.test(url)),
  "no zh-CN chunk"
);
for (const icon of ["pwa-192x192.png", "pwa-512x512.png", "pwa-maskable-512x512.png", "apple-touch-icon.png"]) {
  check(`${icon} is precached`, precachedUrls.includes(icon));
}

// Navigation fallback must resolve exactly the eight SPA routes, base included.
const allowlistLiteral = sw.match(/allowlist:\[(\/[^,\]]*\/[a-z]*)\]/)?.[1] ?? "";
check("Service Worker has a navigation fallback allowlist", allowlistLiteral.length > 0);
if (allowlistLiteral) {
  const lastSlash = allowlistLiteral.lastIndexOf("/");
  const routePattern = new RegExp(
    allowlistLiteral.slice(1, lastSlash),
    allowlistLiteral.slice(lastSlash + 1)
  );
  const routeUrls = ["", ...NESTED_ROUTES].map((route) => `${basePath}${route}`);
  const missing = routeUrls.filter((url) => !routePattern.test(url));
  check("all eight routes are in the navigation fallback allowlist", missing.length === 0, missing.join(", "));
  check(
    "navigation fallback ignores non-app paths",
    !routePattern.test(`${basePath}unknown`) && !routePattern.test(`${basePath}assets/index.js`)
  );
}

// Registration emitted by vite-plugin-pwa's virtual:pwa-register module.
const assetFiles = existsSync(join(DIST, "assets"))
  ? readdirSync(join(DIST, "assets")).filter((file) => file.endsWith(".js"))
  : [];
const registeredSwUrl = `${basePath}sw.js`;
const registersFromBundle = assetFiles.some((file) =>
  readDist(join("assets", file)).includes(registeredSwUrl)
);
check(`bundle registers the base-aware Service Worker (${registeredSwUrl})`, registersFromBundle);

// ------------------------------------------------------------------ report
for (const name of passed) console.log(`  ✓ ${name}`);
if (failures.length > 0) {
  console.error(`\nPWA verification failed (${failures.length} problem${failures.length === 1 ? "" : "s"}):`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}
console.log(`\nPWA verification passed: ${passed.length} checks (base ${basePath}, ${precachedUrls.length} precached URLs).`);
