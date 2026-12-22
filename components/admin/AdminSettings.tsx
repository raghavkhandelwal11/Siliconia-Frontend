"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { adminApi } from "@/lib/admin";
import { legalApi } from "@/lib/legal";
import { useAct, useGet, type Row } from "@/lib/query";
import { errText, num, str } from "@/lib/text";
import { Empty } from "@/components/admin/AdminTable";
import { FeatureSwitches, isFeature } from "@/components/admin/FeatureSwitches";
import { Alert, Button, Card, Field } from "@/components/ui/Form";

function ConfigRow({ row }: { row: Row }) {
  const t = useTranslations("console.settings");
  const [value, setValue] = useState(JSON.stringify(row.value));
  const [bad, setBad] = useState(false);
  const save = useAct(adminApi.setConfig, [["admin-config"]]);
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        try {
          const parsed = JSON.parse(value);
          setBad(false);
          save.mutate({ key: str(row.key), value: parsed, version: num(row.version) });
        } catch {
          setBad(true);
        }
      }}
    >
      <Field
        label={`${str(row.key)} (v${num(row.version)})`}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        error={bad ? t("badJson") : save.isError ? errText(save.error, t("failed")) : undefined}
        className="min-w-64 flex-1"
      />
      <Button type="submit" variant="secondary" disabled={save.isPending}>
        {save.isSuccess ? t("saved") : t("save")}
      </Button>
    </form>
  );
}

function CategoryRow({ row }: { row: Row }) {
  const t = useTranslations("console.settings");
  const [c, setC] = useState(row.commissionBps == null ? "" : String(num(row.commissionBps) / 100));
  const [g, setG] = useState(String(num(row.gstRateBps) / 100));
  const save = useAct(adminApi.setRates, [["admin-categories"]]);
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate({
          id: str(row.id),
          commissionBps: c === "" ? null : Math.round(Number(c) * 100),
          gstRateBps: Math.round(Number(g) * 100),
          hsn: (row.hsn as string | null) ?? null,
        });
      }}
    >
      <span className="w-48 font-semibold">{str(row.name)}</span>
      <Field label={t("commission")} value={c} onChange={(e) => setC(e.target.value)} inputMode="decimal" />
      <Field label={t("gst")} value={g} onChange={(e) => setG(e.target.value)} inputMode="decimal" />
      <Button type="submit" variant="secondary" disabled={save.isPending}>
        {save.isSuccess ? t("saved") : t("save")}
      </Button>
      {save.isError && <Alert>{errText(save.error, t("failed"))}</Alert>}
    </form>
  );
}

export function AdminSettings() {
  const t = useTranslations("console.settings");
  const config = useGet(["admin-config"], adminApi.config);
  const cats = useGet(["admin-categories"], adminApi.categories);
  const legal = useGet(["admin-legal"], legalApi.legalDocs);
  const [doc, setDoc] = useState({ kind: "TERMS" as const, title: "", bodyMd: "" });
  const publish = useAct(legalApi.publishLegal, [["admin-legal"]]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <FeatureSwitches rows={(config.data ?? []).filter(isFeature)} />
      <Card>
        <h2 className="mb-3 text-lg font-semibold">{t("config")}</h2>
        <div className="space-y-3">
          {(config.data ?? [])
            .filter((r) => !isFeature(r))
            .map((r) => (
              <ConfigRow key={`${str(r.key)}-${num(r.version)}`} row={r} />
            ))}
        </div>
        <Empty show={config.data?.length === 0} />
      </Card>
      <Card>
        <h2 className="mb-1 text-lg font-semibold">{t("categories")}</h2>
        <p className="mb-3 text-muted">{t("categoriesHelp")}</p>
        <div className="space-y-3">
          {(cats.data ?? []).map((r) => (
            <CategoryRow key={str(r.id)} row={r} />
          ))}
        </div>
      </Card>
      <Card>
        <h2 className="mb-3 text-lg font-semibold">{t("legal")}</h2>
        <ul className="mb-4 space-y-1">
          {(legal.data ?? []).map((d) => (
            <li key={d.id}>
              <strong>{d.title}</strong> · {d.kind} v{d.version}
            </li>
          ))}
        </ul>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            publish.mutate(doc);
          }}
        >
          <label className="block">
            <span className="text-sm font-semibold">{t("kind")}</span>
            <select
              className="mt-1 min-h-11 w-full rounded-xl border border-line bg-surface px-3 py-2 transition focus:border-brand"
              value={doc.kind}
              onChange={(e) => setDoc({ ...doc, kind: e.target.value as typeof doc.kind })}
            >
              {["TERMS", "PRIVACY", "SELLER_TERMS", "CREATOR_TERMS", "RETURNS"].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <Field label={t("docTitle")} value={doc.title} onChange={(e) => setDoc({ ...doc, title: e.target.value })} />
          <label className="block">
            <span className="text-sm font-semibold">{t("body")}</span>
            <textarea
              className="mt-1 h-40 w-full rounded-xl border border-line bg-surface px-3 py-2 transition focus:border-brand"
              value={doc.bodyMd}
              onChange={(e) => setDoc({ ...doc, bodyMd: e.target.value })}
            />
          </label>
          {publish.isError && <Alert>{errText(publish.error, t("failed"))}</Alert>}
          {publish.isSuccess && <Alert tone="info">{t("published")}</Alert>}
          <Button type="submit" disabled={publish.isPending}>
            {t("publish")}
          </Button>
        </form>
      </Card>
    </div>
  );
}
