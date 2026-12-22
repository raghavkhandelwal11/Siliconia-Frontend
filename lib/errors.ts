import { apiBaseUrl } from "@/lib/api/client";

// Errors in the web app reach the same place as server errors (T10.3): the API
// logs them and, when configured, passes them to error tracking. No script from
// another company runs in the shopper's browser.

export type ErrorReport = { message: string; stack?: string; path?: string; digest?: string };

// Not faults of ours: dropped connections, browser extensions, harmless notices.
const IGNORE =
  /failed to fetch|load failed|networkerror|network error|aborted|resizeobserver loop|^script error\.?$|hydrat.*extension/i;
const EXTENSION = /(chrome|moz|safari-web)-extension:\/\//;

/** Turns anything thrown into a report, or null when it is not worth one. */
export function toReport(error: unknown, path?: string): ErrorReport | null {
  const e = error instanceof Error ? error : new Error(String(error ?? ""));
  const message = e.message || e.name;
  if (!message || IGNORE.test(message) || EXTENSION.test(e.stack ?? "")) return null;
  const digest = (error as { digest?: unknown } | null)?.digest;
  return {
    message: message.slice(0, 500),
    stack: e.stack?.slice(0, 3000),
    path: path?.split(/[?#]/)[0],
    digest: digest ? String(digest) : undefined,
  };
}

const MAX_PER_PAGE = 5;
const sent = new Set<string>();

/** Reports an error seen in the browser: each one once, a few per page at most. */
export function reportError(error: unknown): void {
  const report = toReport(error, window.location.pathname);
  if (!report || sent.has(report.message) || sent.size >= MAX_PER_PAGE) return;
  sent.add(report.message);
  void fetch(`${apiBaseUrl()}/client-errors`, {
    method: "POST",
    keepalive: true,
    credentials: "omit",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...report, source: "browser" }),
  }).catch(() => {});
}
