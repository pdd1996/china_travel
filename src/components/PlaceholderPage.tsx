import type { ReactNode } from "react";

interface PlaceholderPageProps {
  title: string;
  prdSection: string;
  targetFile: string;
  description: string;
  children?: ReactNode;
}

/**
 * Temporary page shell kept until Batch 3/4 replaces it with the real implementation.
 * The `targetFile` hint tells the next implementer exactly where the page belongs.
 */
export default function PlaceholderPage({
  title,
  prdSection,
  targetFile,
  description,
  children,
}: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 shadow-sm">
        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          {prdSection} · Architecture Skeleton
        </div>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
        <div className="mt-4 rounded-lg bg-slate-100 px-4 py-3 font-mono text-xs text-slate-700">
          Implement component at: <strong>{targetFile}</strong>
        </div>
      </div>
      {children}
    </div>
  );
}
