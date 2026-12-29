"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { fieldLabels, sectionOrder } from "@/lib/editorLabels";
import type { LocaleCode, SiteDocument } from "@/lib/types";
import { safeWebsite } from "@/lib/website";

type Path = Array<string | number>;
const ProjectOptions = createContext<Array<{ id: string; title: string; client: string }>>([]);

const LONG = new Set([
  "description",
  "lead",
  "text",
  "summary",
  "loaderText",
  "note",
  "success",
  "message",
]);

export function ContentEditor() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [doc, setDoc] = useState<SiteDocument | null>(null);
  const [saved, setSaved] = useState("");
  const [locale, setLocale] = useState<LocaleCode>("ru");
  const [status, setStatus] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    fetch("/api/auth")
      .then((res) => res.json())
      .then((data: { ok: boolean }) => {
        setAuthed(data.ok);
        setReady(true);
        if (data.ok) return load();
      })
      .catch(() => setReady(true));
  }, []);

  useEffect(() => {
    const onLeave = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  async function load() {
    const res = await fetch("/api/content");
    const data = (await res.json()) as SiteDocument;
    setDoc(data);
    setSaved(JSON.stringify(data));
    setDirty(false);
  }

  function update(path: Path, value: unknown) {
    setDoc((current) => {
      if (!current) return current;
      let next = setIn(current, path, value) as SiteDocument;
      if (path.length === 6 && path[0] === "locales" && (path[1] === "ru" || path[1] === "en") &&
        path[2] === "cases" && path[3] === "partners" && typeof path[4] === "number" && path[5] === "website") {
        const source = current.locales[path[1]].cases.partners[path[4]];
        const other = path[1] === "ru" ? "en" : "ru";
        const index = next.locales[other].cases.partners.findIndex(partner => partner.id === source?.id);
        if (index >= 0) next = setIn(next, ["locales", other, "cases", "partners", index, "website"], value) as SiteDocument;
      }
      return next;
    });
    setDirty(true);
    setStatus("");
  }

  async function save() {
    if (!doc) return;
    setStatus("Сохраняем…");
    const res = await fetch("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doc),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as { error?: string } | null;
      setStatus(err?.error || "Не удалось сохранить");
      return;
    }
    setSaved(JSON.stringify(doc));
    setDirty(false);
    setStatus("Сохранено. Обновите сайт, чтобы увидеть текст.");
  }

  async function restore() {
    if (!window.confirm("Вернуть исходную редакцию? Текущие правки на сайте будут заменены.")) return;
    const res = await fetch("/api/content/restore", { method: "POST" });
    if (!res.ok) {
      setStatus("Не удалось восстановить");
      return;
    }
    const data = (await res.json()) as SiteDocument;
    setDoc(data);
    setSaved(JSON.stringify(data));
    setDirty(false);
    setStatus("Возвращена исходная редакция.");
  }

  async function logout() {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthed(false);
    setDoc(null);
  }

  const sections = useMemo(() => {
    if (!doc) return [];
    return sectionOrder.filter((key) => key in doc.locales[locale]);
  }, [doc, locale]);

  if (!ready) {
    return <p className="px-6 py-10 text-sm text-muted">Загрузка…</p>;
  }

  if (!authed) {
    return <Login onSuccess={() => { setAuthed(true); void load(); }} />;
  }

  if (!doc) {
    return <p className="px-6 py-10 text-sm text-muted">Загрузка содержания…</p>;
  }

  return (
    <ProjectOptions.Provider value={doc.locales[locale].cases.items}>
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-3">
          <a href="/" className="mr-2">
            <img src={doc.brand.logo} alt={doc.brand.logoAlt} className="h-6 w-auto" />
          </a>
          <p className="m-0 font-display text-sm font-semibold">Содержание сайта</p>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <a href="/" className="rounded-lg border border-line px-3 py-2 text-sm">
              Открыть сайт
            </a>
            <button type="button" onClick={() => void restore()} className="rounded-lg border border-line px-3 py-2 text-sm">
              Исходная редакция
            </button>
            <button type="button" onClick={() => void logout()} className="rounded-lg border border-line px-3 py-2 text-sm">
              Выйти
            </button>
            <button
              type="button"
              onClick={() => void save()}
              className="rounded-lg bg-cyan-btn px-3 py-2 text-sm font-semibold text-white"
            >
              {dirty ? "Сохранить" : "Сохранено"}
            </button>
          </div>
        </div>
        {status && <p className="mx-auto max-w-6xl px-5 pb-3 text-sm text-muted">{status}</p>}
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="m-0 text-xs uppercase tracking-[0.14em] text-steel">Разделы</p>
          <nav className="mt-3 grid gap-1 text-sm">
            <a href="#sec-notes" className="rounded-md px-2 py-1.5 hover:bg-white">
              Заметки
            </a>
            <a href="#sec-brand" className="rounded-md px-2 py-1.5 hover:bg-white">
              Файлы марки
            </a>
            {sections.map((key) => (
              <a key={key} href={`#sec-${key}`} className="rounded-md px-2 py-1.5 hover:bg-white">
                {fieldLabels[key] || key}
              </a>
            ))}
          </nav>
        </aside>

        <div className="grid gap-8">
          <section id="sec-notes" className="rounded-xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="m-0 font-display text-lg font-semibold">Что проверить до публикации</h2>
            <p className="mb-0 mt-2 text-sm text-muted">
              Эти заметки видны только здесь. На сайте они не показываются.
            </p>
            <div className="mt-4">
              <NodeEditor name="editorNotes" value={doc.editorNotes} path={["editorNotes"]} onChange={update} />
            </div>
          </section>

          <section id="sec-brand" className="rounded-xl border border-line bg-white p-5">
            <h2 className="m-0 font-display text-lg font-semibold">Логотип и фон</h2>
            <div className="mt-4">
              <NodeEditor name="brand" value={doc.brand} path={["brand"]} onChange={update} />
            </div>
          </section>

          <div className="flex gap-2" role="group" aria-label="Язык редакции">
            {(["ru", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={locale === code}
                onClick={() => setLocale(code)}
                className={`rounded-lg px-3 py-2 text-sm font-medium uppercase ${
                  locale === code ? "bg-ink text-white" : "border border-line bg-white"
                }`}
              >
                {code === "ru" ? "Русский" : "English"}
              </button>
            ))}
          </div>

          {sections.map((key) => (
            <section key={key} id={`sec-${key}`} className="scroll-mt-24 rounded-xl border border-line bg-white p-5">
              <h2 className="m-0 font-display text-lg font-semibold">{fieldLabels[key] || key}</h2>
              <div className="mt-4">
                <NodeEditor
                  name={key}
                  value={doc.locales[locale][key as keyof typeof doc.locales.ru]}
                  path={["locales", locale, key]}
                  onChange={update}
                />
              </div>
            </section>
          ))}
          <p className="text-xs text-steel">Контрольная копия: {saved ? "есть" : "нет"}</p>
        </div>
      </div>
    </div>
    </ProjectOptions.Provider>
  );
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setError("Неверный пароль");
      return;
    }
    onSuccess();
  }

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-5">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-xl border border-line bg-white p-6 shadow-card">
        <h1 className="m-0 font-display text-2xl font-semibold">Редактор содержания</h1>
        <p className="mb-0 mt-2 text-sm text-muted">Вход для тех, кто правит тексты и изображения сайта.</p>
        <label className="mt-5 grid gap-1.5 text-sm font-medium">
          Пароль
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-lg border border-line px-3 py-2 font-normal"
            autoFocus
          />
        </label>
        {error && <p className="mb-0 mt-3 text-sm text-red-800">{error}</p>}
        <button type="submit" className="mt-5 rounded-lg bg-cyan-btn px-4 py-2.5 text-sm font-semibold text-white">
          Войти
        </button>
      </form>
    </main>
  );
}

