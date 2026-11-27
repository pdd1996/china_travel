import type {
  ComplianceCheckInput,
  ComplianceCheckResult,
  ItineraryDiagnosisResult,
  ItineraryInput,
  TaxRefundInput,
  TaxRefundResult,
  TroubleshootNode,
} from "../types/china-travel";
import {
  COMPLIANCE_ALERTS_SEED,
  ITINERARY_TEMPLATES_SEED,
  PASSPORT_SCENARIOS_SEED,
  TROUBLESHOOT_NODES_SEED,
} from "../data/seed";

/**
 * P0-1: Evaluate visa transit eligibility, prohibited gear (e.g. Beijing drones),
 * airline/HSR baggage constraints, and passport usage rules.
 *
 * TODO(deepseek): Implement full deterministic rule matching based on
 * docs/产品需求文档.md Section 5.3 [P0-1] and expanded data in src/data/.
 */
export function evaluateComplianceRules(
  input: ComplianceCheckInput
): ComplianceCheckResult {
  const isRoundTripSameRegion =
    input.originRegion === "home_country" &&
    input.nextDestinationRegion === "same_as_origin";

  // Placeholder logic for skeleton verification — expand all rules in DeepSeek Batch 2
  const alerts = COMPLIANCE_ALERTS_SEED.filter((rule) => {
    if (rule.id === "beijing-drone-ban") {
      return input.cities.includes("beijing") && input.gear.includes("drone");
    }
    if (rule.id === "pek-airchina-5kg") {
      return input.transports.includes("domestic_flight");
    }
    if (rule.id === "powerbank-3c") {
      return (
        input.transports.includes("domestic_flight") &&
        input.gear.includes("powerbank_no_3c")
      );
    }
    if (rule.id === "hsr-luggage-130cm") {
      return (
        input.transports.includes("high_speed_rail") &&
        input.gear.includes("oversized_luggage_158cm")
      );
    }
    return false;
  });

  return {
    transitVisaEligible: !isRoundTripSameRegion && input.stayDays <= 10,
    transitVisaExplanation: isRoundTripSameRegion
      ? "A -> China -> A round trips do NOT qualify for 240h Transit Without Visa (TWOV). Use a third country/region such as Hong Kong or Japan on one leg."
      : "TODO(deepseek): Verify bilateral visa-free exemption vs 240h TWOV port eligibility by passportCountry.",
    alerts,
    passportChecklist: PASSPORT_SCENARIOS_SEED,
  };
}

/**
 * P0-2: Traverse the payment/eSIM/local-app troubleshooting state machine.
 *
 * TODO(deepseek): Load complete tree nodes from src/data/ and support history stack.
 */
export function getTroubleshootNode(nodeId: string): TroubleshootNode | undefined {
  return TROUBLESHOOT_NODES_SEED.find((n) => n.id === nodeId);
}

/**
 * P0-3: Reality-check an itinerary against holidays, pace, weather, and overtourism.
 *
 * TODO(deepseek): Implement holiday detection (Feb Spring Festival, May 1-5 Labour Day,
 * Oct 1-7 National Day), baby/temperature mismatch, and city-per-day pacing checks.
 */
export function diagnoseItinerary(input: ItineraryInput): ItineraryDiagnosisResult {
  const stops = input.plannedStopsCount ?? input.cities.length;
  const tooFast = stops > 0 && input.days / stops < 2.2;

  return {
    feasibilityScore: tooFast ? "amber" : "green",
    diagnostics: tooFast
      ? [
          {
            id: "pace-warning",
            severity: "warning",
            title: "Too many cities for your trip length",
            reason: `Visiting ${stops} stops in ${input.days} days leaves <2.2 days per stop once intercity HSR/flight transfers are counted.`,
            recommendation:
              "Trim to 1 city per 3–4 days (e.g., Beijing + Xi'an + Shanghai for 10–12 days).",
            lastVerified: "2026-10-28",
            redditRef: "1xbr6vy / 1xdutyn",
          },
        ]
      : [],
    recommendedTemplates: ITINERARY_TEMPLATES_SEED.filter((t) =>
      t.bestFor.includes(input.groupType)
    ),
  };
}

/**
 * P1-2: Determine departure tax refund & Instant Tax Refund eligibility,
 * especially for cross-border exits via Shenzhen -> Hong Kong (HKG).
 *
 * TODO(deepseek): Implement full Shenzhen port verification rules & minimum spend thresholds.
 */
export function evaluateTaxRefund(input: TaxRefundInput): TaxRefundResult {
  const canInstant = input.wantsInstantRefund && input.hasPhysicalCreditCard;

  return {
    eligibleForDepartureRefund: true,
    eligibleForInstantRefund: canInstant,
    steps: [
      "Request the official Tax Refund Application Form & tax invoice at participating Tax-Free stores with your physical passport.",
      input.exitPort === "shenzhen_to_hk_land_or_rail"
        ? "Verify eligible Shenzhen exit checkpoints (e.g. designated ports handling departure tax refund customs inspection) BEFORE crossing into Hong Kong."
        : "Present unopened goods, passport, and forms at Airport Customs before security.",
    ],
    blockers:
      input.wantsInstantRefund && !input.hasPhysicalCreditCard
        ? [
            "Instant Tax Refund (即买即退) requires a physical credit card pre-authorization guarantee; Alipay/WeChat bound to foreign cards alone is typically insufficient.",
          ]
        : [],
    lastVerified: "2026-10-28",
    redditRef: "1xf1ypa / 1xfr1oa",
  };
}
