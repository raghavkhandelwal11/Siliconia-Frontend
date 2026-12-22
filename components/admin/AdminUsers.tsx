"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { adminApi } from "@/lib/admin";
import { useAct, useGet } from "@/lib/query";
import { errText, str } from "@/lib/text";
import { Empty, Table, tone } from "@/components/admin/AdminTable";
import { Alert, Button, Card, Field } from "@/components/ui/Form";
import { StatusChip } from "@/components/ui/StatusChip";

export function AdminUsers() {
  const t = useTranslations("console.users");
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [reason, setReason] = useState("");
  const rows = useGet(["admin-accounts", search], () => adminApi.accounts(search));
  const act = useAct(adminApi.setStatus, [["admin-accounts", search]]);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(q.trim());
        }}
      >
        <Field label={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
        <Button type="submit">{t("find")}</Button>
      </form>
      <Field label={t("reason")} value={reason} onChange={(e) => setReason(e.target.value)} />
      {act.isError && <Alert>{errText(act.error, t("failed"))}</Alert>}
      <Card>
        <Table
          head={[t("name"), t("role"), t("phone"), t("id"), t("status"), ""]}
          rows={(rows.data ?? []).map((a) => [
            str(a.name) || "—",
            str(a.role),
            str(a.phoneE164),
            <code key="id" className="select-all text-xs">
              {str(a.id)}
            </code>,
            <StatusChip key="s" tone={tone(str(a.status))}>
              {str(a.status)}
            </StatusChip>,
            a.role === "ADMIN" ? null : (
              <Button
                key="b"
                variant="secondary"
                disabled={act.isPending}
                onClick={() => act.mutate({ id: str(a.id), suspend: a.status !== "SUSPENDED", reason })}
              >
                {a.status === "SUSPENDED" ? t("reactivate") : t("suspend")}
              </Button>
            ),
          ])}
        />
        <Empty show={rows.data?.length === 0} />
      </Card>
    </div>
  );
}
