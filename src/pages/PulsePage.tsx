import {
  CalendarCheck,
  ExternalLink,
  Flag,
  MessageSquare,
  Radio,
  ShieldQuestion,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import RuleFreshnessNotice from "../components/RuleFreshnessNotice";
import SeverityBadge from "../components/SeverityBadge";
import { CITY_LABELS } from "../data/labels";
import {
  PULSE_CATEGORIES,
  PULSE_CATEGORY_LABELS,
  PULSE_REPORT_URL,
  PULSE_UPDATES,
} from "../data/pulse";
import { formatDaysAgo, getFreshness } from "../lib/freshness";
import type { PulseCategory, PulseUpdate } from "../types/china-travel";

type CategoryFilter = PulseCategory | "all";

const SORTED_UPDATES = [...PULSE_UPDATES].sort((a, b) => b.date.localeCompare(a.date));

interface PulsePageProps {
  /** Injectable clock so tests can pin the freshness window. */
  now?: Date;
}

/**
 * Phase 3 §6 "recent pitfalls" feed: short, dated, reviewed updates from
 * traveller reports plus the rule library's freshness state.
 */
export default function PulsePage({ now = new Date() }: PulsePageProps) {
  const [category, setCategory] = useState<CategoryFilter>("all");

  const filtered = useMemo(
    () =>
      category === "all"
        ? SORTED_UPDATES
        : SORTED_UPDATES.filter((update) => update.category === category),
    [category]
  );

  const latestDate = SORTED_UPDATES[0]?.date;

  return (
    <div className="space-y-6">
      <header>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
          <Radio className="h-4 w-4" aria-hidden="true" />
          PRD Phase 3 · recent pitfalls
        </div>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Recent pitfalls &amp; rule updates
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Short, dated updates from traveller reports and official-notice re-checks. Every entry is
          curated — nothing is published raw — and each one links back to its source. Read the
          newest three on the cockpit or browse the full feed here.
        </p>
      </header>

      <RuleFreshnessNotice now={now} />

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Latest updates
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {SORTED_UPDATES.length} entries · newest {latestDate}
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter updates by category"
          className="mt-3 flex flex-wrap gap-1.5"
        >
          <FilterChip active={category === "all"} onClick={() => setCategory("all")}>
            All
          </FilterChip>
          {PULSE_CATEGORIES.map((value) => (
            <FilterChip
              key={value}
              active={category === value}
              onClick={() => setCategory(value)}
            >
              {PULSE_CATEGORY_LABELS[value]}
            </FilterChip>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          {filtered.map((update) => (
            <PulseCard key={update.id} update={update} />
          ))}
          {filtered.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              No updates in this category yet — check back after the next review.
            </p>
          ) : null}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <ShieldQuestion className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900">
              Spotted something outdated or wrong?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Open a “Rule report” issue with the city, what happened, and the official page you
              checked. Reports are triaged by maintainers, verified against official sources, then
              published here and reflected in the rule library’s Last Verified date.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a
                href={PULSE_REPORT_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                Report an outdated rule
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <Link to="/rules" className="text-xs font-semibold text-indigo-600 hover:underline">
                Back to the rules radar
              </Link>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              This page is part of the offline PWA: after the first visit it opens without a
              connection. The report link and official sources need the internet.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? "border-indigo-600 bg-indigo-600 text-white"
          : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
      }`}
    >
      {children}
    </button>
  );
}

function PulseCard({ update }: { update: PulseUpdate }) {
  const verified = getFreshness(update.lastVerified);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
        <time dateTime={update.date}>{update.date}</time>
        <span aria-hidden="true">·</span>
        <span>{update.city ? CITY_LABELS[update.city] : "Nationwide"}</span>
        <span aria-hidden="true">·</span>
        <span>{PULSE_CATEGORY_LABELS[update.category]}</span>
        <SeverityBadge severity={update.severity} className="ml-auto" />
      </div>

      <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900">{update.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{update.summary}</p>

      <div className="mt-2 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
          What to do
        </div>
        <p className="mt-1 text-sm text-slate-800">{update.action}</p>
      </div>

      <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Verified {update.lastVerified} · {formatDaysAgo(verified.days)}
        </span>
        {update.communityReported ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-800 ring-1 ring-amber-200">
            Community reported · pending official notice
          </span>
        ) : null}
        {update.redditRef ? (
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            r/chinatravel {update.redditRef}
          </span>
        ) : null}
        {update.officialSourceUrl ? (
          <a
            href={update.officialSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Official source
          </a>
        ) : null}
      </footer>
    </article>
  );
}
