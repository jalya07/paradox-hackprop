import { IconHeadset, IconMoon, IconSun } from "./icons";
import Logo from "./Logo";

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-[10px] bg-brand text-white ${className}`}
    >
      <Logo size={28} />
    </span>
  );
}

export function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: "light" | "dark";
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={theme === "light" ? "Qaranlıq mövzu" : "İşıqlı mövzu"}
      title="Mövzunu dəyiş"
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-soft transition-all hover:border-line-strong hover:text-ink active:scale-95"
    >
      <span className="relative block h-4 w-4">
        <span
          className={`absolute inset-0 transition-all duration-300 ${
            theme === "light"
              ? "rotate-0 opacity-100"
              : "-rotate-90 scale-50 opacity-0"
          }`}
        >
          <IconMoon size={16} />
        </span>
        <span
          className={`absolute inset-0 transition-all duration-300 ${
            theme === "dark"
              ? "rotate-0 opacity-100"
              : "rotate-90 scale-50 opacity-0"
          }`}
        >
          <IconSun size={16} />
        </span>
      </span>
    </button>
  );
}


export function HelpCard({ onAsk }: { onAsk: () => void }) {
  return (
    <div className="shrink-0 rounded-xl border border-line bg-surface p-4">
      <p className="text-[14.5px] font-bold">Cavab kifayət etmədi?</p>
      <p className="mt-1 text-[13.5px] leading-relaxed text-ink-soft">Söhbəti və hesabın vəziyyətini bir mesaja yığım, operatora göndərin.</p>
      <button type="button" onClick={onAsk}
        className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface text-[14px] font-semibold text-ink transition-colors hover:bg-page">
        <IconHeadset size={14} /> Operatora mesaj hazırla
      </button>
    </div>
  );
}
