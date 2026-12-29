"use client";

import { useEffect, useId, useRef } from "react";
import type { LocaleCode, LocaleContent } from "@/lib/types";
import { ContactForm } from "./ContactForm";

export function ContactDialog({ copy, locale, onClose }: { copy: LocaleContent; locale: LocaleCode; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} aria-describedby={descriptionId}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}
      className="contact-dialog m-auto max-h-[calc(100dvh_-_1rem)] w-[calc(100%_-_1rem)] max-w-lg overflow-y-auto rounded-xl border border-line bg-white p-4 text-ink shadow-card backdrop:bg-navy/60 sm:w-[calc(100%_-_2rem)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="m-0 font-display text-2xl font-semibold">{copy.contact.title}</h2>
        <button type="button" onClick={onClose} className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm">
          {locale === "ru" ? "Закрыть" : "Close"}
        </button>
      </div>
      <p id={descriptionId} className="contact-dialog-description mb-0 mt-2 text-sm leading-relaxed text-muted">{copy.contact.lead}</p>
      <ContactForm copy={copy} compact />
    </dialog>
  );
}
