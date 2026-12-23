import { withFreshNonce } from "../../lib/freshNonce.ts";

// Runs in front of Netlify's cache for the public pages listed in
// netlify.toml: takes the cached page and gives it a new script nonce.
// See lib/freshNonce.ts for why.

type Context = { next: () => Promise<Response> };

export default async function freshNonce(request: Request, context: Context): Promise<Response> {
  const response = await context.next();
  const policy = response.headers.get("content-security-policy");
  const isPage = response.headers.get("content-type")?.startsWith("text/html");
  if (request.method !== "GET" || !isPage || !policy) return response;

  const html = await response.text();
  const fresh = withFreshNonce(html, policy, btoa(crypto.randomUUID()));
  const headers = new Headers(response.headers);
  // The body changed, so what described the old one no longer holds.
  for (const name of ["content-length", "content-encoding", "etag"]) headers.delete(name);
  if (fresh) headers.set("content-security-policy", fresh.policy);
  return new Response(fresh?.html ?? html, { status: response.status, headers });
}
