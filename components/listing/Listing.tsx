"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import type { SearchResult } from "@/lib/search";
import { Button } from "@/components/ui/Form";
import { Icon } from "@/components/ui/Icon";
import { activeFilters } from "./activeFilters";
import { FilterPanel } from "./FilterPanel";
import { Results } from "./Results";
import { useFilters } from "./useFilters";

const SORTS = ["relevance", "price_asc", "price_desc", "newest", "rating", "popular"] as const;

// UI-PUB-03: results with filters, sort, chips and "Load more" (FR-CAT-04).
export function Listing({
  result,
  title,
  subtitle,
  fixed = {},
  titleHidden = false,
}: {
  result: SearchResult;
  title: string;
  subtitle?: string;
  /** Parameters the page always applies, such as the category of /c/[slug]. */
  fixed?: Record<string, string>;
  /** The page already shows the title (category pages); keep it for screen readers. */
  titleHidden?: boolean;
}) {
  const t = useTranslations("listing");
  const { params, set } = useFilters();
  const [drawer, setDrawer] = useState(false);
  const active = activeFilters(params, result, t);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={titleHidden ? "sr-only" : "text-2xl font-bold sm:text-3xl"}>{title}</h1>
          <p className={titleHidden ? "font-semibold" : "text-muted"}>{subtitle ?? t("count", { n: result.total })}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" className="lg:hidden" onClick={() => setDrawer(true)}>
            <Icon name="grid" size={16} />
            {t("filters")}
            {active.length > 0 && (
              <span className="rounded-full bg-brand px-1.5 text-xs text-white">{active.length}</span>
            )}
          </Button>
          <label className="flex items-center gap-2 text-sm">
            <span className="hidden text-muted sm:inline">{t("sortBy")}</span>
            <select
              className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm font-medium outline-none transition focus:border-brand"
              value={params.get("sort") ?? "relevance"}
              onChange={(e) => set({ sort: e.target.value === "relevance" ? null : e.target.value })}
              aria-label={t("sortBy")}
            >
              {SORTS.map((s) => (
                <option key={s} value={s}>
                  {t(`sort.${s}`)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      {active.length > 0 && (
        <ul className="flex flex-wrap items-center gap-2" aria-label={t("activeFilters")}>
          {active.map((a) => (
            <li key={a.key}>
              <button
                type="button"
                onClick={() => set(a.clear)}
                className="pop inline-flex items-center gap-1.5 rounded-full border border-brand/40 bg-brand-soft px-3 py-1 text-sm font-medium text-brand transition hover:bg-brand hover:text-white"
                aria-label={t("removeFilter", { filter: a.label })}
              >
                {a.label}
                <Icon name="x" size={14} />
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="min-h-6 text-sm font-semibold text-muted underline-offset-2 hover:text-ink hover:underline"
              onClick={() => set(Object.fromEntries(active.flatMap((a) => Object.keys(a.clear)).map((k) => [k, null])))}
            >
              {t("clearAll")}
            </button>
          </li>
        </ul>
      )}

      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <aside className="hidden lg:block" aria-label={t("filters")}>
          <div className="card sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto p-4">
            <FilterPanel result={result} />
          </div>
        </aside>
        <Results key={params.toString()} result={result} fixed={fixed} />
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t("filters")}>
          <button
            type="button"
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
            aria-label={t("close")}
            onClick={() => setDrawer(false)}
          />
          <div className="pop absolute inset-y-0 right-0 flex w-[min(22rem,92vw)] flex-col bg-surface shadow-lift">
            <div className="flex items-center justify-between border-b border-line p-4">
              <h2 className="text-lg font-semibold">{t("filters")}</h2>
              <button
                type="button"
                className="inline-flex size-10 items-center justify-center rounded-full hover:bg-bg"
                aria-label={t("close")}
                onClick={() => setDrawer(false)}
              >
                <Icon name="x" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <FilterPanel result={result} />
            </div>
            <div className="border-t border-line p-4">
              <Button className="w-full" onClick={() => setDrawer(false)}>
                {t("showResults", { n: result.total })}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
