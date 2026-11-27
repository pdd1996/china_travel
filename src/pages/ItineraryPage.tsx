import { CalendarDays, CheckCircle2, ExternalLink, MapPin, TriangleAlert, XCircle } from "lucide-react";
import { useMemo } from "react";
import ChoiceChips from "../components/ChoiceChips";
import SeverityBadge from "../components/SeverityBadge";
import { useTrip, type HolidayOption } from "../context/TripContext";
import { CITY_LABELS, GROUP_TYPE_LABELS, MONTH_LABELS } from "../data/labels";
import { diagnoseItinerary } from "../lib/engines";
import type {
  CityId,
  ItineraryDiagnosisResult,
  ItineraryTemplate,
  TravelGroupType,
} from "../types/china-travel";

const CITY_OPTIONS = (Object.keys(CITY_LABELS) as CityId[]).map((value) => ({
  value,
  label: CITY_LABELS[value],
}));

const GROUP_OPTIONS = (Object.keys(GROUP_TYPE_LABELS) as TravelGroupType[]).map((value) => ({
  value,
  label: GROUP_TYPE_LABELS[value],
}));

const HOLIDAY_OPTIONS: ReadonlyArray<{ value: HolidayOption; label: string }> = [
  { value: "none", label: "Not a public-holiday window" },
  { value: "spring_festival", label: "Spring Festival / Chinese New Year" },
  { value: "labour_day", label: "Labour Day (1–5 May)" },
  { value: "national_day", label: "National Day (1–7 Oct)" },
];

const FEASIBILITY_CONFIG: Record<
  ItineraryDiagnosisResult["feasibilityScore"],
  {
    label: string;
    hint: string;
    icon: typeof CheckCircle2;
    wrapper: string;
    iconClass: string;
  }
> = {
  green: {
    label: "Feasible",
    hint: "No blockers found for this shape of trip.",
    icon: CheckCircle2,
    wrapper: "border-emerald-200 bg-emerald-50/60",
    iconClass: "text-emerald-600",
  },
  amber: {
    label: "Workable with fixes",
    hint: "Warnings only — tighten the pace or adjust expectations.",
    icon: TriangleAlert,
    wrapper: "border-amber-200 bg-amber-50/60",
    iconClass: "text-amber-600",
  },
  red: {
    label: "Needs rework",
    hint: "At least one blocker: change the dates or the route before booking.",
    icon: XCircle,
    wrapper: "border-rose-200 bg-rose-50/60",
    iconClass: "text-rose-600",
  },
};

export default function ItineraryPage() {
  const { trip, updateTrip, toggleCity, itineraryInput } = useTrip();
  const diagnosis = useMemo(() => diagnoseItinerary(itineraryInput), [itineraryInput]);
  const config = FEASIBILITY_CONFIG[diagnosis.feasibilityScore];
  const FeasibilityIcon = config.icon;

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
          PRD §5.3 P0-3 · reality check
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Reality-checked itinerary builder
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Describe the trip you are considering. The checker flags holiday collisions, aggressive
          pacing, winter-with-baby mismatches and overtourism traps before you book anything.
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Trip shape
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Days on the ground</span>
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
            <span className="font-medium text-slate-700">Travel month</span>
            <select
              value={trip.travelMonth}
              onChange={(event) => updateTrip({ travelMonth: Number(event.target.value) })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {MONTH_LABELS.map((label, index) => (
                <option key={label} value={index + 1}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">Travelling as</span>
            <select
              value={trip.groupType}
              onChange={(event) =>
                updateTrip({ groupType: event.target.value as TravelGroupType })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {GROUP_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">Holiday overlap</span>
            <select
              value={trip.includesChineseHoliday}
              onChange={(event) =>
                updateTrip({ includesChineseHoliday: event.target.value as HolidayOption })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {HOLIDAY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-5">
          <div className="text-sm font-medium text-slate-700">Cities you want to cover</div>
          <div className="mt-2">
            <ChoiceChips
              options={CITY_OPTIONS}
              selected={trip.cities}
              onToggle={toggleCity}
              ariaLabel="Cities you want to cover"
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {trip.cities.length} cities selected · pace ≈{" "}
            {(trip.days / Math.max(1, trip.cities.length)).toFixed(1)} days per stop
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
              Feasibility score
            </div>
            <h2 className="mt-0.5 text-lg font-semibold text-slate-900">{config.label}</h2>
            <p className="mt-1 text-sm text-slate-700">
              {config.hint} {diagnosis.diagnostics.length} finding
              {diagnosis.diagnostics.length === 1 ? "" : "s"} below.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Diagnostics ({diagnosis.diagnostics.length})
        </h2>

        {diagnosis.diagnostics.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-white p-4 text-sm text-slate-600 shadow-sm">
            Nothing flagged. You still need to reserve attractions and trains once dates are
            fixed — availability is not part of this check.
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
                  What to change
                </div>
                <p className="mt-1 text-sm text-slate-800">{diagnostic.recommendation}</p>
              </div>
              <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  Last verified {diagnostic.lastVerified}
                </span>
                {diagnostic.redditRef ? (
                  <span>r/chinatravel {diagnostic.redditRef}</span>
                ) : null}
                {diagnostic.officialSourceUrl ? (
                  <a
                    href={diagnostic.officialSourceUrl}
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
          ))
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Recommended templates
          </h2>
          <span className="text-xs text-slate-500">
            Applying a template overwrites the shared trip context (also used by /rules)
          </span>
        </div>

        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          {diagnosis.recommendedTemplates.map((template) => (
            <article
              key={template.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-base font-semibold leading-snug text-slate-900">
                  {template.title}
                </h3>
                <span className="inline-flex shrink-0 items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {template.days} days
                </span>
              </div>

              <ul className="mt-3 space-y-2 text-sm">
                {template.route.map((stop) => (
                  <li key={`${template.id}-${stop.city}`} className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
                    <div>
                      <div className="font-medium text-slate-800">
                        {CITY_LABELS[stop.city]}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          · {stop.nights} night{stop.nights === 1 ? "" : "s"}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">{stop.highlight}</div>
                    </div>
                  </li>
                ))}
              </ul>

              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                <span className="font-semibold">Honest caveat: </span>
                {template.honestCaveat}
              </p>

              <div className="mt-auto pt-3">
                <button
                  type="button"
                  onClick={() => applyTemplate(template)}
                  className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Use this route
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
