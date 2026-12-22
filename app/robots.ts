import type { MetadataRoute } from "next";
import { indexable, siteUrl } from "@/lib/site";

// Pages behind sign-in, and lists of the same products in another order.
const PRIVATE = [
  "/api/",
  "/test-inbox",
  "/admin",
  "/seller",
  "/creator",
  "/promoter",
  "/account",
  "/auth",
  "/cart",
  "/checkout",
  "/search",
];

export default function robots(): MetadataRoute.Robots {
  if (!indexable()) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: PRIVATE }, sitemap: `${siteUrl()}/sitemap.xml` };
}
