/**
 * Core domain contracts for China Travel Copilot.
 * Derived directly from docs/产品需求文档.md.
 * Do not rename exported interfaces without updating docs/技术架构与框架设计.md.
 */

export type Severity = "blocker" | "warning" | "tip";

export type TravelGroupType = "solo" | "couple" | "family_baby" | "budget";

export type CityId =
  | "beijing"
  | "shanghai"
  | "guangzhou"
  | "shenzhen"
  | "hongkong"
  | "chongqing"
  | "chengdu"
  | "xian"
  | "yunnan"
  | "guilin_yangshuo"
  | "zhangjiajie"
  | "harbin"
  | "sanya";

export type GearItem =
  | "drone"
  | "powerbank_no_3c"
  | "oversized_luggage_158cm"
  | "nicotine_pouches";

export type TransportMode = "domestic_flight" | "high_speed_rail" | "cross_border_hk";

export interface SourceMeta {
  /** ISO date string, e.g. "2026-10-28" */
  lastVerified: string;
  /** Optional Reddit post reference from r/chinatravel */
  redditRef?: string;
  /** Official government / operator page backing this claim (NIA, 12306, airline, venue, etc.) */
  officialSourceUrl?: string;
}

/* =========================================================
 * P0-1: Compliance, Visa Transit & Packing Rules
 * ========================================================= */

export interface ComplianceCheckInput {
  passportCountry: string;
  originRegion: "third_country" | "hongkong_macau" | "home_country";
  nextDestinationRegion: "third_country" | "hongkong_macau" | "same_as_origin";
  stayDays: number;
  cities: CityId[];
  transports: TransportMode[];
  gear: GearItem[];
}

export interface ComplianceAlert extends SourceMeta {
  id: string;
  category: "visa" | "packing" | "passport" | "baggage";
  severity: Severity;
  title: string;
  summary: string;
  actionRequired: string;
  /** Required for compliance rules: PRD §7.2 mandates an official source link on every rule card. */
  officialSourceUrl: string;
}

export interface ComplianceCheckResult {
  transitVisaEligible: boolean;
  transitVisaExplanation: string;
  alerts: ComplianceAlert[];
  passportChecklist: {
    mustCarryOriginal: string[];
    photoUsuallySuffices: string[];
  };
}

/* =========================================================
 * P0-2: Digital Survival Kit (Payments, eSIM, Workarounds)
 * ========================================================= */

export interface TroubleshootOption {
  label: string;
  nextNodeId: string;
}

export interface TroubleshootNode extends SourceMeta {
  id: string;
  topic: "alipay" | "wechat" | "esim" | "bikes_and_lockers" | "hsr_food";
  questionOrTitle: string;
  description?: string;
  /** Non-empty for intermediate decision nodes */
  options?: TroubleshootOption[];
  /** Non-empty for leaf resolution nodes */
  resolutionSteps?: string[];
  fallbackTip?: string;
}

export interface EsimOption extends SourceMeta {
  id: string;
  provider: string;
  planName: string;
  bypassesFirewall: boolean;
  tiktokWorks: "yes" | "no" | "inconsistent";
  topUpInsideChina: boolean;
  notes: string;
}

/* =========================================================
 * P0-3: Reality-Checked Itinerary & Diagnostics
 * ========================================================= */

export interface ItineraryInput {
  days: number;
  travelMonth: number; // 1..12
  includesChineseHoliday?: "spring_festival" | "labour_day" | "national_day" | "none";
  groupType: TravelGroupType;
  cities: CityId[];
  /** Optional raw notes or AI-suggested city count for sanity checking */
  plannedStopsCount?: number;
}

export interface ItineraryDiagnostic extends SourceMeta {
  id: string;
  severity: Severity;
  title: string;
  reason: string;
  recommendation: string;
}

export interface ItineraryTemplate extends SourceMeta {
  id: string;
  title: string;
  days: number;
  bestFor: TravelGroupType[];
  route: { city: CityId; nights: number; highlight: string }[];
  honestCaveat: string;
}

export interface ItineraryDiagnosisResult {
  feasibilityScore: "green" | "amber" | "red";
  diagnostics: ItineraryDiagnostic[];
  recommendedTemplates: ItineraryTemplate[];
}

/* =========================================================
 * P0-4: Transit Playbooks & Attraction SOPs
 * ========================================================= */

export interface TransitTransferGuide extends SourceMeta {
  id: string;
  fromHub: string;
  toHub: string;
  recommendedBufferMinutes: number;
  steps: string[];
  commonPitfalls: string[];
}

export interface AttractionSop extends SourceMeta {
  id: string;
  attractionName: string;
  city: CityId;
  bookingRule: string;
  transportOptions: {
    mode: string;
    estimatedCostRmb: string;
    pros: string;
    cons: string;
  }[];
  proTips: string[];
}

/* =========================================================
 * P1: Emergency Medical, Tax Refund & Neighborhoods
 * ========================================================= */

export interface BilingualCard {
  id: string;
  scenario: "hospital" | "taxi" | "dietary" | "tax_refund";
  englishTitle: string;
  englishExplain: string;
  chineseText: string;
}

export interface InternationalHospital extends SourceMeta {
  id: string;
  city: CityId;
  nameEn: string;
  nameZh: string;
  departmentType: "public_international_dept" | "private_international";
  englishSupport: boolean;
  estimatedConsultFeeRmb: string;
  bringYourOwnNote: string;
}

export interface TaxRefundInput {
  purchaseCity: CityId;
  exitPort: "mainland_airport" | "shenzhen_to_hk_land_or_rail" | "other_land";
  hasPhysicalCreditCard: boolean;
  wantsInstantRefund: boolean;
}

export interface TaxRefundResult extends SourceMeta {
  eligibleForDepartureRefund: boolean;
  eligibleForInstantRefund: boolean;
  steps: string[];
  blockers: string[];
}

export interface NeighborhoodPick extends SourceMeta {
  id: string;
  city: CityId;
  areaName: string;
  vibe: string;
  bestFor: string[];
  terrainOrTransitNote: string;
  foreignerCheckInTip: string;
}
