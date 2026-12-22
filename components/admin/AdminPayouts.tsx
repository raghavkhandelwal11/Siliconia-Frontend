"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { adminApi } from "@/lib/admin";
import { rupees } from "@/lib/checkout";
import { csvUrl, useAct, useGet } from "@/lib/query";
import { errText, num, str } from "@/lib/text";
import { Empty, Table, tone } from "@/components/admin/AdminTable";
import { Alert, Button, Card } from "@/components/ui/Form";
import { StatusChip } from "@/components/ui/StatusChip";

function BatchDetail({ id }: { id: string }) {
  const t = useTranslations("console.payouts");
  const rows = useGet(["admin-batch", id], () => adminApi.batch(id));
  return (
    <Table
      head={[t("store"), t("gross"), t("commission"), t("tds"), t("net"), t("status"), ""]}
      rows={(rows.data ?? []).map((p) => [
        str(p.storeName),
        rupees(num(p.grossPaise)),
        rupees(num(p.commissionPaise)),
        rupees(num(p.tdsPaise)),
        <strong key="n">{rupees(num(p.netPaise))}</strong>,
        <span key="s">
          <StatusChip tone={tone(str(p.status))}>{str(p.status)}</StatusChip>
          {p.failureReason ? <span className="block text-xs text-muted">{str(p.failureReason)}</span> : null}
        </span>,
        <a key="c" className="text-accent underline" href={csvUrl(`/admin/payouts/${str(p.id)}/statement.csv`)}>
          {t("statement")}
        </a>,
      ])}
    />
  );
}

export function AdminPayouts() {
  const t = useTranslations("console.payouts");
  const format = useFormatter();
  const [open, setOpen] = useState<string | null>(null);
  const batches = useGet(["admin-batches"], adminApi.batches);
  const create = useAct(() => adminApi.createBatch(), [["admin-batches"]]);
  const act = useAct(adminApi.batchAction, [["admin-batches"], ["admin-batch"]]);
  const err = create.error ?? act.error;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <div className="flex gap-3">
          <a className="font-semibold text-accent underline" href={csvUrl("/admin/reports/payouts.csv")}>
            {t("csv")}
          </a>
          <Button onClick={() => create.mutate(undefined)} disabled={create.isPending}>
            {t("draft")}
          </Button>
        </div>
      </div>
      <p className="text-muted">{t("help")}</p>
      {err && <Alert>{errText(err, t("failed"))}</Alert>}
      {(batches.data ?? []).map((b) => {
        const id = str(b.id);
        const status = str(b.status);
        return (
          <Card key={id}>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-semibold">
                {t("week", { date: format.dateTime(new Date(str(b.weekEnding)), { dateStyle: "medium" }) })}
              </h2>
              <StatusChip tone={tone(status)}>{status}</StatusChip>
              <span className="text-muted">
                {t("summary", { count: num(b.payouts), paid: num(b.paid), failed: num(b.failed) })} ·{" "}
                {rupees(num(b.netPaise))}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setOpen(open === id ? null : id)}>
                {open === id ? t("hide") : t("show")}
              </Button>
              {status === "DRAFT" && (
                <Button onClick={() => act.mutate({ id, action: "approve" })} disabled={act.isPending}>
                  {t("approve")}
                </Button>
              )}
              {status === "APPROVED" && (
                <Button onClick={() => act.mutate({ id, action: "release" })} disabled={act.isPending}>
                  {t("release")}
                </Button>
              )}
              {(status === "DRAFT" || status === "APPROVED") && (
                <Button
                  variant="secondary"
                  onClick={() => act.mutate({ id, action: "cancel" })}
                  disabled={act.isPending}
                >
                  {t("cancel")}
                </Button>
              )}
            </div>
            {open === id && (
              <div className="mt-3">
                <BatchDetail id={id} />
              </div>
            )}
          </Card>
        );
      })}
      <Empty show={batches.data?.length === 0} />
    </div>
  );
}
