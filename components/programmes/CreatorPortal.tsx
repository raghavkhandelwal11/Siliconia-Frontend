"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useFeature } from "@/lib/features";
import { useBalance } from "@/lib/membership";
import { type Social, programmesApi } from "@/lib/programmes";
import { useAct, useGet, type Row } from "@/lib/query";
import { errText, str } from "@/lib/text";
import { Alert, Button, Card, Field } from "@/components/ui/Form";
import { StatusChip } from "@/components/ui/StatusChip";

export function CreatorPortal() {
  const t = useTranslations("community");
  const format = useFormatter();
  const demoFor = useSearchParams().get("demo");
  const open = useFeature("creator_applications");
  const app = useGet(["creator"], programmesApi.creator);
  const [form, setForm] = useState<{ niche: string; bio: string; socials: Social[] } | null>(null);
  const [kyc, setKyc] = useState({ pan: "", account: "", ifsc: "" });
  const [note, setNote] = useState("");
  const [cash, setCash] = useState("250");
  const [rev, setRev] = useState<Record<string, { rating: number; body: string; video: string }>>({});
  const approvedQ = app.data?.approval === "APPROVED";
  const demos = useGet(["creator-demos"], programmesApi.demos, approvedQ);
  const earnings = useGet(["creator-earnings"], programmesApi.earnings, approvedQ);
  const cashouts = useGet(["creator-cashouts"], programmesApi.cashouts, approvedQ);
  const bal = useBalance(approvedQ);
  const save = useAct(programmesApi.saveCreator, [["creator"]]);
  const submit = useAct(() => programmesApi.submitCreator(), [["creator"]]);
  const verify = useAct(programmesApi.kyc, [["creator"]]);
  const ask = useAct((v: { id: string; note: string }) => programmesApi.requestDemo(v.id, v.note), [["creator-demos"]]);
  const post = useAct(programmesApi.postReview, [["creator-demos"]]);
  const out = useAct((n: number) => programmesApi.cashout(n), [["creator-cashouts"], ["electrons"]]);
  const cancel = useAct((id: string) => programmesApi.cancelCashout(id), [["creator-cashouts"], ["electrons"]]);
  const err = [save, submit, verify, ask, post, out, cancel].find((m) => m.isError)?.error;

  if (app.isPending) return <div className="skeleton h-96" />;
  if (app.isError || !app.data) return <Alert>{t("loadError")}</Alert>;
  const a = app.data;
  const f = form ?? {
    niche: a.niche,
    bio: a.bio,
    socials: a.socials.length ? a.socials : [{ platform: "YOUTUBE", url: "", followers: 0 }],
  };
  const editable = a.approval === "DRAFT" || a.approval === "REJECTED";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{t("creatorTitle")}</h1>
        <StatusChip tone={a.approval === "APPROVED" ? "success" : a.approval === "REJECTED" ? "danger" : "info"}>
          {t(`approval.${a.approval}`)}
        </StatusChip>
      </div>
      {a.reason && <Alert>{a.reason}</Alert>}
      {err && <Alert>{errText(err, t("loadError"))}</Alert>}

      {editable && !open && <Alert tone="info">{t("applicationsClosed")}</Alert>}
      {editable && open && (
        <Card className="space-y-3">
          <h2 className="font-semibold">{t("apply")}</h2>
          <p className="text-sm text-muted">{t("criteria", { n: a.minFollowers })}</p>
          <Field label={t("niche")} value={f.niche} onChange={(e) => setForm({ ...f, niche: e.target.value })} />
          <Field label={t("bio")} value={f.bio} onChange={(e) => setForm({ ...f, bio: e.target.value })} />
          {f.socials.map((so, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[8rem_1fr_8rem]">
              <select
                aria-label={t("platform")}
                value={so.platform}
                onChange={(e) =>
                  setForm({
                    ...f,
                    socials: f.socials.map((x, j) =>
                      j === i ? { ...x, platform: e.target.value as Social["platform"] } : x,
                    ),
                  })
                }
                className="min-h-11 rounded-xl border border-line bg-surface px-2"
              >
                {(["YOUTUBE", "INSTAGRAM", "X", "OTHER"] as const).map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
              <Field
                label={t("channelUrl")}
                value={so.url}
                onChange={(e) =>
                  setForm({ ...f, socials: f.socials.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })
                }
              />
              <Field
                label={t("followers")}
                inputMode="numeric"
                value={String(so.followers)}
                onChange={(e) =>
                  setForm({
                    ...f,
                    socials: f.socials.map((x, j) =>
                      j === i ? { ...x, followers: Number(e.target.value.replace(/\D/g, "")) || 0 } : x,
                    ),
                  })
                }
              />
            </div>
          ))}
          {f.socials.length < 4 && (
            <Button
              variant="ghost"
              className="px-3"
              onClick={() =>
                setForm({ ...f, socials: [...f.socials, { platform: "INSTAGRAM", url: "", followers: 0 }] })
              }
            >
              {t("addChannel")}
            </Button>
          )}
          <div className="flex gap-2">
            <Button variant="secondary" disabled={save.isPending} onClick={() => save.mutate(f)}>
              {t("save")}
            </Button>
            <Button disabled={submit.isPending || !a.niche} onClick={() => submit.mutate(undefined)}>
              {t("submitApp")}
            </Button>
          </div>
          <p className="text-xs text-muted">{t("termsNote")}</p>
        </Card>
      )}

      {approvedQ && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="space-y-2">
              <h2 className="font-semibold">{t("balance")}</h2>
              <p className="text-3xl font-extrabold">{bal.data?.available ?? 0}</p>
              <p className="text-xs text-muted">{t("pendingN", { n: bal.data?.pending ?? 0 })}</p>
              {a.kycVerified ? (
                <div className="flex items-end gap-2">
                  <Field
                    label={t("cashoutAmount")}
                    inputMode="numeric"
                    value={cash}
                    onChange={(e) => setCash(e.target.value.replace(/\D/g, ""))}
                  />
                  <Button disabled={out.isPending || Number(cash) < 250} onClick={() => out.mutate(Number(cash))}>
                    {t("cashout")}
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted">{t("kycFirst")}</p>
              )}
            </Card>
            <Card className="space-y-2">
              <h2 className="font-semibold">{t("kyc")}</h2>
              {a.kycVerified && (
                <p className="text-sm text-success">{t("kycDone", { pan: str(a.panLast4), bank: str(a.bankLast4) })}</p>
              )}
              <Field
                label={t("pan")}
                value={kyc.pan}
                onChange={(e) => setKyc({ ...kyc, pan: e.target.value.toUpperCase() })}
              />
              <Field
                label={t("bankAccount")}
                inputMode="numeric"
                value={kyc.account}
                onChange={(e) => setKyc({ ...kyc, account: e.target.value })}
              />
              <Field
                label={t("ifsc")}
                value={kyc.ifsc}
                onChange={(e) => setKyc({ ...kyc, ifsc: e.target.value.toUpperCase() })}
              />
              <Button variant="secondary" disabled={verify.isPending} onClick={() => verify.mutate(kyc)}>
                {t("verify")}
              </Button>
            </Card>
          </div>

          {demoFor && (
            <Card className="space-y-2">
              <h2 className="font-semibold">{t("requestDemo")}</h2>
              <Field label={t("demoNote")} value={note} onChange={(e) => setNote(e.target.value)} />
              <Button disabled={ask.isPending || ask.isSuccess} onClick={() => ask.mutate({ id: demoFor, note })}>
                {ask.isSuccess ? t("requested") : t("send")}
              </Button>
            </Card>
          )}

          <Card className="space-y-3">
            <h2 className="font-semibold">{t("demos")}</h2>
            {demos.data?.length === 0 && <p className="text-sm text-muted">{t("noDemos")}</p>}
            <ul className="divide-y divide-line">
              {demos.data?.map((d: Row) => {
                const id = str(d.id);
                const r = rev[id] ?? { rating: 5, body: "", video: "" };
                const canReview = d.status === "DELIVERED" || d.status === "OVERDUE";
                return (
                  <li key={id} className="space-y-2 py-3 text-sm">
                    <p className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium">{str(d.productName)}</span>
                      <StatusChip tone={canReview ? "warning" : "info"}>{t(`demo.${str(d.status)}`)}</StatusChip>
                    </p>
                    {d.awb ? <p className="text-xs text-muted">AWB {str(d.awb)}</p> : null}
                    {canReview && (
                      <div className="space-y-2 rounded-xl border border-line p-3">
                        <label className="block text-xs font-medium">
                          {t("rating")}
                          <select
                            value={r.rating}
                            onChange={(e) => setRev({ ...rev, [id]: { ...r, rating: Number(e.target.value) } })}
                            className="ml-2 rounded-lg border border-line bg-surface px-2 py-1"
                          >
                            {[5, 4, 3, 2, 1].map((n) => (
                              <option key={n}>{n}</option>
                            ))}
                          </select>
                        </label>
                        <textarea
                          aria-label={t("yourReview")}
                          placeholder={t("yourReview")}
                          rows={3}
                          value={r.body}
                          onChange={(e) => setRev({ ...rev, [id]: { ...r, body: e.target.value } })}
                          className="w-full rounded-xl border border-line bg-surface p-2"
                        />
                        <input
                          aria-label={t("videoUrl")}
                          placeholder={t("videoUrl")}
                          value={r.video}
                          onChange={(e) => setRev({ ...rev, [id]: { ...r, video: e.target.value } })}
                          className="min-h-10 w-full rounded-xl border border-line bg-surface px-2"
                        />
                        <Button
                          className="min-h-9 px-4"
                          disabled={post.isPending}
                          onClick={() =>
                            post.mutate({
                              productId: str(d.productId),
                              rating: r.rating,
                              body: r.body,
                              videos: r.video ? [r.video] : [],
                            })
                          }
                        >
                          {t("publish")}
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="space-y-2">
            <h2 className="font-semibold">{t("earnings")}</h2>
            {earnings.data?.length === 0 && <p className="text-sm text-muted">{t("noEarnings")}</p>}
            <ul className="text-sm">
              {earnings.data?.map((e: Row, i) => (
                <li key={i} className="flex justify-between py-1">
                  <span>
                    {str(e.period)} · {str(e.productName)} · {t("agreesN", { n: Number(e.verifiedAgrees) })}
                  </span>
                  <span className="font-semibold">+{str(e.share)}</span>
                </li>
              ))}
            </ul>
            <h3 className="pt-2 font-semibold">{t("cashouts")}</h3>
            <ul className="text-sm">
              {cashouts.data?.map((c: Row) => (
                <li key={str(c.id)} className="flex items-center justify-between gap-2 py-1">
                  <span>
                    {str(c.electrons)} · {t(`cash.${str(c.status)}`)} ·{" "}
                    {format.dateTime(new Date(str(c.createdAt)), { dateStyle: "medium" })}
                  </span>
                  {c.status === "REQUESTED" && (
                    <Button variant="ghost" className="min-h-8 px-2" onClick={() => cancel.mutate(str(c.id))}>
                      {t("cancel")}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
}
