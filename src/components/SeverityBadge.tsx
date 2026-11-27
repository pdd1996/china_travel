import { useTranslation } from "react-i18next";
import type { Severity } from "../types/china-travel";

const SEVERITY_STYLES: Record<Severity, string> = {
  blocker: "bg-red-50 text-red-700 ring-red-200",
  warning: "bg-amber-50 text-amber-800 ring-amber-200",
  tip: "bg-sky-50 text-sky-700 ring-sky-200",
};

interface SeverityBadgeProps {
  severity: Severity;
  className?: string;
}

/** Small pill that renders the PRD `severity` contract (blocker / warning / tip). */
export default function SeverityBadge({ severity, className = "" }: SeverityBadgeProps) {
  const { t } = useTranslation();

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ${SEVERITY_STYLES[severity]} ${className}`}
    >
      {t(`severity.${severity}`)}
    </span>
  );
}