function NodeEditor({
  name,
  value,
  path,
  onChange,
}: {
  name: string;
  value: unknown;
  path: Path;
  onChange: (path: Path, value: unknown) => void;
}) {
  const projects = useContext(ProjectOptions);
  if (name === "projectIds" && Array.isArray(value)) {
    return <div className="grid gap-2 font-normal">
      {projects.map(project => <label key={project.id} className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={value.includes(project.id)} onChange={event =>
          onChange(path, event.target.checked ? [...value, project.id] : value.filter(id => id !== project.id))} />
        <span>{project.client} · {project.title}</span>
      </label>)}
      {!projects.length && <p className="text-sm text-muted">Сначала добавьте проект в раздел проектов.</p>}
    </div>;
  }
  if (typeof value === "string") {
    return <StringEditor name={name} value={value} onChange={(next) => onChange(path, next)} />;
  }

  if (Array.isArray(value)) {
    const strings = value.every((item) => typeof item === "string");
    return (
      <div className="grid gap-3">
        {value.map((item, index) => (
          <div key={`${path.join(".")}-${index}`} className="rounded-lg border border-line p-3">
            <div className="mb-2 flex flex-wrap gap-2">
              <span className="font-mono text-xs text-steel">{index + 1}</span>
              <button type="button" className="text-xs text-cyan-deep" onClick={() => onChange(path, move(value, index, -1))}>
                Выше
              </button>
              <button type="button" className="text-xs text-cyan-deep" onClick={() => onChange(path, move(value, index, 1))}>
                Ниже
              </button>
              <button
                type="button"
                className="text-xs text-red-800"
                onClick={() => onChange(path, value.filter((_, itemIndex) => itemIndex !== index))}
              >
                Удалить
              </button>
            </div>
            {strings ? (
              <StringEditor name={name} value={String(item)} onChange={(next) => onChange([...path, index], next)} />
            ) : (
              <NodeEditor name={name} value={item} path={[...path, index]} onChange={onChange} />
            )}
          </div>
        ))}
        <button
          type="button"
          className="justify-self-start rounded-lg border border-line px-3 py-2 text-sm disabled:opacity-40"
          onClick={() => onChange(path, [...value, value.length ? blankLike(value[value.length - 1]) : emptyItem(name, path)])}
        >
          Добавить
        </button>
      </div>
    );
  }

  if (value && typeof value === "object") {
    return (
      <div className="grid gap-4">
        {Object.entries(value as Record<string, unknown>).map(([key, child]) => (
          <div key={key} className="grid gap-1.5 text-sm font-medium">
            <span>{fieldLabels[key] || key}</span>
            <NodeEditor name={key} value={child} path={[...path, key]} onChange={onChange} />
          </div>
        ))}
      </div>
    );
  }

  return <p className="text-sm text-muted">Это поле нельзя править в форме.</p>;
}

