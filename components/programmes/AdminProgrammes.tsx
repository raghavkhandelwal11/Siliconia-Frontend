"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { programmesApi } from "@/lib/programmes";
import { useAct, useGet, type Row } from "@/lib/query";
import { reviewsApi } from "@/lib/reviews";
import { errText, str } from "@/lib/text";
import { Alert, Button, Card, Field } from "@/components/ui/Form";

export function AdminProgrammes() {
  const t = useTranslations("community");
  const creators = useGet(["queue", "creators"], () => programmesApi.queue("creators"));
  const promoters = useGet(["queue", "promoters"], () => programmesApi.queue("promoters"));
  const reported = useGet(["reported"], reviewsApi.reported);
  const pools = useGet(["pools"], programmesApi.pools);
  const [pool, setPool] = useState({ product: "", period: new Date().toISOString().slice(0, 7), size: "1000" });
  const decide = useAct(
    (v: { role: "creators" | "promoters"; id: string; ok: boolean }) =>
      programmesApi.decide(v.role, v.id, v.ok, v.ok ? "" : "Does not meet the programme criteria"),
    [
      ["queue", "creators"],
      ["queue", "promoters"],
    ],
  );
  const moderate = useAct(
    (v: { id: string; publish: boolean }) => reviewsApi.moderate(v.id, v.publish),
    [["reported"]],
  );
  const save = useAct(() => programmesApi.setPool(pool.product.trim(), pool.period, Number(pool.size)), [["pools"]]);
  const err = [decide, moderate, save].find((m) => m.isError)?.error;
  const queue = (role: "creators" | "promoters", rows?: Row[]) => (
    <Card className="space-y-2">
      <h2 className="font-semibold">{t(`queue.${role}`)}</h2>
      {rows?.length === 0 && <p className="text-sm text-muted">{t("queueEmpty")}</p>}
      <ul className="divide-y divide-line text-sm">
        {rows?.map((r) => (
          <li key={str(r.id)} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span>{str(r.name) || str(r.id).slice(0, 8)}</span>
            <span className="flex gap-2">
              <Button className="min-h-9 px-4" onClick={() => decide.mutate({ role, id: str(r.id), ok: true })}>
                {t("approve")}
              </Button>
              <Button
                variant="secondary"
                className="min-h-9 px-4"
                onClick={() => decide.mutate({ role, id: str(r.id), ok: false })}
              >
                {t("reject")}
              </Button>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("adminTitle")}</h1>
      {err && <Alert>{errText(err, t("loadError"))}</Alert>}
      {queue("creators", creators.data)}
      {queue("promoters", promoters.data)}
      <Card className="space-y-2">
        <h2 className="font-semibold">{t("reportedReviews")}</h2>
        {reported.data?.length === 0 && <p className="text-sm text-muted">{t("queueEmpty")}</p>}
        <ul className="divide-y divide-line text-sm">
          {reported.data?.map((r) => (
            <li key={str(r.id)} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                {str(r.productName)} · {str(r.rating)}★ · {str(r.body).slice(0, 80)}{" "}
                <span className="text-muted">
                  ({str(r.status)}, {str(r.reportCount)})
                </span>
              </span>
              <span className="flex gap-2">
                <Button className="min-h-9 px-4" onClick={() => moderate.mutate({ id: str(r.id), publish: true })}>
                  {t("publishReview")}
                </Button>
                <Button
                  variant="secondary"
                  className="min-h-9 px-4"
                  onClick={() => moderate.mutate({ id: str(r.id), publish: false })}
                >
                  {t("hide")}
                </Button>
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <Card className="space-y-2">
        <h2 className="font-semibold">{t("pools")}</h2>
        <div className="grid gap-2 sm:grid-cols-4">
          <Field
            label={t("productId")}
            value={pool.product}
            onChange={(e) => setPool({ ...pool, product: e.target.value })}
          />
          <Field
            label={t("period")}
            value={pool.period}
            onChange={(e) => setPool({ ...pool, period: e.target.value })}
          />
          <Field
            label={t("poolSize")}
            inputMode="numeric"
            value={pool.size}
            onChange={(e) => setPool({ ...pool, size: e.target.value.replace(/\D/g, "") })}
          />
          <Button className="self-end" disabled={save.isPending} onClick={() => save.mutate(undefined)}>
            {t("setPool")}
          </Button>
        </div>
        <ul className="text-sm">
          {pools.data?.map((p) => (
            <li key={str(p.id)} className="flex justify-between py-1">
              <span>
                {str(p.period)} · {str(p.productName)}
              </span>
              <span>
                {str(p.size)} {p.settledAt ? `· ${t("settled")}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
