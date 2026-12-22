"use client";

import { useFormatter, useTranslations } from "next-intl";
import { type LegalDoc, legalApi } from "@/lib/legal";
import { useGet } from "@/lib/query";
import { Alert } from "@/components/ui/Form";

// /legal/[kind]: the current version of a legal document.
export function LegalPage({ kind }: { kind: string }) {
  const t = useTranslations("console.legal");
  const format = useFormatter();
  const doc = useGet<LegalDoc>(["legal", kind], () => legalApi.legal(kind.toUpperCase()));
  if (doc.isPending) return <div className="skeleton h-64" />;
  if (!doc.data) return <Alert>{t("missing")}</Alert>;
  return (
    <article className="prose max-w-3xl space-y-3">
      <h1 className="text-2xl font-bold">{doc.data.title}</h1>
      <p className="text-sm text-muted">
        {t("versionDate", {
          version: doc.data.version,
          date: format.dateTime(new Date(doc.data.publishedAt), { dateStyle: "long" }),
        })}
      </p>
      <div className="whitespace-pre-wrap">{doc.data.bodyMd}</div>
    </article>
  );
}
