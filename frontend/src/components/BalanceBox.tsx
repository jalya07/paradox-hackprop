import type { ReactNode } from "react";
import type { Account } from "../lib/data";
import { FIXTURES, PACKS, TARIFFS, money } from "../lib/data";
import { PixelPhoneMini, PixelPiggyMini, PixelSignalMini, PixelWalletMini } from "./PixelArt";
import { IconPlus } from "./icons";

function Row({ icon, label, value, warn }: { icon: ReactNode; label: string; value: string; warn?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 py-2">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-page">{icon}</span>
      <span className="flex-1 text-[14px] text-ink-soft">{label}</span>
      <span key={value} className={`value-flash px-1 text-[14.5px] font-bold tabular-nums ${warn ? "text-err" : ""}`}>
        {value}
      </span>
    </div>
  );
}

export function BalanceBox({ account, onTopUp }: { account: Account; onTopUp: () => void }) {
  const pack = account.packs.at(-1);
  return (
    <div className="shrink-0 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
        <span className="text-[14.5px] font-bold">Hesab icmalı</span>
        <button type="button" onClick={onTopUp}
          className="flex h-8 items-center gap-1 rounded-lg bg-brand px-2.5 text-[13.5px] font-bold text-white transition-all hover:bg-brand-dark active:scale-95">
          <IconPlus size={11} strokeWidth={2.6} /> Yükləməni hesabla
        </button>
      </div>
      <div className="divide-y divide-line px-4">
        <Row icon={<PixelPiggyMini size={15} />} label="Mobil balans" value={money(account.mobile_q)} />
        <Row icon={<PixelWalletMini size={14} />} label="Pulqabı" value={money(account.wallet_q)} />
        <Row icon={<PixelPhoneMini size={14} />} label="Xətt" warn={account.line_status !== "active"}
          value={account.line_status === "active" ? "Açıq" : "Birtərəfli bağlı"} />
        <Row icon={<PixelSignalMini size={14} />} label="Rominq" value={account.roaming_active ? "Aktiv" : "Söndürülüb"} />
      </div>
      <div className="border-t border-line px-4 py-3">
        <div className="flex items-center justify-between text-[13.5px]">
          <span className="text-ink-soft">Əlavə paket</span>
          <span className="font-semibold text-ink">
            {pack ? `${PACKS[pack.pack_id]} · ${pack.used_pct}% istifadə` : "Yoxdur"}
          </span>
        </div>
        {pack && (
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${pack.used_pct}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}

export function BalanceChip({ account, onTopUp }: { account: Account; onTopUp: () => void }) {
  return (
    <button type="button" onClick={onTopUp} aria-label="Yükləməni hesabla" className="flex items-center gap-1.5 rounded-lg border border-line bg-page px-2 py-1.5 text-[13.5px] font-bold tabular-nums">
      <PixelPiggyMini size={13} />
      <span key={account.mobile_q} className="value-flash">{money(account.mobile_q)}</span>
      <PixelWalletMini size={12} />
      <span key={`w${account.wallet_q}`} className="value-flash">{money(account.wallet_q)}</span>
      <IconPlus size={12} strokeWidth={2.6} className="text-accent" />
    </button>
  );
}

export function TariffBadge({ account }: { account: Account }) {
  return (
    <span className="self-start rounded-full border border-line bg-page px-2 py-0.5 text-[12.5px] font-medium text-ink-soft">
      Tarif: {TARIFFS[account.tariff] ?? account.tariff}
    </span>
  );
}

/** Выбор тестового счёта для показа жюри */
export function FixtureSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="block shrink-0 rounded-xl border border-line bg-surface px-4 py-3 text-[13.5px] text-ink-soft">
      Sınaq hesabı
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 block h-9 w-full rounded-lg border border-line-strong bg-field px-2 text-[14.5px] font-semibold text-ink">
        {Object.entries(FIXTURES).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
      </select>
    </label>
  );
}
