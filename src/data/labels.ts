import type {
  CityId,
  ComplianceCheckInput,
  GearItem,
  TransportMode,
  TravelGroupType,
} from "../types/china-travel";

/** Human-readable labels shared by pages and selectors (UI language: English). */
export const CITY_LABELS: Record<CityId, string> = {
  beijing: "Beijing",
  shanghai: "Shanghai",
  guangzhou: "Guangzhou",
  shenzhen: "Shenzhen",
  hongkong: "Hong Kong",
  chongqing: "Chongqing",
  chengdu: "Chengdu",
  xian: "Xi'an",
  yunnan: "Yunnan",
  guilin_yangshuo: "Guilin / Yangshuo",
  zhangjiajie: "Zhangjiajie",
  harbin: "Harbin",
  sanya: "Sanya",
};

export const GROUP_TYPE_LABELS: Record<TravelGroupType, string> = {
  solo: "Solo",
  couple: "Couple",
  family_baby: "Family w/ baby",
  budget: "Budget",
};

export const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const TRANSPORT_LABELS: Record<TransportMode, string> = {
  domestic_flight: "Domestic flight",
  high_speed_rail: "High-speed rail",
  cross_border_hk: "Cross-border HK rail / ferry",
};

export const GEAR_LABELS: Record<GearItem, string> = {
  drone: "Drone (any use)",
  powerbank_no_3c: "Power bank without 3C mark",
  oversized_luggage_158cm: "158cm / 28-inch suitcase",
  nicotine_pouches: "Nicotine pouches / e-cig",
};

export const ORIGIN_REGION_LABELS: Record<
  ComplianceCheckInput["originRegion"],
  string
> = {
  third_country: "Third country",
  hongkong_macau: "Hong Kong / Macau",
  home_country: "Home country",
};

export const NEXT_REGION_LABELS: Record<
  ComplianceCheckInput["nextDestinationRegion"],
  string
> = {
  third_country: "Third country",
  hongkong_macau: "Hong Kong / Macau",
  same_as_origin: "Back to where I came from",
};
