import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  CityId,
  ComplianceCheckInput,
  GearItem,
  ItineraryInput,
  TransportMode,
  TravelGroupType,
} from "../types/china-travel";

const STORAGE_KEY = "china-travel-copilot:trip:v1";
const CURRENT_MONTH = new Date().getMonth() + 1;

export type HolidayOption = NonNullable<ItineraryInput["includesChineseHoliday"]>;

/**
 * Global trip context shared by every page (PRD §5.2 / architecture §1.2).
 * One `days` value feeds both the compliance check (`stayDays`) and the itinerary check.
 */
export interface TripState {
  /** ISO-3166 alpha-2 passport country, e.g. "US", "GB", "PH". */
  passportCountry: string;
  originRegion: ComplianceCheckInput["originRegion"];
  nextDestinationRegion: ComplianceCheckInput["nextDestinationRegion"];
  /** Total length of stay in mainland China, in days. */
  days: number;
  /** 1..12 */
  travelMonth: number;
  groupType: TravelGroupType;
  cities: CityId[];
  transports: TransportMode[];
  gear: GearItem[];
  includesChineseHoliday: HolidayOption;
  /** Pre-flight checklist state keyed by check id, persisted across pages. */
  checklist: Record<string, boolean>;
}

export const DEFAULT_TRIP_STATE: TripState = {
  passportCountry: "US",
  originRegion: "third_country",
  nextDestinationRegion: "third_country",
  days: 14,
  travelMonth: CURRENT_MONTH,
  groupType: "solo",
  cities: [],
  transports: [],
  gear: [],
  includesChineseHoliday: "none",
  checklist: {},
};

interface TripContextValue {
  trip: TripState;
  updateTrip: (patch: Partial<TripState>) => void;
  toggleCity: (city: CityId) => void;
  toggleTransport: (mode: TransportMode) => void;
  toggleGear: (gearItem: GearItem) => void;
  setChecklistItem: (id: string, checked: boolean) => void;
  resetTrip: () => void;
  /** Derived input for `evaluateComplianceRules()` (P0-1). */
  complianceInput: ComplianceCheckInput;
  /** Derived input for `diagnoseItinerary()` (P0-3). */
  itineraryInput: ItineraryInput;
}

const TripContext = createContext<TripContextValue | undefined>(undefined);

function appendOrRemove<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function readStoredState(): TripState {
  if (typeof window === "undefined") return DEFAULT_TRIP_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TRIP_STATE;
    const parsed = JSON.parse(raw) as Partial<TripState>;
    return {
      ...DEFAULT_TRIP_STATE,
      ...parsed,
      cities: Array.isArray(parsed.cities) ? parsed.cities : [],
      transports: Array.isArray(parsed.transports) ? parsed.transports : [],
      gear: Array.isArray(parsed.gear) ? parsed.gear : [],
      checklist:
        parsed.checklist && typeof parsed.checklist === "object" ? parsed.checklist : {},
    };
  } catch {
    return DEFAULT_TRIP_STATE;
  }
}

export function TripContextProvider({ children }: { children: ReactNode }) {
  const [trip, setTrip] = useState<TripState>(readStoredState);

  // Persist across pages and reloads; storage failure must never break the UI.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trip));
    } catch {
      // Private mode / quota exceeded: keep working in memory.
    }
  }, [trip]);

  const updateTrip = useCallback((patch: Partial<TripState>) => {
    setTrip((current) => ({ ...current, ...patch }));
  }, []);

  const toggleCity = useCallback((city: CityId) => {
    setTrip((current) => ({ ...current, cities: appendOrRemove(current.cities, city) }));
  }, []);

  const toggleTransport = useCallback((mode: TransportMode) => {
    setTrip((current) => ({ ...current, transports: appendOrRemove(current.transports, mode) }));
  }, []);

  const toggleGear = useCallback((gearItem: GearItem) => {
    setTrip((current) => ({ ...current, gear: appendOrRemove(current.gear, gearItem) }));
  }, []);

  const setChecklistItem = useCallback((id: string, checked: boolean) => {
    setTrip((current) => ({
      ...current,
      checklist: { ...current.checklist, [id]: checked },
    }));
  }, []);

  const resetTrip = useCallback(() => {
    setTrip(DEFAULT_TRIP_STATE);
  }, []);

  const complianceInput = useMemo<ComplianceCheckInput>(
    () => ({
      passportCountry: trip.passportCountry,
      originRegion: trip.originRegion,
      nextDestinationRegion: trip.nextDestinationRegion,
      stayDays: trip.days,
      cities: trip.cities,
      transports: trip.transports,
      gear: trip.gear,
    }),
    [trip]
  );

  const itineraryInput = useMemo<ItineraryInput>(
    () => ({
      days: trip.days,
      travelMonth: trip.travelMonth,
      includesChineseHoliday: trip.includesChineseHoliday,
      groupType: trip.groupType,
      cities: trip.cities,
    }),
    [trip]
  );

  const value = useMemo<TripContextValue>(
    () => ({
      trip,
      updateTrip,
      toggleCity,
      toggleTransport,
      toggleGear,
      setChecklistItem,
      resetTrip,
      complianceInput,
      itineraryInput,
    }),
    [
      trip,
      updateTrip,
      toggleCity,
      toggleTransport,
      toggleGear,
      setChecklistItem,
      resetTrip,
      complianceInput,
      itineraryInput,
    ]
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip(): TripContextValue {
  const context = useContext(TripContext);
  if (!context) {
    throw new Error("useTrip() must be used inside <TripContextProvider>.");
  }
  return context;
}
