import { CalendarDays, CheckCircle2, ExternalLink, MapPin, TriangleAlert, XCircle } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import ChoiceChips from "../components/ChoiceChips";
import SeverityBadge from "../components/SeverityBadge";
import { useTrip, type HolidayOption } from "../context/TripContext";
import { CITY_LABELS, GROUP_TYPE_LABELS } from "../data/labels";
import { diagnoseItinerary } from "../lib/engines";
import { useEngineI18n } from "../lib/useEngineI18n";
import { useLocalizedContent } from "../lib/useLocalizedContent";
import { useLocalizedLabels } from "../lib/useLocalizedLabels";
import type {
  CityId,
  ItineraryDiagnosisResult,
  ItineraryTemplate,
  TravelGroupType,
} from "../types/china-travel";

const MONTH_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

const HOLIDAY_OPTIONS = [
  { value: "none", labelKey: "itinerary.holidays.none" },
  { value: "spring_festival", labelKey: "itinerary.holidays.spring_festival" },
  { value: "labour_day", labelKey: "itinerary.holidays.labour_day" },
  { value: "national_day", labelKey: "itinerary.holidays.national_day" },
] as const satisfies ReadonlyArray<{ value: HolidayOption; labelKey: string }>;

const FEASIBILITY_CONFIG: Record<
  ItineraryDiagnosisResult["feasibilityScore"],
  {
    icon: typeof CheckCircle2;
    wrapper: string;
    iconClass: string;
  }
> = {
  green: {
    icon: CheckCircle2,
    wrapper: "border-emerald-200 bg-emerald-50/60",
    iconClass: "text-emerald-600",
  },
  amber: {
    icon: TriangleAlert,
    wrapper: "border-amber-200 bg-amber-50/60",
    iconClass: "text-amber-600",
  },
  red: {
    icon: XCircle,
    wrapper: "border-rose-200 bg-rose-50/60",
    iconClass: "text-rose-600",
  },
};

const FEASIBILITY_LABEL_KEYS = {
  green: "itinerary.feasibility.green.label",
  amber: "itinerary.feasibility.amber.label",
  red: "itinerary.feasibility.red.label",
} as const;

const FEASIBILITY_HINT_KEYS = {
  green: "itinerary.feasibility.green.hint",
  amber: "itinerary.feasibility.amber.hint",
  red: "itinerary.feasibility.red.hint",
} as const;

