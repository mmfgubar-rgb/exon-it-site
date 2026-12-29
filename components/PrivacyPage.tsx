"use client";

import { useState } from "react";
import type { LocaleCode, SiteDocument } from "@/lib/types";
import { ContactDialog } from "./ContactDialog";

export function PrivacyPage({ site, initialLocale }: { site: SiteDocument; initialLocale: LocaleCode }) {
  const [locale, setLocale] = useState<LocaleCode>(initialLocale);
  const [contactOpen, setContactOpen] = useState(false);
  const copy = site.locales[locale].privacy;
  const nav = site.locales[locale].nav;

  function choose(next: LocaleCode) {
    setLocale(next);
    document.documentElement.lang = next;
    document.cookie = `exon_lang=${next};path=/;max-age=31536000;samesite=lax`;
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-page items-center gap-4 px-5 md:px-8">
          <a href="/" aria-label={site.brand.logoAlt}>
            <img src={site.brand.logo} alt={site.brand.logoAlt} className="h-7 w-auto" />
          </a>
          <div className="ml-auto flex gap-1 rounded-lg border border-line p-0.5 text-xs font-medium">
            {(["ru", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={locale === code}
                onClick={() => choose(code)}
                className={`rounded-md px-2 py-1 uppercase ${locale === code ? "bg-ink text-white" : ""}`}
              >
                {code}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setContactOpen(true)} className="rounded-lg bg-cyan-btn px-3 py-2 text-sm font-semibold text-white">
            {locale === "ru" ? "Обсудить проект" : "Discuss a project"}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-16 md:px-8">
        <h1 className="m-0 font-display text-4xl font-semibold tracking-tight">{copy.title}</h1>
        <div className="mt-8 grid gap-4">
          {copy.paragraphs.map((paragraph) => (
            <p key={paragraph} className="m-0 leading-relaxed text-muted">
              {paragraph}
            </p>
          ))}
        </div>
        <a href="/" className="mt-10 inline-flex text-sm font-medium text-cyan-deep">
          {copy.back}
        </a>
        <p className="sr-only">{nav.cta}</p>
      </main>
      {contactOpen && <ContactDialog copy={site.locales[locale]} locale={locale} onClose={() => setContactOpen(false)} />}
    </div>
  );
}
