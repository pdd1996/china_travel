import { ArrowRight, CalendarClock } from "lucide-react";
import { Link } from "react-router-dom";
import {
  DATASET_ORDER,
  listRefreshedDatasets,
  RULE_LIBRARY_LAST_VERIFIED,
} from "../data/verified";
import {
  formatDaysAgo,
  getFreshness,
  FRESHNESS_LEVEL_LABELS,
  type FreshnessLevel,
} from "../lib/freshness";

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

const BODY_COPY: Record<FreshnessLevel, string> = {
  fresh: "All rules are inside the 90-day review window. Still confirm visa, packing and transit details with the official source before booking.",
  aging:
    "Some rules are over 90 days old and due for re-check — double-check visa, packing and transit details before you rely on them.",
  stale:
    "The rule library is over 180 days old. Treat policy details as unverified until you confirm them with the official source.",
};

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
  const freshness = getFreshness(RULE_LIBRARY_LAST_VERIFIED, now);
  const tone = TONES[freshness.level];
  const refreshed = listRefreshedDatasets();
  const refreshedNote =
    refreshed.length > 0
      ? `Re-checked since: ${refreshed
          .map((item) => `${item.label} (${item.date})`)
          .join(" · ")}.`
      : `All ${DATASET_ORDER.length} datasets share this review date.`;

  return (
    <div className={`rounded-xl border p-4 ${tone.wrap} ${className}`}>
      <div className="flex flex-wrap items-start gap-3">
        <CalendarClock className={`mt-0.5 h-4 w-4 shrink-0 ${tone.icon}`} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-semibold ${tone.title}`}>
            Rule library last verified {freshness.date}
            <span className="font-normal">
              {" "}
              · {formatDaysAgo(freshness.days)} · {FRESHNESS_LEVEL_LABELS[freshness.level]}
            </span>
          </p>
          <p className={`mt-1 text-xs leading-relaxed ${tone.body}`}>{BODY_COPY[freshness.level]}</p>
          <p className={`mt-1 text-[11px] ${tone.body}`}>{refreshedNote}</p>
        </div>
        <Link
          to="/pulse"
          className={`order-last inline-flex w-full items-center gap-1 text-xs font-semibold sm:ml-auto sm:w-auto ${tone.link}`}
        >
          Recent updates
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
