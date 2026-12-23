// Gives a cached page a script nonce of its own (assessment P4 and L7).
//
// Netlify keeps a copy of each public page, and that copy carries the nonce of
// whoever caused it to be made. proxy.ts still runs for every visitor and sets
// a policy with a fresh nonce, so the copy must be given the same one: a nonce
// only protects if nobody can know it in advance.
//
// Kept free of imports: it runs in Netlify's edge runtime as well as in tests.

/** The page's own nonce: the first one in the document, which our layout or
 * Next.js wrote. Text from sellers or shoppers cannot look like this, because
 * React escapes the quotes. */
const pageNonce = /<[a-z]+ [^>]*?\bnonce="([A-Za-z0-9+/=_-]{16,})"/;

export function withNonce(html: string, nonce: string): string {
  const old = pageNonce.exec(html)?.[1];
  return old ? html.replaceAll(old, nonce) : html;
}
