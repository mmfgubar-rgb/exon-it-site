"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { LocaleContent } from "@/lib/types";

export function ApproachSteps({ items, label }: { items: LocaleContent["approach"]["items"]; label: string }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const selected = Math.min(active, items.length - 1);
  const current = items[selected];

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowDown": next = (index + 1) % items.length; break;
      case "ArrowUp": next = (index + items.length - 1) % items.length; break;
      case "Home": next = 0; break;
      case "End": next = items.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  if (!current) return null;
  const number = (index: number) => String(index + 1).padStart(2, "0");

  return <>
    <div className="mt-8 hidden gap-6 md:grid md:grid-cols-[minmax(15rem,0.8fr)_minmax(0,1.2fr)]">
      <div role="tablist" aria-orientation="vertical" aria-label={label} className="grid content-start">
        {items.map((item, index) => <button key={item.id} type="button" role="tab"
          ref={node => { tabs.current[index] = node; }}
          id={`${id}-tab-${index}`} aria-selected={selected === index}
          aria-controls={`${id}-panel`} tabIndex={selected === index ? 0 : -1}
          onMouseEnter={() => setActive(index)} onClick={() => setActive(index)} onKeyDown={event => onTabKey(event, index)}
          className={`flex items-center gap-4 border-l-2 px-4 py-3.5 text-left transition-colors ${selected === index ? "border-cyan bg-paper text-ink" : "border-line text-muted hover:border-cyan/60 hover:text-ink"}`}>
          <span className="font-mono text-xs text-cyan-deep">{number(index)}</span>
          <span className="font-display text-base font-semibold">{item.title}</span>
        </button>)}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${selected}`} tabIndex={0}
        className="rounded-xl border border-line bg-paper p-6 lg:p-8">
        <p className="m-0 font-mono text-sm text-cyan-deep">{number(selected)} / {number(items.length - 1)}</p>
        <h3 className="mb-0 mt-5 font-display text-2xl font-semibold">{current.title}</h3>
        <p className="mb-0 mt-3 max-w-2xl leading-relaxed text-muted">{current.text}</p>
      </div>
    </div>
    <div className="mt-6 border-t border-line md:hidden">
      {items.map((item, index) => <div key={item.id} className="border-b border-line">
        <button type="button" aria-expanded={expanded === index} aria-controls={`${id}-mobile-${index}`}
          onClick={() => setExpanded(expanded === index ? null : index)}
          className="flex w-full items-center gap-3 py-3.5 text-left">
          <span className="font-mono text-xs text-cyan-deep">{number(index)}</span>
          <span className="flex-1 font-display text-base font-semibold">{item.title}</span>
          <span aria-hidden="true" className="text-xl text-cyan-deep">{expanded === index ? "−" : "+"}</span>
        </button>
        <div id={`${id}-mobile-${index}`} hidden={expanded !== index} className="pb-4 pl-9 text-sm leading-relaxed text-muted">{item.text}</div>
      </div>)}
    </div>
  </>;
}
