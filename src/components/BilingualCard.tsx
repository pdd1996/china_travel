import { Check, Copy, Languages } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

interface BilingualCardProps {
  englishTitle: string;
  englishExplain: string;
  chineseText: string;
}

/**
 * Bilingual "show this to a local" card (architecture §4.3):
 * English explanation for the traveller + large Chinese text for drivers/doctors/staff,
 * with one-click copy of the Chinese line.
 */
export default function BilingualCard({
  englishTitle,
  englishExplain,
  chineseText,
}: BilingualCardProps) {
  const { t, i18n } = useTranslation();
  const explainLang = i18n.resolvedLanguage === "zh-CN" ? "zh-CN" : "en";
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  async function copyChineseText() {
    try {
      await navigator.clipboard.writeText(chineseText);
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2 text-sm font-semibold text-slate-900">
          <Languages className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
          <span>{englishTitle}</span>
        </div>
        <button
          type="button"
          onClick={copyChineseText}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
          aria-label={t("card.copyChinese")}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {copied ? t("card.copied") : t("card.copyChinese")}
        </button>
      </div>
      <p lang={explainLang} className="mt-2 text-sm leading-relaxed text-slate-600">{englishExplain}</p>
      <p lang="zh-CN" className="mt-3 break-words rounded-lg bg-slate-50 p-3 text-xl font-semibold leading-snug text-slate-900">
        {chineseText}
      </p>
    </article>
  );
}