function StringEditor({ name, value, onChange }: { name: string; value: string; onChange: (value: string) => void }) {
  if (name === "website") return <WebsiteEditor value={value} onChange={onChange} />;
  const mediaName = name === "logo" || name === "texture" || name === "heroImage" || name === "image";
  const mediaPath = value.startsWith("/uploads/") || value.startsWith("/brand/");
  if (mediaName || mediaPath) {
    return <MediaField value={value} onChange={onChange} />;
  }
  const long = LONG.has(name) || value.length > 110;
  const className = "w-full rounded-lg border border-line px-3 py-2 font-normal text-ink";
  if (long) {
    return <textarea value={value} rows={value.length > 240 ? 8 : 4} onChange={(event) => onChange(event.target.value)} className={className} />;
  }
  return <input value={value} onChange={(event) => onChange(event.target.value)} className={className} />;
}

function WebsiteEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [touched, setTouched] = useState(false);
  const invalid = touched && Boolean(value.trim()) && !safeWebsite(value);
  return <div className="grid gap-1">
    <input type="url" value={value} placeholder="https://example.com" onBlur={() => setTouched(true)}
      aria-invalid={invalid} onChange={event => onChange(event.target.value)}
      className="w-full rounded-lg border border-line px-3 py-2 font-normal text-ink" />
    {invalid && <span className="text-sm font-normal text-red-800">Укажите полный адрес сайта с https:// или http://.</span>}
  </div>;
}

function MediaField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [error, setError] = useState("");

  async function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/media", { method: "POST", body });
    const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
    if (!res.ok || !data?.url) {
      setError(data?.error || "Не удалось загрузить");
      return;
    }
    onChange(data.url);
  }

  return (
    <div className="grid gap-2">
      {value && (
        <img src={value} alt="" className="max-h-28 w-auto rounded-lg border border-line bg-paper object-contain" />
      )}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-lg border border-line px-3 py-2 font-mono text-xs font-normal" />
      <div className="flex flex-wrap gap-2">
        <label className="cursor-pointer rounded-lg border border-line px-3 py-2 text-sm font-normal">
          Загрузить изображение
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(event) => void onFile(event)} />
        </label>
        {value && (
          <button type="button" className="rounded-lg border border-line px-3 py-2 text-sm font-normal" onClick={() => onChange("")}>
            Убрать
          </button>
        )}
      </div>
      {error && <span className="text-sm font-normal text-red-800">{error}</span>}
    </div>
  );
}

function setIn(source: unknown, path: Path, value: unknown): unknown {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  if (Array.isArray(source)) {
    const copy = source.slice();
    const index = Number(head);
    copy[index] = setIn(copy[index], rest, value);
    return copy;
  }
  if (source && typeof source === "object") {
    const record = source as Record<string, unknown>;
    return { ...record, [String(head)]: setIn(record[String(head)], rest, value) };
  }
  return value;
}

function move<T>(items: T[], index: number, direction: number) {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = items.slice();
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

function blankLike(sample: unknown): unknown {
  if (typeof sample === "string") return "";
  if (typeof sample === "number") return 0;
  if (Array.isArray(sample)) return [];
  if (sample && typeof sample === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(sample)) {
      out[key] = key === "id" ? `id-${Date.now().toString(36)}` : blankLike(child);
    }
    return out;
  }
  return "";
}

function emptyItem(name: string, path: Path): unknown {
  const id = `id-${Date.now().toString(36)}`;
  if (name === "items" && path.includes("products")) return { id, title: "", summary: "", points: [], modules: [], projectIds: [] };
  if (name === "items" && path.includes("cases")) return { id, client: "", title: "", summary: "", task: "", points: [], result: "", technologies: [], metric: "", metricLabel: "", image: "" };
  if (name === "items" && path.includes("contours")) return { id, title: "", summary: "", points: [] };
  if (name === "items" || name === "modules") return { id, title: "", text: "", ...(name === "modules" ? { points: [] } : {}) };
  return "";
}
