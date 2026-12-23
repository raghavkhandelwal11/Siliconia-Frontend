import type { useTranslations } from "next-intl";
import { formatRupees } from "./rupees";
import { toggleListValue, type SearchResult } from "@/lib/search";

/** One removable chip: its text and the URL changes that clear it. */
type Active = { key: string; label: string; clear: Record<string, string | null> };

export function activeFilters(
  params: URLSearchParams,
  result: SearchResult,
  t: ReturnType<typeof useTranslations>,
): Active[] {
  const out: Active[] = [];
  for (const b of (params.get("brand") ?? "").split(",").filter(Boolean)) {
    out.push({ key: `brand-${b}`, label: b, clear: { brand: toggleListValue(params.get("brand"), b) || null } });
  }
  const lo = params.get("priceMin");
  const hi = params.get("priceMax");
  if (lo || hi) {
    const label =
      lo && hi
        ? `${formatRupees(+lo)} – ${formatRupees(+hi)}`
        : lo
          ? t("from", { price: formatRupees(+lo) })
          : t("upTo", { price: formatRupees(+hi!) });
    out.push({ key: "price", label, clear: { priceMin: null, priceMax: null } });
  }
  for (const [k, label] of [
    ["inStock", t("inStock")],
    ["local", t("local")],
    ["verified", t("verified")],
  ] as const) {
    if (params.get(k) === "true") out.push({ key: k, label, clear: { [k]: null } });
  }
  if (params.get("rating")) out.push({ key: "rating", label: t("rating4"), clear: { rating: null } });
  for (const [k, v] of params.entries()) {
    if (!k.startsWith("spec.")) continue;
    const facet = result.facets.specs.find((s) => `spec.${s.key}` === k);
    const name = facet?.label ?? k.slice(5);
    if (v.includes("..")) {
      const [a, b] = v.split("..");
      out.push({
        key: k,
        label: `${name}: ${a || "…"}–${b || "…"}${facet?.unit ? ` ${facet.unit}` : ""}`,
        clear: { [k]: null },
      });
    } else if (v === "true" || v === "false") {
      out.push({ key: k, label: `${name}: ${v === "true" ? t("yes") : t("no")}`, clear: { [k]: null } });
    } else {
      for (const x of v.split(",").filter(Boolean)) {
        out.push({ key: `${k}-${x}`, label: x, clear: { [k]: toggleListValue(v, x) || null } });
      }
    }
  }
  return out;
}
