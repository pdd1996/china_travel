import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import PlaceholderPage from "./components/PlaceholderPage";
import RuleCard from "./components/RuleCard";
import { TripContextProvider, useTrip } from "./context/TripContext";
import { CITY_LABELS, GROUP_TYPE_LABELS, MONTH_LABELS } from "./data/labels";
import { COMPLIANCE_ALERTS_SEED } from "./data/seed";
import type { CityId, TravelGroupType } from "./types/china-travel";

const ALL_CITIES = Object.keys(CITY_LABELS) as CityId[];
const ALL_GROUPS = Object.keys(GROUP_TYPE_LABELS) as TravelGroupType[];

/**
 * Batch 1 home stub: proves that the shared TripContext is wired (edit anything below,
 * then navigate to another page and back — the state survives via localStorage).
 * Batch 4 replaces this with `src/pages/HomePage.tsx`.
 */
function HomeStub() {
  const { trip, updateTrip, toggleCity, resetTrip } = useTrip();
  const demoAlert = COMPLIANCE_ALERTS_SEED[0];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          PRD §5.2 Home · Batch 1 wired
        </div>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Pre-Flight &amp; On-Ground Cockpit
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Trip context is live and shared across every page (persisted to localStorage). The six
          business pages are still placeholders — Batch 3/4 replace them with dedicated
          implementations.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Global trip context
          </h2>
          <button
            type="button"
            onClick={resetTrip}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-sm">
            <span className="font-medium text-slate-700">Passport country</span>
            <input
              value={trip.passportCountry}
              onChange={(event) =>
                updateTrip({
                  passportCountry: event.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase().slice(0, 2),
                })
              }
              maxLength={2}
              placeholder="US"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase tracking-wide focus:border-indigo-500 focus:outline-none"
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-slate-700">Length of stay (days)</span>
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
            <span className="font-medium text-slate-700">Travel group</span>
            <select
              value={trip.groupType}
              onChange={(event) =>
                updateTrip({ groupType: event.target.value as TravelGroupType })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {ALL_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {GROUP_TYPE_LABELS[group]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4">
          <div className="text-sm font-medium text-slate-700">Cities on the itinerary</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {ALL_CITIES.map((city) => {
              const active = trip.cities.includes(city);
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => toggleCity(city)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    active
                      ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {CITY_LABELS[city]}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Shared state: {trip.days} days · {MONTH_LABELS[trip.travelMonth - 1]} ·{" "}
          {GROUP_TYPE_LABELS[trip.groupType]} · {trip.cities.length} cities · passport{" "}
          {trip.passportCountry}
        </p>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Base component smoke check · RuleCard
        </h2>
        <div className="mt-3">
          <RuleCard
            title={demoAlert.title}
            severity={demoAlert.severity}
            summary={demoAlert.summary}
            actionRequired={demoAlert.actionRequired}
            lastVerified={demoAlert.lastVerified}
            redditRef={demoAlert.redditRef}
            officialSourceUrl={demoAlert.officialSourceUrl}
          />
        </div>
      </section>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <TripContextProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomeStub />} />
            <Route
              path="/rules"
              element={
                <PlaceholderPage
                  title="Compliance, Transit Visa & Packing Radar"
                  prdSection="PRD §5.3 P0-1"
                  targetFile="src/pages/RulesPage.tsx"
                  description="Wire evaluateComplianceRules() to check 240h TWOV routes, Beijing drone ban, 3C power banks, 130cm/5kg luggage, and passport rules."
                />
              }
            />
            <Route
              path="/survival"
              element={
                <PlaceholderPage
                  title="Digital Survival Kit & Troubleshooter"
                  prdSection="PRD §5.3 P0-2"
                  targetFile="src/pages/SurvivalPage.tsx"
                  description="Interactive troubleshooter for Alipay captcha, WeChat QR verification, eSIM/TikTok compatibility, and HSR armrest QR food ordering."
                />
              }
            />
            <Route
              path="/itinerary"
              element={
                <PlaceholderPage
                  title="Reality-Checked Itinerary Builder"
                  prdSection="PRD §5.3 P0-3"
                  targetFile="src/pages/ItineraryPage.tsx"
                  description="Template selector + diagnoseItinerary() checking Chinese holidays, travel pace, weather mismatch, and overtourism caveats."
                />
              }
            />
            <Route
              path="/transit"
              element={
                <PlaceholderPage
                  title="Hub Transfers & Attraction Transit SOPs"
                  prdSection="PRD §5.3 P0-4"
                  targetFile="src/pages/TransitPage.tsx"
                  description="Airport-to-HSR buffers, HKIA Skypier ferry notes, Trip.com train waitlist expectations, and Mutianyu DiDi vs. bus SOP."
                />
              }
            />
            <Route
              path="/emergency"
              element={
                <PlaceholderPage
                  title="International Hospitals, Tax Refund & Neighborhoods"
                  prdSection="PRD §5.3 P1-1 / P1-2 / P1-3"
                  targetFile="src/pages/EmergencyPage.tsx"
                  description="International clinic locator + bilingual cards, evaluateTaxRefund() wizard (incl. Shenzhen->HKG), and neighborhood comparison."
                />
              }
            />
          </Route>
        </Routes>
      </TripContextProvider>
    </BrowserRouter>
  );
}
