import type { Account } from "../lib/data";
import { BrandMark, ThemeToggle } from "./Brand";
import { BalanceBox, FixtureSelect, TariffBadge } from "./BalanceBox";
import { PixelCoinSingle, PixelDoxie, PixelPiggyMini, PixelSignalMini, PixelWalletMini } from "./PixelArt";
import { IconChevronRight } from "./icons";

const CAPABILITIES = [
  { icon: <PixelWalletMini size={14} />, label: "Balans və pulqabını yoxlamaq", action: "Balansım nə qədərdir?" },
  { icon: <PixelCoinSingle size={14} />, label: "İnternet paketi seçmək və almaq", action: "28 günlük 3 GB paketi al" },
  { icon: <PixelPiggyMini size={14} />, label: "Balansdan niyə pul tutulduğunu tapmaq", action: "Hər gün 35 qəpik silinir, niyə?" },
  { icon: <PixelSignalMini size={14} />, label: "Xətt və rominq problemini həll etmək", action: "Xaricdə şəbəkə yoxdur" },
];

export default function HomeScreen(p: {
  account: Account; theme: "light" | "dark"; fixture: string;
  onFixture: (v: string) => void; onToggleTheme: () => void; onTopUp: () => void; onOpenChat: () => void; onQuickAction: (t: string) => void;
}) {
  return (
    <div className="relative h-full">
    <div className="no-scrollbar h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-[960px] px-4 pb-8 pt-4 lg:pb-28 lg:px-6 lg:pt-8">
        <div className="flex items-center gap-2.5">
          <BrandMark className="h-9 w-9" />
          <div className="flex flex-col gap-1">
            <span className="text-[17px] font-extrabold leading-none tracking-tight">Doxie AI</span>
            <TariffBadge account={p.account} />
          </div>
          <div className="ml-auto"><ThemeToggle theme={p.theme} onToggle={p.onToggleTheme} /></div>
        </div>

        <div className="mt-4 rounded-xl border border-line bg-surface p-4 lg:mt-6 lg:p-5">
          <div className="flex items-center gap-4 lg:gap-6">
            <div className="anim-bob shrink-0"><PixelDoxie width={72} /></div>
            <div className="min-w-0 flex-1 rounded-lg border border-line bg-page px-3.5 py-3 lg:px-4">
              <p className="text-[15.5px] leading-relaxed">
                <span className="font-bold">Salam! Mən Doxie.</span>{" "}
                <span className="text-ink-soft">Paket seçirəm, hesabınızı yoxlayıram və balansdan itən pulun izinə düşürəm.</span>
              </p>
              <button type="button" onClick={p.onOpenChat}
                className="mt-3 h-10 rounded-lg bg-brand px-5 text-[15px] font-bold text-white transition-all hover:bg-brand-dark active:scale-[.98]">
                Çata başla
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 grid items-start gap-3 lg:mt-4 lg:grid-cols-2 lg:gap-4">
          <BalanceBox account={p.account} onTopUp={p.onTopUp} />
          <div className="flex flex-col gap-3 lg:gap-4">
            <div className="overflow-hidden rounded-xl border border-line bg-surface">
              <div className="border-b border-line px-4 py-3 text-[14.5px] font-bold">Doxie nədə kömək edir?</div>
              <div className="divide-y divide-line">
                {CAPABILITIES.map((c) => (
                  <button key={c.label} type="button" onClick={() => p.onQuickAction(c.action)}
                    className="flex w-full items-center gap-2.5 px-4 py-3 text-left transition-colors hover:bg-page">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-page">{c.icon}</span>
                    <span className="flex-1 text-[14.5px] font-medium">{c.label}</span>
                    <IconChevronRight size={14} className="text-ink-soft" />
                  </button>
                ))}
              </div>
            </div>
            <FixtureSelect value={p.fixture} onChange={p.onFixture} />
          </div>
        </div>
        <p className="mt-5 text-center text-[13px] text-ink-soft">Doxie AI Dəstək · PARADOX · HackProp 2026</p>
      </div>
    </div>
    <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 hidden justify-center lg:flex px-4">
      <button type="button" onClick={p.onOpenChat}
        className="pointer-events-auto flex items-center gap-3 rounded-full bg-brand py-2.5 pl-3 pr-6 text-white shadow-[0_10px_28px_rgba(15,23,42,0.22)] transition-all hover:-translate-y-0.5 hover:bg-brand-dark active:scale-[.98]">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-dark"><span className="anim-bob block"><PixelDoxie width={27} /></span></span>
        <span className="text-left">
          <span className="block text-[16px] font-bold leading-tight">Doxie AI ilə çat</span>
          <span className="block text-[13px] font-medium text-white/80">Onlayn, bir neçə saniyəyə cavab</span>
        </span>
      </button>
    </div>
    </div>
  );
}
