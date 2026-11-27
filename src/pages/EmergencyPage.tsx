import {
  Building2,
  CalendarCheck,
  ExternalLink,
  HeartPulse,
  MapPin,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import BilingualCard from "../components/BilingualCard";
import { useTrip } from "../context/TripContext";
import { BILINGUAL_CARDS, HOSPITALS } from "../data/emergency";
import { CITY_LABELS } from "../data/labels";
import { NEIGHBORHOODS } from "../data/stay";
import { EXIT_PORTS } from "../data/taxRefund";
import { evaluateTaxRefund } from "../lib/engines";
import type {
  BilingualCard as BilingualCardModel,
  CityId,
  TaxRefundInput,
} from "../types/china-travel";

type TabId = "medical" | "tax" | "stay";

const TABS: ReadonlyArray<{ id: TabId; label: string; icon: typeof HeartPulse }> = [
  { id: "medical", label: "Medical & safety", icon: HeartPulse },
  { id: "tax", label: "Tax refund", icon: Wallet },
  { id: "stay", label: "Where to stay", icon: MapPin },
];

const SCENARIO_LABELS: Record<BilingualCardModel["scenario"], string> = {
  hospital: "Hospital",
  taxi: "Taxi / directions",
  dietary: "Dietary",
  tax_refund: "Tax refund",
};

const DEPARTMENT_LABELS = {
  public_international_dept: "Public hospital international department",
  private_international: "Private international hospital",
} as const;

const HOSPITAL_CITIES = Array.from(new Set(HOSPITALS.map((hospital) => hospital.city)));
const STAY_CITIES = Array.from(new Set(NEIGHBORHOODS.map((pick) => pick.city)));
const ALL_CITIES = Object.keys(CITY_LABELS) as CityId[];
const ALL_SCENARIOS = Object.keys(SCENARIO_LABELS) as BilingualCardModel["scenario"][];

export default function EmergencyPage() {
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
      evaluateTaxRefund({
        purchaseCity,
        exitPort,
        hasPhysicalCreditCard: hasPhysicalCard,
        wantsInstantRefund,
      }),
    [purchaseCity, exitPort, hasPhysicalCard, wantsInstantRefund]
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
          PRD §5.3 P1-1 / P1-2 / P1-3 · on-the-ground fallbacks
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          International hospitals, tax refund &amp; neighbourhoods
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          The three “what if” tools: where to get English-speaking care, how to get your VAT back
          on the way out, and which area to actually stay in.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Emergency sections">
        {TABS.map(({ id, label, icon: Icon }) => (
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
            {label}
          </button>
        ))}
      </div>

      {tab === "medical" ? (
        <section className="space-y-5">
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <h2 className="font-semibold">In an emergency, call 110 (police) / 120 (ambulance)</h2>
            <p className="mt-1">
              If you do not speak Chinese, ask hotel staff to place the call, then show the
              bilingual card at the hospital reception. Go to the international department, not the
              standard Emergency queue.
            </p>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                English-friendly hospitals
              </h2>
              <CityFilter
                cities={HOSPITAL_CITIES}
                value={hospitalCity}
                onChange={setHospitalCity}
                ariaLabel="Filter hospitals by city"
              />
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {hospitals.map((hospital) => (
                <article
                  key={hospital.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold leading-snug text-slate-900">
                        {hospital.nameEn}
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-500">{hospital.nameZh}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {CITY_LABELS[hospital.city]}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Pill>{DEPARTMENT_LABELS[hospital.departmentType]}</Pill>
                    {hospital.englishSupport ? <Pill tone="emerald">English support</Pill> : null}
                  </div>

                  <p className="mt-2 text-sm text-slate-600">
                    Estimated out-of-pocket consult: {hospital.estimatedConsultFeeRmb}
                  </p>
                  <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                    {hospital.bringYourOwnNote}
                  </p>

                  <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Last verified {hospital.lastVerified}
                    </span>
                    {hospital.officialSourceUrl ? (
                      <a
                        href={hospital.officialSourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        Official site
                      </a>
                    ) : null}
                  </footer>
                </article>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Show-this-to-someone cards (中文大字)
              </h2>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter cards by scenario">
                <FilterPill active={cardScenario === "all"} onClick={() => setCardScenario("all")}>
                  All
                </FilterPill>
                {ALL_SCENARIOS.map((scenario) => (
                  <FilterPill
                    key={scenario}
                    active={cardScenario === scenario}
                    onClick={() => setCardScenario(scenario)}
                  >
                    {SCENARIO_LABELS[scenario]}
                  </FilterPill>
                ))}
              </div>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {cards.map((card) => (
                <BilingualCard
                  key={card.id}
                  englishTitle={card.englishTitle}
                  englishExplain={card.englishExplain}
                  chineseText={card.chineseText}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {tab === "tax" ? (
        <section className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Your departure route
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium text-slate-700">Where you bought the goods</span>
                <select
                  value={purchaseCity}
                  onChange={(event) => setPurchaseCity(event.target.value as CityId)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {ALL_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {CITY_LABELS[city]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                <span className="font-medium text-slate-700">How you leave mainland China</span>
                <select
                  value={exitPort}
                  onChange={(event) =>
                    setExitPort(event.target.value as TaxRefundInput["exitPort"])
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {EXIT_PORTS.map((port) => (
                    <option key={port.id} value={port.id}>
                      {port.label}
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
                  I carry a <strong>physical</strong> Visa/Mastercard (not only Alipay/WeChat bound
                  to a foreign card)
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
                  I want the <strong>instant refund</strong> (即买即退) at the store
                </span>
              </label>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <EligibilityCard
              label="Departure refund"
              eligible={refund.eligibleForDepartureRefund}
              detail="Claim at customs before you exit mainland China"
            />
            <EligibilityCard
              label="Instant refund (即买即退)"
              eligible={refund.eligibleForInstantRefund}
              detail="Paid at the store against a credit-card pre-authorisation"
            />
          </div>

          {refund.blockers.length > 0 ? (
            <div className="space-y-2">
              {refund.blockers.map((blocker) => (
                <div
                  key={blocker}
                  className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900"
                >
                  <span className="font-semibold">Blocker: </span>
                  {blocker}
                </div>
              ))}
            </div>
          ) : null}

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Steps
            </h2>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
              {refund.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>Last verified {refund.lastVerified}</span>
              {refund.officialSourceUrl ? (
                <a
                  href={refund.officialSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Official source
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
              Neighbourhood decision cards
            </h2>
            <CityFilter
              cities={STAY_CITIES}
              value={stayCity}
              onChange={setStayCity}
              ariaLabel="Filter neighbourhoods by city"
            />
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {neighborhoods.map((pick) => (
              <article
                key={pick.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold leading-snug text-slate-900">
                    {pick.areaName}
                  </h3>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {CITY_LABELS[pick.city]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{pick.vibe}</p>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {pick.bestFor.map((tag) => (
                    <Pill key={tag}>{tag}</Pill>
                  ))}
                </div>

                <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-700">Terrain &amp; transit: </span>
                  {pick.terrainOrTransitNote}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-700">Foreign-guest check: </span>
                  {pick.foreignerCheckInTip}
                </p>

                <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Last verified {pick.lastVerified}
                  </span>
                  {pick.redditRef ? <span>r/chinatravel {pick.redditRef}</span> : null}
                </footer>
              </article>
            ))}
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
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={ariaLabel}>
      <FilterPill active={value === "all"} onClick={() => onChange("all")}>
        All cities
      </FilterPill>
      {cities.map((city) => (
        <FilterPill key={city} active={value === city} onClick={() => onChange(city)}>
          {CITY_LABELS[city]}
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
        {eligible ? "Eligible" : "Not eligible"}
      </div>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{detail}</p>
    </div>
  );
}
