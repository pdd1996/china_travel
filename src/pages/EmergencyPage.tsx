import {
  Building2,
  CalendarCheck,
  ExternalLink,
  HeartPulse,
  MapPin,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import BilingualCard from "../components/BilingualCard";
import { useTrip } from "../context/TripContext";
import { BILINGUAL_CARDS, HOSPITALS } from "../data/emergency";
import { CITY_LABELS } from "../data/labels";
import { NEIGHBORHOODS } from "../data/stay";
import { useLocalizedContent } from "../lib/useLocalizedContent";
import { EXIT_PORTS } from "../data/taxRefund";
import { evaluateTaxRefund } from "../lib/engines";
import { useEngineI18n } from "../lib/useEngineI18n";
import { useLocalizedLabels } from "../lib/useLocalizedLabels";
import type {
  BilingualCard as BilingualCardModel,
  CityId,
  TaxRefundInput,
} from "../types/china-travel";

type TabId = "medical" | "tax" | "stay";

const TABS: ReadonlyArray<{ id: TabId; icon: typeof HeartPulse }> = [
  { id: "medical", icon: HeartPulse },
  { id: "tax", icon: Wallet },
  { id: "stay", icon: MapPin },
];

/** Scenario filter order mirrors the bilingual-card dataset: hospital → taxi → dietary → tax. */
const ALL_SCENARIOS: BilingualCardModel["scenario"][] = [
  "hospital",
  "taxi",
  "dietary",
  "tax_refund",
];

/** Exit-port option labels are data, so map their ids to the UI translation keys. */
const EXIT_PORT_LABEL_KEYS = {
  mainland_airport: "emergency.tax.exitPorts.mainland_airport",
  shenzhen_to_hk_land_or_rail: "emergency.tax.exitPorts.shenzhen_to_hk_land_or_rail",
  other_land: "emergency.tax.exitPorts.other_land",
} as const;

function isLocalizedExitPort(id: string): id is keyof typeof EXIT_PORT_LABEL_KEYS {
  return Object.prototype.hasOwnProperty.call(EXIT_PORT_LABEL_KEYS, id);
}

const HOSPITAL_CITIES = Array.from(new Set(HOSPITALS.map((hospital) => hospital.city)));
const STAY_CITIES = Array.from(new Set(NEIGHBORHOODS.map((pick) => pick.city)));
const ALL_CITIES = Object.keys(CITY_LABELS) as CityId[];

export default function EmergencyPage() {
  const { t } = useTranslation();
  const localized = useLocalizedContent();
  const { city } = useLocalizedLabels();
  const engineI18n = useEngineI18n();
  const { trip } = useTrip();
  const [tab, setTab] = useState<TabId>("medical");
  const [hospitalCity, setHospitalCity] = useState<CityId | "all">("all");
  const [cardScenario, setCardScenario] = useState<BilingualCardModel["scenario"] | "all">("all");
  const [stayCity, setStayCity] = useState<CityId | "all">("all");
  const [purchaseCity, setPurchaseCity] = useState<CityId>(() => trip.cities[0] ?? "shanghai");
  const [exitPort, setExitPort] = useState<TaxRefundInput["exitPort"]>("mainland_airport");
  const [hasPhysicalCard, setHasPhysicalCard] = useState(true);
  const [wantsInstantRefund, setWantsInstantRefund] = useState(false);

  const refund = useMemo(
    () =>
      evaluateTaxRefund(
        {
          purchaseCity,
          exitPort,
          hasPhysicalCreditCard: hasPhysicalCard,
          wantsInstantRefund,
        },
        engineI18n
      ),
    [purchaseCity, exitPort, hasPhysicalCard, wantsInstantRefund, engineI18n]
  );

  const hospitals = HOSPITALS.filter(
    (hospital) => hospitalCity === "all" || hospital.city === hospitalCity
  );
  const cards = BILINGUAL_CARDS.filter(
    (card) => cardScenario === "all" || card.scenario === cardScenario
  );
  const neighborhoods = NEIGHBORHOODS.filter(
    (pick) => stayCity === "all" || pick.city === stayCity
  );

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          {t("emergency.eyebrow")}
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{t("emergency.title")}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          {t("emergency.intro")}
        </p>
      </header>

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label={t("emergency.sectionsAria")}
      >
        {TABS.map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === id ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {t(`emergency.tabs.${id}`)}
          </button>
        ))}
      </div>

      {tab === "medical" ? (
        <section className="space-y-5">
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <h2 className="font-semibold">{t("emergency.medical.callTitle")}</h2>
            <p className="mt-1">{t("emergency.medical.callBody")}</p>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                {t("emergency.medical.hospitalsTitle")}
              </h2>
              <CityFilter
                cities={HOSPITAL_CITIES}
                value={hospitalCity}
                onChange={setHospitalCity}
                ariaLabel={t("emergency.medical.filterAria")}
              />
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {hospitals.map((hospital) => {
                const content = localized.hospital(hospital);
                return (
                  <article
                    key={hospital.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold leading-snug text-slate-900">
                          {content.title}
                        </h3>
                        <p className="mt-0.5 text-sm text-slate-500">{content.subtitle}</p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {city(hospital.city)}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Pill>{t(`emergency.departments.${hospital.departmentType}`)}</Pill>
                      {hospital.englishSupport ? (
                        <Pill tone="emerald">{t("emergency.medical.englishSupport")}</Pill>
                      ) : null}
                    </div>

                    <p className="mt-2 text-sm text-slate-600">
                      {t("emergency.medical.consultFee", { fee: content.fee })}
                    </p>
                    <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                      {content.note}
                    </p>

                    <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("emergency.lastVerified", { date: hospital.lastVerified })}
                      </span>
                      {hospital.officialSourceUrl ? (
                        <a
                          href={hospital.officialSourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          {t("emergency.medical.officialSite")}
                        </a>
                      ) : null}
                    </footer>
                  </article>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                {t("emergency.medical.cardsTitle")}
              </h2>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label={t("emergency.medical.cardsFilterAria")}
              >
                <FilterPill active={cardScenario === "all"} onClick={() => setCardScenario("all")}>
                  {t("emergency.all")}
                </FilterPill>
                {ALL_SCENARIOS.map((scenario) => (
                  <FilterPill
                    key={scenario}
                    active={cardScenario === scenario}
                    onClick={() => setCardScenario(scenario)}
                  >
                    {t(`emergency.scenarios.${scenario}`)}
                  </FilterPill>
                ))}
              </div>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {cards.map((card) => {
                const content = localized.bilingualCard(card);
                return (
                  <BilingualCard
                    key={card.id}
                    englishTitle={content.title}
                    englishExplain={content.explain}
                    chineseText={content.chineseText}
                  />
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {tab === "tax" ? (
        <section className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              {t("emergency.tax.routeTitle")}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium text-slate-700">
                  {t("emergency.tax.purchaseCityLabel")}
                </span>
                <select
                  value={purchaseCity}
                  onChange={(event) => setPurchaseCity(event.target.value as CityId)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {ALL_CITIES.map((id) => (
                    <option key={id} value={id}>
                      {city(id)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                <span className="font-medium text-slate-700">
                  {t("emergency.tax.exitPortLabel")}
                </span>
                <select
                  value={exitPort}
                  onChange={(event) =>
                    setExitPort(event.target.value as TaxRefundInput["exitPort"])
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {EXIT_PORTS.map((port) => (
                    <option key={port.id} value={port.id}>
                      {isLocalizedExitPort(port.id)
                        ? t(EXIT_PORT_LABEL_KEYS[port.id])
                        : port.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-4 space-y-2">
              <label className="flex items-start gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={hasPhysicalCard}
                  onChange={(event) => setHasPhysicalCard(event.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>
                  <Trans
                    i18nKey="emergency.tax.physicalCard"
                    components={{ strong: <strong /> }}
                  />
                </span>
              </label>
              <label className="flex items-start gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={wantsInstantRefund}
                  onChange={(event) => setWantsInstantRefund(event.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>
                  <Trans
                    i18nKey="emergency.tax.instantRefund"
                    components={{ strong: <strong /> }}
                  />
                </span>
              </label>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <EligibilityCard
              label={t("emergency.tax.departureRefund")}
              eligible={refund.eligibleForDepartureRefund}
              detail={t("emergency.tax.departureRefundDetail")}
            />
            <EligibilityCard
              label={t("emergency.tax.instantRefundLabel")}
              eligible={refund.eligibleForInstantRefund}
              detail={t("emergency.tax.instantRefundDetail")}
            />
          </div>

          {refund.blockers.length > 0 ? (
            <div className="space-y-2">
              {refund.blockers.map((blocker) => (
                <div
                  key={blocker}
                  className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
                >
                  <span className="font-semibold">{t("emergency.tax.blockerPrefix")} </span>
                  {blocker}
                </div>
              ))}
            </div>
          ) : null}

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t("emergency.tax.stepsTitle")}
            </h2>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
              {refund.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>{t("emergency.lastVerified", { date: refund.lastVerified })}</span>
              {refund.officialSourceUrl ? (
                <a
                  href={refund.officialSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("common.officialSource")}
                </a>
              ) : null}
            </footer>
          </div>
        </section>
      ) : null}

      {tab === "stay" ? (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              {t("emergency.stay.title")}
            </h2>
            <CityFilter
              cities={STAY_CITIES}
              value={stayCity}
              onChange={setStayCity}
              ariaLabel={t("emergency.stay.filterAria")}
            />
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {neighborhoods.map((pick) => {
              const item = localized.neighborhood(pick);
              return (
                <article
                  key={pick.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold leading-snug text-slate-900">
                      {item.areaName}
                    </h3>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {city(pick.city)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{item.vibe}</p>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {item.bestFor.map((tag) => (
                      <Pill key={tag}>{tag}</Pill>
                    ))}
                  </div>

                  <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-700">
                      {t("emergency.stay.terrainLabel")}{" "}
                    </span>
                    {item.terrainOrTransitNote}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-700">
                      {t("emergency.stay.foreignGuestLabel")}{" "}
                    </span>
                    {item.foreignerCheckInTip}
                  </p>

                  <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("emergency.lastVerified", { date: pick.lastVerified })}
                    </span>
                    {pick.redditRef ? <span>r/chinatravel {pick.redditRef}</span> : null}
                  </footer>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function CityFilter({
  cities,
  value,
  onChange,
  ariaLabel,
}: {
  cities: CityId[];
  value: CityId | "all";
  onChange: (next: CityId | "all") => void;
  ariaLabel: string;
}) {
  const { t } = useTranslation();
  const { city } = useLocalizedLabels();

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={ariaLabel}>
      <FilterPill active={value === "all"} onClick={() => onChange("all")}>
        {t("emergency.allCities")}
      </FilterPill>
      {cities.map((id) => (
        <FilterPill key={id} active={value === id} onClick={() => onChange(id)}>
          {city(id)}
        </FilterPill>
      ))}
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? "border-indigo-200 bg-indigo-50 text-indigo-700"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
  );
}

function Pill({
  children,
  tone = "slate",
}: {
  children: React.ReactNode;
  tone?: "slate" | "emerald";
}) {
  const toneClass =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-700"
      : "bg-slate-100 text-slate-700";
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${toneClass}`}>
      {children}
    </span>
  );
}

function EligibilityCard({
  label,
  eligible,
  detail,
}: {
  label: string;
  eligible: boolean;
  detail: string;
}) {
  const { t } = useTranslation();

  return (
    <div
      className={`rounded-xl border p-4 shadow-sm ${
        eligible ? "border-emerald-200 bg-emerald-50/60" : "border-rose-200 bg-rose-50/60"
      }`}
    >
      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div className="mt-1 text-lg font-semibold text-slate-900">
        {eligible ? t("emergency.tax.eligible") : t("emergency.tax.notEligible")}
      </div>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{detail}</p>
    </div>
  );
}
