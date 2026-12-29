import type { Layer } from "@/lib/types";

export function DataFlow({ layers, caption }: { layers: Layer[]; caption: string }) {
  return (
    <figure className="m-0">
      <figcaption className="sr-only">{caption}</figcaption>
      <ol className="relative m-0 list-none p-0">
        <span
          className="absolute bottom-6 left-[1.15rem] top-6 w-px bg-gradient-to-b from-white/10 via-cyan to-white/10"
          aria-hidden
        />
        {layers.map((layer) => (
          <li key={layer.id} className="relative grid grid-cols-[2.3rem_1fr] items-start gap-4 py-3">
            <span className="relative z-[1] mt-1 flex h-9 w-9 items-center justify-center rounded-full border border-cyan/50 bg-navy font-mono text-[10px] tracking-wider text-cyan">
              {layer.index}
            </span>
            <div className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3">
              <p className="m-0 font-display text-base font-semibold text-white">{layer.title}</p>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
