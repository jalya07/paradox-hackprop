import type { RefObject } from "react";
import type { Account, Msg, Proof } from "../lib/data";
import { BrandMark, HelpCard, ThemeToggle } from "./Brand";
import { BalanceBox, BalanceChip, FixtureSelect, TariffBadge } from "./BalanceBox";
import ProofBox from "./ProofBox";
import SourcesPanel from "./SourcesPanel";
import ChatThread from "./ChatThread";
import InputBar from "./InputBar";
import Logo from "./Logo";
import { IconArrowLeft } from "./icons";

export default function ChatScreen(p: {
  account: Account; proof: Proof | null; theme: "light" | "dark"; fixture: string; messages: Msg[]; typing: boolean; input: string;
  onFixture: (v: string) => void; onToggleTheme: () => void; onTopUp: () => void; onBack: () => void; onOperator: () => void; onReset: () => void;
  onInputChange: (v: string) => void; onSend: (t: string) => void; scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const back = (
    <button type="button" onClick={p.onBack} aria-label="Əsas səhifəyə qayıt"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-all hover:bg-page active:scale-95">
      <IconArrowLeft size={15} />
    </button>
  );
  const sources = [...p.messages].reverse().find((m) => m.role === "assistant")?.sources ?? [];
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-line bg-surface px-3 py-2.5 lg:hidden">
        {back}
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-white"><Logo size={25} stroke={52} /></span>
        <div className="min-w-0">
          <div className="truncate text-[15.5px] font-bold leading-tight">Doxie AI</div>
          <div className="flex items-center gap-1 text-[12.5px] font-medium text-ink-soft"><span className="h-1.5 w-1.5 rounded-full bg-online" /> Onlayn</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <BalanceChip account={p.account} onTopUp={p.onTopUp} />
          <ThemeToggle theme={p.theme} onToggle={p.onToggleTheme} />
        </div>
      </div>
      <div className="mx-auto flex min-h-0 w-full max-w-[1240px] flex-1 flex-col lg:flex-row lg:gap-5 lg:p-5">
        <aside className="no-scrollbar hidden min-h-0 w-[340px] shrink-0 flex-col gap-4 overflow-y-auto lg:flex">
          <div className="flex items-center gap-2.5 px-1 pt-1">
            {back}
            <BrandMark className="h-9 w-9" />
            <div className="flex flex-col gap-1.5">
              <span className="text-[19px] font-extrabold leading-none tracking-tight">Doxie AI</span>
              <TariffBadge account={p.account} />
            </div>
            <div className="ml-auto"><ThemeToggle theme={p.theme} onToggle={p.onToggleTheme} /></div>
          </div>
          <BalanceBox account={p.account} onTopUp={p.onTopUp} />
          <FixtureSelect value={p.fixture} onChange={p.onFixture} />
          <ProofBox proof={p.proof} />
          <SourcesPanel sources={sources} />
          <HelpCard onAsk={p.onOperator} />
        </aside>
        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col lg:overflow-hidden lg:rounded-xl lg:border lg:border-line lg:bg-surface">
          <div className="hidden items-center justify-between border-b border-line bg-surface px-5 py-3 lg:flex">
            <div>
              <div className="text-[15px] font-bold">Doxie AI, süni intellekt köməkçisi</div>
              <div className="text-[13.5px] text-ink-soft">Adətən bir neçə saniyəyə cavab verir</div>
            </div>
            <span className="flex items-center gap-1.5 rounded-full border border-line bg-page px-2.5 py-1 text-[13px] font-semibold text-ok"><span className="h-1.5 w-1.5 rounded-full bg-online" /> Onlayn</span>
          </div>
          <ChatThread messages={p.messages} typing={p.typing} onSend={p.onSend} onReset={p.onReset} onOperator={p.onOperator} scrollRef={p.scrollRef} />
          <InputBar value={p.input} onChange={p.onInputChange} onSend={p.onSend} busy={p.typing} />
        </main>
      </div>
    </div>
  );
}
