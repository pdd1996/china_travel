import { ArrowRight, CalendarClock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  DATASET_ORDER,
  listRefreshedDatasets,
  RULE_LIBRARY_LAST_VERIFIED,
} from "../data/verified";
import { getFreshness, type FreshnessLevel } from "../lib/freshness";

const TONES: Record<
  FreshnessLevel,
  { wrap: string; icon: string; title: string; body: string; link: string }
> = {
  fresh: {
    wrap: "border-emerald-200 bg-emerald-50/70",
    icon: "text-emerald-600",
    title: "text-emerald-900",
    body: "text-emerald-800",
    link: "text-emerald-700 hover:text-emerald-900",
  },
  aging: {
    wrap: "border-amber-200 bg-amber-50/70",
    icon: "text-amber-600",
    title: "text-amber-900",
    body: "text-amber-800",
    link: "text-amber-700 hover:text-amber-900",
  },
  stale: {
    wrap: "border-rose-200 bg-rose-50/70",
    icon: "text-rose-600",
    title: "text-rose-900",
    body: "text-rose-800",
    link: "text-rose-700 hover:text-rose-900",
  },
};

const LEVEL_KEYS = {
  fresh: "freshness.levelFresh",
  aging: "freshness.levelAging",
  stale: "freshness.levelStale",
} as const;

const BODY_KEYS = {
  fresh: "freshness.bodyFresh",
  aging: "freshness.bodyAging",
  stale: "freshness.bodyStale",
} as const;

interface RuleFreshnessNoticeProps {
  /** Injectable clock so tests can pin a date. */
  now?: Date;
  className?: string;
}

/**
 * "Last verified" summary + automatic age warning for the curated rule library
 * (PRD §7.2 risk #1). Rendered on the cockpit and on `/pulse`.
 */
export default function RuleFreshnessNotice({
  now = new Date(),
  className = "",
}: RuleFreshnessNoticeProps) {
  const { t } = useTranslation();
  const freshness = getFreshness(RULE_LIBRARY_LAST_VERIFIED, now);
  const tone = TONES[freshness.level];
  const ago =
    freshness.days <= 0
      ? t("common.today")
      : freshness.days === 1
        ? t("common.oneDayAgo")
        : t("common.nDaysAgo", { count: freshness.days });

  const refreshed = listRefreshedDatasets();
  const refreshedNote =
    refreshed.length > 0
      ? t("freshness.refreshed", {
          datasets: refreshed.map((item) => `${item.label} (${item.date})`).join(" · "),
        })
      : t("freshness.allSame", { count: DATASET_ORDER.length });

  return (
    <div className={`rounded-xl border p-4 ${tone.wrap} ${className}`}>
      <div className="flex flex-wrap items-start gap-3">
        <CalendarClock className={`mt-0.5 h-4 w-4 shrink-0 ${tone.icon}`} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-semibold ${tone.title}`}>
            {t("freshness.title", { date: freshness.date })}
            <span className="font-normal">
              {" "}
              {t("freshness.meta", {
                ago,
                level: t(LEVEL_KEYS[freshness.level]),
              })}
            </span>
          </p>
          <p className={`mt-1 text-xs leading-relaxed ${tone.body}`}>
            {t(BODY_KEYS[freshness.level])}
          </p>
          <p className={`mt-1 text-[11px] ${tone.body}`}>{refreshedNote}</p>
        </div>
        <Link
          to="/pulse"
          className={`order-last inline-flex w-full items-center gap-1 text-xs font-semibold sm:ml-auto sm:w-auto ${tone.link}`}
        >
          {t("freshness.recentUpdates")}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
