import { useTranslation } from "react-i18next";
import {
  ATTRACTION_SOP_ZH,
  ESIM_ZH,
  FAQ_ZH,
  ITINERARY_TEMPLATE_ZH,
  NEIGHBORHOOD_ZH,
  PASSPORT_SCENARIOS_ZH,
  PULSE_ZH,
  RULE_CARD_ZH,
  TRANSFER_GUIDE_ZH,
  TROUBLESHOOT_ZH,
} from "../data/content-zh";
import type {
  AttractionSop,
  ComplianceAlert,
  EsimOption,
  FaqEntry,
  ItineraryTemplate,
  NeighborhoodPick,
  PulseUpdate,
  TransitTransferGuide,
  TroubleshootNode,
} from "../types/china-travel";

interface PassportChecklist {
  mustCarryOriginal: string[];
  photoUsuallySuffices: string[];
}

/**
 * Phase 3a/3b content overlay hook: when the UI locale is zh-CN and a translated
 * record exists, return a copy with Chinese fields; otherwise return the English
 * record untouched (partial translations can never break a page).
 *
 * English data stays canonical for engines, crawler metadata and tests.
 */
export function useLocalizedContent() {
  const { i18n } = useTranslation();
  const isZh = i18n.resolvedLanguage === "zh-CN";

  return {
    rule: (alert: ComplianceAlert): ComplianceAlert => {
      const overlay = isZh ? RULE_CARD_ZH[alert.id] : undefined;
      return overlay ? { ...alert, ...overlay } : alert;
    },
    pulse: (update: PulseUpdate): PulseUpdate => {
      const overlay = isZh ? PULSE_ZH[update.id] : undefined;
      return overlay ? { ...update, ...overlay } : update;
    },
    faq: (entry: FaqEntry): FaqEntry => {
      const overlay = isZh ? FAQ_ZH[entry.id] : undefined;
      return overlay ? { ...entry, ...overlay } : entry;
    },
    passportScenarios: (scenarios: PassportChecklist): PassportChecklist =>
      isZh ? PASSPORT_SCENARIOS_ZH : scenarios,
    troubleshoot: (node: TroubleshootNode): TroubleshootNode => {
      const overlay = isZh ? TROUBLESHOOT_ZH[node.id] : undefined;
      if (!overlay) return node;
      return {
        ...node,
        questionOrTitle: overlay.questionOrTitle,
        description: overlay.description ?? node.description,
        options: node.options?.map((option, index) => ({
          ...option,
          label: overlay.options?.[index] ?? option.label,
        })),
        resolutionSteps: overlay.resolutionSteps ?? node.resolutionSteps,
        fallbackTip: overlay.fallbackTip ?? node.fallbackTip,
      };
    },
    esim: (option: EsimOption): EsimOption => {
      const overlay = isZh ? ESIM_ZH[option.id] : undefined;
      return overlay ? { ...option, ...overlay } : option;
    },
    transferGuide: (guide: TransitTransferGuide): TransitTransferGuide => {
      const overlay = isZh ? TRANSFER_GUIDE_ZH[guide.id] : undefined;
      return overlay ? { ...guide, ...overlay } : guide;
    },
    attractionSop: (sop: AttractionSop): AttractionSop => {
      const overlay = isZh ? ATTRACTION_SOP_ZH[sop.id] : undefined;
      return overlay ? { ...sop, ...overlay } : sop;
    },
    itineraryTemplate: (template: ItineraryTemplate): ItineraryTemplate => {
      const overlay = isZh ? ITINERARY_TEMPLATE_ZH[template.id] : undefined;
      if (!overlay) return template;
      return {
        ...template,
        title: overlay.title,
        honestCaveat: overlay.honestCaveat,
        route: template.route.map((stop, index) => ({
          ...stop,
          highlight: overlay.highlights[index] ?? stop.highlight,
        })),
      };
    },
    neighborhood: (pick: NeighborhoodPick): NeighborhoodPick => {
      const overlay = isZh ? NEIGHBORHOOD_ZH[pick.id] : undefined;
      return overlay ? { ...pick, ...overlay } : pick;
    },
  };
}
