"use client";

import { useTranslations } from "next-intl";
import type { StatusTone } from "@/components/ui/StatusChip";

export const tone = (s: string): StatusTone =>
  ["PAID", "ACTIVE", "APPLIED", "RELEASED", "APPROVED"].includes(s)
    ? "success"
    : ["FAILED", "SUSPENDED", "REJECTED", "CANCELLED"].includes(s)
      ? "danger"
      : ["PROCESSING", "REQUESTED", "DRAFT"].includes(s)
        ? "warning"
        : "neutral";

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-muted">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-2 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line">
              {r.map((c, j) => (
                <td key={j} className="px-2 py-2 align-top">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Empty({ show }: { show: boolean }) {
  const t = useTranslations("console");
  return show ? <p className="text-muted">{t("empty")}</p> : null;
}
