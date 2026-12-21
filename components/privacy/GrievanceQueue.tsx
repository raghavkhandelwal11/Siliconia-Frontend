"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { useAdminGrievances, useAnswerGrievance, type Grievance } from "@/lib/privacy";
import { StatusChip } from "@/components/ui/StatusChip";
import { Alert, Button, Card } from "@/components/ui/Form";

/** Admin: grievances to answer, the soonest due first (T8.7). */
export function GrievanceQueue() {
  const t = useTranslations("privacy.admin");
  const [all, setAll] = useState(false);
  const list = useAdminGrievances(all);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("intro")}</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} />
          {t("showResolved")}
        </label>
      </div>
      {list.isPending && <div className="skeleton h-28" />}
      {list.isError && <Alert>{t("loadError")}</Alert>}
      {list.data && list.data.length === 0 && <p className="text-muted">{t("empty")}</p>}
      {list.data?.map((g) => (
        <Item key={g.id} g={g} />
      ))}
    </div>
  );
}

function Item({ g }: { g: Grievance }) {
  const t = useTranslations("privacy");
  const format = useFormatter();
  const answer = useAnswerGrievance();
  const [text, setText] = useState("");
  const overdue = g.status !== "RESOLVED" && new Date(g.dueAt) < new Date();
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-sm font-semibold">{g.number}</span>
        <StatusChip tone={g.status === "RESOLVED" ? "success" : overdue ? "danger" : "warning"}>
          {overdue ? t("admin.overdue") : t(`status.${g.status}`)}
        </StatusChip>
        <span className="text-sm text-muted">
          {t("due", { due: format.dateTime(new Date(g.dueAt), { dateStyle: "medium" }) })} · {g.contact}
        </span>
      </div>
      <p className="mt-2 font-semibold">{g.subject}</p>
      <p className="mt-1 whitespace-pre-wrap text-sm">{g.body}</p>
      {g.resolution && (
        <p className="mt-2 text-sm">
          <span className="font-semibold">{t("answer")}</span> {g.resolution}
        </p>
      )}
      {g.status !== "RESOLVED" && (
        <form
          className="mt-3 grid gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            answer.mutate({ id: g.id, status: "RESOLVED", resolution: text.trim() });
          }}
        >
          <label className="grid gap-1 text-sm font-medium">
            {t("admin.answer")}
            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              minLength={10}
              maxLength={4000}
              className="w-full rounded-xl border border-line bg-surface p-2 text-sm font-normal"
            />
          </label>
          {answer.isError && (
            <Alert>{answer.error instanceof ApiError ? answer.error.message : t("admin.error")}</Alert>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={text.trim().length < 10 || answer.isPending}>
              {t("admin.resolve")}
            </Button>
            {g.status === "OPEN" && (
              <Button
                type="button"
                variant="secondary"
                disabled={answer.isPending}
                onClick={() => answer.mutate({ id: g.id, status: "IN_PROGRESS" })}
              >
                {t("admin.start")}
              </Button>
            )}
          </div>
        </form>
      )}
    </Card>
  );
}
