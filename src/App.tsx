import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { TripContextProvider } from "./context/TripContext";
import EmergencyPage from "./pages/EmergencyPage";
import FaqPage from "./pages/FaqPage";
import HomePage from "./pages/HomePage";
import ItineraryPage from "./pages/ItineraryPage";
import PulsePage from "./pages/PulsePage";
import RulesPage from "./pages/RulesPage";
import SurvivalPage from "./pages/SurvivalPage";
import TransitPage from "./pages/TransitPage";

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
