import type { Source } from "../lib/data";
import { IconDoc } from "./icons";

/** Источники последнего ответа */
export default function SourcesPanel({ sources }: { sources: Source[] }) {
  return (
    <div className="shrink-0 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-3 text-[14.5px] font-bold">
        <IconDoc size={13} className="text-ink-soft" /> Son cavabın mənbələri
      </div>
      {sources.length === 0 && (
        <p className="px-4 py-3 text-[13.5px] leading-relaxed text-ink-soft">Cavab bilik bazasına əsaslananda bölmələr burada görünür.</p>
      )}
      <div className="divide-y divide-line px-4">
        {sources.map((s) => (
          <details key={s.id} className="py-2.5">
            <summary className="cursor-pointer text-[14px] font-semibold">
              <span className="mr-1.5 rounded border border-line bg-page px-1.5 py-px font-mono text-[12.5px] text-accent">{s.id}</span>
              {s.title}
            </summary>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{s.text}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
