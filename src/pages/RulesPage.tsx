import { BadgeCheck, ClipboardCheck, ExternalLink } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import ChoiceChips from "../components/ChoiceChips";
import PolicyWindowBanner from "../components/PolicyWindowBanner";
import RuleCard from "../components/RuleCard";
import { useTrip } from "../context/TripContext";
import {
  CITY_LABELS,
  GEAR_LABELS,
  NEXT_REGION_LABELS,
  ORIGIN_REGION_LABELS,
  TRANSPORT_LABELS,
} from "../data/labels";
import { evaluateComplianceRules } from "../lib/engines";
import { useEngineI18n } from "../lib/useEngineI18n";
import { useLocalizedLabels } from "../lib/useLocalizedLabels";
import { useLocalizedContent } from "../lib/useLocalizedContent";
import type {
  CityId,
  ComplianceCheckInput,
  GearItem,
  TransportMode,
} from "../types/china-travel";

const CITY_IDS = Object.keys(CITY_LABELS) as CityId[];

const TRANSPORT_IDS = Object.keys(TRANSPORT_LABELS) as TransportMode[];

const GEAR_IDS = Object.keys(GEAR_LABELS) as GearItem[];

const ORIGIN_IDS = (
  Object.keys(ORIGIN_REGION_LABELS) as ComplianceCheckInput["originRegion"][]
);

const NEXT_IDS = (
  Object.keys(NEXT_REGION_LABELS) as ComplianceCheckInput["nextDestinationRegion"][]
);

const NIA_URL = "https://www.nia.gov.cn/";

export default function RulesPage() {
  const { t } = useTranslation();
  const labels = useLocalizedLabels();
  const localized = useLocalizedContent();
  const engineI18n = useEngineI18n();
  const {
    trip,
    updateTrip,
    toggleCity,
    toggleTransport,
    toggleGear,
    setChecklistItem,
    complianceInput,
  } = useTrip();

  const cityOptions = CITY_IDS.map((value) => ({ value, label: labels.city(value) }));
  const transportOptions = TRANSPORT_IDS.map((value) => ({
    value,
    label: labels.transport(value),
  }));
  const gearOptions = GEAR_IDS.map((value) => ({ value, label: labels.gear(value) }));
  const originOptions = ORIGIN_IDS.map((value) => ({ value, label: labels.origin(value) }));
  const nextOptions = NEXT_IDS.map((value) => ({ value, label: labels.nextRegion(value) }));

  const result = useMemo(
    () => evaluateComplianceRules(complianceInput, engineI18n),
    [complianceInput, engineI18n]
  );
  const passportChecklist = localized.passportScenarios(result.passportChecklist);

  const blockerCount = result.alerts.filter((alert) => alert.severity === "blocker").length;
  const handledCount = result.alerts.filter((alert) => trip.checklist[alert.id]).length;
  const eligible = result.transitVisaEligible;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          {t("rules.eyebrow")}
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{t("rules.title")}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">{t("rules.intro")}</p>
      </header>

      <PolicyWindowBanner />

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t("rules.routeSection")}
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("rules.fields.passport")}</span>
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
            <span className="font-medium text-slate-700">{t("rules.fields.origin")}</span>
            <select
              value={trip.originRegion}
              onChange={(event) =>
                updateTrip({
                  originRegion: event.target.value as ComplianceCheckInput["originRegion"],
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {originOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("rules.fields.next")}</span>
            <select
              value={trip.nextDestinationRegion}
              onChange={(event) =>
                updateTrip({
                  nextDestinationRegion: event.target
                    .value as ComplianceCheckInput["nextDestinationRegion"],
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {nextOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">{t("rules.fields.days")}</span>
            <input
              type="number"
              min={1}
              max={90}
              value={trip.days}
              onChange={(event) => updateTrip({ days: Number(event.target.value) || 1 })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <Field label={t("rules.fields.cities")}>
            <ChoiceChips
              options={cityOptions}
              selected={trip.cities}
              onToggle={toggleCity}
              ariaLabel={t("rules.fields.cities")}
            />
          </Field>
          <Field label={t("rules.fields.transports")}>
            <ChoiceChips
              options={transportOptions}
              selected={trip.transports}
              onToggle={toggleTransport}
              ariaLabel={t("rules.fields.transports")}
            />
          </Field>
          <Field label={t("rules.fields.gear")}>
            <ChoiceChips
              options={gearOptions}
              selected={trip.gear}
              onToggle={toggleGear}
              ariaLabel={t("rules.fields.gear")}
            />
          </Field>
        </div>
      </section>

      <section
        className={`rounded-xl border p-5 shadow-sm ${
          eligible
            ? "border-emerald-200 bg-emerald-50/60"
            : "border-rose-200 bg-rose-50/60"
        }`}
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <BadgeCheck
            className={`mt-0.5 h-6 w-6 shrink-0 ${
              eligible ? "text-emerald-600" : "text-rose-600"
            }`}
            aria-hidden="true"
          />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              {t("rules.eligibility.eyebrow")}
            </div>
            <h2 className="mt-0.5 text-lg font-semibold text-slate-900">
              {eligible
                ? t("rules.eligibility.eligible")
                : t("rules.eligibility.attention")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {result.transitVisaExplanation}
            </p>
            <a
              href={NIA_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 py-1 text-sm font-medium text-indigo-700 hover:underline"
            >
              {t("rules.eligibility.verify")}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            {t("rules.blocking.title", { count: result.alerts.length })}
          </h2>
          <span className="text-xs text-slate-500">
            {blockerCount === 1
              ? t("rules.blocking.blockerOne", { count: blockerCount })
              : t("rules.blocking.blockerMany", { count: blockerCount })}{" "}
            · {t("rules.blocking.handled", { handled: handledCount, total: result.alerts.length })}
          </span>
        </div>

        {result.alerts.map((alert) => {
          const card = localized.rule(alert);
          return (
            <RuleCard
              key={alert.id}
              {...card}
              acknowledged={Boolean(trip.checklist[alert.id])}
              onToggleAcknowledged={() =>
                setChecklistItem(alert.id, !trip.checklist[alert.id])
              }
            />
          );
        })}
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t("rules.passportSheet.title")}
        </h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ClipboardCheck className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              {t("rules.passportSheet.physical")}
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              {passportChecklist.mustCarryOriginal.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ClipboardCheck className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {t("rules.passportSheet.photo")}
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              {passportChecklist.photoUsuallySuffices.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-300" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-sm font-medium text-slate-700">{label}</div>
      <div className="mt-2">{children}</div>
    </div>
  );
}
