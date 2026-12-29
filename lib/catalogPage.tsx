import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CatalogPage } from "@/components/CatalogPage";
import { readSite } from "./content";
import type { LocaleCode } from "./types";

type Kind = "products" | "projects";

export function catalogMetadata(kind: Kind, slug?: string): Metadata {
  const site = readSite();
  const locale: LocaleCode = cookies().get("exon_lang")?.value === "en" ? "en" : "ru";
  const copy = site.locales[locale];
  const item = slug ? (kind === "products" ? copy.products.items : copy.cases.items).find(x => x.id === slug) : undefined;
  return {
    title: `${item?.title || (kind === "products" ? copy.products.title : locale === "ru" ? "Проекты" : "Projects")} | ExonIT`,
    description: item?.summary || (kind === "products" ? copy.products.lead : copy.cases.lead),
  };
}

export function renderCatalog(kind: Kind, slug?: string) {
  const site = readSite();
  const initialLocale: LocaleCode = cookies().get("exon_lang")?.value === "en" ? "en" : "ru";
  if (slug && !Object.values(site.locales).some(copy =>
    (kind === "products" ? copy.products.items : copy.cases.items).some(x => x.id === slug)
  )) notFound();
  return <CatalogPage site={site} initialLocale={initialLocale} kind={kind} slug={slug} />;
}
