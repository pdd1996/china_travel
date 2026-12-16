/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { buildNavigationFallbackAllowlist } from "./src/pwa/offline";

/**
 * GitHub Pages needs a non-root `base` for project pages (served under /<repo>/).
 * CI provides GITHUB_ACTIONS / GITHUB_REPOSITORY automatically; local dev and
 * user/org pages (owner.github.io) keep the root base.
 */
function resolveBase(): string {
  const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
  const runningInActions = process.env.GITHUB_ACTIONS === "true";
  if (!runningInActions || !repoName || repoName.endsWith(".github.io")) return "/";
  return `/${repoName}/`;
}

const base = resolveBase();

/**
 * Keep vendor chunks small, and emit each locale pack as its own file so the
 * Service Worker precache manifest explicitly contains the `en` / `zh-CN`
 * language packs (PRD Phase 3 offline requirement).
 */
function manualChunks(id: string): string | undefined {
  const normalized = id.replace(/\\/g, "/");
  if (normalized.includes("/src/locales/en.json")) return "locale-en";
  if (normalized.includes("/src/locales/zh-CN.json")) return "locale-zh-CN";
  if (!normalized.includes("/node_modules/")) return undefined;
  if (normalized.includes("/i18next/") || normalized.includes("/react-i18next/")) {
    return "i18n-vendor";
  }
  if (normalized.includes("/lucide-react/")) return "icons-vendor";
  if (
    normalized.includes("/react/") ||
    normalized.includes("/react-dom/") ||
    normalized.includes("/react-router") ||
    normalized.includes("/scheduler/")
  ) {
    return "react-vendor";
  }
  return undefined;
}

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    /**
     * Offline PWA (PRD Phase 3). `generateSW` precaches the built app shell,
     * every JS/CSS/icon asset, both locale chunks and `manifest.webmanifest`.
     * All six routes are top-level SPA paths, so a single precached
     * `index.html` plus Workbox's navigation fallback serves them offline;
     * `navigateFallbackAllowlist` pins that fallback to exactly those routes.
     * SW registration is triggered from `src/pwa/registerPwa.ts` via the
     * `virtual:pwa-register` module (hence `injectRegister: "auto"` resolves to
     * "no extra script tag").
     */
    VitePWA({
      registerType: "prompt",
      injectRegister: "auto",
      includeAssets: ["apple-touch-icon.png"],
      manifest: {
        name: "China Travel Copilot — Offline Travel Toolkit",
        short_name: "China Travel",
        description:
          "Offline-friendly toolkit for foreign travellers in China: visa and packing rules, payments/eSIM survival kit, transit SOPs, international hospitals and bilingual help cards.",
        lang: "en",
        dir: "ltr",
        display: "standalone",
        theme_color: "#4f46e5",
        background_color: "#f8fafc",
        categories: ["travel", "utilities", "education"],
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html}"],
        navigateFallback: "index.html",
        navigateFallbackAllowlist: buildNavigationFallbackAllowlist(base),
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks,
      },
    },
  },
  test: {
    // Vitest 5's default exclude is only node_modules/.git. Agent worktrees live
    // under the gitignored `.cache/` directory; never collect their test copies,
    // otherwise local `npm test` / `eval:rules` run every test twice.
    exclude: ["**/node_modules/**", "**/.git/**", "**/.cache/**", "**/dist/**"],
  },
});
