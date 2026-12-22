"use client";

import { useFormatter, useTranslations } from "next-intl";
import { adminApi } from "@/lib/admin";
import { useGet } from "@/lib/query";
import { str } from "@/lib/text";
import { Empty, Table } from "@/components/admin/AdminTable";
import { Card } from "@/components/ui/Form";
import { StatusChip } from "@/components/ui/StatusChip";

export function AdminHealth() {
  const t = useTranslations("console.health");
  const format = useFormatter();
  const h = useGet(["admin-health"], adminApi.health);
  const recon = useGet(["admin-recon"], adminApi.recon);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p className="text-muted">{t("help")}</p>
      <Card>
        <Table
          head={[t("check"), t("last"), t("latency"), t("uptime")]}
          rows={(h.data?.checks ?? []).map((c) => [
            c.checkName,
            <span key="s">
              <StatusChip tone={c.lastOk ? "success" : "danger"}>{c.lastOk ? t("up") : t("down")}</StatusChip>
              <span className="ml-2 text-xs text-muted">
                {format.dateTime(new Date(c.lastAt), { timeStyle: "short" })}
              </span>
              {c.lastError ? <span className="block text-xs text-muted">{c.lastError}</span> : null}
            </span>,
            `${c.avgLatencyMs} ms`,
            `${c.uptime30d.toFixed(2)}%`,
          ])}
        />
        <Empty show={h.data?.checks.length === 0} />
      </Card>
      <h2 className="text-xl font-semibold">{t("incidents")}</h2>
      <Card>
        <Table
          head={[t("check"), t("opened"), t("state"), t("error")]}
          rows={(h.data?.incidents ?? []).map((i) => [
            i.checkName,
            format.dateTime(new Date(i.openedAt), { dateStyle: "medium", timeStyle: "short" }),
            <StatusChip key="s" tone={i.resolvedAt ? "success" : "danger"}>
              {i.resolvedAt ? t("resolved") : t("open")}
            </StatusChip>,
            i.lastError ?? "",
          ])}
        />
        <Empty show={h.data?.incidents.length === 0} />
      </Card>
      <h2 className="text-xl font-semibold">{t("recon")}</h2>
      <Card>
        <Table
          head={[t("day"), t("kind"), t("ref"), t("detail")]}
          rows={(recon.data ?? []).map((r) => [str(r.day), str(r.kind), str(r.ref), str(r.detail)])}
        />
        <Empty show={recon.data?.length === 0} />
      </Card>
    </div>
  );
}
