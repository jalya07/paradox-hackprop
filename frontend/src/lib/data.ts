/** Типы и запросы к нашему серверу. Здесь нет выдуманных данных: всё приходит с backend. */
export interface Source { id: string; title: string; text: string }
export interface Pack { pack_id: string; used_pct: number; auto_renew: boolean }
export interface Account {
  tariff: string; line_status: string; roaming_active: boolean;
  mobile_q: number; wallet_q: number; packs: Pack[];
}
export interface ChargeItem {
  name: string; price_q: number; period: string; how: string; yours: boolean;
  stop: string | { to: string; text: string } | null;
}
export type Card =
  | { type: "offer"; gb: number; days: number; price_q: number; mobile_q: number; wallet_q: number }
  | { type: "success"; gb: number; days: number; price_q: number; mobile_q: number; wallet_q: number }
  | { type: "denied"; need_q?: number; pack?: string }
  | { type: "packs"; items: { pack_id: string; gb: number; days: number; price_q: number; reason: string | null; missing_q: number }[] }
  | { type: "charges"; items: ChargeItem[]; operator: string };
export type OfferState = "pending" | "accepted" | "declined" | "expired";
export interface Msg {
  id: string; role: "user" | "assistant"; text: string; time: string;
  sources?: Source[]; card?: Card | null; offerState?: OfferState;
}
export interface Proof {
  purchases: number; version: number;
  events: { event: string; data: { paid_mobile_q?: number; paid_wallet_q?: number; pack_id?: string; reason?: string } }[];
}
export interface Reply { proof: Proof | null; session_id: string; reply: string; card: Card | null; sources: Source[]; account: Account | null; offer_open: boolean }

export const QUICK_REPLIES = [
  "Balansım nə qədərdir?",
  "28 günlük 3 GB paketi al",
  "İnternet paketlərini müqayisə et",
  "Hər gün 35 qəpik silinir, niyə?",
  "Xaricdə şəbəkə yoxdur",
];
export const FIXTURES: Record<string, string> = {
  split: "6 ₼ balans, 5 ₼ pulqabı", standard: "15 ₼ balans", exact: "4 ₼ balans", wallet: "Yalnız pulqabı",
  low: "Vəsait azdır", blocked: "Bağlı xətt", weekly: "Həftəlik paket var", offline: "Rominq söndürülüb",
  used94: "6 GB, 94% istifadə", used95: "6 GB, 95% istifadə", reject_once: "Alış rədd edilir", lost_once: "Cavab itir",
};
export const TARIFFS: Record<string, string> = {
  "DM-02": "DigiMax Həftəlik", "DM-03": "DigiMax 3 GB", "DM-04": "DigiMax 5 GB", "DM-05": "DigiMax 10 GB",
};
export const PACKS: Record<string, string> = { "NET-09": "2 GB, 7 gün", "NET-01": "3 GB, 28 gün", "NET-02": "6 GB, 28 gün" };

let seq = 0;
export const uid = () => `m${++seq}`;
export const nowTime = () => new Date().toTimeString().slice(0, 5);
export const money = (q: number) => (q / 100).toFixed(2).replace(".", ",").replace(",00", "") + " ₼";

/** Что будет при следующем продлении. Согласие на кошелёк на будущее не действует (HP-05). */
export function renewalNote(c: Extract<Card, { type: "success" }>): string {
  const missing = c.price_q - c.mobile_q;
  return `${c.days} gün sonra yenilənəcək: ${money(c.price_q)} yalnız mobil balansdan tutulacaq.` +
    (missing > 0 ? ` O vaxta qədər ən azı ${money(missing)} yükləyin, pulqabı özü istifadə olunmur.` : "");
}

/** Готовое сообщение оператору: собираем из диалога и счёта, без ИИ */
export function operatorText(messages: Msg[], a: Account): string {
  const asked = messages.filter((m) => m.role === "user" && !/^(Bəli, təsdiq|Xeyr, imtina)/.test(m.text)).slice(-3).map((m) => `“${m.text.slice(0, 160)}”`);
  const pack = a.packs.at(-1);
  return [
    "Salam.",
    asked.length ? `Müraciətim: ${asked.join("; ")}.` : "Kömək lazımdır.",
    `Tarif: ${TARIFFS[a.tariff] ?? a.tariff}. Xətt: ${a.line_status === "active" ? "açıq" : "birtərəfli bağlı"}. Rominq: ${a.roaming_active ? "aktiv" : "söndürülüb"}.`,
    `Mobil balans ${money(a.mobile_q)}. Əlavə paket: ${pack ? `${PACKS[pack.pack_id]}, ${pack.used_pct}% istifadə olunub` : "yoxdur"}.`,
    "Doxie köməkçisi ilə yoxladım, operatorun köməyi lazımdır.",
  ].join(" ");
}

export const loadAccounts = (): Promise<Record<string, Account>> => fetch("/ui/accounts").then((r) => r.json());

export async function ask(message: string, session_id: string | null, fixture: string): Promise<Reply> {
  const r = await fetch("/ui/message", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, session_id, fixture }),
  });
  if (r.status === 429) throw new Error("limit");
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
