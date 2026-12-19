import type { ReactNode } from "react";
import type { Account, Card } from "../lib/data";
import { money, renewalNote } from "../lib/data";
import { PixelCoinScene, PixelPhoneMini, PixelPiggyBroken, PixelWalletMini } from "./PixelArt";

function Row({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5 py-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-page">{icon}</span>
      <span className="flex-1 text-[14.5px] text-ink-soft">{label}</span>
      <span className="text-[15.5px] font-bold tabular-nums">{value}</span>
    </div>
  );
}

/** Экран результата: удачная покупка или нехватка денег */
export default function ResultScreen({ card, account, closing, onClose, onHome, onTopUp }: { card: Card; account: Account; closing: boolean; onClose: () => void; onHome: () => void; onTopUp: () => void }) {
  const ok = card.type === "success";
  const need = card.type === "denied" ? card.need_q ?? 0 : 0;
  return (
    <div role="dialog" aria-modal="true" aria-label={ok ? "Paket aktivdir" : "Vəsait çatmır"}
      className={`chat-dots overlay-in fixed inset-0 z-50 overflow-y-auto transition-opacity duration-200 ${closing ? "opacity-0" : "opacity-100"}`}>
      <div className="flex min-h-full items-center justify-center px-4 py-10">
        <div className="overlay-pop w-full max-w-[400px] text-center">
          <div className="flex justify-center">{ok ? <PixelCoinScene width={172} /> : <PixelPiggyBroken width={168} />}</div>
          <h1 className={`mt-5 text-[23px] font-extrabold tracking-tight ${ok ? "" : "text-err"}`}>{ok ? "Paket aktivdir" : "Vəsait çatmır"}</h1>
          <p className="mx-auto mt-2 max-w-[330px] text-[15.5px] leading-relaxed text-ink-soft">
            {card.type === "success" ? `${card.gb} GB internet ${card.days} gün üçün aktivləşdirildi. Tarifiniz dəyişmədi.`
              : `Paket ${money(need)}, sizdə isə cəmi ${money(account.mobile_q + account.wallet_q)} var. Pul tutulmadı.`}
          </p>
          <div className="mt-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface px-4 text-left">
            <Row icon={<PixelPhoneMini size={14} />} label={ok ? "Mobil balansda qaldı" : "Mobil balans"} value={money(account.mobile_q)} />
            <Row icon={<PixelWalletMini size={14} />} label={ok ? "Pulqabında qaldı" : "Pulqabı"} value={money(account.wallet_q)} />
          </div>
          {!ok && (
            <button type="button" onClick={onTopUp}
              className="mt-6 -mb-3 h-11 w-full rounded-xl border border-line-strong bg-surface text-[15.5px] font-bold transition-colors hover:bg-page">Balansı necə artırım?</button>
          )}
          {card.type === "success" && (
            <p className="mt-3 rounded-xl border border-line bg-surface px-4 py-3 text-left text-[14.5px] leading-relaxed"><b>Növbəti ödəniş.</b> {renewalNote(card)}</p>
          )}
          <button type="button" autoFocus onClick={onClose}
            className="mt-6 h-11 w-full rounded-xl bg-brand text-[15.5px] font-bold text-white transition-all hover:bg-brand-dark active:scale-[.99]">Çata qayıt</button>
          <button type="button" onClick={onHome} className="mt-3 text-[14.5px] font-medium text-ink-soft transition-colors hover:text-accent">Əsas səhifəyə qayıt</button>
        </div>
      </div>
    </div>
  );
}
