import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { buttonClass } from "@/components/ui/Form";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "Help" };

type Topic = { title: string; items: { q: string; a: string }[] };

const shortcuts = [
  { key: "orders", icon: "truck", href: "/account/orders" },
  { key: "returns", icon: "returns", href: "/account/returns" },
  { key: "electrons", icon: "coin", href: "/account/electrons" },
  { key: "privacy", icon: "shield", href: "/account/privacy" },
] as const;

// /help: quick links, common questions and how to reach support.
export default async function HelpPage() {
  const t = await getTranslations("help");
  const topics = t.raw("topics") as Topic[];
  return (
    <article className="space-y-12">
      <header className="rise max-w-3xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 text-lg text-muted">{t("intro")}</p>
      </header>

      <nav aria-label={t("shortcutsLabel")}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shortcuts.map((s) => (
            <li key={s.key}>
              <Link href={s.href} className="card card-hover flex h-full items-center gap-3 p-4 font-semibold">
                <Icon name={s.icon} size={22} className="shrink-0 text-brand" />
                {t(`shortcuts.${s.key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid gap-x-8 gap-y-10 lg:grid-cols-2">
        {topics.map((topic) => (
          <section key={topic.title}>
            <h2 className="text-xl font-bold">{topic.title}</h2>
            <div className="card mt-4 divide-y divide-line">
              {topic.items.map((it) => (
                <details key={it.q} className="group px-4">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 font-medium [&::-webkit-details-marker]:hidden">
                    {it.q}
                    <Icon name="chevron" size={18} className="shrink-0 text-muted transition group-open:rotate-90" />
                  </summary>
                  <p className="pb-4 text-muted">{it.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section aria-labelledby="contact" className="card max-w-3xl p-6">
        <h2 id="contact" className="text-xl font-bold">
          {t("contact.title")}
        </h2>
        <p className="mt-2 text-muted">{t("contact.body")}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/account/issues/new" className={buttonClass("primary")}>
            {t("contact.order")}
          </Link>
          <Link href="/legal/grievance" className={buttonClass("secondary")}>
            {t("contact.grievance")}
          </Link>
        </div>
      </section>
    </article>
  );
}
