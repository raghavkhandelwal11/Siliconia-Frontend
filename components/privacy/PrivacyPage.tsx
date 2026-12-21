"use client";

import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { sessionKey } from "@/lib/auth/session";
import { deleteAccount, useDeletionCheck, useMyGrievances, useRaiseGrievance, type Grievance } from "@/lib/privacy";
import { StatusChip } from "@/components/ui/StatusChip";
import { Alert, Button, Card, Field } from "@/components/ui/Form";

const tone = (s: Grievance["status"]) => (s === "RESOLVED" ? "success" : s === "IN_PROGRESS" ? "info" : "warning");

/** Privacy: grievances and deleting the account (T8.7, DPDP Act 2023). */
export function PrivacyPage() {
  const t = useTranslations("privacy");
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/account" className="text-sm text-accent underline">
          {t("back")}
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-muted">{t("intro")}</p>
      </div>
      <Grievances />
      <DeleteAccount />
    </div>
  );
}

function Grievances() {
  const t = useTranslations("privacy");
  const format = useFormatter();
  const list = useMyGrievances();
  const raise = useRaiseGrievance();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  return (
    <Card>
      <h2 className="text-lg font-semibold">{t("grievances")}</h2>
      <p className="mt-2 text-sm text-muted">{t("grievancesText")}</p>
      <form
        className="mt-4 grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          raise.mutate(
            { subject: subject.trim(), body: body.trim() },
            {
              onSuccess: () => {
                setSubject("");
                setBody("");
              },
            },
          );
        }}
      >
        <Field
          label={t("subject")}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          minLength={3}
          maxLength={120}
        />
        <label className="grid gap-1 text-sm font-medium">
          {t("details")}
          <textarea
            rows={5}
            className="w-full rounded-xl border border-line bg-surface p-2 text-sm font-normal"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            minLength={10}
            maxLength={4000}
          />
        </label>
        {raise.isError && <Alert>{raise.error instanceof ApiError ? raise.error.message : t("errors.raise")}</Alert>}
        {raise.isSuccess && (
          <Alert tone="info">
            {t("acknowledged", {
              number: raise.data.number,
              due: format.dateTime(new Date(raise.data.dueAt), { dateStyle: "medium" }),
            })}
          </Alert>
        )}
        <div>
          <Button type="submit" disabled={raise.isPending}>
            {t("send")}
          </Button>
        </div>
      </form>
      {list.data && list.data.length > 0 && (
        <ul className="mt-6 divide-y divide-line">
          {list.data.map((g) => (
            <li key={g.id} className="py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold">{g.number}</span>
                <StatusChip tone={tone(g.status)}>{t(`status.${g.status}`)}</StatusChip>
                <span className="text-sm text-muted">
                  {t("due", { due: format.dateTime(new Date(g.dueAt), { dateStyle: "medium" }) })}
                </span>
              </div>
              <p className="mt-1 font-medium">{g.subject}</p>
              {g.resolution && (
                <p className="mt-1 rounded-lg bg-brand-soft/40 p-2 text-sm">
                  <span className="font-semibold">{t("answer")}</span> {g.resolution}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function DeleteAccount() {
  const t = useTranslations("privacy");
  const qc = useQueryClient();
  const router = useRouter();
  const check = useDeletionCheck();
  const [typed, setTyped] = useState("");
  const del = useMutation({
    mutationFn: deleteAccount,
    onSuccess: async () => {
      qc.clear();
      await qc.invalidateQueries({ queryKey: sessionKey });
      router.replace("/");
    },
  });
  const c = check.data;
  return (
    <Card>
      <h2 className="text-lg font-semibold text-danger">{t("delete")}</h2>
      <p className="mt-2 text-sm text-muted">{t("deleteText")}</p>
      {c && <p className="mt-2 text-sm text-muted">{c.retainedRecords}</p>}
      {check.isPending && <div className="skeleton mt-4 h-16" />}
      {c && !c.allowed && <Alert>{t("adminCannot")}</Alert>}
      {c && c.allowed && c.blockers.length > 0 && (
        <div className="mt-4">
          <Alert>
            {t("blocked")} {c.blockers.join("; ")}.
          </Alert>
        </div>
      )}
      {c && c.allowed && c.blockers.length === 0 && c.signInAgain && (
        <div className="mt-4">
          <Alert tone="info">{t("signInAgain")}</Alert>
          <Link
            href="/auth/sign-in?next=/account/privacy"
            className="mt-2 inline-block font-semibold text-accent underline"
          >
            {t("signIn")}
          </Link>
        </div>
      )}
      {c && c.allowed && c.blockers.length === 0 && !c.signInAgain && (
        <form
          className="mt-4 grid gap-3 sm:max-w-sm"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed === "DELETE") del.mutate();
          }}
        >
          <Field label={t("typeDelete")} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          {del.isError && <Alert>{del.error instanceof ApiError ? del.error.message : t("errors.delete")}</Alert>}
          <div>
            <Button
              type="submit"
              variant="secondary"
              className="border-danger text-danger"
              disabled={typed !== "DELETE" || del.isPending}
            >
              {t("deleteForever")}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
