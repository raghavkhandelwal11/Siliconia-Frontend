import Link from "next/link";
import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import { buttonClass } from "@/components/ui/Form";
import { Icon, type IconName } from "@/components/ui/Icon";

type Item = { title: string; body: string };

const look = {
  creators: { role: "CREATOR", home: "/creator", icons: ["gadget", "play", "coin"], hue: 192 },
  promoters: { role: "PROMOTER", home: "/promoter", icons: ["flag", "store", "coin"], hue: 262 },
} as const satisfies Record<string, { role: string; home: string; icons: IconName[]; hue: number }>;

// Public pages /for-creators and /for-promoters: what each programme offers,
// how to join and the rules (UI-GLB-07).
export async function ProgrammePage({ kind }: { kind: keyof typeof look }) {
  const t = await getTranslations(`programmes.${kind}`);
  const { role, home, icons, hue } = look[kind];
  const benefits = t.raw("benefits") as Item[];
  const steps = t.raw("steps") as Item[];
  const rules = t.raw("rules") as string[];
  return (
    <article className="space-y-12">
      <header className="rise max-w-3xl">
        <p className="text-sm font-semibold text-brand">{t("eyebrow")}</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 text-lg text-muted">{t("intro")}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href={`/auth/sign-in?role=${role}`} className={buttonClass("primary")}>
            {t("apply")}
          </Link>
          <Link href={home} className={buttonClass("secondary")}>
            {t("open")}
          </Link>
        </div>
      </header>

      <section aria-labelledby="benefits">
        <h2 id="benefits" className="text-2xl font-bold">
          {t("benefitsTitle")}
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {benefits.map((b, i) => (
            <li key={b.title} className="card p-5">
              <span className="icon-tile size-12" style={{ "--hue": hue } as CSSProperties}>
                <Icon name={icons[i % icons.length]} size={24} />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{b.title}</h3>
              <p className="mt-1 text-muted">{b.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="steps">
        <h2 id="steps" className="text-2xl font-bold">
          {t("stepsTitle")}
        </h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="card p-5">
              <p aria-hidden="true" className="text-2xl font-extrabold text-brand">
                {i + 1}
              </p>
              <h3 className="mt-2 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="rules" className="max-w-3xl">
        <h2 id="rules" className="text-2xl font-bold">
          {t("rulesTitle")}
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          {rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}
