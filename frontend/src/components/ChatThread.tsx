import { useState } from "react";
import type { ReactNode, RefObject } from "react";
import type { Card, Msg, Source } from "../lib/data";
import { money, renewalNote } from "../lib/data";
import Logo from "./Logo";
import { PawPrint } from "./PixelArt";
import { IconCheckCircle, IconDoc, IconReceipt, IconRefresh, IconWallet, IconWifi, IconXCircle } from "./icons";

function Avatar() {
  return (
    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand text-white"><Logo size={23} stroke={54} /></div>
  );
}

function SourcesBlock({ sources }: { sources: Source[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const shown = sources.find((s) => s.id === open);
  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-1.5">
        {sources.map((s) => (
          <button key={s.id} type="button" title={s.title} aria-expanded={open === s.id}
            onClick={() => setOpen(open === s.id ? null : s.id)}
            className={`flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[13px] font-bold transition-colors ${
              open === s.id ? "border-accent bg-chip text-accent" : "border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink"}`}>
            <IconDoc size={11} /> {s.id}
          </button>
        ))}
      </div>
      {shown && (
        <div className="msg-in mt-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-[14px] leading-relaxed">
          <b>{shown.title}</b>
          <p className="mt-0.5 text-ink-soft">{shown.text}</p>
        </div>
      )}
    </div>
  );
}

const box = "mt-2 w-full max-w-[440px] overflow-hidden rounded-xl border border-line bg-surface";

function PayRow({ color, label, value }: { color?: string; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-0.5 text-[14.5px]">
      <span className="flex items-center gap-2 text-ink-soft">
        {color && <i className="h-2.5 w-2.5 rounded-[2px]" style={{ background: color }} />}{label}
      </span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}

const BALANCE = "var(--t-accent)", WALLET = "#d97706";

function OfferCard({ c, state, onSend }: { c: Extract<Card, { type: "offer" }>; state: Msg["offerState"]; onSend: (t: string) => void }) {
  const note = (cls: string, icon: ReactNode, text: string) => (
    <div className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-[14px] font-semibold ${cls}`}>{icon}{text}</div>
  );
  return (
    <div className={box}>
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5">
        <div>
          <div className="text-[17px] font-extrabold tabular-nums tracking-tight">{c.gb} GB · {c.days} gün · {money(c.price_q)}</div>
          <div className="mt-0.5 text-[14px] text-ink-soft">Avtomatik yenilənir. Tarif dəyişmir.</div>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-page text-accent"><IconWifi size={16} /></span>
      </div>
      <div className="mx-4 mt-3 rounded-lg border border-line bg-page/60 px-3 py-2.5">
        <div className="mb-2 flex h-2.5 gap-[3px]">
          {c.mobile_q > 0 && <i className="rounded-[3px]" style={{ flex: c.mobile_q, background: BALANCE }} />}
          {c.wallet_q > 0 && <i className="rounded-[3px]" style={{ flex: c.wallet_q, background: WALLET }} />}
        </div>
        <PayRow color={BALANCE} label="Mobil balansdan" value={money(c.mobile_q)} />
        <PayRow color={WALLET} label="Pulqabından" value={money(c.wallet_q)} />
        <div className="mt-2 flex items-center justify-between border-t border-dashed border-line-strong pt-2 text-[15px] font-extrabold">
          <span>Cəmi</span><span className="tabular-nums">{money(c.price_q)}</span>
        </div>
      </div>
      <div className="px-4 pb-4 pt-3">
        {state === "pending" && (
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => onSend("Bəli, təsdiq edirəm")}
              className="h-11 rounded-lg bg-brand text-[15px] font-bold text-white transition-all hover:bg-brand-dark active:scale-[.98]">Təsdiq edirəm</button>
            <button type="button" onClick={() => onSend("Xeyr, imtina edirəm")}
              className="h-11 rounded-lg border border-line-strong bg-surface text-[15px] font-bold text-ink transition-all hover:bg-page active:scale-[.98]">İmtina</button>
          </div>
        )}
        {state === "accepted" && note("border-ok-line bg-ok-bg text-ok", <IconCheckCircle size={15} />, "Təsdiqləndi")}
        {state === "declined" && note("border-err-line bg-err-bg text-err", <IconXCircle size={15} />, "Alınmadı, pul tutulmadı")}
        {state === "expired" && note("border-line bg-page text-ink-soft", null, "Bu təklif artıq qüvvədə deyil")}
      </div>
    </div>
  );
}

function ChargesCard({ c }: { c: Extract<Card, { type: "charges" }> }) {
  const [copied, setCopied] = useState("Mətni kopyala");
  const copy = () => navigator.clipboard.writeText(c.operator).then(() => setCopied("Kopyalandı"), () => setCopied("Mətni seçib kopyalayın"));
  const btn = "mt-2 inline-flex h-9 items-center rounded-lg border border-accent px-3 text-[14px] font-bold text-accent transition-colors hover:bg-chip";
  return (
    <div className={`${box} divide-y divide-line px-4`}>
      {c.items.map((i) => (
        <div key={i.name + i.period} className="py-3">
          <div className="flex justify-between gap-3 text-[15px] font-bold">
            <span>{i.name}</span><span className="whitespace-nowrap tabular-nums">{i.period} {money(i.price_q)}</span>
          </div>
          {i.yours && <span className="mt-1 inline-block rounded-md bg-chip px-2 py-0.5 text-[13px] font-semibold text-accent">Hesabınızda var</span>}
          <p className="mt-0.5 text-[14px] text-ink-soft">{i.how}</p>
          {i.stop && typeof i.stop !== "string" && (
            <a className={btn} href={`sms:${i.stop.to}?&body=${encodeURIComponent(i.stop.text)}`}>SMS-i hazırla</a>
          )}
        </div>
      ))}
      <div className="py-3 text-[14px]">
        <b>Operator üçün hazır mətn</b>
        <p className="mt-0.5 leading-relaxed text-ink-soft">{c.operator}</p>
        <button type="button" onClick={copy} className={btn}>{copied}</button>
      </div>
    </div>
  );
}

function PacksCard({ c, onSend }: { c: Extract<Card, { type: "packs" }>; onSend: (t: string) => void }) {
  return (
    <div className={`${box} divide-y divide-line`}>
      {c.items.map((i) => (
        <div key={i.pack_id} className="flex items-center gap-3 px-4 py-2.5">
          <div className="flex-1">
            <div className="text-[15.5px] font-bold">{i.gb} GB · {i.days} gün</div>
            <div className={`text-[13.5px] ${i.reason ? "text-err" : "text-ok"}`}>
              {i.reason === "insufficient_funds" ? `${money(i.missing_q)} çatmır` : i.reason === "line_blocked" ? "Xətt bağlıdır"
                : i.reason === "usage_below_95" ? "Cari paketin 95%-i işlənməlidir" : "Hesabınıza uyğundur"}
            </div>
          </div>
          <span className="text-[15px] font-extrabold tabular-nums">{money(i.price_q)}</span>
          <button type="button" disabled={!!i.reason} onClick={() => onSend(`${i.days} günlük ${i.gb} GB paketi al`)}
            className="h-9 rounded-lg bg-brand px-3.5 text-[14px] font-bold text-white transition-all hover:bg-brand-dark disabled:opacity-35">Seç</button>
        </div>
      ))}
    </div>
  );
}

function CardView({ m, onSend }: { m: Msg; onSend: (t: string) => void }) {
  const c = m.card;
  if (!c) return null;
  if (c.type === "offer") return <OfferCard c={c} state={m.offerState} onSend={onSend} />;
  if (c.type === "charges") return <ChargesCard c={c} />;
  if (c.type === "packs") return <PacksCard c={c} onSend={onSend} />;
  const ok = c.type === "success";
  return (
    <div className={`card-in mt-2 w-full max-w-[440px] rounded-xl border px-4 py-3 ${
      ok ? "border-ok-line bg-ok-bg text-ok" : "border-err-line bg-err-bg text-err"}`}>
      <div className="flex items-center gap-2 text-[15.5px] font-bold">
        {ok ? <IconCheckCircle size={17} /> : <IconXCircle size={17} />}{ok ? `${c.gb} GB aktivdir` : "Pul tutulmadı"}
      </div>
      <p className="mt-0.5 text-[14px]">
        {c.type === "success" ? `Balansda ${money(c.mobile_q)}, pulqabında ${money(c.wallet_q)} qaldı. ${renewalNote(c)}` : "Balans və pulqabı dəyişməz qaldı."}
      </p>
    </div>
  );
}

const tool = "flex items-center whitespace-nowrap gap-1.5 rounded-md px-2.5 py-1.5 text-[13.5px] font-medium text-ink-soft transition-colors hover:bg-chip hover:text-accent disabled:opacity-50";

export default function ChatThread(p: {
  messages: Msg[]; typing: boolean; onSend: (t: string) => void; onReset: () => void; onOperator: () => void; scrollRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div ref={p.scrollRef} className="chat-dots min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div className="mx-auto flex w-full flex-col gap-4 px-4 py-5 sm:px-6" aria-live="polite">
        <span className="mx-auto rounded-full border border-line bg-surface px-2.5 py-0.5 text-[12.5px] font-medium text-ink-soft">Bu gün</span>
        {p.messages.map((m) => m.role === "user" ? (
          <div key={m.id} id={m.id} className="msg-in flex flex-col items-end">
            <div className="max-w-[86%] whitespace-pre-wrap break-words rounded-xl rounded-br-[4px] bg-brand px-3.5 py-2.5 text-[16px] leading-relaxed text-white sm:max-w-[75%]">{m.text}</div>
            <div className="mt-1 flex items-center gap-1 text-[12.5px] text-ink-soft">{m.time} <IconReceipt size={12} className="opacity-70" /></div>
          </div>
        ) : (
          <div key={m.id} id={m.id} className="msg-in flex gap-2.5">
            <Avatar />
            <div className="min-w-0 max-w-[88%] sm:max-w-[80%]">
              <div className="whitespace-pre-wrap break-words rounded-xl rounded-tl-[4px] border border-line bg-surface px-3.5 py-2.5 text-[16px] leading-relaxed">{m.text}</div>
              <CardView m={m} onSend={p.onSend} />
              <div className="mt-1 text-[12.5px] text-ink-soft">{m.time}</div>
              {m.sources && m.sources.length > 0 && <SourcesBlock sources={m.sources} />}
            </div>
          </div>
        ))}
        {p.typing && (
          <div className="msg-in flex gap-2.5" aria-label="Doxie yazır">
            <Avatar />
            <div className="flex items-end gap-2 rounded-xl rounded-tl-[4px] border border-line bg-surface px-4 py-3">
              {[0, 1, 2].map((i) => (
                <span key={i} className="paw-step block" style={{ animationDelay: `${i * 0.22}s` }}><PawPrint size={14} /></span>
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-1">
          <button type="button" onClick={p.onReset} disabled={p.typing} className={tool}><IconRefresh size={12} /> Yenidən başla</button>
          <button type="button" onClick={() => p.onSend("28 günlük 6 GB paketi al")} disabled={p.typing} className={tool}><IconWallet size={12} /> 6 GB yoxla</button>
          <button type="button" onClick={p.onOperator} disabled={p.typing} className={tool}><IconDoc size={12} /> Operatora mesaj</button>
        </div>
      </div>
    </div>
  );
}
