interface JsonLdProps {
  /** Stable DOM id so tests and crawlers can locate the block. */
  id: string;
  data: Record<string, unknown>;
}

/**
 * Inline JSON-LD structured data (schema.org). Used for per-page entities that
 * only exist on one route (e.g. FAQPage on `/faq`) — static page-level metadata
 * such as WebSite / WebApplication lives in `index.html`.
 */
export default function JsonLd({ id, data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      id={id}
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