export default function ItineraryPage() {
  const { t } = useTranslation();
  const localized = useLocalizedContent();
  const engineI18n = useEngineI18n();
  const { city, month, group } = useLocalizedLabels();
  const { trip, updateTrip, toggleCity, itineraryInput } = useTrip();
  const diagnosis = useMemo(
    () => diagnoseItinerary(itineraryInput, engineI18n),
    [itineraryInput, engineI18n]
  );
  const config = FEASIBILITY_CONFIG[diagnosis.feasibilityScore];
  const FeasibilityIcon = config.icon;
  const cityOptions = (Object.keys(CITY_LABELS) as CityId[]).map((value) => ({
    value,
    label: city(value),
  }));
  const groupOptions = (Object.keys(GROUP_TYPE_LABELS) as TravelGroupType[]).map((value) => ({
    value,
    label: group(value),
  }));

  function applyTemplate(template: ItineraryTemplate) {
    updateTrip({
      days: template.days,
      cities: template.route.map((stop) => stop.city),
    });
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          {t("itinerary.eyebrow")}
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{t("itinerary.title")}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          {t("itinerary.intro")}
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t("itinerary.tripShape")}
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("itinerary.daysLabel")}</span>
            <input
              type="number"
              min={1}
              max={60}
              value={trip.days}
              onChange={(event) => updateTrip({ days: Number(event.target.value) || 1 })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("itinerary.monthLabel")}</span>
            <select
              value={trip.travelMonth}
              onChange={(event) => updateTrip({ travelMonth: Number(event.target.value) })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {MONTH_VALUES.map((value) => (
                <option key={value} value={value}>
                  {month(value)}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("itinerary.groupLabel")}</span>
            <select
              value={trip.groupType}
              onChange={(event) =>
                updateTrip({ groupType: event.target.value as TravelGroupType })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {groupOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("itinerary.holidayLabel")}</span>
            <select
              value={trip.includesChineseHoliday}
              onChange={(event) =>
                updateTrip({ includesChineseHoliday: event.target.value as HolidayOption })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {HOLIDAY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-5">
          <div className="text-sm font-medium text-slate-700">{t("itinerary.citiesLabel")}</div>
          <div className="mt-2">
            <ChoiceChips
              options={cityOptions}
              selected={trip.cities}
              onToggle={toggleCity}
              ariaLabel={t("itinerary.citiesLabel")}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {t("itinerary.selectionSummary", {
              count: trip.cities.length,
              pace: (trip.days / Math.max(1, trip.cities.length)).toFixed(1),
            })}
          </p>
        </div>
      </section>

      <section
        className={`rounded-xl border p-5 shadow-sm ${config.wrapper}`}
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <FeasibilityIcon
            className={`mt-0.5 h-6 w-6 shrink-0 ${config.iconClass}`}
            aria-hidden="true"
          />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t("itinerary.feasibilityScore")}
            </div>
            <h2 className="mt-0.5 text-lg font-semibold text-slate-900">
              {t(FEASIBILITY_LABEL_KEYS[diagnosis.feasibilityScore])}
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              {t("itinerary.findingsSummary", {
                count: diagnosis.diagnostics.length,
                hint: t(FEASIBILITY_HINT_KEYS[diagnosis.feasibilityScore]),
              })}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t("itinerary.diagnosticsTitle", { count: diagnosis.diagnostics.length })}
        </h2>

        {diagnosis.diagnostics.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-white p-4 text-sm text-slate-600 shadow-sm">
            {t("itinerary.emptyState")}
          </div>
        ) : (
          diagnosis.diagnostics.map((diagnostic) => (
            <article
              key={diagnostic.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-base font-semibold leading-snug text-slate-900">
                  {diagnostic.title}
                </h3>
                <SeverityBadge severity={diagnostic.severity} />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{diagnostic.reason}</p>
              <div className="mt-3 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
                  {t("itinerary.whatToChange")}
                </div>
                <p className="mt-1 text-sm text-slate-800">{diagnostic.recommendation}</p>
              </div>
              <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("itinerary.lastVerified", { date: diagnostic.lastVerified })}
                </span>
                {diagnostic.redditRef ? (
                  <span>{t("itinerary.redditRef", { ref: diagnostic.redditRef })}</span>
                ) : null}
                {diagnostic.officialSourceUrl ? (
                  <a
                    href={diagnostic.officialSourceUrl}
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
          ))
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            {t("itinerary.recommendedTemplates")}
          </h2>
          <span className="text-xs text-slate-500">{t("itinerary.templateNote")}</span>
        </div>

        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          {diagnosis.recommendedTemplates.map((template) => {
            const content = localized.itineraryTemplate(template);
            return (
              <article
                key={template.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-base font-semibold leading-snug text-slate-900">
                    {content.title}
                  </h3>
                  <span className="inline-flex shrink-0 items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {t("itinerary.templateDays", { count: template.days })}
                  </span>
                </div>

                <ul className="mt-3 space-y-2 text-sm">
                  {content.route.map((stop) => (
                    <li key={`${template.id}-${stop.city}`} className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
                      <div>
                        <div className="font-medium text-slate-800">
                          {city(stop.city)}{" "}
                          <span className="text-xs font-normal text-slate-500">
                            · {t("itinerary.nights", { count: stop.nights })}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500">{stop.highlight}</div>
                      </div>
                    </li>
                  ))}
                </ul>

                <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                  <span className="font-semibold">{t("itinerary.honestCaveatLabel")}</span>
                  {content.honestCaveat}
                </p>

                <div className="mt-auto pt-3">
                  <button
                    type="button"
                    onClick={() => applyTemplate(template)}
                    className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    {t("itinerary.useRoute")}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
