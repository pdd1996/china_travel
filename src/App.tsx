import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { TripContextProvider } from "./context/TripContext";
import EmergencyPage from "./pages/EmergencyPage";
import HomePage from "./pages/HomePage";
import ItineraryPage from "./pages/ItineraryPage";
import RulesPage from "./pages/RulesPage";
import SurvivalPage from "./pages/SurvivalPage";
import TransitPage from "./pages/TransitPage";

export default function App() {
  return (
    <BrowserRouter>
      <TripContextProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/survival" element={<SurvivalPage />} />
            <Route path="/itinerary" element={<ItineraryPage />} />
            <Route path="/transit" element={<TransitPage />} />
            <Route path="/emergency" element={<EmergencyPage />} />
          </Route>
        </Routes>
      </TripContextProvider>
    </BrowserRouter>
  );
}
