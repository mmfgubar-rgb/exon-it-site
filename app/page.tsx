import { cookies } from "next/headers";
import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";
import { readSite } from "@/lib/content";
import type { LocaleCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const site = readSite();
  const ru = site.locales.ru;
  return {
    title: ru.meta.title,
    description: ru.meta.description,
    openGraph: {
      title: ru.meta.title,
      description: ru.meta.description,
      locale: "ru_RU",
      type: "website",
      images: [{ url: site.brand.logo, alt: site.brand.logoAlt }],
    },
  };
}

export default function Page({ searchParams }: { searchParams: { products?: string } }) {
  const site = readSite();
  const initialLocale: LocaleCode = cookies().get("exon_lang")?.value === "en" ? "en" : "ru";
  const ru = site.locales.ru;
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ООО «Эксон Ай Ти»",
    alternateName: ["EXONIT", "Эксон Ай Ти"],
    url: origin,
    logo: `${origin}${site.brand.logo}`,
    email: ru.contact.emailValue || undefined,
    description: ru.meta.description,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomePage site={site} initialLocale={initialLocale} initialProductsExpanded={searchParams.products === "all"} />
    </>
  );
}
