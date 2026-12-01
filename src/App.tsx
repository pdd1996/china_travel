import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { TripContextProvider } from "./context/TripContext";
import HomePage from "./pages/HomePage";

/**
 * Route-level code splitting: the cockpit (landing route) stays in the entry chunk,
 * every other page is loaded on demand. All chunks are precached by the Service
 * Worker, so offline navigation keeps working (see `src/pwa/offline.ts`).
 */
const PulsePage = lazy(() => import("./pages/PulsePage"));
const RulesPage = lazy(() => import("./pages/RulesPage"));
const SurvivalPage = lazy(() => import("./pages/SurvivalPage"));
const ItineraryPage = lazy(() => import("./pages/ItineraryPage"));
const TransitPage = lazy(() => import("./pages/TransitPage"));
const EmergencyPage = lazy(() => import("./pages/EmergencyPage"));
const FaqPage = lazy(() => import("./pages/FaqPage"));

/**
 * GitHub Pages serves the app under /<repo>/ (see vite.config.ts), local dev at "/".
 * Stripping the trailing slash keeps React Router's basename in sync with the deployed base.
 */
const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/+$/, "") || "/";

export default function App() {
  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <TripContextProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/pulse" element={<PulsePage />} />
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/survival" element={<SurvivalPage />} />
            <Route path="/itinerary" element={<ItineraryPage />} />
            <Route path="/transit" element={<TransitPage />} />
            <Route path="/emergency" element={<EmergencyPage />} />
            <Route path="/faq" element={<FaqPage />} />
          </Route>
        </Routes>
      </TripContextProvider>
    </BrowserRouter>
  );
}
