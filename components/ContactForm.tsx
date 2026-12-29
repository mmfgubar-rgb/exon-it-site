"use client";

import { useState } from "react";
import type { LocaleContent } from "@/lib/types";

export function ContactForm({ copy, compact = false }: { copy: LocaleContent; compact?: boolean }) {
  const [status, setStatus] = useState<"idle" | "error" | "ok">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const company = String(form.get("company") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const topic = String(form.get("topic") || "").trim();
    const message = String(form.get("message") || "").trim();
    const next: Record<string, string> = {};
    if (name.length < 2) next.name = copy.contact.errorName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = copy.contact.errorEmail;
    if (!topic) next.topic = copy.contact.errorTopic;
    if (message.length < 20) next.message = copy.contact.errorMessage;
    setErrors(next);
    if (Object.keys(next).length) {
      setStatus("error");
      return;
    }
    setPending(true);
    const payload = { name, email, company, phone, topic, message, at: new Date().toISOString() };
    console.log("[exonit] contact", payload);
    window.setTimeout(() => {
      setPending(false);
      setStatus("ok");
      formEl.reset();
    }, 200);
  }

  return (
    <form className={compact ? "contact-form-compact mt-4 grid grid-cols-1 gap-y-2.5" : "mt-8 grid gap-4"} onSubmit={onSubmit} noValidate>
      <Field label={copy.contact.name} name="name" error={errors.name} autoComplete="name" compact={compact} />
      <Field label={copy.contact.email} name="email" type="email" error={errors.email} autoComplete="email" compact={compact} />
      <Field label={copy.contact.company} name="company" autoComplete="organization" compact={compact} />
      <Field label={copy.contact.phone} name="phone" type="tel" autoComplete="tel" compact={compact} />
      <label className="grid gap-1 text-sm font-medium">
        {copy.contact.topic}
        <select name="topic" defaultValue="" aria-invalid={Boolean(errors.topic)} className={`min-w-0 rounded-lg border border-line bg-white px-3 font-normal text-ink ${compact ? "py-1.5" : "py-2.5"}`}>
          <option value="" disabled>{copy.contact.topic}</option>
          {copy.contact.topics.map(topic => <option key={topic} value={topic}>{topic}</option>)}
        </select>
        {errors.topic && <span className="font-normal text-red-800">{errors.topic}</span>}
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {copy.contact.message}
        <textarea name="message" rows={compact ? 3 : 5} aria-invalid={Boolean(errors.message)} className={`min-w-0 rounded-lg border border-line px-3 font-normal text-ink ${compact ? "resize-y py-1.5" : "py-2.5"}`} />
        {errors.message && <span className="font-normal text-red-800">{errors.message}</span>}
      </label>
      <div>
        <button type="submit" disabled={pending} className={`rounded-lg bg-cyan-btn px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#006992] disabled:opacity-60 ${compact ? "py-2" : "py-3"}`}>
          {pending ? copy.contact.sending : copy.contact.submit}
        </button>
      </div>
      {(!compact || status === "ok") && <p role="status" className={`m-0 text-sm text-muted ${compact ? "" : "min-h-6"}`}>{status === "ok" ? copy.contact.success : ""}</p>}
    </form>
  );
}

function Field({ label, name, type = "text", error, autoComplete, compact = false }: {
  label: string; name: string; type?: string; error?: string; autoComplete?: string; compact?: boolean;
}) {
  return (
    <label className={`grid min-w-0 text-sm font-medium ${compact ? "gap-1" : "gap-1.5"}`}>
      {label}
      <input name={name} type={type} autoComplete={autoComplete} aria-invalid={Boolean(error)} className={`min-w-0 rounded-lg border border-line px-3 font-normal text-ink ${compact ? "py-1.5" : "py-2.5"}`} />
      {error && <span className="font-normal text-red-800">{error}</span>}
    </label>
  );
}
