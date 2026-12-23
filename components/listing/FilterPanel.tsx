"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { toggleListValue, type SearchResult, type SpecFacet } from "@/lib/search";
import { Button } from "@/components/ui/Form";
import { Icon } from "@/components/ui/Icon";
import { formatRupees } from "./rupees";
import { useFilters } from "./useFilters";

function Section({ title, children, open = true }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-line py-3 last:border-0">
      <summary className="flex min-h-6 cursor-pointer list-none items-center justify-between text-sm font-semibold">
        {title}
        <Icon name="chevron" size={16} className="rotate-90 text-muted transition-transform group-open:-rotate-90" />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

function Check({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-sm transition hover:bg-bg">
      <input type="checkbox" className="size-6 accent-[var(--color-brand)]" checked={checked} onChange={onChange} />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-xs text-muted">{count}</span>}
    </label>
  );
}

/** Every filter of a listing; the same panel in the sidebar and the drawer. */
export function FilterPanel({ result }: { result: SearchResult }) {
  const t = useTranslations("listing");
  const { params, set } = useFilters();
  const f = result.facets;
  const brands = (params.get("brand") ?? "").toLowerCase().split(",").filter(Boolean);

  return (
    <div>
      {f.categories.length > 1 && !result.category?.parentSlug && (
        <Section title={t("category")}>
          <ul className="space-y-0.5">
            {f.categories.map((c) => (
              <li key={c.value}>
                <Link
                  href={`/c/${c.value}${params.get("q") ? `?q=${encodeURIComponent(params.get("q")!)}` : ""}`}
                  className="flex justify-between rounded-lg px-1 py-1 text-sm transition hover:bg-bg hover:text-brand"
                >
                  {c.label}
                  <span className="text-xs text-muted">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {f.price && f.price[1] > f.price[0] && (
        <PriceFilter key={`${params.get("priceMin")}-${params.get("priceMax")}`} bounds={[f.price[0], f.price[1]]} />
      )}

      {f.brands.length > 0 && (
        <Section title={t("brand")}>
          {f.brands.map((b) => (
            <Check
              key={b.value}
              label={b.value}
              count={b.count}
              checked={brands.includes(b.value.toLowerCase())}
              onChange={() => set({ brand: toggleListValue(params.get("brand"), b.value) })}
            />
          ))}
        </Section>
      )}

      <Section title={t("more")}>
        <Check
          label={t("inStock")}
          checked={params.get("inStock") === "true"}
          onChange={() => set({ inStock: params.get("inStock") === "true" ? null : "true" })}
        />
        <Check
          label={t("local")}
          checked={params.get("local") === "true"}
          onChange={() => set({ local: params.get("local") === "true" ? null : "true" })}
        />
        <Check
          label={t("verified")}
          checked={params.get("verified") === "true"}
          onChange={() => set({ verified: params.get("verified") === "true" ? null : "true" })}
        />
        <Check
          label={t("rating4")}
          checked={params.get("rating") === "4"}
          onChange={() => set({ rating: params.get("rating") === "4" ? null : "4" })}
        />
      </Section>

      {f.specs.map((s) => (
        <SpecFilter key={`${s.key}-${params.get(`spec.${s.key}`)}`} facet={s} />
      ))}
    </div>
  );
}

function PriceFilter({ bounds }: { bounds: [number, number] }) {
  const t = useTranslations("listing");
  const { params, set } = useFilters();
  const id = useId();
  const [min, setMin] = useState(params.get("priceMin") ? String(Number(params.get("priceMin")) / 100) : "");
  const [max, setMax] = useState(params.get("priceMax") ? String(Number(params.get("priceMax")) / 100) : "");
  const apply = () =>
    set({
      priceMin: min ? String(Math.round(Number(min) * 100)) : null,
      priceMax: max ? String(Math.round(Number(max) * 100)) : null,
    });
  const box = "min-h-10 w-full rounded-lg border border-line bg-surface px-2.5 text-sm outline-none focus:border-brand";
  return (
    <Section title={t("price")}>
      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          apply();
        }}
      >
        <label className="flex-1 text-xs text-muted" htmlFor={`${id}-min`}>
          {t("min")}
          <input
            id={`${id}-min`}
            className={box}
            inputMode="numeric"
            placeholder={formatRupees(bounds[0])}
            value={min}
            onChange={(e) => setMin(e.target.value.replace(/[^\d]/g, ""))}
          />
        </label>
        <label className="flex-1 text-xs text-muted" htmlFor={`${id}-max`}>
          {t("max")}
          <input
            id={`${id}-max`}
            className={box}
            inputMode="numeric"
            placeholder={formatRupees(bounds[1])}
            value={max}
            onChange={(e) => setMax(e.target.value.replace(/[^\d]/g, ""))}
          />
        </label>
        <Button type="submit" variant="secondary" className="min-h-10 px-3" aria-label={t("apply")}>
          <Icon name="arrow" size={16} />
        </Button>
      </form>
    </Section>
  );
}

function SpecFilter({ facet }: { facet: SpecFacet }) {
  const t = useTranslations("listing");
  const { params, set } = useFilters();
  const key = `spec.${facet.key}`;
  const current = params.get(key);
  const id = useId();
  const [lo, hi] = (current ?? "").split("..");
  const [range, setRange] = useState({ lo: lo ?? "", hi: hi ?? "" });
  const title = facet.unit ? `${facet.label} (${facet.unit})` : facet.label;

  if (facet.type === "number") {
    const box =
      "min-h-10 w-full rounded-lg border border-line bg-surface px-2.5 text-sm outline-none focus:border-brand";
    return (
      <Section title={title} open={Boolean(current)}>
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            set({ [key]: range.lo || range.hi ? `${range.lo}..${range.hi}` : null });
          }}
        >
          <label className="flex-1 text-xs text-muted" htmlFor={`${id}-lo`}>
            {t("min")}
            <input
              id={`${id}-lo`}
              className={box}
              inputMode="decimal"
              placeholder={String(facet.min ?? "")}
              value={range.lo}
              onChange={(e) => setRange({ ...range, lo: e.target.value.replace(/[^\d.]/g, "") })}
            />
          </label>
          <label className="flex-1 text-xs text-muted" htmlFor={`${id}-hi`}>
            {t("max")}
            <input
              id={`${id}-hi`}
              className={box}
              inputMode="decimal"
              placeholder={String(facet.max ?? "")}
              value={range.hi}
              onChange={(e) => setRange({ ...range, hi: e.target.value.replace(/[^\d.]/g, "") })}
            />
          </label>
          <Button
            type="submit"
            variant="secondary"
            className="min-h-10 px-3"
            aria-label={t("applyFilter", { filter: facet.label })}
          >
            <Icon name="arrow" size={16} />
          </Button>
        </form>
      </Section>
    );
  }
  if (facet.type === "boolean") {
    const on = current === "true";
    return (
      <Section title={facet.label} open={on}>
        <Check
          label={t("yesOnly")}
          count={facet.options?.[0]?.count}
          checked={on}
          onChange={() => set({ [key]: on ? null : "true" })}
        />
      </Section>
    );
  }
  const chosen = (current ?? "").split(",").filter(Boolean);
  return (
    <Section title={title} open={chosen.length > 0 || (facet.options?.length ?? 0) <= 6}>
      {facet.options?.map((o) => (
        <Check
          key={o.value}
          label={o.value}
          count={o.count}
          checked={chosen.includes(o.value)}
          onChange={() => set({ [key]: toggleListValue(current, o.value) })}
        />
      ))}
    </Section>
  );
}
