import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CircleHelp,
  ExternalLink,
  Flag,
  Landmark,
  Languages,
  MoonStar,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import JsonLd from "../components/JsonLd";
import { FAQ_CATEGORIES, FAQ_CATEGORY_LABELS, FAQ_ENTRIES } from "../data/faq";
import { PULSE_REPORT_URL } from "../data/pulse";
import { formatDaysAgo, getFreshness } from "../lib/freshness";
import type { FaqCategory, FaqEntry } from "../types/china-travel";

const CATEGORY_ICONS: Record<FaqCategory, LucideIcon> = {
  shopping: ShoppingBag,
  language: Languages,
  offbeat: Landmark,
  nightlife: MoonStar,
  practical: CircleHelp,
};

interface FaqPageProps {
  /** Injectable clock so tests can pin the freshness window. */
  now?: Date;
}

/**
 * P2 long-tail FAQ (PRD §5.3): shopping/electronics, language, offbeat
 * destinations, nightlife and practical edge cases that do not fit a tool page.
 */
export default function FaqPage({ now = new Date() }: FaqPageProps) {
  const [category, setCategory] = useState<FaqCategory | "all">("all");

  const filtered = useMemo(
    () =>
      category === "all"
        ? FAQ_ENTRIES
        : FAQ_ENTRIES.filter((entry) => entry.category === category),
    [category]
  );

  const faqJsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": "https://pdd1996.github.io/china_travel/faq#faqpage",
      url: "https://pdd1996.github.io/china_travel/faq",
      name: "China Travel Copilot — long-tail FAQ",
      inLanguage: "en",
      mainEntity: FAQ_ENTRIES.map((entry) => ({
        "@type": "Question",
        name: entry.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: [entry.answer, ...entry.details, entry.action ?? ""].filter(Boolean).join(" "),
        },
      })),
    }),
    []
  );

  return (
    <div className="space-y-6">
      <JsonLd id="faq-jsonld" data={faqJsonLd} />

      <header>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          PRD §5.3 P2 · long-tail answers
        </div>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Long-tail FAQ &amp; cultural mini-tools
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Edge cases that do not deserve a whole tool page but keep coming up: buying electronics
          in China, Sichuan phrases, offbeat destinations, nightlife and practical “can I / do I
          need” questions. Answers are dated, sourced and part of the offline cache.
        </p>
      </header>

      <div
        role="group"
        aria-label="Filter FAQ by category"
        className="flex flex-wrap gap-1.5"
      >
        <FilterChip active={category === "all"} onClick={() => setCategory("all")}>
          All ({FAQ_ENTRIES.length})
        </FilterChip>
        {FAQ_CATEGORIES.map((value) => (
          <FilterChip
            key={value}
            active={category === value}
            onClick={() => setCategory(value)}
          >
            {FAQ_CATEGORY_LABELS[value]} ({FAQ_ENTRIES.filter((e) => e.category === value).length})
          </FilterChip>
        ))}
      </div>

      <section className="space-y-3">
        {filtered.map((entry) => (
          <FaqCard key={entry.id} entry={entry} now={now} />
        ))}
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            No answers in this category yet.
          </p>
        ) : null}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900">Can&apos;t find your answer?</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Recent rule changes and traveller pitfalls live on the{" "}
              <Link to="/pulse" className="font-medium text-indigo-600 hover:underline">
                updates feed
              </Link>
              ; for anything else, open a rule-report issue with the question and what you have
              already checked.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a
                href={PULSE_REPORT_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                Suggest a question
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <Link
                to="/pulse"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
              >
                Recent updates
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/survival"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Apps &amp; payments troubleshooter
              </Link>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              FAQ answers are cached for offline use. Outbound links need the internet.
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
  children: ReactNode;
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

function FaqCard({ entry, now }: { entry: FaqEntry; now: Date }) {
  const Icon = CATEGORY_ICONS[entry.category];
  const freshness = getFreshness(entry.lastVerified, now);
  const freshnessClass =
    freshness.level === "stale"
      ? "font-medium text-rose-600"
      : freshness.level === "aging"
        ? "text-amber-600"
        : "text-slate-500";

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1 font-medium text-indigo-600">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {FAQ_CATEGORY_LABELS[entry.category]}
        </span>
        <span className={`ml-auto inline-flex items-center gap-1 ${freshnessClass}`}>
          <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Verified {entry.lastVerified} · {formatDaysAgo(freshness.days)}
        </span>
      </div>

      <h2 className="mt-2 text-base font-semibold leading-snug text-slate-900">
        {entry.question}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{entry.answer}</p>

      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-600">
        {entry.details.map((detail) => (
          <li key={detail}>{detail}</li>
        ))}
      </ul>

      {entry.action ? (
        <div className="mt-3 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
            What to do
          </div>
          <p className="mt-1 text-sm text-slate-800">{entry.action}</p>
        </div>
      ) : null}

      <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        {entry.redditRef ? <span>r/chinatravel {entry.redditRef}</span> : null}
        {entry.communitySource ? <span>{entry.communitySource}</span> : null}
        {entry.officialSourceUrl ? (
          <a
            href={entry.officialSourceUrl}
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
