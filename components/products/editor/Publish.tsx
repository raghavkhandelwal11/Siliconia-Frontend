"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { api, unwrap } from "@/lib/api/client";
import type { ProductEditor as Product } from "@/lib/products";
import { message, useSave } from "@/components/products/editor/shared";
import { Alert, Button } from "@/components/ui/Form";
import { Icon } from "@/components/ui/Icon";

const CHECKS = ["brand", "description", "warranty", "specs", "variants", "images"] as const;

export function Publish({ product }: { product: Product }) {
  const t = useTranslations("products.editor.publish");
  const save = useSave(product.id);
  const [state, setState] = useState<{ busy: boolean; error?: string }>({ busy: false });
  const ready = product.missing.length === 0;
  const done = CHECKS.length - product.missing.length;

  async function setStatus(status: "ACTIVE" | "PAUSED") {
    setState({ busy: true });
    try {
      save(
        unwrap(
          await api.POST("/seller/products/{id}/status", { params: { path: { id: product.id } }, body: { status } }),
        ),
      );
      setState({ busy: false });
    } catch (e) {
      setState({ busy: false, error: message(e, t("error")) });
    }
  }

  return (
    <aside className="card rise space-y-4 p-5 lg:sticky lg:top-24">
      <div>
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <p className="text-sm text-muted">{t(`help.${product.status}`)}</p>
      </div>
      <div>
        <div className="flex justify-between text-xs text-muted">
          <span>{t("progress")}</span>
          <span>
            {done}/{CHECKS.length}
          </span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
          <div
            className="bg-brand-gradient h-full rounded-full transition-all duration-500"
            style={{ width: `${(done / CHECKS.length) * 100}%` }}
          />
        </div>
      </div>
      <ul className="space-y-2 text-sm">
        {CHECKS.map((c) => {
          const ok = !product.missing.includes(c);
          return (
            <li key={c} className="flex items-center gap-2">
              <span
                className={`inline-flex size-5 items-center justify-center rounded-full ${ok ? "bg-success/15 text-success" : "border border-line text-transparent"}`}
              >
                <Icon name="check" size={13} />
              </span>
              <span className={ok ? "" : "text-muted"}>{t(`checks.${c}`)}</span>
              <span className="sr-only">{ok ? t("done") : t("todo")}</span>
            </li>
          );
        })}
      </ul>
      {state.error && <Alert>{state.error}</Alert>}
      {product.status === "ACTIVE" ? (
        <Button variant="secondary" className="w-full" disabled={state.busy} onClick={() => setStatus("PAUSED")}>
          {t("pause")}
        </Button>
      ) : (
        <Button className="w-full" disabled={state.busy || !ready} onClick={() => setStatus("ACTIVE")}>
          <Icon name="rocket" size={18} />
          {product.status === "PAUSED" ? t("resume") : t("publish")}
        </Button>
      )}
    </aside>
  );
}
