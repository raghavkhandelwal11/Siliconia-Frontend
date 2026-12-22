"use client";

import { useFormatter, useTranslations } from "next-intl";
import { rupees } from "@/lib/checkout";
import { payoutsApi } from "@/lib/payouts";
import { csvUrl, useGet } from "@/lib/query";
import { Alert, Card } from "@/components/ui/Form";
import { StatusChip } from "@/components/ui/StatusChip";

// /seller/payouts (UI-SEL-09): weekly payouts and statements.
export function SellerPayouts() {
  const t = useTranslations("console.sellerPayouts");
  const format = useFormatter();
  const rows = useGet(["seller-payouts"], payoutsApi.sellerPayouts);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p className="text-muted">{t("help")}</p>
      {rows.isError && <Alert>{t("loadError")}</Alert>}
      {(rows.data ?? []).map((p) => (
        <Card key={p.id}>
          <div className="flex flex-wrap items-center gap-3">
            <strong className="text-xl">{rupees(p.netPaise)}</strong>
            <StatusChip tone={p.status === "PAID" ? "success" : p.status === "FAILED" ? "danger" : "warning"}>
              {t(`status.${p.status}`)}
            </StatusChip>
            <span className="text-muted">{format.dateTime(new Date(p.createdAt), { dateStyle: "medium" })}</span>
          </div>
          <p className="mt-2 text-sm text-muted">
            {t("breakdown", {
              gross: rupees(p.grossPaise),
              commission: rupees(p.commissionPaise),
              tds: rupees(p.tdsPaise),
            })}
          </p>
          {p.bankRef && <p className="text-sm">{t("bankRef", { ref: p.bankRef })}</p>}
          {p.failureReason && <Alert>{t("failed", { reason: p.failureReason })}</Alert>}
          <a
            className="mt-2 inline-block font-semibold text-accent underline"
            href={csvUrl(`/seller/payouts/${p.id}/statement.csv`)}
          >
            {t("statement")}
          </a>
        </Card>
      ))}
      {rows.data?.length === 0 && <p className="text-muted">{t("none")}</p>}
    </div>
  );
}
