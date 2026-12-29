"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CardSection, LocaleCode, LocaleContent, Partner, SiteDocument, Solution } from "@/lib/types";
import { safeWebsite } from "@/lib/website";
import { DataFlow } from "./DataFlow";
import { SolutionIcon } from "./Icons";
import { Reveal } from "./Reveal";
import { ContactForm } from "./ContactForm";
import { ContactDialog } from "./ContactDialog";
import { ApproachSteps } from "./ApproachSteps";

const NAV = [
  ["contours", "contours"],
  ["practice", "practice"],
  ["cases", "cases"],
  ["about", "about"],
] as const;

export function HomePage({ site, initialLocale, initialProductsExpanded = false }: { site: SiteDocument; initialLocale: LocaleCode; initialProductsExpanded?: boolean }) {
  const [locale, setLocale] = useState<LocaleCode>(initialLocale);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [solution, setSolution] = useState<{ item: Solution; closeLabel: string } | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const copy = site.locales[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("products") !== "all") return;
    url.searchParams.delete("products");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function choose(next: LocaleCode) {
    setLocale(next);
    document.cookie = `exon_lang=${next};path=/;max-age=31536000;samesite=lax`;
  }

  const lightHeader = scrolled || open;

  return (
    <div
      className="texture min-h-screen"
      style={{ ["--texture" as string]: site.brand.texture ? `url("${site.brand.texture}")` : "none" }}
    >
      <a className="skip" href="#main">
        {locale === "ru" ? "К содержанию" : "Skip to content"}
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,color] duration-200 ${
          lightHeader ? "bg-white/85 text-ink shadow-[0_1px_0_rgba(16,22,31,0.08)] backdrop-blur-md" : "text-white"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-page items-center gap-6 px-5 md:px-8">
          <a href="#top" className="shrink-0" aria-label={site.brand.logoAlt}>
            <img src={site.brand.logo} alt={site.brand.logoAlt} className="h-7 w-auto md:h-8" />
          </a>
          <nav className="ml-auto hidden items-center gap-6 text-sm lg:flex" aria-label={locale === "ru" ? "Разделы" : "Sections"}>
            {NAV.map(([id, key]) => (
              <a key={id} href={sectionHref(id)} className="opacity-80 transition-opacity duration-200 hover:opacity-100">
                {copy.nav[key]}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <LangSwitch locale={locale} onChange={choose} light={lightHeader} />
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className={`hidden rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-200 sm:inline-flex ${
                lightHeader ? "bg-cyan-btn text-white hover:bg-[#006992]" : "bg-cyan text-navy hover:bg-[#27c0f6]"
              }`}
            >
              {copy.nav.cta}
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center rounded-lg border border-current/20 px-3 text-sm lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? copy.nav.close : copy.nav.menu}
            </button>
          </div>
        </div>
        {open && (
          <div id="mobile-nav" className="border-t border-line bg-white px-5 py-4 text-ink lg:hidden">
            <nav className="grid gap-1" aria-label={locale === "ru" ? "Разделы" : "Sections"}>
              {NAV.map(([id, key]) => (
                <a
                  key={id}
                  href={sectionHref(id)}
                  className="rounded-lg px-2 py-2.5 text-base"
                  onClick={() => setOpen(false)}
                >
                  {copy.nav[key]}
                </a>
              ))}
              <button type="button" className="mt-2 rounded-lg bg-cyan-btn px-3 py-2.5 text-center text-white" onClick={() => { setOpen(false); setContactOpen(true); }}>
                {copy.nav.cta}
              </button>
            </nav>
          </div>
        )}
      </header>

      <main id="main">
        <Hero copy={copy} heroImage={site.brand.heroImage} onDiscuss={() => setContactOpen(true)} />
        <Metrics copy={copy} />
        <Cards id="contours" section={copy.contours} onOpen={setSolution} />
        <Approach copy={copy} />
        <ProductHighlights copy={copy} locale={locale} initialExpanded={initialProductsExpanded} />
        <Cases copy={copy} locale={locale} />
        <Stack copy={copy} />
        <About copy={copy} />
      </main>
      <Footer copy={copy} logo={site.brand.logo} logoAlt={site.brand.logoAlt} />
      {contactOpen && <ContactDialog copy={copy} locale={locale} onClose={() => setContactOpen(false)} />}
      {solution && (
        <SolutionDialog
          item={solution.item}
          closeLabel={solution.closeLabel}
          onClose={() => setSolution(null)}
        />
      )}
    </div>
  );
}

function sectionHref(id: string) {
  return `/#${id}`;
}

function ProductHighlights({ copy, locale, initialExpanded }: { copy: LocaleContent; locale: LocaleCode; initialExpanded: boolean }) {
  const [expanded, setExpanded] = useState(initialExpanded);
  return (
    <section id="practice" className="scroll-mt-20">
      <div className="mx-auto max-w-page px-5 py-10 md:px-8 md:py-14">
        <Reveal>
          <SectionHeading kicker={copy.products.kicker} title={copy.products.title} lead={copy.products.lead} />
          <div id="home-product-list" className="mt-10 grid gap-4 md:grid-cols-3">
            {(expanded ? copy.products.items : copy.products.items.slice(0, 3)).map((product) => (
              <a key={product.id} href={`/${encodeURIComponent(product.id)}`} className="flex flex-col rounded-xl border border-line bg-white p-6 shadow-card transition hover:border-cyan/60">
                <h3 className="m-0 font-display text-xl font-semibold">{product.title}</h3>
                <p className="mb-0 mt-3 flex-1 text-sm leading-relaxed text-muted">{product.summary}</p>
                <span className="mt-5 text-sm font-medium text-cyan-deep">{locale === "ru" ? "О продукте →" : "View product →"}</span>
              </a>
            ))}
          </div>
          {copy.products.items.length > 3 && <button type="button" aria-expanded={expanded} aria-controls="home-product-list" onClick={() => setExpanded(value => !value)}
            className="mt-6 inline-flex rounded-lg bg-cyan-btn px-4 py-2.5 text-sm font-semibold text-white">
            {expanded ? (locale === "ru" ? "Свернуть" : "Show less") : (locale === "ru" ? "Все продукты" : "All products")}
          </button>}
        </Reveal>
      </div>
    </section>
  );
}

function LangSwitch({
  locale,
  onChange,
  light,
}: {
  locale: LocaleCode;
  onChange: (locale: LocaleCode) => void;
  light: boolean;
}) {
  return (
    <div className={`flex rounded-lg border p-0.5 text-xs font-medium ${light ? "border-line" : "border-white/25"}`} role="group" aria-label="Language">
      {(["ru", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={locale === code}
          onClick={() => onChange(code)}
          className={`rounded-md px-2 py-1 uppercase tracking-wide ${
            locale === code ? (light ? "bg-ink text-white" : "bg-white text-navy") : "text-current/70"
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );
}

function Hero({ copy, heroImage, onDiscuss }: { copy: LocaleContent; heroImage: string; onDiscuss: () => void }) {
  return (
    <section
      id="top"
      className="hero-surface text-white"
      style={{ ["--hero-image" as string]: heroImage ? `url("${heroImage}")` : "none" }}
    >
      <div className="mx-auto grid max-w-page items-center gap-12 px-5 pb-10 pt-28 md:px-8 md:pb-12 md:pt-32 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:pt-36">
        <div>
          <p className="m-0 text-xs font-medium uppercase tracking-[0.16em] text-cyan">{copy.hero.eyebrow}</p>
          <h1 className="m-0 mt-4 font-display text-[2.75rem] font-semibold leading-[1.05] tracking-[-0.03em] md:text-6xl">
            {copy.hero.titleLine1}
            <br />
            {copy.hero.titleLine2}
          </h1>
          <p className="mb-0 mt-6 max-w-xl text-lg leading-relaxed text-white/75">{copy.hero.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={onDiscuss} className="rounded-lg bg-cyan px-5 py-3 text-sm font-semibold text-navy transition-colors duration-200 hover:bg-[#27c0f6]">
              {copy.hero.primaryCta}
            </button>
            <a
              href="#contours"
              className="rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:border-white"
            >
              {copy.hero.secondaryCta}
            </a>
          </div>
        </div>
        <DataFlow layers={copy.hero.flow} caption={copy.hero.titleLine2} />
      </div>
    </section>
  );
}

function Metrics({ copy }: { copy: LocaleContent }) {
  const container = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const [horizontal, setHorizontal] = useState(true);
  const rowGap = "gap-[clamp(1rem,3vw,2.5rem)]";
  const valueStyle = "font-mono text-[clamp(1.5rem,3.2vw,2.25rem)] font-medium tracking-tight text-ink";

  useEffect(() => {
    const outer = container.current;
    const probe = measure.current;
    if (!outer || !probe) return;
    const update = () => setHorizontal(probe.getBoundingClientRect().width <= outer.clientWidth + 1);
    update();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(outer);
    observer?.observe(probe);
    window.addEventListener("resize", update);
    return () => { observer?.disconnect(); window.removeEventListener("resize", update); };
  }, [copy.metrics]);

  return (
    <section aria-label={copy.metrics.map((item) => item.label).join(", ")} className="border-b border-line bg-white/80">
      <div className="mx-auto max-w-page px-5 py-5 md:px-8">
        <div ref={container} className="relative">
          <div aria-hidden="true" className="pointer-events-none invisible absolute inset-0 overflow-hidden">
            <div ref={measure} className={`flex w-max ${rowGap}`}>
              {copy.metrics.map(item => <div key={item.id} className="w-max max-w-[16rem] shrink-0">
                <p className={`m-0 whitespace-nowrap ${valueStyle}`}>{item.value}</p>
                <p className="mb-0 mt-2 max-w-[16rem] text-sm leading-snug text-muted">{item.label}</p>
              </div>)}
            </div>
          </div>
          <div className={horizontal ? `flex items-start ${rowGap}` : "flex flex-col gap-5"}>
            {copy.metrics.map(item => (
              <div key={item.id} className={horizontal ? "min-w-0 flex-[1_1_auto]" : ""}>
                <MetricValue key={item.value} value={item.value} />
                <p className="mb-0 mt-2 max-w-[16rem] text-sm leading-snug text-muted">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricValue({ value }: { value: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const node = ref.current;
    const found = value.match(/^(.*?)(\d+)(.*)$/);
    if (!node || !found) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = Number(found[2]);
    if (reduced || Number.isNaN(target)) {
      setShown(value);
      return;
    }
    let frame = 0;
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / 400);
      const eased = 1 - (1 - t) * (1 - t);
      setShown(`${found[1]}${Math.round(target * eased)}${found[3]}`);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      frame = requestAnimationFrame(step);
      observer.disconnect();
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <p ref={ref} className="m-0 whitespace-nowrap font-mono text-[clamp(1.5rem,3.2vw,2.25rem)] font-medium tracking-tight text-ink">
      {shown}
    </p>
  );
}

function Cards({
  id,
  section,
  onOpen,
  tone = "paper",
}: {
  id: string;
  section: CardSection;
  onOpen: (value: { item: Solution; closeLabel: string }) => void;
  tone?: "paper" | "white";
}) {
  const shell = tone === "white" ? "border-y border-line bg-white/80" : "";
  return (
    <section id={id} className={`scroll-mt-20 ${shell}`}>
      <div className="mx-auto max-w-page px-5 py-10 md:px-8 md:py-14">
        <Reveal>
          <SectionHeading kicker={section.kicker} title={section.title} lead={section.lead} />
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {section.items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-xl border border-line bg-white p-6 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-cyan/60"
              >
                <SolutionIcon id={item.id} className="h-7 w-7 text-steel" />
                <h3 className="mb-0 mt-5 font-display text-xl font-semibold">{item.title}</h3>
                <p className="mb-0 mt-3 flex-1 text-sm leading-relaxed text-muted">{item.summary}</p>
                <button type="button" onClick={() => onOpen({ item, closeLabel: section.close })} className="mt-5 self-start text-sm font-medium text-cyan-deep">
                  {section.open}
                </button>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Stack({ copy }: { copy: LocaleContent }) {
  return (
    <section id="stack" className="scroll-mt-20">
      <div className="mx-auto max-w-page px-5 py-10 md:px-8 md:py-14">
        <Reveal>
          <SectionHeading kicker={copy.stack.kicker} title={copy.stack.title} lead={copy.stack.lead} />
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="m-0 font-display text-lg font-semibold">{copy.stack.currentTitle}</h3>
              <ul className="mb-0 mt-4 flex list-none flex-wrap gap-2 p-0">
                {copy.stack.current.map((item) => (
                  <li key={item} className="rounded-full border border-line bg-white px-3 py-1.5 font-mono text-xs text-steel">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="m-0 font-display text-lg font-semibold">{copy.stack.openTitle}</h3>
              <ul className="mb-0 mt-4 flex list-none flex-wrap gap-2 p-0">
                {copy.stack.openStack.map((item) => (
                  <li key={item} className="rounded-full border border-cyan/40 bg-white px-3 py-1.5 font-mono text-xs text-cyan-deep">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mb-0 mt-8 max-w-3xl text-sm leading-relaxed text-muted">{copy.stack.note}</p>
        </Reveal>
      </div>
    </section>
  );
}

function Approach({ copy }: { copy: LocaleContent }) {
  return (
    <section id="approach" className="scroll-mt-20 border-y border-line bg-white/80">
      <div className="mx-auto max-w-page px-5 py-10 md:px-8 md:py-14">
        <Reveal>
          <SectionHeading kicker={copy.approach.kicker} title={copy.approach.title} lead={copy.approach.lead} />
          <ApproachSteps items={copy.approach.items} label={copy.approach.title} />
        </Reveal>
      </div>
    </section>
  );
}

function Cases({ copy, locale }: { copy: LocaleContent; locale: LocaleCode }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section id="cases" className="scroll-mt-20 border-y border-line bg-white/80">
      <div className="mx-auto max-w-page px-5 py-10 md:px-8 md:py-14">
        <Reveal>
          <SectionHeading kicker={copy.cases.kicker} title={copy.cases.title} lead={copy.cases.lead} />
          <div id="home-project-list" className="mt-10 grid gap-4 lg:grid-cols-3">
            {(expanded ? copy.cases.items : copy.cases.items.slice(0, 3)).map((item) => (
              <article key={item.id} className="flex flex-col rounded-xl border border-line bg-paper p-6">
                {item.image ? (
                  <div className={`mb-5 flex h-[115px] w-full items-center justify-center overflow-hidden rounded-lg bg-white ${item.image.startsWith("/brand/") || item.image.endsWith(".svg") ? "px-[14%] py-3" : ""}`}>
                    <img src={item.image} alt="" className={`h-full w-full mix-blend-multiply brightness-[1.04] ${item.image.startsWith("/brand/") || item.image.endsWith(".svg") ? "object-contain" : "object-cover"} ${item.id === "bgpb" ? "opacity-80" : ""}`} />
                  </div>
                ) : (
                  <div className="mb-5 flex h-16 items-end">
                    <p className="m-0 font-mono text-3xl font-medium tracking-tight text-ink">{item.metric}</p>
                  </div>
                )}
                <p className="m-0 text-xs font-medium uppercase tracking-[0.14em] text-cyan-deep">{item.client}</p>
                <h3 className="mb-0 mt-2 font-display text-xl font-semibold">{item.title}</h3>
                <p className="mb-0 mt-3 text-sm leading-relaxed text-muted">{item.summary}</p>
                <div className="flex-1" />
                <a href={`/${encodeURIComponent(item.id)}`} className="mt-4 self-start text-sm font-medium text-cyan-deep">{locale === "ru" ? "О проекте →" : "View project →"}</a>
              </article>
            ))}
          </div>
          {copy.cases.items.length > 3 && <button type="button" aria-expanded={expanded} aria-controls="home-project-list" onClick={() => setExpanded(value => !value)}
            className="mt-6 inline-flex rounded-lg bg-cyan-btn px-4 py-2.5 text-sm font-semibold text-white">
            {expanded ? (locale === "ru" ? "Свернуть" : "Show less") : (locale === "ru" ? "Все проекты" : "All projects")}
          </button>}
        </Reveal>
      </div>
    </section>
  );
}

function About({ copy }: { copy: LocaleContent }) {
  return (
    <section id="about" className="scroll-mt-20 border-t border-line bg-white/80">
      <div className="mx-auto max-w-page px-5 pt-10 md:px-8 md:pt-14">
        <SectionHeading kicker={copy.about.kicker} title={copy.about.title} lead={copy.about.text} />
        <div className="mt-4 grid max-w-3xl gap-3 text-base leading-relaxed text-muted">
          {copy.about.details.map((paragraph, index) => <p key={index} className="m-0">{paragraph}</p>)}
        </div>
      </div>
      <div className="mx-auto max-w-page px-5 py-10 md:px-8 md:py-14">
        {copy.cases.partners.length > 0 && <>
          <h3 className="m-0 font-display text-2xl font-semibold">{copy.cases.partnersTitle}</h3>
          <p className="mb-0 mt-3 max-w-3xl text-sm leading-relaxed text-muted">{copy.cases.partnersLead}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {copy.cases.partners.map(partner => <PartnerCard key={partner.id} partner={partner} />)}
          </div>
        </>}
      </div>
      <Contact copy={copy} />
    </section>
  );
}

function PartnerCard({ partner }: { partner: Partner }) {
  const website = safeWebsite(partner.website);
  const content = <>
    {partner.image && <div className="flex h-[51px] items-center justify-center">
      <img src={partner.image} alt="" className="max-h-[45px] w-full object-contain" />
    </div>}
    <h4 className={`mb-0 font-display font-semibold ${partner.image ? "mt-4 text-base" : "mt-3 text-lg"}`}>{partner.name}{website && <span aria-hidden="true" className="ml-1 text-cyan-deep">↗</span>}</h4>
    <p className="mb-0 mt-2 text-sm leading-relaxed text-muted">{partner.text}</p>
  </>;
  const shell = "rounded-xl border border-line bg-white p-5 text-center";
  return website
    ? <a href={website} target="_blank" rel="noopener noreferrer" className={`${shell} transition hover:border-cyan/60 hover:shadow-card`}>{content}</a>
    : <article className={shell}>{content}</article>;
}

function Contact({ copy }: { copy: LocaleContent }) {
  const channels = [
    [copy.contact.emailLabel, copy.contact.emailValue, copy.contact.emailValue ? `mailto:${copy.contact.emailValue}` : ""],
    [copy.contact.phoneLabel, copy.contact.phoneValue, copy.contact.phoneValue ? `tel:${copy.contact.phoneValue.replace(/\s/g, "")}` : ""],
    [copy.contact.telegramLabel, copy.contact.telegramValue, copy.contact.telegramValue],
    [copy.contact.officeLabel, copy.contact.officeValue, ""],
  ].filter(([, value]) => value);

  return (
    <section id="contact" className="scroll-mt-20 border-t border-line bg-paper/80">
      <div className="mx-auto grid max-w-page gap-12 px-5 py-10 md:px-8 md:py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.7fr)]">
        <div>
          <h3 className="m-0 font-display text-2xl font-semibold">{copy.contact.title}</h3>
          <p className="mb-0 mt-3 max-w-3xl text-sm leading-relaxed text-muted">{copy.contact.lead}</p>
          <ContactForm copy={copy} />
        </div>
        <aside className="h-fit rounded-xl bg-paper p-6">
          <h2 className="m-0 font-display text-xl font-semibold">{copy.contact.sideTitle}</h2>
          <dl className="mb-0 mt-5 grid gap-4">
            {channels.map(([label, value, href]) => (
              <div key={label}>
                <dt className="text-xs uppercase tracking-[0.14em] text-steel">{label}</dt>
                <dd className="m-0 mt-1 text-sm">
                  {href ? (
                    <a href={href} className="text-cyan-deep">
                      {value}
                    </a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  );
}

function Footer({ copy, logo, logoAlt }: { copy: LocaleContent; logo: string; logoAlt: string }) {
  const socials = [
    [copy.footer.linkedinLabel, copy.footer.linkedin],
    [copy.footer.telegramLabel, copy.footer.telegram],
    [copy.footer.githubLabel, copy.footer.github],
  ].filter(([, href]) => href);

  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto flex max-w-page flex-col gap-8 px-5 py-6 md:px-8 md:flex-row md:items-start md:justify-between">
        <div>
          <img src={logo} alt={logoAlt} className="h-7 w-auto" />
          <p className="mb-0 mt-4 max-w-sm text-sm leading-relaxed text-white/70">{copy.footer.note}</p>
        </div>
        <div className="text-sm">
          <a href="/privacy" className="text-white/80 hover:text-white">
            {copy.footer.privacy}
          </a>
          {socials.length > 0 && (
            <ul className="mb-0 mt-4 flex list-none gap-4 p-0">
              {socials.map(([label, href]) => (
                <li key={label}>
                  <a href={href} className="text-white/80 hover:text-white">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p className="mb-0 mt-6 text-white/60">{copy.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}

function SectionHeading({ kicker, title, lead }: { kicker: string; title: string; lead?: string }) {
  return (
    <div className="max-w-3xl">
      <p className="m-0 text-xs font-medium uppercase tracking-[0.14em] text-cyan-deep">{kicker}</p>
      <h2 className="mb-0 mt-3 font-display text-3xl font-semibold tracking-[-0.03em] md:text-4xl">{title}</h2>
      {lead && <p className="mb-0 mt-4 text-base leading-relaxed text-muted">{lead}</p>}
    </div>
  );
}

function SolutionDialog({ item, closeLabel, onClose }: { item: Solution; closeLabel: string; onClose: () => void }) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="presentation">
      <button type="button" className="absolute inset-0 bg-navy/60" aria-label={closeLabel} onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[85vh] w-full max-w-lg overflow-auto rounded-xl bg-white p-6 shadow-card sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="m-0 font-display text-2xl font-semibold">
            {item.title}
          </h2>
          <button ref={closeRef} type="button" onClick={onClose} className="rounded-lg border border-line px-3 py-1.5 text-sm">
            {closeLabel}
          </button>
        </div>
        <p className="mb-0 mt-4 text-sm leading-relaxed text-muted">{item.summary}</p>
        <ul className="mb-0 mt-5 grid gap-2 pl-4 text-sm leading-relaxed">
          {item.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
