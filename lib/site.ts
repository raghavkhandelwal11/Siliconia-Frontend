// Search engines (T10.8). Siliconics is a test site, so it asks to stay out of
// search results. When test mode ends, set SITE_INDEXING=true and redeploy.
export const indexable = () => process.env.SITE_INDEXING === "true";

/** The site's public address: SITE_URL, else the one Netlify gives. */
export const siteUrl = () => (process.env.SITE_URL || process.env.URL || "http://localhost:3000").replace(/\/+$/, "");
