"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { FieldError, ProductEditor as Product } from "@/lib/products";
import { SpecInput } from "@/components/products/SpecInput";
import { useSave } from "@/components/products/editor/shared";
import { Alert, Button, Card, Field } from "@/components/ui/Form";
import { Icon } from "@/components/ui/Icon";

export function Details({ product }: { product: Product }) {
  const t = useTranslations("products.editor");
  const save = useSave(product.id);
  const [form, setForm] = useState({
    name: product.name,
    brand: product.brand,
    model: product.model,
    description: product.description,
    warranty: product.warranty,
    originCountry: product.originCountry,
    isLocal: product.isLocal,
  });
  const [specs, setSpecs] = useState<Record<string, unknown>>(product.specs);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<{ busy: boolean; error?: string; saved?: boolean }>({ busy: false });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState({ busy: true });
    setFieldErrors({});
    const res = await api.PUT("/seller/products/{id}", {
      params: { path: { id: product.id } },
      body: { ...form, categoryId: product.category.id, specs, version: product.version },
    });
    if (res.response.ok && res.data) {
      save(res.data);
      setState({ busy: false, saved: true });
      return;
    }
    const err = (res.error ?? {}) as { code?: string; title?: string; detail?: string; fields?: FieldError[] };
    if (err.code === "SPECS_INVALID" && err.fields) {
      setFieldErrors(Object.fromEntries(err.fields.map((f) => [f.key, f.message])));
    }
    setState({ busy: false, error: err.detail ?? err.title ?? t("saveError") });
  }

  const problems = Object.fromEntries(product.specProblems.map((f) => [f.key, f.message]));
  const descLeft = 30 - form.description.trim().length;

  return (
    <Card>
      <form onSubmit={submit} className="space-y-6">
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">{t("details.title")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t("details.name")}
              value={form.name}
              maxLength={150}
              required
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="sm:col-span-2"
            />
            <Field
              label={t("details.brand")}
              value={form.brand}
              maxLength={60}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
            <Field
              label={t("details.model")}
              value={form.model}
              maxLength={80}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium">
              {t("details.description")}
            </label>
            <textarea
              id="description"
              className="mt-1.5 min-h-32 w-full rounded-xl border border-line bg-surface p-3 text-base outline-none transition focus:border-brand"
              maxLength={5000}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              aria-describedby="description-hint"
            />
            <p id="description-hint" className="text-sm text-muted">
              {descLeft > 0 ? t("details.descriptionLeft", { n: descLeft }) : t("details.descriptionOk")}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t("details.warranty")}
              hint={t("details.warrantyHint")}
              value={form.warranty}
              maxLength={200}
              onChange={(e) => setForm({ ...form, warranty: e.target.value })}
            />
            <Field
              label={t("details.origin")}
              hint={t("details.originHint")}
              value={form.originCountry}
              maxLength={2}
              autoCapitalize="characters"
              onChange={(e) => setForm({ ...form, originCountry: e.target.value.toUpperCase() })}
            />
          </div>
          <label className="flex items-center gap-3 rounded-xl border border-line p-3 text-sm">
            <input
              type="checkbox"
              className="size-4"
              checked={form.isLocal}
              onChange={(e) => setForm({ ...form, isLocal: e.target.checked })}
            />
            <span>
              <span className="font-semibold">{t("details.local")}</span>
              <span className="block text-muted">{t("details.localHint")}</span>
            </span>
          </label>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">{t("specs.title")}</h2>
            <p className="text-sm text-muted">{t("specs.intro", { category: product.category.name })}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {product.specSchema.fields.map((f) => (
              <SpecInput
                key={f.key}
                field={f}
                value={specs[f.key]}
                error={
                  fieldErrors[f.key] ??
                  (state.saved
                    ? undefined
                    : problems[f.key] && specs[f.key] !== undefined
                      ? problems[f.key]
                      : undefined)
                }
                onChange={(v) => {
                  const next = { ...specs };
                  if (v === undefined) delete next[f.key];
                  else next[f.key] = v;
                  setSpecs(next);
                }}
              />
            ))}
          </div>
        </section>

        {state.error && <Alert>{state.error}</Alert>}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={state.busy}>
            {state.busy ? t("saving") : t("details.save")}
          </Button>
          {state.saved && (
            <span role="status" className="pop inline-flex items-center gap-1 text-sm text-success">
              <Icon name="check" size={16} />
              {t("saved")}
            </span>
          )}
        </div>
      </form>
    </Card>
  );
}
