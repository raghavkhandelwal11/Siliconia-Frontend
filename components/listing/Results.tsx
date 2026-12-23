"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type CSSProperties } from "react";
import { apiBaseUrl } from "@/lib/api/client";
import type { SearchResult } from "@/lib/search";
import { Button, buttonClass } from "@/components/ui/Form";
import { Icon } from "@/components/ui/Icon";
import { ProductCard, ProductCardSkeleton } from "./ProductCard";

/** The product grid with "Load more", or the empty state with a suggestion. */
export function Results({ result, fixed }: { result: SearchResult; fixed: Record<string, string> }) {
  const t = useTranslations("listing");
  const params = useSearchParams();
  const [items, setItems] = useState(result.items);
  const [next, setNext] = useState(result.nextCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function more() {
    setLoading(true);
    setError(false);
    try {
      const q = new URLSearchParams(params.toString());
      if (next) q.set("cursor", next);
      for (const [k, v] of Object.entries(fixed)) q.set(k, v);
      const res = await fetch(new Request(`${apiBaseUrl()}/products?${q}`));
      if (!res.ok) throw new Error(String(res.status));
      const more = (await res.json()) as SearchResult;
      setItems((cur) => [...cur, ...more.items]);
      setNext(more.nextCursor);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  if (result.total === 0) {
    return (
      <div className="card rise flex flex-col items-center gap-3 p-10 text-center">
        <span className="icon-tile size-14" style={{ "--hue": 248 } as CSSProperties}>
          <Icon name="search" size={28} />
        </span>
        <h2 className="text-lg font-semibold">{t("emptyTitle")}</h2>
        {result.didYouMean && (
          <p className="text-lg">
            {t.rich("didYouMean", {
              q: result.didYouMean,
              link: (text) => (
                <Link
                  href={`/search?q=${encodeURIComponent(result.didYouMean!)}`}
                  className="font-semibold text-brand underline underline-offset-2"
                >
                  {text}
                </Link>
              ),
            })}
          </p>
        )}
        <p className="max-w-sm text-muted">{t("emptyBody")}</p>
        <Link href="/categories" className={buttonClass("secondary")}>
          {t("browse")}
        </Link>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
        {items.map((p, i) => (
          <li key={p.id}>
            <ProductCard p={p} index={i % result.pageSize} priority={i < 4} />
          </li>
        ))}
        {loading &&
          Array.from({ length: 4 }, (_, i) => (
            <li key={`sk-${i}`}>
              <ProductCardSkeleton />
            </li>
          ))}
      </ul>
      <div className="flex flex-col items-center gap-2 text-sm text-muted">
        <p>{t("showing", { shown: items.length, total: result.total })}</p>
        <div className="h-1.5 w-48 overflow-hidden rounded-full bg-line">
          <div
            className="bg-brand-gradient h-full rounded-full transition-all duration-500"
            style={{ width: `${(items.length / result.total) * 100}%` }}
          />
        </div>
        {error && <p className="text-danger">{t("loadError")}</p>}
        {next && (
          <Button variant="secondary" disabled={loading} onClick={more}>
            {loading ? t("loading") : t("loadMore")}
          </Button>
        )}
      </div>
    </div>
  );
}
