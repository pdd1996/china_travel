import { Clock, ExternalLink, Lightbulb, MapPin, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ATTRACTION_SOPS, TRANSFER_GUIDES } from "../data/transit";
import { useLocalizedContent } from "../lib/useLocalizedContent";
import { useLocalizedLabels } from "../lib/useLocalizedLabels";
import type { AttractionSop, TransitTransferGuide } from "../types/china-travel";

type TabId = "transfers" | "attractions";

const TABS = [
  { id: "transfers", labelKey: "transit.tabs.transfers" },
  { id: "attractions", labelKey: "transit.tabs.attractions" },
] as const satisfies ReadonlyArray<{ id: TabId; labelKey: string }>;

export default function TransitPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<TabId>("transfers");

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          {t("transit.eyebrow")}
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{t("transit.title")}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">{t("transit.intro")}</p>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("transit.tabsLabel")}>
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
            {t(item.labelKey)}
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
  const { t } = useTranslation();
  const localized = useLocalizedContent();
  const content = localized.transferGuide(guide);
  const [availableMinutes, setAvailableMinutes] = useState(guide.recommendedBufferMinutes);
  const delta = availableMinutes - guide.recommendedBufferMinutes;

  const status =
    delta >= 0
      ? { label: t("transit.status.ok"), className: "bg-emerald-50 text-emerald-700 ring-emerald-200" }
      : delta >= -45
        ? { label: t("transit.status.tight"), className: "bg-amber-50 text-amber-800 ring-amber-200" }
        : { label: t("transit.status.risky"), className: "bg-rose-50 text-rose-700 ring-rose-200" };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold leading-snug text-slate-900">
            {content.fromHub} <span className="text-slate-400">→</span> {content.toHub}
          </h2>
          <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {t("transit.recommendedBuffer", { count: guide.recommendedBufferMinutes })}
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
            {t("transit.stepByStep")}
          </h3>
          <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
            {content.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {t("transit.knownPitfalls")}
          </h3>
          <ul className="mt-1.5 space-y-1.5 text-sm leading-relaxed text-slate-700">
            {content.commonPitfalls.map((pitfall) => (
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
          <span className="font-medium">{t("transit.connectionWindow")}</span>
          <input
            type="number"
            min={0}
            max={720}
            step={15}
            value={availableMinutes}
            onChange={(event) => setAvailableMinutes(Number(event.target.value) || 0)}
            className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <span className="text-slate-500">{t("transit.minutesUnit")}</span>
          <span className="text-xs text-slate-500">
            {delta >= 0
              ? t("transit.headroom", { minutes: delta })
              : t("transit.shortfall", { minutes: Math.abs(delta) })}
          </span>
        </label>
      </div>

      <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span>{t("transit.lastVerified", { date: guide.lastVerified })}</span>
        {guide.redditRef ? <span>{t("transit.redditRef", { ref: guide.redditRef })}</span> : null}
        {guide.officialSourceUrl ? (
          <a
            href={guide.officialSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            {t("common.officialSource")}
          </a>
        ) : null}
      </footer>
    </article>
  );
}

function AttractionCard({ sop }: { sop: AttractionSop }) {
  const { t } = useTranslation();
  const { city } = useLocalizedLabels();
  const localized = useLocalizedContent();
  const content = localized.attractionSop(sop);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-base font-semibold leading-snug text-slate-900">
          {content.attractionName}
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {city(sop.city)}
        </span>
      </div>

      <div className="mt-3 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
          {t("transit.bookingRule")}
        </div>
        <p className="mt-1 text-sm text-slate-800">{content.bookingRule}</p>
      </div>

      <div className="mt-4">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {t("transit.gettingThere")}
        </h3>
        <div className="mt-2 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {t("transit.table.mode")}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {t("transit.table.cost")}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {t("transit.table.pros")}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {t("transit.table.cons")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 align-top">
              {content.transportOptions.map((option) => (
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
        {content.proTips.map((tip) => (
          <li key={tip} className="flex gap-2">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
            <span>{tip}</span>
          </li>
        ))}
      </ul>

      <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        <span>{t("transit.lastVerified", { date: sop.lastVerified })}</span>
        {sop.redditRef ? <span>{t("transit.redditRef", { ref: sop.redditRef })}</span> : null}
        {sop.officialSourceUrl ? (
          <a
            href={sop.officialSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            {t("common.officialSource")}
          </a>
        ) : null}
      </footer>
    </article>
  );
}
