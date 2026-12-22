"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useSession } from "@/lib/auth/session";
import { type LegalDoc, legalApi } from "@/lib/legal";
import { useAct, useGet } from "@/lib/query";
import { Button } from "@/components/ui/Form";

// Asks a signed-in account to accept new terms or privacy versions.
export function LegalPrompt() {
  const t = useTranslations("console.legal");
  const session = useSession();
  const signedIn = session.data?.state === "signed-in";
  const pending = useGet<LegalDoc[]>(["legal-pending"], legalApi.pendingLegal, signedIn);
  const accept = useAct((ids: string[]) => legalApi.acceptLegal(ids), [["legal-pending"]]);
  const docs = pending.data ?? [];
  if (!signedIn || docs.length === 0) return null;
  return (
    <div role="region" aria-label={t("label")} className="card mb-4 border-brand p-4">
      <p className="font-semibold">{t("updated")}</p>
      <ul className="my-2 list-disc pl-5">
        {docs.map((d) => (
          <li key={d.id}>
            <Link className="text-accent underline" href={`/legal/${d.kind.toLowerCase()}`}>
              {d.title}
            </Link>{" "}
            ({t("version", { version: d.version })})
          </li>
        ))}
      </ul>
      <Button onClick={() => accept.mutate(docs.map((d) => d.id))} disabled={accept.isPending}>
        {t("accept")}
      </Button>
    </div>
  );
}
