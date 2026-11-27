import { CalendarCheck, ExternalLink, MessageSquare } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getFreshness } from "../lib/freshness";
import type { Severity } from "../types/china-travel";
import SeverityBadge from "./SeverityBadge";

interface RuleCardProps {
  title: string;
  severity: Severity;
  summary: string;
  actionRequired: string;
  lastVerified: string;
  redditRef?: string;
  officialSourceUrl?: string;
  /** Optional pre-flight checklist integration. */
  acknowledged?: boolean;
  onToggleAcknowledged?: () => void;
}

/**
 * Rule / compliance card (architecture §4.1): every card must surface
 * `severity`, `lastVerified` and the official source link required by PRD §7.2.
 */
export default function RuleCard({
  title,
  severity,
  summary,
  actionRequired,
  lastVerified,
  redditRef,
  officialSourceUrl,
  acknowledged,
  onToggleAcknowledged,
}: RuleCardProps) {
  const { t } = useTranslation();
  const freshness = getFreshness(lastVerified);
  const ago =
    freshness.days <= 0
      ? t("common.today")
      : freshness.days === 1
        ? t("common.oneDayAgo")
        : t("common.nDaysAgo", { count: freshness.days });
  const freshnessClass =
    freshness.level === "stale"
      ? "font-medium text-rose-600"
      : freshness.level === "aging"
        ? "text-amber-600"
        : "";

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-semibold leading-snug text-slate-900">{title}</h3>
        <SeverityBadge severity={severity} />
      </div>

      <p className="mt-2 text-sm leading-relaxed text-slate-600">{summary}</p>

      <div className="mt-3 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
          {t("common.whatToDo")}
        </div>
        <p className="mt-1 text-sm text-slate-800">{actionRequired}</p>
      </div>

      <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span className={`inline-flex items-center gap-1 ${freshnessClass}`}>
          <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {t("common.lastVerified", { date: lastVerified, ago })}
        </span>
        {redditRef ? (
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            r/chinatravel {redditRef}
          </span>
        ) : null}
        {officialSourceUrl ? (
          <a
            href={officialSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            {t("common.officialSource")}
          </a>
        ) : null}
        {onToggleAcknowledged ? (
          <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-600">
            <input
              type="checkbox"
              checked={Boolean(acknowledged)}
              onChange={onToggleAcknowledged}
              aria-label={t("ruleCard.markHandled", { title })}
              className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            {t("ruleCard.handled")}
          </label>
        ) : null}
      </footer>
    </article>
  );
}
