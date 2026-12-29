import { cookies } from "next/headers";
import type { Metadata } from "next";
import { PrivacyPage } from "@/components/PrivacyPage";
import { readSite } from "@/lib/content";
import type { LocaleCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const site = readSite();
  return { title: `${site.locales.ru.privacy.title} — EXONIT` };
}

export default function Page() {
  const site = readSite();
  const initialLocale: LocaleCode = cookies().get("exon_lang")?.value === "en" ? "en" : "ru";
  return <PrivacyPage site={site} initialLocale={initialLocale} />;
}
