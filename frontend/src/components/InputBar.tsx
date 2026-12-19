import type { FormEvent } from "react";
import { QUICK_REPLIES } from "../lib/data";
import { IconSend } from "./icons";

export default function InputBar({
  value,
  onChange,
  onSend,
  busy,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: (text: string) => void;
  busy: boolean;
}) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSend(value);
  };

  return (
    <div className="border-t border-line bg-surface">
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-3 pt-2.5 sm:px-4">
        {QUICK_REPLIES.map((q) => (
          <button
            key={q}
            type="button"
            disabled={busy}
            onClick={() => onSend(q)}
            className="shrink-0 whitespace-nowrap rounded-full border border-line bg-surface px-3.5 py-1.5 text-[14.5px] font-medium text-accent transition-all hover:border-accent hover:bg-chip active:scale-[.97] disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={submit}
        className="flex items-center gap-2 px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:px-4"
      >
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Mesajınızı yazın..."
          aria-label="Mesaj"
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-field px-3.5 text-[16px] text-ink transition-colors placeholder:text-ink-soft/70 focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
        <button
          type="submit"
          disabled={!value.trim() || busy}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand px-4 text-[14.5px] font-bold text-white transition-all hover:bg-brand-dark active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <IconSend size={14} />
          Göndər
        </button>
      </form>
    </div>
  );
}
