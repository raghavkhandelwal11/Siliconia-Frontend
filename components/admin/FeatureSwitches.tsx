"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { adminApi } from "@/lib/admin";
import { ApiError } from "@/lib/api/client";
import type { FeatureRule } from "@/lib/features";
import { useAct, type Row } from "@/lib/query";
import { Alert, Button, Card, Field } from "@/components/ui/Form";

const PREFIX = "features.";

const MODES = ["on", "off", "percent", "accounts"] as const;

export const isFeature = (row: Row) => String(row.key).startsWith(PREFIX);

function FeatureRow({ row }: { row: Row }) {
  const t = useTranslations("console.settings.features");
  const ts = useTranslations("console.settings");
  const rule = row.value as FeatureRule;
  const key = String(row.key).slice(PREFIX.length);
  const [mode, setMode] = useState(rule.mode);
  const [percent, setPercent] = useState(String(rule.percent ?? 10));
  const [accounts, setAccounts] = useState((rule.accounts ?? []).join("\n"));
  const save = useAct(adminApi.setConfig, [["admin-config"], ["features"]]);
  const name = t.has(`names.${key}`) ? t(`names.${key}`) : key;
  return (
    <form
      className="flex flex-wrap items-end gap-3 border-b border-line pb-3 last:border-0"
      onSubmit={(e) => {
        e.preventDefault();
        const value: FeatureRule =
          mode === "percent"
            ? { mode, percent: Number(percent) }
            : mode === "accounts"
              ? { mode, accounts: accounts.split(/[\s,]+/).filter(Boolean) }
              : { mode };
        save.mutate({ key: String(row.key), value, version: Number(row.version) });
      }}
    >
      <label className="min-w-56 flex-1 text-sm font-medium">
        {name}
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as FeatureRule["mode"])}
          className="mt-1.5 block min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-base"
        >
          {MODES.map((m) => (
            <option key={m} value={m}>
              {t(`modes.${m}`)}
            </option>
          ))}
        </select>
      </label>
      {mode === "percent" && (
        <Field
          label={t("percent")}
          type="number"
          min={0}
          max={100}
          required
          value={percent}
          onChange={(e) => setPercent(e.target.value)}
        />
      )}
      {mode === "accounts" && (
        <label className="min-w-72 flex-1 text-sm font-medium">
          {t("accounts")}
          <textarea
            rows={2}
            value={accounts}
            onChange={(e) => setAccounts(e.target.value)}
            className="mt-1.5 block w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-sm"
          />
        </label>
      )}
      <Button type="submit" variant="secondary" disabled={save.isPending}>
        {save.isSuccess ? ts("saved") : ts("save")}
      </Button>
      {save.isError && <Alert>{save.error instanceof ApiError ? save.error.message : ts("failed")}</Alert>}
    </form>
  );
}

/** Feature switches (T10.5): who has each feature. */
export function FeatureSwitches({ rows }: { rows: Row[] }) {
  const t = useTranslations("console.settings.features");
  if (rows.length === 0) return null;
  return (
    <Card>
      <h2 className="mb-1 text-lg font-semibold">{t("title")}</h2>
      <p className="mb-3 text-muted">{t("help")}</p>
      <div className="space-y-3">
        {rows.map((r) => (
          <FeatureRow key={`${String(r.key)}-${String(r.version)}`} row={r} />
        ))}
      </div>
    </Card>
  );
}
