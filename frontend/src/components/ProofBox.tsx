import type { Proof } from "../lib/data";
import { PACKS, money } from "../lib/data";

/** Что записал сам сервис счетов: сколько покупок и какие операции */
export default function ProofBox({ proof }: { proof: Proof | null }) {
  return (
    <details open className="shrink-0 rounded-xl border border-line bg-surface px-4 py-3">
      <summary className="cursor-pointer text-[14.5px] font-bold">Hesab xidmətinin qeydləri</summary>
      <div className="mt-2 flex justify-between text-[14px]"><span className="text-ink-soft">Alışların sayı</span><b>{proof?.purchases ?? 0}</b></div>
      <div className="mt-1 flex justify-between text-[14px]"><span className="text-ink-soft">Hesabın versiyası</span><b>{proof?.version ?? 1}</b></div>
      {proof?.events.map((e, i) => (
        <p key={i} className={`mt-2 border-t border-line pt-2 text-[13px] ${e.event === "rejected" ? "text-err" : "text-ok"}`}>
          {e.event === "activated" ? `Aktivləşdi: ${PACKS[e.data.pack_id ?? ""]}. Balansdan ${money(e.data.paid_mobile_q ?? 0)}, pulqabından ${money(e.data.paid_wallet_q ?? 0)}.`
            : e.event === "rejected" ? "Alış rədd edildi, pul tutulmadı."
            : e.event === "replay" ? "Təkrar sorğu, ikinci ödəniş yoxdur." : "Cavab itdi, qəbz hesabdan yoxlanıldı."}
        </p>
      ))}
    </details>
  );
}
