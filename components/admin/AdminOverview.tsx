"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { adminApi } from "@/lib/admin";
import { rupees } from "@/lib/checkout";
import { useGet } from "@/lib/query";

export function AdminOverviewTiles() {
  const t = useTranslations("console.overview");
  const o = useGet(["admin-overview"], adminApi.overview);
  if (!o.data) return <div className="skeleton h-28" />;
  const d = o.data;
  const tiles: [string, string, string][] = [
    [t("ordersToday"), `${d.ordersToday} · ${rupees(d.revenueToday)}`, "/admin/orders"],
    [t("approvals"), String(d.approvalsWaiting), "/admin/approvals/sellers"],
    [t("issues"), `${d.issuesOpen} (${t("overdue", { count: d.issuesOverdue })})`, "/admin/issues"],
    [t("returns"), String(d.returnsWaiting), "/admin/orders"],
    [t("payouts"), String(d.batchesWaiting), "/admin/payouts"],
    [t("health"), d.openIncidents ? t("incidents", { count: d.openIncidents }) : t("allGood"), "/admin/health"],
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tiles.map(([label, value, href]) => (
        <Link key={label} href={href} className="card card-hover block p-4">
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-1 text-2xl font-extrabold">{value}</p>
        </Link>
      ))}
    </div>
  );
}

export function AdminNav() {
  const t = useTranslations("console.nav");
  const links = ["users", "orders", "payouts", "grievances", "settings", "audit", "health"] as const;
  return (
    <nav aria-label={t("label")} className="flex flex-wrap gap-2">
      {links.map((l) => (
        <Link
          key={l}
          href={`/admin/${l}`}
          className="rounded-full border border-line px-3 py-1.5 text-sm font-medium transition hover:border-brand"
        >
          {t(l)}
        </Link>
      ))}
    </nav>
  );
}
