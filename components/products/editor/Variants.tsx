"use client";

import { useTranslations } from "next-intl";
import { type CSSProperties, useState } from "react";
import { api, unwrap } from "@/lib/api/client";
import { type ProductEditor as Product, discountPct, formatPaise, toPaise, toRupees } from "@/lib/products";
import { message, useSave } from "@/components/products/editor/shared";
import { Alert, Button, Card } from "@/components/ui/Form";
import { Icon } from "@/components/ui/Icon";

type Row = {
  key: string;
  id?: string;
  sku: string;
  values: Record<string, string>;
  mrp: string;
  price: string;
  stock: string;
  committed: number;
};

function rowsFrom(product: Product): { options: string[]; rows: Row[] } {
  const options = [...new Set(product.variants.flatMap((v) => Object.keys(v.attrs)))].slice(0, 3);
  const rows = product.variants.map((v) => ({
    key: v.id,
    id: v.id,
    sku: v.sku,
    values: v.attrs,
    mrp: toRupees(v.mrpPaise),
    price: toRupees(v.pricePaise),
    stock: String(v.stock),
    committed: v.reserved + v.sold,
  }));
  return { options, rows };
}

let rowSeq = 0;
const newRow = (): Row => ({
  key: `new-${++rowSeq}`,
  sku: "",
  values: {},
  mrp: "",
  price: "",
  stock: "0",
  committed: 0,
});

export function Variants({ product }: { product: Product }) {
  const t = useTranslations("products.editor.variants");
  const te = useTranslations("products.editor");
  const save = useSave(product.id);
  const initial = rowsFrom(product);
  const [options, setOptions] = useState<string[]>(initial.options);
  const [rows, setRows] = useState<Row[]>(initial.rows.length ? initial.rows : [newRow()]);
  const [newOption, setNewOption] = useState("");
  const [state, setState] = useState<{ busy: boolean; error?: string; saved?: boolean }>({ busy: false });

  const update = (key: string, patch: Partial<Row>) =>
    setRows(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  async function submit() {
    setState({ busy: true });
    try {
      const body = rows.map((r) => ({
        id: r.id,
        sku: r.sku.trim(),
        attrs: Object.fromEntries(options.map((o) => [o, (r.values[o] ?? "").trim()]).filter(([, v]) => v)),
        mrpPaise: toPaise(r.mrp),
        pricePaise: toPaise(r.price),
        stock: Number(r.stock) || 0,
      }));
      if (body.some((b) => Number.isNaN(b.mrpPaise) || Number.isNaN(b.pricePaise))) {
        setState({ busy: false, error: t("badAmount") });
        return;
      }
      const p = unwrap(
        await api.PUT("/seller/products/{id}/variants", {
          params: { path: { id: product.id } },
          body: { variants: body },
        }),
      );
      save(p);
      setRows(rowsFrom(p).rows);
      setState({ busy: false, saved: true });
    } catch (e) {
      setState({ busy: false, error: message(e, te("saveError")) });
    }
  }

  const cell =
    "min-h-10 w-full rounded-lg border border-line bg-surface px-2.5 text-sm outline-none transition focus:border-brand";
  return (
    <Card>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{t("title")}</h2>
          <p className="text-sm text-muted">{t("intro")}</p>
        </div>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const o = newOption.trim();
            if (o && !options.includes(o) && options.length < 3) setOptions([...options, o]);
            setNewOption("");
          }}
        >
          <label htmlFor="new-option" className="sr-only">
            {t("addOption")}
          </label>
          <input
            id="new-option"
            className={`${cell} w-36`}
            placeholder={t("optionPlaceholder")}
            value={newOption}
            maxLength={20}
            onChange={(e) => setNewOption(e.target.value)}
          />
          <Button type="submit" variant="secondary" disabled={!newOption.trim() || options.length >= 3}>
            {t("addOption")}
          </Button>
        </form>
      </div>
      {options.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {options.map((o) => (
            <li
              key={o}
              className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand"
            >
              {o}
              <button
                type="button"
                aria-label={t("removeOption", { option: o })}
                onClick={() => setOptions(options.filter((x) => x !== o))}
              >
                <Icon name="x" size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <ul className="mt-4 space-y-3">
        {rows.map((r, i) => {
          const off = discountPct(toPaise(r.mrp), toPaise(r.price));
          return (
            <li
              key={r.key}
              className="rise rounded-2xl border border-line p-3"
              style={{ "--d": `${i * 30}ms` } as CSSProperties}
            >
              <div
                className="grid gap-2 sm:grid-cols-[minmax(8rem,1.2fr)_repeat(var(--opts),minmax(6rem,1fr))_7rem_7rem_5.5rem_auto]"
                style={{ "--opts": options.length } as CSSProperties}
              >
                <label className="text-xs text-muted">
                  {t("sku")}
                  <input
                    className={cell}
                    value={r.sku}
                    maxLength={40}
                    onChange={(e) => update(r.key, { sku: e.target.value })}
                  />
                </label>
                {options.map((o) => (
                  <label key={o} className="text-xs text-muted">
                    {o}
                    <input
                      className={cell}
                      value={r.values[o] ?? ""}
                      maxLength={40}
                      onChange={(e) => update(r.key, { values: { ...r.values, [o]: e.target.value } })}
                    />
                  </label>
                ))}
                <label className="text-xs text-muted">
                  {t("mrp")}
                  <input
                    className={cell}
                    inputMode="decimal"
                    value={r.mrp}
                    onChange={(e) => update(r.key, { mrp: e.target.value })}
                  />
                </label>
                <label className="text-xs text-muted">
                  {t("price")}
                  <input
                    className={cell}
                    inputMode="decimal"
                    value={r.price}
                    onChange={(e) => update(r.key, { price: e.target.value })}
                  />
                </label>
                <label className="text-xs text-muted">
                  {t("stock")}
                  <input
                    className={cell}
                    inputMode="numeric"
                    value={r.stock}
                    onChange={(e) => update(r.key, { stock: e.target.value.replace(/\D/g, "") })}
                  />
                </label>
                <div className="flex items-end">
                  <button
                    type="button"
                    className="inline-flex size-10 items-center justify-center rounded-full text-muted transition hover:bg-danger/10 hover:text-danger disabled:opacity-40"
                    aria-label={t("remove", { sku: r.sku || i + 1 })}
                    disabled={rows.length === 1 || r.committed > 0}
                    title={r.committed > 0 ? t("inUse") : undefined}
                    onClick={() => setRows(rows.filter((x) => x.key !== r.key))}
                  >
                    <Icon name="x" size={18} />
                  </button>
                </div>
              </div>
              {(off > 0 || r.committed > 0) && (
                <p className="mt-2 flex flex-wrap gap-3 text-xs">
                  {off > 0 && (
                    <span className="font-semibold text-success">
                      {t("off", { pct: off, price: formatPaise(toPaise(r.price)) })}
                    </span>
                  )}
                  {r.committed > 0 && <span className="text-muted">{t("committed", { n: r.committed })}</span>}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {state.error && (
        <div className="mt-3">
          <Alert>{state.error}</Alert>
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          disabled={rows.length >= 50}
          onClick={() => setRows([...rows, newRow()])}
        >
          {t("add")}
        </Button>
        <Button type="button" disabled={state.busy} onClick={submit}>
          {state.busy ? te("saving") : t("save")}
        </Button>
        {state.saved && (
          <span role="status" className="pop inline-flex items-center gap-1 text-sm text-success">
            <Icon name="check" size={16} />
            {te("saved")}
          </span>
        )}
      </div>
    </Card>
  );
}
