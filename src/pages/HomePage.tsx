import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ClipboardCheck,
  HeartPulse,
  Map,
  ShieldAlert,
  Smartphone,
  TrainFront,
} from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import ChoiceChips from "../components/ChoiceChips";
import PolicyWindowBanner from "../components/PolicyWindowBanner";
import RuleFreshnessNotice from "../components/RuleFreshnessNotice";
import { useTrip } from "../context/TripContext";
import { CITY_LABELS, GROUP_TYPE_LABELS } from "../data/labels";
import { PULSE_UPDATES } from "../data/pulse";
import { diagnoseItinerary, evaluateComplianceRules } from "../lib/engines";
import { useLocalizedContent } from "../lib/useLocalizedContent";
import { useLocalizedLabels } from "../lib/useLocalizedLabels";
import type { CityId, TravelGroupType } from "../types/china-travel";

const LATEST_UPDATES = [...PULSE_UPDATES]
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 3);

export default function HomePage() {
  const { t } = useTranslation();
  const labels = useLocalizedLabels();
  const localized = useLocalizedContent();
  const cityOptions = (Object.keys(CITY_LABELS) as CityId[]).map((value) => ({
    value,
    label: labels.city(value),
  }));
  const groupOptions = (Object.keys(GROUP_TYPE_LABELS) as TravelGroupType[]).map((value) => ({
    value,
    label: labels.group(value),
  }));
  const { trip, updateTrip, toggleCity, resetTrip, complianceInput, itineraryInput } = useTrip();

  const compliance = useMemo(
    () => evaluateComplianceRules(complianceInput),
    [complianceInput]
  );
  const itinerary = useMemo(() => diagnoseItinerary(itineraryInput), [itineraryInput]);

  const totalRules = compliance.alerts.length;
  const handledRules = compliance.alerts.filter((alert) => trip.checklist[alert.id]).length;
  const blockers = compliance.alerts.filter((alert) => alert.severity === "blocker").length;
  const progressPct = totalRules > 0 ? Math.round((handledRules / totalRules) * 100) : 0;
  const feasibilityLabel = {
    green: t("home.itineraryFeasible"),
    amber: t("home.itineraryWorkable"),
    red: t("home.itineraryRework"),
  } as const;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-500 p-6 text-white shadow-sm sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
          {t("home.eyebrow")}
        </div>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{t("home.title")}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-indigo-50">{t("home.intro")}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-white/15 px-2.5 py-1 font-medium">
            {t("home.days", { count: trip.days })}
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-1 font-medium">
            {labels.month(trip.travelMonth)}
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-1 font-medium">
            {labels.group(trip.groupType)}
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-1 font-medium">
            {t("home.passport", { code: trip.passportCountry || "—" })}
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-1 font-medium">
            {t("home.cities", { count: trip.cities.length })}
          </span>
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t("home.snapshotTitle")}
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <SnapshotCard
            to="/rules"
            icon={BadgeCheck}
            label={t("home.visaCard")}
            value={compliance.transitVisaEligible ? t("home.visaOk") : t("home.visaAttention")}
            detail={
              blockers > 0
                ? t("home.visaDetailBlocked", { count: blockers })
                : t("home.visaDetailOk")
            }
            toneClass={
              compliance.transitVisaEligible
                ? "border-emerald-200 bg-emerald-50/60"
                : "border-rose-200 bg-rose-50/60"
            }
            iconClass={
              compliance.transitVisaEligible ? "text-emerald-600" : "text-rose-600"
            }
          />
          <SnapshotCard
            to="/itinerary"
            icon={Map}
            label={t("home.itineraryCard")}
            value={feasibilityLabel[itinerary.feasibilityScore]}
            detail={t("home.itineraryDetail", {
              count: itinerary.diagnostics.length,
              days: trip.days,
              cities: trip.cities.length,
            })}
            toneClass={
              itinerary.feasibilityScore === "green"
                ? "border-emerald-200 bg-emerald-50/60"
                : itinerary.feasibilityScore === "amber"
                  ? "border-amber-200 bg-amber-50/60"
                  : "border-rose-200 bg-rose-50/60"
            }
            iconClass={
              itinerary.feasibilityScore === "green"
                ? "text-emerald-600"
                : itinerary.feasibilityScore === "amber"
                  ? "text-amber-600"
                  : "text-rose-600"
            }
          />
          <SnapshotCard
            to="/rules"
            icon={ClipboardCheck}
            label={t("home.checklistCard")}
            value={t("home.checklistValue", { handled: handledRules, total: totalRules })}
            detail={
              totalRules === 0
                ? t("home.checklistEmpty")
                : progressPct === 100
                  ? t("home.checklistDone")
                  : t("home.checklistProgress", { pct: progressPct })
            }
            toneClass="border-slate-200 bg-white"
            iconClass="text-indigo-600"
          />
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              {t("home.updatesTitle")}
            </h2>
            <p className="mt-1 text-xs text-slate-500">{t("home.updatesSubtitle")}</p>
          </div>
          <Link
            to="/pulse"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
          >
            {t("home.allUpdates")}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <RuleFreshnessNotice className="mt-3" />
        <PolicyWindowBanner className="mt-3" />
        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          {LATEST_UPDATES.map((update) => {
            const item = localized.pulse(update);
            return (
              <li key={update.id}>
                <Link
                  to="/pulse"
                  className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition-shadow hover:shadow-md"
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                    <time dateTime={update.date}>{update.date}</time>
                    <span aria-hidden="true">·</span>
                    <span>{update.city ? labels.city(update.city) : t("common.nationwide")}</span>
                  </span>
                  <span className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
                    {item.title}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            {t("home.contextTitle")}
          </h2>
          <button
            type="button"
            onClick={resetTrip}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            {t("home.reset")}
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("home.passportLabel")}</span>
            <input
              value={trip.passportCountry}
              onChange={(event) =>
                updateTrip({
                  passportCountry: event.target.value
                    .replace(/[^a-zA-Z]/g, "")
                    .toUpperCase()
                    .slice(0, 2),
                })
              }
              maxLength={2}
              placeholder="US"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase tracking-wide focus:border-indigo-500 focus:outline-none"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("home.daysLabel")}</span>
            <input
              type="number"
              min={1}
              max={90}
              value={trip.days}
              onChange={(event) => updateTrip({ days: Number(event.target.value) || 1 })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("home.monthLabel")}</span>
            <select
              value={trip.travelMonth}
              onChange={(event) => updateTrip({ travelMonth: Number(event.target.value) })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {Array.from({ length: 12 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  {labels.month(index + 1)}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("home.groupLabel")}</span>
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
        </div>

        <div className="mt-5">
          <div className="text-sm font-medium text-slate-700">{t("home.citiesLabel")}</div>
          <div className="mt-2">
            <ChoiceChips
              options={cityOptions}
              selected={trip.cities}
              onToggle={toggleCity}
              ariaLabel={t("home.citiesLabel")}
            />
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{t("home.checklistProgressLabel")}</span>
            <span>
              {handledRules}/{totalRules}
            </span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-emerald-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t("home.toolsTitle")}
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <EntryCard
            to="/itinerary"
            icon={Map}
            title={t("home.toolItinerary")}
            description={t("home.toolItineraryDesc")}
          />
          <EntryCard
            to="/rules"
            icon={ShieldAlert}
            title={t("home.toolRules")}
            description={t("home.toolRulesDesc")}
          />
          <EntryCard
            to="/survival"
            icon={Smartphone}
            title={t("home.toolApps")}
            description={t("home.toolAppsDesc")}
          />
          <EntryCard
            to="/transit"
            icon={TrainFront}
            title={t("home.toolTransit")}
            description={t("home.toolTransitDesc")}
          />
          <EntryCard
            to="/faq"
            icon={BookOpen}
            title={t("home.toolFaq")}
            description={t("home.toolFaqDesc")}
          />
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
        <div className="flex items-start gap-3">
          <HeartPulse className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-rose-900">{t("home.emergencyTitle")}</h2>
            <p className="mt-1 text-sm text-rose-800">{t("home.emergencyBody")}</p>
          </div>
        </div>
        <Link
          to="/emergency"
          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-700"
        >
          {t("home.emergencyAction")}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}

function SnapshotCard({
  to,
  icon: Icon,
  label,
  value,
  detail,
  toneClass,
  iconClass,
}: {
  to: string;
  icon: typeof BadgeCheck;
  label: string;
  value: string;
  detail: string;
  toneClass: string;
  iconClass: string;
}) {
  return (
    <Link
      to={to}
      className={`block rounded-xl border p-4 shadow-sm transition-shadow hover:shadow-md ${toneClass}`}
    >
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
        <Icon className={`h-4 w-4 ${iconClass}`} aria-hidden="true" />
        <span>{label}</span>
      </div>
      <div className="mt-1.5 text-lg font-semibold text-slate-900">{value}</div>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{detail}</p>
    </Link>
  );
}

function EntryCard({
  to,
  icon: Icon,
  title,
  description,
}: {
  to: string;
  icon: typeof Map;
  title: string;
  description: string;
}) {
  return (
    <Link
      to={to}
      className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 font-semibold text-slate-900">
          {title}
          <ArrowRight
            className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500"
            aria-hidden="true"
          />
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-slate-600">{description}</span>
      </span>
    </Link>
  );
}
