import { Clock, ExternalLink, Lightbulb, MapPin, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { CITY_LABELS } from "../data/labels";
import { ATTRACTION_SOPS, TRANSFER_GUIDES } from "../data/transit";
import type { AttractionSop, TransitTransferGuide } from "../types/china-travel";

type TabId = "transfers" | "attractions";

const TABS: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: "transfers", label: "Hub transfers" },
  { id: "attractions", label: "Attraction SOPs" },
];

export default function TransitPage() {
  const [tab, setTab] = useState<TabId>("transfers");

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          PRD §5.3 P0-4 · transit playbook
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Hub transfers &amp; attraction transit SOPs
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          The “last mile” is where trips break: airport-to-HSR connections, ferry schedules and
          Great Wall return rides. Each card states the recommended buffer and the known traps.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Transit section">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === item.id
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "transfers" ? (
        <section className="space-y-4">
          {TRANSFER_GUIDES.map((guide) => (
            <TransferCard key={guide.id} guide={guide} />
          ))}
        </section>
      ) : (
        <section className="space-y-4">
          {ATTRACTION_SOPS.map((sop) => (
            <AttractionCard key={sop.id} sop={sop} />
          ))}
        </section>
      )}
    </div>
  );
}

function TransferCard({ guide }: { guide: TransitTransferGuide }) {
  const [availableMinutes, setAvailableMinutes] = useState(guide.recommendedBufferMinutes);
  const delta = availableMinutes - guide.recommendedBufferMinutes;

  const status =
    delta >= 0
      ? { label: "OK", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" }
      : delta >= -45
        ? { label: "Tight", className: "bg-amber-50 text-amber-800 ring-amber-200" }
        : { label: "Risky", className: "bg-rose-50 text-rose-700 ring-rose-200" };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold leading-snug text-slate-900">
            {guide.fromHub} <span className="text-slate-400">→</span> {guide.toHub}
          </h2>
          <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Recommended buffer: {guide.recommendedBufferMinutes} minutes
          </p>
        </div>
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Step by step
          </h3>
          <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Known pitfalls
          </h3>
          <ul className="mt-1.5 space-y-1.5 text-sm leading-relaxed text-slate-700">
            {guide.commonPitfalls.map((pitfall) => (
              <li key={pitfall} className="flex gap-2">
                <TriangleAlert
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500"
                  aria-hidden="true"
                />
                <span>{pitfall}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <label className="flex flex-wrap items-center gap-3 text-sm text-slate-700">
          <span className="font-medium">Your actual connection window</span>
          <input
            type="number"
            min={0}
            max={720}
            step={15}
            value={availableMinutes}
            onChange={(event) => setAvailableMinutes(Number(event.target.value) || 0)}
            className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <span className="text-slate-500">minutes</span>
          <span className="text-xs text-slate-500">
            {delta >= 0
              ? `${delta} min of headroom against the recommendation`
              : `${Math.abs(delta)} min short of the recommendation`}
          </span>
        </label>
      </div>

      <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span>Last verified {guide.lastVerified}</span>
        {guide.redditRef ? <span>r/chinatravel {guide.redditRef}</span> : null}
        {guide.officialSourceUrl ? (
          <a
            href={guide.officialSourceUrl}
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

function AttractionCard({ sop }: { sop: AttractionSop }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-base font-semibold leading-snug text-slate-900">
          {sop.attractionName}
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {CITY_LABELS[sop.city]}
        </span>
      </div>

      <div className="mt-3 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
          Booking rule
        </div>
        <p className="mt-1 text-sm text-slate-800">{sop.bookingRule}</p>
      </div>

      <div className="mt-4">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Getting there: options compared
        </h3>
        <div className="mt-2 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Mode
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Cost
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Pros
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Cons
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 align-top">
              {sop.transportOptions.map((option) => (
                <tr key={option.mode}>
                  <td className="px-3 py-2 font-medium text-slate-800">{option.mode}</td>
                  <td className="px-3 py-2 text-slate-600">{option.estimatedCostRmb}</td>
                  <td className="px-3 py-2 text-xs text-slate-600">{option.pros}</td>
                  <td className="px-3 py-2 text-xs text-slate-600">{option.cons}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ul className="mt-4 space-y-1.5 text-sm leading-relaxed text-slate-700">
        {sop.proTips.map((tip) => (
          <li key={tip} className="flex gap-2">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
            <span>{tip}</span>
          </li>
        ))}
      </ul>

      <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span>Last verified {sop.lastVerified}</span>
        {sop.redditRef ? <span>r/chinatravel {sop.redditRef}</span> : null}
        {sop.officialSourceUrl ? (
          <a
            href={sop.officialSourceUrl}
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
