import { AlertTriangle, CalendarClock, ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getActivePolicyWindowWarnings } from "../data/policyWindows";

interface PolicyWindowBannerProps {
  /** Injectable clock so tests can pin a date. */
  now?: Date;
  className?: string;
}

const TONES = {
  expiring: {
    wrap: "border-amber-200 bg-amber-50/70",
    icon: "text-amber-600",
    title: "text-amber-900",
    body: "text-amber-800",
    link: "text-amber-700 hover:text-amber-900",
  },
  expired: {
    wrap: "border-rose-200 bg-rose-50/70",
    icon: "text-rose-600",
    title: "text-rose-900",
    body: "text-rose-800",
    link: "text-rose-700 hover:text-rose-900",
  },
} as const;

/**
 * Runtime guard for hard policy windows (PRD §7.2 risk #1): shows a bilingual
 * "verify an extension" warning in the last 30 days, and a "the window closed —
 * verify before travel" warning afterwards. Rendered on the cockpit and `/rules`.
 *
 * This is deliberately data-driven (`src/data/policyWindows.ts`) and clock-
 * injectable: the static PWA can outlive a deployed data update, so the deadline
 * must be evaluated in the browser rather than only at build time.
 */
export default function PolicyWindowBanner({
  now = new Date(),
  className = "",
}: PolicyWindowBannerProps) {
  const { t } = useTranslation();
  const [warning] = getActivePolicyWindowWarnings(now);
  if (!warning) return null;

  const expired = warning.status === "expired";
  const tone = TONES[expired ? "expired" : "expiring"];
  const date = warning.window.endsAt.slice(0, 10);
  // Localised window labels are keyed by id; typed i18next keys require literals,
  // so add a branch when a new window is registered.
  const label =
    warning.window.id === "visa-free-unilateral-2028"
      ? t("policyWindow.windows.visa-free-unilateral-2028")
      : warning.window.label;

  return (
    <div role="status" className={`rounded-xl border p-4 ${tone.wrap} ${className}`}>
      <div className="flex flex-wrap items-start gap-3">
        {expired ? (
          <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${tone.icon}`} aria-hidden="true" />
        ) : (
          <CalendarClock className={`mt-0.5 h-4 w-4 shrink-0 ${tone.icon}`} aria-hidden="true" />
        )}
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-semibold ${tone.title}`}>
            {expired
              ? t("policyWindow.titleExpired", { date })
              : t("policyWindow.titleExpiring", { date, days: warning.daysUntilClose })}
          </p>
          <p className={`mt-1 text-xs leading-relaxed ${tone.body}`}>
            {expired
              ? t("policyWindow.bodyExpired", { date, label })
              : t("policyWindow.bodyExpiring", { date, label })}
          </p>
        </div>
        <a
          href={warning.window.officialSourceUrl}
          target="_blank"
          rel="noreferrer"
          className={`order-last inline-flex w-full items-center gap-1 text-xs font-semibold sm:ml-auto sm:w-auto ${tone.link}`}
        >
          {t("policyWindow.source")}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
