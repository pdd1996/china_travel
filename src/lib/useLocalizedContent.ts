import { useTranslation } from "react-i18next";
import { FAQ_ZH, PULSE_ZH, RULE_CARD_ZH } from "../data/content-zh";
import type { ComplianceAlert, FaqEntry, PulseUpdate } from "../types/china-travel";

/**
 * Phase 3a content overlay hook: when the UI locale is zh-CN and a translated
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
  };
}
