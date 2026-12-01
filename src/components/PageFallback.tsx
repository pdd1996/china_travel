/**
 * Route-level code-splitting fallback: a quiet skeleton shown while a lazily
 * imported page chunk loads. Every chunk is precached by the Service Worker, so
 * this is only briefly visible on the first visit to a non-landing route.
 */
export default function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" aria-busy="true">
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600"
      />
    </div>
  );
}
