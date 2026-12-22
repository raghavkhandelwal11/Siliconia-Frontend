"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { adminApi } from "@/lib/admin";
import { rupees } from "@/lib/checkout";
import { csvUrl, useGet } from "@/lib/query";
import { num, str } from "@/lib/text";
import { Empty, Table, tone } from "@/components/admin/AdminTable";
import { Card, Field } from "@/components/ui/Form";
import { StatusChip } from "@/components/ui/StatusChip";

export function AdminOrders() {
  const t = useTranslations("console.orders");
  const format = useFormatter();
  const [q, setQ] = useState("");
  const orders = useGet(["admin-orders", q], () => adminApi.orders(q));
  const returns = useGet(["admin-returns"], adminApi.returns);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <a className="font-semibold text-accent underline" href={csvUrl("/admin/reports/orders.csv")}>
          {t("csv")}
        </a>
      </div>
      <Field label={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
      <Card>
        <Table
          head={[t("number"), t("placed"), t("status"), t("pay"), t("amount"), t("buyer")]}
          rows={(orders.data ?? []).map((o) => [
            str(o.number),
            format.dateTime(new Date(str(o.placedAt)), { dateStyle: "medium" }),
            <StatusChip key="s" tone={tone(str(o.status))}>
              {str(o.status)}
            </StatusChip>,
            str(o.payMethod),
            rupees(num(o.payablePaise)),
            str(o.buyerName) || str(o.buyerPhone),
          ])}
        />
        <Empty show={orders.data?.length === 0} />
      </Card>
      <h2 className="text-xl font-semibold">{t("returns")}</h2>
      <Card>
        <Table
          head={[t("number"), t("order"), t("product"), t("type"), t("status")]}
          rows={(returns.data ?? []).map((r) => [
            str(r.number),
            str(r.orderNumber),
            str(r.productName),
            str(r.type),
            <StatusChip key="s" tone={tone(str(r.status))}>
              {str(r.status)}
            </StatusChip>,
          ])}
        />
        <Empty show={returns.data?.length === 0} />
      </Card>
    </div>
  );
}
