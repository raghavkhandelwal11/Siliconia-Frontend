import type { MetadataRoute } from "next";
import { fetchCategoryTree } from "@/lib/catalogue";
import { fetchListing } from "@/lib/search";
import { indexable, siteUrl } from "@/lib/site";

export const revalidate = 3600;

const PAGES = ["", "/categories", "/launches", "/membership", "/for-creators", "/for-promoters", "/help"];
const MAX_PRODUCTS = 5000;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexable()) return [];
  const paths = [...PAGES];
  for (const c of (await fetchCategoryTree()) ?? []) {
    paths.push(`/c/${c.slug}`, ...(c.children ?? []).map((s) => `/c/${s.slug}`));
  }
  const products = new Set<string>();
  for (let cursor = ""; products.size < MAX_PRODUCTS;) {
    const page = await fetchListing(new URLSearchParams({ sort: "newest", ...(cursor && { cursor }) }));
    if (!page || page === "not-found") break;
    page.items.forEach((p) => products.add(`/p/${p.slug}`));
    if (!page.nextCursor) break;
    cursor = page.nextCursor;
  }
  return [...paths, ...products].map((p) => ({ url: siteUrl() + p }));
}
