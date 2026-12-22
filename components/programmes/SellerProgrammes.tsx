"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { programmesApi } from "@/lib/programmes";
import { useAct, useGet } from "@/lib/query";
import { reviewsApi } from "@/lib/reviews";
import { errText, str } from "@/lib/text";
import { Alert, Button, Card, Field } from "@/components/ui/Form";

export function SellerProgrammes() {
  const t = useTranslations("community");
  const demos = useGet(["seller-demos"], programmesApi.sellerDemos);
  const promoters = useGet(["seller-promoters"], programmesApi.sellerPromoters);
  const feedback = useGet(["seller-feedback"], reviewsApi.sellerFeedback);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [reward, setReward] = useState({ product: "", n: "10" });
  const decide = useAct(
    (v: { id: string; ok: boolean }) =>
      programmesApi.decideDemo(v.id, v.ok, v.ok ? "" : "Not available for demos right now"),
    [["seller-demos"]],
  );
  const confirm = useAct(
    (v: { id: string; ok: boolean }) => programmesApi.confirmPromoter(v.id, v.ok),
    [["seller-promoters"]],
  );
  const reply = useAct(
    (v: { id: string; text: string }) => reviewsApi.replyFeedback(v.id, v.text),
    [["seller-feedback"]],
  );
  const setRule = useAct(() => programmesApi.reward(reward.product.trim(), Number(reward.n)), []);
  const err = [decide, confirm, reply, setRule].find((m) => m.isError)?.error;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("sellerTitle")}</h1>
      {err && <Alert>{errText(err, t("loadError"))}</Alert>}
      <Card className="space-y-2">
        <h2 className="font-semibold">{t("demoRequests")}</h2>
        {demos.data?.length === 0 && <p className="text-sm text-muted">{t("noDemos")}</p>}
        <ul className="divide-y divide-line text-sm">
          {demos.data?.map((d) => (
            <li key={str(d.id)} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                {str(d.productName)} · {str(d.creatorName) || t("creator")}{" "}
                <span className="text-muted">· {t(`demo.${str(d.status)}`)}</span>
              </span>
              {d.status === "REQUESTED" && (
                <span className="flex gap-2">
                  <Button className="min-h-9 px-4" onClick={() => decide.mutate({ id: str(d.id), ok: true })}>
                    {t("approveShip")}
                  </Button>
                  <Button
                    variant="secondary"
                    className="min-h-9 px-4"
                    onClick={() => decide.mutate({ id: str(d.id), ok: false })}
                  >
                    {t("decline")}
                  </Button>
                </span>
              )}
            </li>
          ))}
        </ul>
      </Card>
      <Card className="space-y-2">
        <h2 className="font-semibold">{t("promoters")}</h2>
        <ul className="divide-y divide-line text-sm">
          {promoters.data?.map((p) => (
            <li key={str(p.id)} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                {str(p.promoterName)} <span className="text-muted">· {str(p.proofNote)}</span>
              </span>
              {!p.sellerConfirmedAt && (
                <span className="flex gap-2">
                  <Button className="min-h-9 px-4" onClick={() => confirm.mutate({ id: str(p.id), ok: true })}>
                    {t("confirm")}
                  </Button>
                  <Button
                    variant="secondary"
                    className="min-h-9 px-4"
                    onClick={() => confirm.mutate({ id: str(p.id), ok: false })}
                  >
                    {t("decline")}
                  </Button>
                </span>
              )}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-end gap-2">
          <Field
            label={t("productId")}
            value={reward.product}
            onChange={(e) => setReward({ ...reward, product: e.target.value })}
          />
          <Field
            label={t("electronsPerUnit")}
            inputMode="numeric"
            value={reward.n}
            onChange={(e) => setReward({ ...reward, n: e.target.value.replace(/\D/g, "") })}
          />
          <Button variant="secondary" disabled={setRule.isPending} onClick={() => setRule.mutate(undefined)}>
            {setRule.isSuccess ? t("saved") : t("setReward")}
          </Button>
        </div>
      </Card>
      <Card className="space-y-2">
        <h2 className="font-semibold">{t("feedback")}</h2>
        {feedback.data?.length === 0 && <p className="text-sm text-muted">{t("noFeedback")}</p>}
        <ul className="divide-y divide-line text-sm">
          {feedback.data?.map((f) => (
            <li key={str(f.id)} className="space-y-1 py-2">
              <p>
                <span className="font-medium">{str(f.productName)}</span>{" "}
                <span className="text-muted">· {str(f.category)}</span>
              </p>
              <p>{str(f.body)}</p>
              {f.sellerReply ? (
                <p className="text-muted">↳ {str(f.sellerReply)}</p>
              ) : (
                <span className="flex gap-2">
                  <input
                    aria-label={t("reply")}
                    value={replies[str(f.id)] ?? ""}
                    onChange={(e) => setReplies({ ...replies, [str(f.id)]: e.target.value })}
                    className="min-h-9 flex-1 rounded-xl border border-line bg-surface px-2"
                  />
                  <Button
                    className="min-h-9 px-4"
                    onClick={() => reply.mutate({ id: str(f.id), text: replies[str(f.id)] ?? "" })}
                  >
                    {t("reply")}
                  </Button>
                </span>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
