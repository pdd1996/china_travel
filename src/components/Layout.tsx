import {
  Compass,
  HeartPulse,
  Map,
  ShieldAlert,
  Smartphone,
  TrainFront,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { BILINGUAL_CARDS_SEED } from "../data/seed";
import BilingualCard from "./BilingualCard";

const NAV_ITEMS = [
  { to: "/", label: "Cockpit", icon: Compass, end: true },
  { to: "/rules", label: "Rules", icon: ShieldAlert, end: false },
  { to: "/survival", label: "Apps", icon: Smartphone, end: false },
  { to: "/itinerary", label: "Plans", icon: Map, end: false },
  { to: "/transit", label: "Transit", icon: TrainFront, end: false },
  { to: "/emergency", label: "Medical", icon: HeartPulse, end: false },
];

/**
 * App shell: sticky header (desktop nav), mobile bottom tab bar (keeps 375px usable),
 * disclaimer footer and the global bilingual emergency drawer (Batch 1).
 */
export default function Layout() {
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  useEffect(() => {
    if (!emergencyOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEmergencyOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [emergencyOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="shrink-0 text-base font-bold tracking-tight text-slate-900">
            China Travel <span className="text-indigo-600">Copilot</span>
          </Link>

          <nav
            className="hidden flex-1 items-center justify-center gap-1 md:flex"
            aria-label="Primary"
          >
            {NAV_ITEMS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setEmergencyOpen(true)}
            aria-haspopup="dialog"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700"
          >
            <HeartPulse className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Emergency cards</span>
            <span className="sm:hidden">SOS</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 md:pb-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 pb-24 text-center text-xs text-slate-500 md:pb-4">
        Planning guidance only. Verify with NIA China, airlines and venues before travel.
        Emergency: 110 (police) / 120 (ambulance).
      </footer>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden"
        aria-label="Primary mobile"
      >
        <div className="mx-auto grid max-w-lg grid-cols-6">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-0.5 py-2 text-[10px] font-medium ${
                  isActive ? "text-indigo-600" : "text-slate-500"
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {emergencyOpen ? <EmergencyDrawer onClose={() => setEmergencyOpen(false)} /> : null}
    </div>
  );
}

function EmergencyDrawer({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40"
      role="dialog"
      aria-modal="true"
      aria-label="Bilingual emergency cards"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-slate-50 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Bilingual emergency cards
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Show the large Chinese line to hospital staff, taxi drivers or shop assistants.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close emergency cards"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            <div className="font-semibold">Emergency numbers</div>
            <p className="mt-1">
              Police <strong>110</strong> · Ambulance <strong>120</strong> · Fire{" "}
              <strong>119</strong>
            </p>
            <p className="mt-1 text-xs">
              If you do not speak Chinese, ask hotel front desk staff to place the call.
            </p>
          </div>

          {BILINGUAL_CARDS_SEED.map((card) => (
            <BilingualCard
              key={card.id}
              englishTitle={card.englishTitle}
              englishExplain={card.englishExplain}
              chineseText={card.chineseText}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
