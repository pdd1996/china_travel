import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../locales/en.json";
import zhCN from "../locales/zh-CN.json";

export type SupportedLocale = "en" | "zh-CN";

export const SUPPORTED_LOCALES: { code: SupportedLocale; label: string; ariaLabel: string }[] = [
  // Accessible names include the visible label, otherwise axe/Lighthouse reports
  // "label-content-name-mismatch" for the EN / 中文 buttons.
  { code: "en", label: "EN", ariaLabel: "English (EN)" },
  { code: "zh-CN", label: "中文", ariaLabel: "简体中文 (中文)" },
];

/** Unified storage key — colon-separated to match the trip key pattern. */
export const LOCALE_STORAGE_KEY = "china-travel-copilot:locale";

/** @internal legacy key — kept for a one-time migration in getInitialLocale */
const _LEGACY_STORAGE_KEY = "china_travel_copilot_locale";

export function getInitialLocale(): SupportedLocale {
  if (typeof window === "undefined") return "en";
  try {
    // Migrate old underscore key → new colon key on first read
    const legacy = window.localStorage.getItem(_LEGACY_STORAGE_KEY);
    if (legacy === "en" || legacy === "zh-CN") {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, legacy);
      window.localStorage.removeItem(_LEGACY_STORAGE_KEY);
      return legacy;
    }
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === "en" || saved === "zh-CN") return saved;
  } catch {
    // Private-browsing or quota error — fall through to default
  }
  return "en";
}

export function normalizeLocale(lang?: string): SupportedLocale {
  if (!lang) return "en";
  const lower = lang.toLowerCase();
  if (lower === "zh-cn" || lower === "zh" || lower === "zh-hans") return "zh-CN";
  return "en";
}

/** Sync <html lang> so screen readers and search engines see the correct language. */
function syncDocumentLocale(locale: SupportedLocale): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
  }
}

export function setAppLocale(locale: SupportedLocale): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    }
  } catch {
    // Private-browsing or storage quota error — continue without persisting
  }
  i18n.changeLanguage(locale).catch((err: unknown) => {
    // Vite-native dev flag: avoids depending on Node's `process` global in browser code.
    if (import.meta.env.DEV) {
      console.warn("[i18n] changeLanguage failed:", err);
    }
  });
}

const initialLocale = getInitialLocale();

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    "zh-CN": { translation: zhCN },
  },
  lng: initialLocale,
  fallbackLng: "en",
  supportedLngs: ["en", "zh-CN"],
  interpolation: {
    escapeValue: false,
  },
});

// Sync <html lang> on init and on every subsequent language change
syncDocumentLocale(initialLocale);
i18n.on("languageChanged", (lng: string) => {
  syncDocumentLocale(normalizeLocale(lng));
});

export default i18n;
