"use client";

import { useEffect, useState } from "react";
import type { LocaleCode, SiteDocument } from "@/lib/types";
import { ContactDialog } from "./ContactDialog";

type Kind = "products" | "projects";

export function CatalogPage({ site, initialLocale, kind, slug }: {
  site: SiteDocument; initialLocale: LocaleCode; kind: Kind; slug?: string;
}) {
  const [locale, setLocale] = useState(initialLocale);
  const [contactOpen, setContactOpen] = useState(false);
  const copy = site.locales[locale];
  const ru = locale === "ru";
  const product = kind === "products" && slug ? copy.products.items.find(x => x.id === slug) : undefined;
  const project = kind === "projects" && slug ? copy.cases.items.find(x => x.id === slug) : undefined;
  const productLabel = ru ? "Продукты" : "Products";
  const projectLabel = ru ? "Проекты" : "Projects";
  const relatedProjects = product ? copy.cases.items.filter(x => product.projectIds.includes(x.id)) : [];
  const relatedProducts = project ? copy.products.items.filter(x => x.projectIds.includes(project.id)) : [];

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  function changeLocale(next: LocaleCode) {
    setLocale(next);
    document.cookie = `exon_lang=${next};path=/;max-age=31536000;samesite=lax`;
  }

  return (
    <div className="texture min-h-screen" style={{ ["--texture" as string]: site.brand.texture ? `url("${site.brand.texture}")` : "none" }}>
      <header className="border-b border-line bg-white/90">
        <div className="mx-auto flex min-h-16 max-w-page flex-wrap items-center gap-4 px-5 py-3 md:px-8">
          <a href="/" aria-label={site.brand.logoAlt}><img src={site.brand.logo} alt={site.brand.logoAlt} className="h-8 w-auto" /></a>
          <nav className="ml-auto flex flex-wrap items-center gap-4 text-sm" aria-label={ru ? "Разделы" : "Sections"}>
            <a href="/">{ru ? "Главная" : "Home"}</a>
            <a href="/#practice" className={kind === "products" ? "font-semibold text-cyan-deep" : ""}>{productLabel}</a>
            <a href="/#cases" className={kind === "projects" ? "font-semibold text-cyan-deep" : ""}>{projectLabel}</a>
            <button type="button" onClick={() => setContactOpen(true)}>{ru ? "Контакты" : "Contact"}</button>
            <div className="flex gap-1 rounded-lg border border-line p-0.5">
              {(["ru", "en"] as const).map(code => <button key={code} type="button" aria-pressed={locale === code} onClick={() => changeLocale(code)} className={`rounded px-2 py-1 text-xs uppercase ${locale === code ? "bg-ink text-white" : ""}`}>{code}</button>)}
            </div>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-page px-5 py-12 md:px-8 md:py-20">
        <nav className="mb-8 flex flex-wrap gap-2 text-sm text-muted" aria-label={ru ? "Навигационная цепочка" : "Breadcrumb"}>
          <a href="/">{ru ? "Главная" : "Home"}</a><span aria-hidden="true">/</span>
          {slug && <span>{product?.title || project?.title || "…"}</span>}
        </nav>
        {product && <>
          <p className="m-0 text-xs uppercase tracking-[0.14em] text-cyan-deep">{ru ? "Продукт" : "Product"}</p>
          <h1 className="mb-0 mt-3 font-display text-4xl font-semibold md:text-5xl">{product.title}</h1>
          <p className="mb-0 mt-4 max-w-3xl text-lg leading-relaxed text-muted">{product.summary}</p>
          {product.description && <section className="mt-10"><h2 className="font-display text-2xl font-semibold">{ru ? "О продукте" : "About the product"}</h2>
            <p className="max-w-3xl leading-relaxed text-muted">{product.description}</p></section>}
          {product.points.length > 0 && <section className="mt-10"><h2 className="font-display text-2xl font-semibold">{product.capabilitiesTitle || (ru ? "Возможности" : "Capabilities")}</h2>
            <ul className="grid gap-2 pl-5 text-muted">{product.points.map((point, i) => <li key={i}>{point}</li>)}</ul></section>}
          {product.modules.length > 0 && <section className="mt-10"><h2 className="font-display text-2xl font-semibold">{ru ? "Модули и компоненты" : "Modules and components"}</h2>
            <div className="grid gap-4 md:grid-cols-2">{product.modules.map(x => <article key={x.id} className="rounded-xl border border-line bg-white p-6">
              <h3 className="m-0 font-display text-xl font-semibold">{x.title}</h3><p className="mb-0 mt-3 text-sm leading-relaxed text-muted">{x.text}</p>
              {x.points.length > 0 && <details className="mt-4 text-sm text-muted"><summary className="cursor-pointer font-medium text-cyan-deep">{ru ? "Возможности модуля" : "Module capabilities"}</summary>
                <ul className="grid gap-2 pl-5">{x.points.map((point, i) => <li key={i}>{point}</li>)}</ul></details>}
            </article>)}</div></section>}
          {relatedProjects.length > 0 && <section className="mt-10"><h2 className="font-display text-2xl font-semibold">{ru ? "Примеры внедрения" : "Related projects"}</h2>
            <div className="grid gap-3">{relatedProjects.map(x => <a key={x.id} className="rounded-lg border border-line bg-white p-4 text-cyan-deep" href={`/${encodeURIComponent(x.id)}`}>{x.client} · {x.title} →</a>)}</div></section>}
        </>}
        {project && <>
          <p className="m-0 text-xs uppercase tracking-[0.14em] text-cyan-deep">{project.client}</p>
          <h1 className="mb-0 mt-3 font-display text-4xl font-semibold md:text-5xl">{project.title}</h1>
          <p className="mb-0 mt-4 max-w-3xl text-lg leading-relaxed text-muted">{project.summary}</p>
          {project.task && <section className="mt-10"><h2 className="font-display text-2xl font-semibold">{ru ? "Задача" : "Challenge"}</h2><p className="max-w-3xl text-muted">{project.task}</p></section>}
          {project.points.length > 0 && <section className="mt-10"><h2 className="font-display text-2xl font-semibold">{ru ? "Выполненные работы" : "Work delivered"}</h2>
            <ul className="grid gap-2 pl-5 text-muted">{project.points.map((point, i) => <li key={i}>{point}</li>)}</ul></section>}
          {project.result && <section className="mt-10"><h2 className="font-display text-2xl font-semibold">{ru ? "Результат" : "Result"}</h2><p className="max-w-3xl text-muted">{project.result}</p></section>}
          {project.technologies.length > 0 && <section className="mt-10"><h2 className="font-display text-2xl font-semibold">{ru ? "Технологии" : "Technologies"}</h2>
            <ul className="flex list-none flex-wrap gap-2 p-0">{project.technologies.map((tech, i) => <li key={i} className="rounded-full border border-line bg-white px-3 py-1.5 text-sm">{tech}</li>)}</ul></section>}
          {project.metric && <p className="mt-8 rounded-xl border border-line bg-white p-5"><strong className="font-mono text-xl">{project.metric}</strong> {project.metricLabel}</p>}
          {relatedProducts.length > 0 && <section className="mt-10"><h2 className="font-display text-2xl font-semibold">{productLabel}</h2>
            <div className="grid gap-3">{relatedProducts.map(x => <a key={x.id} className="rounded-lg border border-line bg-white p-4 text-cyan-deep" href={`/${encodeURIComponent(x.id)}`}>{x.title} →</a>)}</div></section>}
        </>}
        {slug && !product && !project && <p className="text-muted">{ru ? "Описание на этом языке пока недоступно." : "This description is not yet available in this language."}</p>}
        {slug && <div className="mt-10 flex flex-wrap gap-4">
          <a href={kind === "products" ? "/#practice" : "/#cases"} className="rounded-lg border border-line bg-white px-4 py-2 text-sm">
            {kind === "products" ? (ru ? "Продукты" : "Products") : (ru ? "Проекты" : "Projects")}
          </a>
          <button type="button" onClick={() => setContactOpen(true)} className="rounded-lg bg-cyan-btn px-4 py-2 text-sm font-semibold text-white">{ru ? "Обсудить проект" : "Discuss a project"}</button>
        </div>}
      </main>
      {contactOpen && <ContactDialog copy={copy} locale={locale} onClose={() => setContactOpen(false)} />}
    </div>
  );
}
