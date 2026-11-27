import type { CityId, TravelGroupType } from "../types/china-travel";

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
