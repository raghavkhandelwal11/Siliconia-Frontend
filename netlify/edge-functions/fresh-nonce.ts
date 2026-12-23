import { withNonce } from "../../lib/freshNonce.ts";

// Runs between proxy.ts and Netlify's cache for the public pages listed in
// netlify.toml. proxy.ts has just made a nonce for this visitor and put it in
// the policy; this writes the same nonce into the cached page.

type Context = { next: () => Promise<Response> };

export default async function freshNonce(request: Request, context: Context): Promise<Response> {
  const response = await context.next();
  const nonce = request.headers.get("x-nonce");
  const isPage = response.headers.get("content-type")?.startsWith("text/html");
  if (request.method !== "GET" || !isPage || !nonce) return response;

  const headers = new Headers(response.headers);
  // The body changes, so what described the old one no longer holds.
  for (const name of ["content-length", "content-encoding", "etag"]) headers.delete(name);
  return new Response(withNonce(await response.text(), nonce), { status: response.status, headers });
}
