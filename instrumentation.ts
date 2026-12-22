import type { Instrumentation } from "next";
import { apiBaseUrl, serverHeaders } from "@/lib/api/client";
import { toReport } from "@/lib/errors";

// Errors while the server renders a page (T10.3). The route is reported, not
// the address: that can hold what a visitor searched for.
export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  const report = toReport(error, context.routePath);
  if (!report) return;
  try {
    await fetch(`${apiBaseUrl()}/client-errors`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...serverHeaders() },
      body: JSON.stringify({ ...report, source: "server" }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // The page's own error handling matters more than the report.
  }
};
