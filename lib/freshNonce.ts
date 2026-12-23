// Gives a cached page a script nonce of its own (assessment P4 and L7).
//
// Netlify keeps a copy of each public page, so every visitor would otherwise
// get the nonce of whoever caused the copy to be made. A nonce only protects
// if it cannot be known in advance, so the edge function swaps it on every
// response, in the page and in the policy together.
//
// Kept free of imports: it runs in Netlify's edge runtime as well as in tests.

/** The page's own nonce: the first one in the document, which our layout or
 * Next.js wrote. Text from sellers or shoppers cannot come first or look like
 * this, because React escapes the quotes. */
const pageNonce = /<[a-z]+ [^>]*?\bnonce="([A-Za-z0-9+/=_-]{16,})"/;

export function withFreshNonce(html: string, policy: string, nonce: string): { html: string; policy: string } | null {
  const old = pageNonce.exec(html)?.[1];
  if (!old || !/'nonce-[^']+'/.test(policy)) return null;
  return {
    html: html.replaceAll(old, nonce),
    policy: policy.replace(/'nonce-[^']+'/g, `'nonce-${nonce}'`),
  };
}
