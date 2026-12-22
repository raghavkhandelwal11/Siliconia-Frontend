"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useProduct } from "@/lib/products";
import { CategoryTile } from "@/components/catalogue/CategoryIcon";
import { ProductStatus } from "@/components/products/ProductStatus";
import { Details } from "@/components/products/editor/Details";
import { Images } from "@/components/products/editor/Images";
import { Publish } from "@/components/products/editor/Publish";
import { Variants } from "@/components/products/editor/Variants";
import { Alert } from "@/components/ui/Form";
import { Icon } from "@/components/ui/Icon";

// UI-SEL-03: the product editor (FR-SEL-02). Each section saves on its own;
// the side panel shows what publishing still needs.
export function ProductEditor({ id }: { id: string }) {
  const t = useTranslations("products.editor");
  const product = useProduct(id);
  if (product.isPending) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <div className="skeleton h-10 w-2/3" />
          <div className="skeleton h-72" />
        </div>
        <div className="skeleton h-64" />
      </div>
    );
  }
  if (product.isError || !product.data) return <Alert>{t("loadError")}</Alert>;
  const p = product.data;
  return (
    <div className="space-y-6">
      <Link href="/seller/products" className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
        <Icon name="arrow" size={16} className="rotate-180" />
        {t("back")}
      </Link>
      <header className="flex flex-wrap items-center gap-4">
        <CategoryTile icon={p.category.parentIcon} size={52} />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">
            {p.category.parentName} / {p.category.name}
          </p>
          <h1 className="truncate text-2xl font-bold sm:text-3xl">{p.name}</h1>
        </div>
        <ProductStatus status={p.status} />
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <Details key={`${p.id}-${p.category.id}`} product={p} />
          <Variants key={`v-${p.id}`} product={p} />
          <Images product={p} />
        </div>
        <Publish product={p} />
      </div>
    </div>
  );
}
