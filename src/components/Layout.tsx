import {
  Compass,
  HeartPulse,
  Languages,
  Map,
  Radio,
  ShieldAlert,
  Smartphone,
  TrainFront,
  X,
} from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { BILINGUAL_CARDS } from "../data/emergency";
import { SUPPORTED_LOCALES, normalizeLocale, setAppLocale } from "../i18n";
import BilingualCard from "./BilingualCard";
import InstallPrompt from "./InstallPrompt";
import OfflineBanner from "./OfflineBanner";
import PageFallback from "./PageFallback";

const NAV_ITEMS = [
  { to: "/", key: "cockpit" as const, icon: Compass, end: true },
  { to: "/pulse", key: "pulse" as const, icon: Radio, end: false },
  { to: "/rules", key: "rules" as const, icon: ShieldAlert, end: false },
  { to: "/survival", key: "survival" as const, icon: Smartphone, end: false },
  { to: "/itinerary", key: "itinerary" as const, icon: Map, end: false },
  { to: "/transit", key: "transit" as const, icon: TrainFront, end: false },
  { to: "/emergency", key: "emergency" as const, icon: HeartPulse, end: false },
];

/**
 * Per-route document title + meta description keys (single source of truth for
 * the browser tab, the SSG pre-render script and social/link previews).
 * The values live in `src/locales/*.json` under `meta.routes.<key>`.
 */
const ROUTE_META = {
  "/": { title: "meta.routes.home.title", description: "meta.routes.home.description" },
  "/pulse": { title: "meta.routes.pulse.title", description: "meta.routes.pulse.description" },
  "/rules": { title: "meta.routes.rules.title", description: "meta.routes.rules.description" },
  "/survival": {
    title: "meta.routes.survival.title",
    description: "meta.routes.survival.description",
  },
  "/itinerary": {
    title: "meta.routes.itinerary.title",
    description: "meta.routes.itinerary.description",
  },
  "/transit": {
    title: "meta.routes.transit.title",
    description: "meta.routes.transit.description",
  },
  "/emergency": {
    title: "meta.routes.emergency.title",
    description: "meta.routes.emergency.description",
  },
  "/faq": { title: "meta.routes.faq.title", description: "meta.routes.faq.description" },
} as const;

type RoutePath = keyof typeof ROUTE_META;

/** Normalise `/rules/` → `/rules` so trailing-slash deep links still match. */
function resolveRouteMeta(pathname: string): (typeof ROUTE_META)[RoutePath] {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return ROUTE_META[normalized as RoutePath] ?? ROUTE_META["/"];
}

/**
 * App shell: sticky header (desktop nav + locale switcher), mobile bottom tab bar
 * (keeps 375px usable), disclaimer footer and the global bilingual emergency drawer.
 */
export default function Layout() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const routeMeta = resolveRouteMeta(location.pathname);
  const currentLocale = normalizeLocale(i18n.language);
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  // Per-route title + description, re-applied whenever the locale or route changes.
  useEffect(() => {
    document.title = t(routeMeta.title);
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", t(routeMeta.description));
  }, [t, routeMeta]);

  useEffect(() => {
    if (!emergencyOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEmergencyOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [emergencyOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="shrink-0 text-base font-bold tracking-tight text-slate-900">
            {t("brand.namePrefix")}{" "}
            <span className="text-indigo-600">{t("brand.nameAccent")}</span>
          </Link>

          <nav
            className="hidden flex-1 items-center justify-center gap-1 md:flex"
            aria-label={t("nav.primary")}
          >
            {NAV_ITEMS.map(({ to, key, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                {t(`nav.${key}`)}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <div
              className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label={t("layout.language")}
            >
              <Languages className="ml-1.5 h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              {SUPPORTED_LOCALES.map(({ code, label, ariaLabel }) => {
                const active = currentLocale === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setAppLocale(code)}
                    aria-pressed={active}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                      active
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {label}
                    {/* Visible label + screen-reader expansion avoids
                        "label-content-name-mismatch" while keeping "EN" / "中文" compact. */}
                    <span className="sr-only"> {ariaLabel}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setEmergencyOpen(true)}
              aria-haspopup="dialog"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700"
            >
              <HeartPulse className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t("layout.emergencyCards")}</span>
              <span className="sm:hidden">{t("layout.sosShort")}</span>
            </button>
          </div>
        </div>
      </header>

      <OfflineBanner />
      <InstallPrompt />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 md:pb-10">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 pb-24 text-center text-xs text-slate-500 md:pb-4">
        {t("layout.footerDisclaimer")}
      </footer>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden"
        aria-label={t("nav.primaryMobile")}
      >
        <div className="mx-auto grid max-w-lg grid-cols-7">
          {NAV_ITEMS.map(({ to, key, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-0.5 py-2 text-[10px] font-medium ${
                  isActive ? "text-indigo-600" : "text-slate-500"
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate">{t(`nav.${key}`)}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {emergencyOpen ? <EmergencyDrawer onClose={() => setEmergencyOpen(false)} /> : null}
    </div>
  );
}

function EmergencyDrawer({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40"
      role="dialog"
      aria-modal="true"
      aria-label={t("layout.drawerTitle")}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-slate-50 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{t("layout.drawerTitle")}</h2>
            <p className="mt-0.5 text-xs text-slate-500">{t("layout.drawerSubtitle")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label={t("layout.closeDrawer")}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            <div className="font-semibold">{t("layout.emergencyNumbersTitle")}</div>
            <p className="mt-1">{t("layout.emergencyNumbersLine")}</p>
            <p className="mt-1 text-xs">{t("layout.emergencyNumbersTip")}</p>
          </div>

          {BILINGUAL_CARDS.map((card) => (
            <BilingualCard
              key={card.id}
              englishTitle={card.englishTitle}
              englishExplain={card.englishExplain}
              chineseText={card.chineseText}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
