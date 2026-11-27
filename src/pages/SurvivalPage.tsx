import { ArrowLeft, RotateCcw, WifiOff } from "lucide-react";
import { useMemo, useState } from "react";
import { ESIM_OPTIONS } from "../data/esim";
import { getTroubleshootNode, getTroubleshootRootNode } from "../lib/engines";
import type { TroubleshootNode } from "../types/china-travel";

const TOPICS: ReadonlyArray<{ id: TroubleshootNode["topic"]; label: string }> = [
  { id: "alipay", label: "Alipay" },
  { id: "wechat", label: "WeChat" },
  { id: "esim", label: "eSIM & data" },
  { id: "bikes_and_lockers", label: "Bikes & lockers" },
  { id: "hsr_food", label: "HSR food" },
];

type EsimFilter = "all" | "firewall" | "tiktok" | "topup";

const ESIM_FILTERS: ReadonlyArray<{ id: EsimFilter; label: string }> = [
  { id: "all", label: "All plans" },
  { id: "firewall", label: "Bypasses the firewall" },
  { id: "tiktok", label: "TikTok works" },
  { id: "topup", label: "Top-up inside China" },
];

export default function SurvivalPage() {
  const [topic, setTopic] = useState<TroubleshootNode["topic"]>("alipay");
  const [path, setPath] = useState<string[]>([]);
  const [esimFilter, setEsimFilter] = useState<EsimFilter>("all");

  const root = getTroubleshootRootNode(topic);
  const currentId = path.length > 0 ? path[path.length - 1] : root?.id;
  const currentNode = currentId ? getTroubleshootNode(currentId) : undefined;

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
          PRD §5.3 P0-2 · digital survival kit
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Digital survival kit &amp; troubleshooter
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Step through the decision tree for payments, messaging and connectivity. Leaves always
          end with executable steps and a fallback that does not rely on a Chinese phone number.
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Troubleshooter
        </h2>

        <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Troubleshooter topic">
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
              {item.label}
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
                Back
              </button>
              <span>Step {path.length + 1}</span>
              <button
                type="button"
                onClick={restart}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restart
              </button>
            </div>
          ) : null}

          {currentNode ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-base font-semibold leading-snug text-slate-900">
                {currentNode.questionOrTitle}
              </h3>
              {currentNode.description ? (
                <p className="mt-1 text-sm text-slate-600">{currentNode.description}</p>
              ) : null}

              {currentNode.options && currentNode.options.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {currentNode.options.map((option) => (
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
                    {(currentNode.resolutionSteps ?? []).map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  {currentNode.fallbackTip ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                      <span className="font-semibold">Fallback: </span>
                      {currentNode.fallbackTip}
                    </div>
                  ) : null}
                </div>
              )}

              <div className="mt-3 text-xs text-slate-500">
                Last verified {currentNode.lastVerified}
                {currentNode.redditRef ? ` · r/chinatravel ${currentNode.redditRef}` : ""}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No node found for this topic.</p>
          )}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            eSIM compatibility matrix
          </h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter eSIM plans">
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
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Provider / plan
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Bypasses firewall
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  TikTok
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Top-up in China
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {esimOptions.map((option) => (
                <tr key={option.id} className="align-top">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{option.provider}</div>
                    <div className="text-xs text-slate-500">{option.planName}</div>
                    {option.officialSourceUrl ? (
                      <a
                        href={option.officialSourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block text-xs font-medium text-indigo-600 hover:underline"
                      >
                        Official site
                      </a>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill
                      positive={option.bypassesFirewall}
                      positiveLabel="Yes"
                      negativeLabel="No"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <TikTokPill status={option.tiktokWorks} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill
                      positive={option.topUpInsideChina}
                      positiveLabel="Yes"
                      negativeLabel="Limited"
                    />
                  </td>
                  <td className="px-4 py-3 text-xs leading-relaxed text-slate-600">
                    {option.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {esimOptions.length === 0 ? (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <p>
              No curated plan reliably delivers TikTok inside mainland China. Use the “All plans”
              view and read the notes: a VPN and a second provider are the practical workaround.
            </p>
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
  if (status === "yes") {
    return <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">Works</span>;
  }
  if (status === "no") {
    return <span className="inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200">Blocked</span>;
  }
  return <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">Inconsistent</span>;
}
