"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useFeature } from "@/lib/features";
import { programmesApi } from "@/lib/programmes";
import { useAct, useGet, type Row } from "@/lib/query";
import { errText, str } from "@/lib/text";
import { Alert, Button, Card, Field } from "@/components/ui/Form";
import { StatusChip } from "@/components/ui/StatusChip";

export function PromoterPortal() {
  const t = useTranslations("community");
  const open = useFeature("promoter_applications");
  const dash = useGet(["promoter"], programmesApi.promoter);
  const [name, setName] = useState("");
  const [type, setType] = useState<"INDIVIDUAL" | "COMPANY">("INDIVIDUAL");
  const [seller, setSeller] = useState("");
  const [proof, setProof] = useState("");
  const save = useAct(() => programmesApi.savePromoter({ type, displayName: name }), [["promoter"]]);
  const invest = useAct(() => programmesApi.invest(seller.trim(), proof), [["promoter"]]);
  const promote = useAct((v: { id: string; on: boolean }) => programmesApi.promote(v.id, v.on), [["promoter"]]);
  const err = [save, invest, promote].find((m) => m.isError)?.error;
  if (dash.isPending) return <div className="skeleton h-96" />;
  if (dash.isError || !dash.data) return <Alert>{t("loadError")}</Alert>;
  const d = dash.data;
  const approval = str(d.approval);
  const products = (d.products as Row[]) ?? [];
  const investments = (d.investments as Row[]) ?? [];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{t("promoterTitle")}</h1>
        <StatusChip tone={approval === "APPROVED" ? "success" : "info"}>{t(`approval.${approval}`)}</StatusChip>
      </div>
      {err && <Alert>{errText(err, t("loadError"))}</Alert>}
      {(approval === "DRAFT" || approval === "REJECTED") && !open && (
        <Alert tone="info">{t("applicationsClosed")}</Alert>
      )}
      {(approval === "DRAFT" || approval === "REJECTED") && open && (
        <Card className="space-y-3">
          <h2 className="font-semibold">{t("apply")}</h2>
          <select
            aria-label={t("promoterType")}
            value={type}
            onChange={(e) => setType(e.target.value as "INDIVIDUAL" | "COMPANY")}
            className="min-h-11 rounded-xl border border-line bg-surface px-2"
          >
            <option value="INDIVIDUAL">{t("individual")}</option>
            <option value="COMPANY">{t("company")}</option>
          </select>
          <Field label={t("displayName")} value={name} onChange={(e) => setName(e.target.value)} />
          <Button disabled={save.isPending} onClick={() => save.mutate(undefined)}>
            {t("submitApp")}
          </Button>
        </Card>
      )}
      {approval === "APPROVED" && (
        <>
          <Card className="space-y-3">
            <h2 className="font-semibold">{t("investments")}</h2>
            <ul className="text-sm">
              {investments.map((i) => (
                <li key={str(i.id)} className="flex justify-between py-1">
                  <span>{str(i.storeName)}</span>
                  <span className="text-muted">
                    {i.sellerConfirmedAt ? t("confirmed") : i.declinedAt ? t("declined") : t("awaiting")}
                  </span>
                </li>
              ))}
            </ul>
            <Field
              label={t("sellerId")}
              hint={t("sellerIdHint")}
              value={seller}
              onChange={(e) => setSeller(e.target.value)}
            />
            <Field label={t("proof")} value={proof} onChange={(e) => setProof(e.target.value)} />
            <Button variant="secondary" disabled={invest.isPending} onClick={() => invest.mutate(undefined)}>
              {t("addInvestment")}
            </Button>
          </Card>
          <Card className="space-y-2">
            <h2 className="font-semibold">{t("promotable")}</h2>
            {products.length === 0 && <p className="text-sm text-muted">{t("noPromotable")}</p>}
            <ul className="divide-y divide-line text-sm">
              {products.map((p) => (
                <li key={str(p.id)} className="flex items-center justify-between gap-2 py-2">
                  <span>
                    {str(p.name)}{" "}
                    <span className="text-muted">
                      · {str(p.storeName)} · {t("perUnit", { n: Number(p.rewardPerUnit) })}
                    </span>
                  </span>
                  <Button
                    variant={p.promoted ? "secondary" : "primary"}
                    className="min-h-9 px-4"
                    onClick={() => promote.mutate({ id: str(p.id), on: !p.promoted })}
                  >
                    {p.promoted ? t("unpromote") : t("promote")}
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
}
