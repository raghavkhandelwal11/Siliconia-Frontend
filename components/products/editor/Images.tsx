"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { api, unwrap } from "@/lib/api/client";
import { type ProductEditor as Product, uploadImage } from "@/lib/products";
import { message, useSave } from "@/components/products/editor/shared";
import { Alert, Card } from "@/components/ui/Form";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";

export function Images({ product }: { product: Product }) {
  const t = useTranslations("products.editor.images");
  const te = useTranslations("products.editor");
  const save = useSave(product.id);
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const images = product.images;

  async function persist(list: { uploadId: string; alt: string }[]) {
    try {
      save(
        unwrap(
          await api.PUT("/seller/products/{id}/images", {
            params: { path: { id: product.id } },
            body: { images: list },
          }),
        ),
      );
    } catch (e) {
      setError(message(e, te("saveError")));
    }
  }

  async function add(files: FileList | File[]) {
    setError(null);
    const room = 10 - images.length;
    const picked = Array.from(files).slice(0, Math.max(0, room));
    if (picked.length === 0) {
      setError(t("full"));
      return;
    }
    setUploading(picked.length);
    const done: { uploadId: string; alt: string }[] = [];
    for (const f of picked) {
      try {
        const up = await uploadImage(f);
        done.push({ uploadId: up.id, alt: "" });
      } catch (e) {
        setError(`${f.name}: ${message(e, t("uploadError"))}`);
      }
      setUploading((n) => n - 1);
    }
    if (done.length) await persist([...images.map((i) => ({ uploadId: i.uploadId, alt: i.alt })), ...done]);
  }

  const list = images.map((i) => ({ uploadId: i.uploadId, alt: i.alt }));
  const move = (from: number, to: number) => {
    const next = [...list];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    void persist(next);
  };

  return (
    <Card>
      <h2 className="text-lg font-semibold">{t("title")}</h2>
      <p className="text-sm text-muted">{t("intro")}</p>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((im, i) => (
          <li key={im.uploadId} className="pop group relative overflow-hidden rounded-2xl border border-line bg-bg">
            <Photo
              sizes="200px"
              src={im.url}
              alt={im.alt || t("imageN", { n: i + 1 })}
              className="aspect-square w-full object-cover"
            />
            {i === 0 && (
              <span className="bg-brand-gradient absolute left-2 top-2 rounded-full px-2 py-0.5 text-xs font-semibold text-white">
                {t("cover")}
              </span>
            )}
            <div className="absolute right-2 top-2 flex gap-1 opacity-100 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
              {i > 0 && (
                <button
                  type="button"
                  className="glass inline-flex size-8 items-center justify-center rounded-full"
                  aria-label={t("moveLeft")}
                  onClick={() => move(i, i - 1)}
                >
                  <Icon name="arrow" size={14} className="rotate-180" />
                </button>
              )}
              {i < images.length - 1 && (
                <button
                  type="button"
                  className="glass inline-flex size-8 items-center justify-center rounded-full"
                  aria-label={t("moveRight")}
                  onClick={() => move(i, i + 1)}
                >
                  <Icon name="arrow" size={14} />
                </button>
              )}
              <button
                type="button"
                className="glass inline-flex size-8 items-center justify-center rounded-full text-danger"
                aria-label={t("remove")}
                onClick={() => void persist(list.filter((_, j) => j !== i))}
              >
                <Icon name="x" size={14} />
              </button>
            </div>
            <label className="block p-2">
              <span className="sr-only">{t("alt")}</span>
              <input
                className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs outline-none focus:border-brand focus:bg-surface"
                placeholder={t("altPlaceholder")}
                defaultValue={im.alt}
                maxLength={150}
                onBlur={(e) => {
                  if (e.target.value !== im.alt)
                    void persist(list.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)));
                }}
              />
            </label>
          </li>
        ))}
        {Array.from({ length: uploading }, (_, i) => (
          <li key={`up-${i}`} className="skeleton aspect-square rounded-2xl" aria-label={t("uploading")} />
        ))}
        {images.length + uploading < 10 && (
          <li>
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                void add(e.dataTransfer.files);
              }}
              className={`flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-3 text-center text-sm transition ${drag ? "border-brand bg-brand-soft text-brand" : "border-line text-muted hover:border-brand/50 hover:text-brand"}`}
            >
              <Icon name="camera" size={28} />
              <span className="font-semibold">{t("add")}</span>
              <span className="text-xs">{t("rules")}</span>
            </button>
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              aria-label={t("add")}
              onChange={(e) => {
                if (e.target.files) void add(e.target.files);
                e.target.value = "";
              }}
            />
          </li>
        )}
      </ul>
      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}
    </Card>
  );
}
