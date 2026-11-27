/**
 * Offline contract for the PWA (PRD Phase 3): the eight top-level routes are
 * served from the precached SPA shell while the device has no connection, and
 * both locale packs are part of the precache manifest.
 *
 * This module is intentionally dependency-free (no React / i18next imports) so
 * `vite.config.ts` can reuse it to derive the Service Worker navigation
 * fallback allowlist from a single source of truth.
 */
export const OFFLINE_ROUTE_PATHS = [
  "/",
  "/pulse",
  "/rules",
  "/survival",
  "/itinerary",
  "/transit",
  "/emergency",
  "/faq",
] as const;

export type OfflineRoutePath = (typeof OFFLINE_ROUTE_PATHS)[number];

/** Locale packs bundled by `src/i18n/index.ts` and cached by the Service Worker. */
export const OFFLINE_LOCALE_CODES = ["en", "zh-CN"] as const;

export type OfflineLocaleCode = (typeof OFFLINE_LOCALE_CODES)[number];

export interface OfflineRoute {
  path: OfflineRoutePath;
  /** i18next key under `nav.*` used for the user-facing page name. */
  navKey:
    | "cockpit"
    | "pulse"
    | "rules"
    | "survival"
    | "itinerary"
    | "transit"
    | "emergency"
    | "faq";
}

/** Same order as the routes declared in `App.tsx`. */
export const OFFLINE_ROUTES: readonly OfflineRoute[] = [
  { path: "/", navKey: "cockpit" },
  { path: "/pulse", navKey: "pulse" },
  { path: "/rules", navKey: "rules" },
  { path: "/survival", navKey: "survival" },
  { path: "/itinerary", navKey: "itinerary" },
  { path: "/transit", navKey: "transit" },
  { path: "/emergency", navKey: "emergency" },
  { path: "/faq", navKey: "faq" },
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Workbox `navigateFallbackAllowlist`: only the eight app routes fall back to
 * the precached `index.html` when offline. Deployed under GitHub Pages this
 * becomes `/^\/<repo>\/(?:pulse|rules|survival|itinerary|transit|emergency|faq)?\/?(?:\?.*)?$/`.
 *
 * Workbox matches the pattern against `pathname + search`, so an optional query
 * string (e.g. shared links with tracking parameters) is tolerated.
 */
export function buildNavigationFallbackAllowlist(base: string): RegExp[] {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const nestedRoutes = OFFLINE_ROUTE_PATHS.filter((path) => path !== "/").map((path) =>
    path.replace(/^\//, "")
  );
  return [
    new RegExp(`^${escapeRegExp(normalizedBase)}(?:${nestedRoutes.join("|")})?/?(?:\\?.*)?$`),
  ];
}
