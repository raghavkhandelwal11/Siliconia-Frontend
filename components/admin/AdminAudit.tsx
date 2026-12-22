"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { adminApi } from "@/lib/admin";
import { csvUrl, useAct, useGet } from "@/lib/query";
import { errText, num, str } from "@/lib/text";
import { Empty, Table, tone } from "@/components/admin/AdminTable";
import { Alert, Button, Card, Field } from "@/components/ui/Form";
import { StatusChip } from "@/components/ui/StatusChip";

export function AdminAudit() {
  const t = useTranslations("console.audit");
  const format = useFormatter();
  const audit = useGet(["admin-audit"], adminApi.audit);
  const adj = useGet(["admin-adjustments"], adminApi.adjustments);
  const [form, setForm] = useState({ accountId: "", amount: "", reason: "" });
  const request = useAct(adminApi.requestAdjustment, [["admin-adjustments"]]);
  const decide = useAct(adminApi.decideAdjustment, [["admin-adjustments"]]);
  const err = request.error ?? decide.error;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <Card>
        <h2 className="mb-2 text-lg font-semibold">{t("reports")}</h2>
        <div className="flex flex-wrap gap-4">
          {["orders", "payouts", "audit"].map((r) => (
            <a key={r} className="font-semibold text-accent underline" href={csvUrl(`/admin/reports/${r}.csv`)}>
              {t(`report.${r}`)}
            </a>
          ))}
        </div>
      </Card>
      <Card>
        <h2 className="mb-1 text-lg font-semibold">{t("adjustments")}</h2>
        <p className="mb-3 text-muted">{t("adjustmentsHelp")}</p>
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            request.mutate({ accountId: form.accountId.trim(), amount: Number(form.amount), reason: form.reason });
          }}
        >
          <Field
            label={t("account")}
            value={form.accountId}
            onChange={(e) => setForm({ ...form, accountId: e.target.value })}
          />
          <Field
            label={t("amount")}
            value={form.amount}
            inputMode="numeric"
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />
          <Field
            label={t("reason")}
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />
          <Button type="submit" disabled={request.isPending}>
            {t("request")}
          </Button>
        </form>
        {err && (
          <div className="mt-3">
            <Alert>{errText(err, t("failed"))}</Alert>
          </div>
        )}
        <div className="mt-4">
          <Table
            head={[t("account"), t("amount"), t("reason"), t("status"), ""]}
            rows={(adj.data ?? []).map((a) => [
              str(a.accountName) || str(a.accountId),
              num(a.amount) > 0 ? `+${num(a.amount)}` : String(num(a.amount)),
              str(a.reason),
              <StatusChip key="s" tone={tone(str(a.status))}>
                {str(a.status)}
              </StatusChip>,
              a.status === "REQUESTED" ? (
                <span key="b" className="flex gap-2">
                  <Button onClick={() => decide.mutate({ id: str(a.id), approve: true })} disabled={decide.isPending}>
                    {t("apply")}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => decide.mutate({ id: str(a.id), approve: false })}
                    disabled={decide.isPending}
                  >
                    {t("reject")}
                  </Button>
                </span>
              ) : null,
            ])}
          />
        </div>
      </Card>
      <Card>
        <h2 className="mb-3 text-lg font-semibold">{t("log")}</h2>
        <Table
          head={[t("at"), t("actor"), t("action"), t("target")]}
          rows={(audit.data ?? []).map((a) => [
            format.dateTime(new Date(str(a.at)), { dateStyle: "medium", timeStyle: "short" }),
            str(a.actorName) || "—",
            str(a.action),
            `${str(a.targetType)} ${str(a.targetId).slice(0, 8)}`,
          ])}
        />
        <Empty show={audit.data?.length === 0} />
      </Card>
    </div>
  );
}
