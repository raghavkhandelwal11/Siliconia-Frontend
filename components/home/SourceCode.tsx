import { useTranslations } from "next-intl";
import { Icon } from "@/components/ui/Icon";

type Repo = { name: string; desc: string; url: string };

// Links to the project's GitHub repositories (home page and /journey).
export function SourceCode() {
  const t = useTranslations("journey");
  const repos = t.raw("repos") as Repo[];
  return (
    <section aria-labelledby="code">
      <h2 id="code" className="text-2xl font-bold">
        {t("codeTitle")}
      </h2>
      <p className="mt-1 text-muted">{t("codeIntro")}</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {repos.map((r) => (
          <li key={r.url}>
            <a href={r.url} target="_blank" rel="noreferrer" className="card card-hover block h-full p-4">
              <span className="flex items-center gap-2 font-semibold">
                <Icon name="grid" size={18} />
                {r.name}
              </span>
              <span className="mt-1 block text-sm text-muted">{r.desc}</span>
              <span className="mt-2 block break-all text-xs text-accent underline">
                {r.url.replace("https://", "")}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
