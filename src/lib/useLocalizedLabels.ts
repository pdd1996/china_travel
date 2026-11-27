import { useTranslation } from "react-i18next";
import type {
  CityId,
  ComplianceCheckInput,
  GearItem,
  TransportMode,
  TravelGroupType,
} from "../types/china-travel";

/**
 * UI-only label translations for the shared data ids (city / month / travel group /
 * gear / transport / region). Data files keep their English labels for engines and
 * source text; pages use these helpers so selectors and chips follow the UI locale.
 */
const MONTH_KEYS = [
  "labels.months.1",
  "labels.months.2",
  "labels.months.3",
  "labels.months.4",
  "labels.months.5",
  "labels.months.6",
  "labels.months.7",
  "labels.months.8",
  "labels.months.9",
  "labels.months.10",
  "labels.months.11",
  "labels.months.12",
] as const;

export function useLocalizedLabels() {
  const { t } = useTranslation();

  return {
    city: (id: CityId) => t(`labels.cities.${id}`),
    month: (month: number) => t(MONTH_KEYS[month - 1] ?? MONTH_KEYS[0]),
    group: (id: TravelGroupType) => t(`labels.groups.${id}`),
    gear: (id: GearItem) => t(`labels.gear.${id}`),
    transport: (id: TransportMode) => t(`labels.transports.${id}`),
    origin: (id: ComplianceCheckInput["originRegion"]) => t(`labels.origins.${id}`),
    nextRegion: (id: ComplianceCheckInput["nextDestinationRegion"]) =>
      t(`labels.nextRegions.${id}`),
  };
}
