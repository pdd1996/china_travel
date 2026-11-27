import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { Compass, ShieldAlert, Smartphone, Map, TrainFront, HeartPulse } from "lucide-react";

/**
 * Application Shell & Route Contract.
 * TODO(deepseek):
 * 1. Wrap <Routes> in TripContextProvider (src/context/TripContext.tsx).
 * 2. Replace PlaceholderPage usages with dedicated pages under src/pages/.
 * 3. Add a global Bilingual Emergency Card drawer accessible from the header.
 */

interface PlaceholderProps {
  title: string;
  prdSection: string;
  targetFile: string;
  description: string;
}

function PlaceholderPage({ title, prdSection, targetFile, description }: PlaceholderProps) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
        {prdSection} · Architecture Skeleton
      </div>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
      <div className="mt-4 rounded-lg bg-slate-100 px-4 py-3 font-mono text-xs text-slate-700">
        Implement component at: <strong>{targetFile}</strong>
      </div>
    </div>
  );
}

const NAV_ITEMS = [
  { to: "/", label: "Cockpit", icon: Compass },
  { to: "/rules", label: "Rules & Packing", icon: ShieldAlert },
  { to: "/survival", label: "Apps & eSIM", icon: Smartphone },
  { to: "/itinerary", label: "Itinerary Check", icon: Map },
  { to: "/transit", label: "Transit SOP", icon: TrainFront },
  { to: "/emergency", label: "Medical & Tax", icon: HeartPulse },
];

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
            <Link to="/" className="text-lg font-bold tracking-tight text-slate-900">
              China Travel Copilot
            </Link>
            <nav className="flex flex-wrap gap-2">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          <Routes>
            <Route
              path="/"
              element={
                <PlaceholderPage
                  title="Pre-Flight & On-Ground Cockpit"
                  prdSection="PRD §5.2 Home"
                  targetFile="src/pages/HomePage.tsx"
                  description="Three main entry cards (Itinerary / Rules / Survival Kit) + global trip context selector + quick Bilingual Emergency Card."
                />
              }
            />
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
          </Routes>
        </main>

        <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
          Planning guidance only. Verify official rules with NIA China, airlines, and venues before travel. Emergency: 110 (Police) / 120 (Ambulance).
        </footer>
      </div>
    </BrowserRouter>
  );
}
