import { ArrowLeft, RotateCcw, WifiOff } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ESIM_OPTIONS } from "../data/esim";
import { getTroubleshootNode, getTroubleshootRootNode } from "../lib/engines";
import { useLocalizedContent } from "../lib/useLocalizedContent";
import type { TroubleshootNode } from "../types/china-travel";

const TOPICS = [
  { id: "alipay", labelKey: "survival.topics.alipay" },
  { id: "wechat", labelKey: "survival.topics.wechat" },
  { id: "esim", labelKey: "survival.topics.esim" },
  { id: "bikes_and_lockers", labelKey: "survival.topics.bikesAndLockers" },
  { id: "hsr_food", labelKey: "survival.topics.hsrFood" },
] as const;

type EsimFilter = "all" | "firewall" | "tiktok" | "topup";

const ESIM_FILTERS = [
  { id: "all", labelKey: "survival.esim.filters.all" },
  { id: "firewall", labelKey: "survival.esim.filters.firewall" },
  { id: "tiktok", labelKey: "survival.esim.filters.tiktok" },
  { id: "topup", labelKey: "survival.esim.filters.topup" },
] as const;

export default function SurvivalPage() {
  const { t } = useTranslation();
  const localized = useLocalizedContent();
  const [topic, setTopic] = useState<TroubleshootNode["topic"]>("alipay");
  const [path, setPath] = useState<string[]>([]);
  const [esimFilter, setEsimFilter] = useState<EsimFilter>("all");

  const root = getTroubleshootRootNode(topic);
  const currentId = path.length > 0 ? path[path.length - 1] : root?.id;
  const currentNode = currentId ? getTroubleshootNode(currentId) : undefined;
  const localizedNode = currentNode ? localized.troubleshoot(currentNode) : undefined;

  const esimOptions = useMemo(() => {
    return ESIM_OPTIONS.filter((option) => {
      if (esimFilter === "firewall") return option.bypassesFirewall;
      if (esimFilter === "tiktok") return option.tiktokWorks === "yes";
      if (esimFilter === "topup") return option.topUpInsideChina;
      return true;
    });
  }, [esimFilter]);

  function chooseTopic(next: TroubleshootNode["topic"]) {
    setTopic(next);
    setPath([]);
  }

  function chooseOption(nextNodeId: string) {
    setPath((current) => [...current, nextNodeId]);
  }

  function goBack() {
    setPath((current) => current.slice(0, -1));
  }

  function restart() {
    setPath([]);
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          {t("survival.eyebrow")}
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{t("survival.title")}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">{t("survival.intro")}</p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t("survival.troubleshooter.title")}
        </h2>

        <div
          className="mt-3 flex flex-wrap gap-2"
          role="tablist"
          aria-label={t("survival.troubleshooter.topicAria")}
        >
          {TOPICS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === topic}
              onClick={() => chooseTopic(item.id)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                item.id === topic
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t(item.labelKey)}
            </button>
          ))}
        </div>

        <div className="mt-4">
          {path.length > 0 ? (
            <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 font-medium text-slate-600 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {t("survival.troubleshooter.back")}
              </button>
              <span>{t("survival.troubleshooter.step", { count: path.length + 1 })}</span>
              <button
                type="button"
                onClick={restart}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {t("survival.troubleshooter.restart")}
              </button>
            </div>
          ) : null}

          {localizedNode ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-base font-semibold leading-snug text-slate-900">
                {localizedNode.questionOrTitle}
              </h3>
              {localizedNode.description ? (
                <p className="mt-1 text-sm text-slate-600">{localizedNode.description}</p>
              ) : null}

              {localizedNode.options && localizedNode.options.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {localizedNode.options.map((option) => (
                    <button
                      key={option.nextNodeId}
                      type="button"
                      onClick={() => chooseOption(option.nextNodeId)}
                      className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-medium text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/50"
                    >
                      <span>{option.label}</span>
                      <span aria-hidden="true" className="text-indigo-500">
                        →
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
                    {(localizedNode.resolutionSteps ?? []).map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  {localizedNode.fallbackTip ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                      <span className="font-semibold">
                        {t("survival.troubleshooter.fallbackPrefix")}
                      </span>
                      {localizedNode.fallbackTip}
                    </div>
                  ) : null}
                </div>
              )}

              <div className="mt-3 text-xs text-slate-500">
                {t("survival.troubleshooter.lastVerified", {
                  date: localizedNode.lastVerified,
                })}
                {localizedNode.redditRef ? ` · r/chinatravel ${localizedNode.redditRef}` : ""}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">{t("survival.troubleshooter.noNode")}</p>
          )}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            {t("survival.esim.title")}
          </h2>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={t("survival.esim.filterAria")}
          >
            {ESIM_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                aria-pressed={esimFilter === filter.id}
                onClick={() => setEsimFilter(filter.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  esimFilter === filter.id
                    ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {t(filter.labelKey)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {t("survival.esim.columns.provider")}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {t("survival.esim.columns.firewall")}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {t("survival.esim.columns.tiktok")}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {t("survival.esim.columns.topup")}
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  {t("survival.esim.columns.notes")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {esimOptions.map((option) => {
                const item = localized.esim(option);
                return (
                  <tr key={option.id} className="align-top">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{option.provider}</div>
                      <div className="text-xs text-slate-500">{item.planName}</div>
                      {option.officialSourceUrl ? (
                        <a
                          href={option.officialSourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-block text-xs font-medium text-indigo-600 hover:underline"
                        >
                          {t("survival.esim.officialSite")}
                        </a>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill
                        positive={option.bypassesFirewall}
                        positiveLabel={t("survival.esim.yes")}
                        negativeLabel={t("survival.esim.no")}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <TikTokPill status={option.tiktokWorks} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill
                        positive={option.topUpInsideChina}
                        positiveLabel={t("survival.esim.yes")}
                        negativeLabel={t("survival.esim.limited")}
                      />
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-slate-600">
                      {item.notes}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {esimOptions.length === 0 ? (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <p>{t("survival.esim.empty")}</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function StatusPill({
  positive,
  positiveLabel,
  negativeLabel,
}: {
  positive: boolean;
  positiveLabel: string;
  negativeLabel: string;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${
        positive
          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
          : "bg-rose-50 text-rose-700 ring-rose-200"
      }`}
    >
      {positive ? positiveLabel : negativeLabel}
    </span>
  );
}

function TikTokPill({ status }: { status: "yes" | "no" | "inconsistent" }) {
  const { t } = useTranslation();
  if (status === "yes") {
    return <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">{t("survival.esim.works")}</span>;
  }
  if (status === "no") {
    return <span className="inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200">{t("survival.esim.blocked")}</span>;
  }
  return <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">{t("survival.esim.inconsistent")}</span>;
}
